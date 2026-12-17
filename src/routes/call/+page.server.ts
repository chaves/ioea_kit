import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { prisma } from '#lib/server/db.js';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { sendEmail, applicationReceiptEmail } from '#lib/server/email.js';
import { config } from '#lib/config.js';
import {
	CALL_FIELDS,
	ageAtSession,
	hasPdfSignature,
	isPhdStatus,
	validateCallFields,
	validateCallFile,
	type CallErrors
} from '#lib/call/validation.js';

const UPLOAD_DIR = `uploads/call/${config.currentYear}`;

const NOT_A_PDF = (label: string) =>
	`Your ${label} does not look like a PDF file. Please export it as PDF and upload it again.`;

// "Ñúñez", "Zoë" -> "Nunez_Zoe"; other scripts become "_". Kept short for the file system.
function fileBaseName(lastName: string, firstName: string): string {
	return `${lastName}_${firstName}`
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-zA-Z0-9]/g, '_')
		.slice(0, 60);
}

export const load: PageServerLoad = async ({ cookies }) => {
	if (!config.callIsOpen) {
		throw redirect(303, `/${config.currentYear}`);
	}

	// Clean up any old multi-step cookies (migration from old flow)
	try {
		cookies.delete('call_step1', { path: '/' });
		cookies.delete('call_step2', { path: '/' });
		cookies.delete('call_step1', { path: '/call' });
		cookies.delete('call_step2', { path: '/call' });
	} catch {
		// Ignore
	}

	const countries = await prisma.countries.findMany({
		orderBy: { name: 'asc' }
	});

	return {
		countries: countries.map((c) => ({
			id: c.id,
			name: c.name
		}))
	};
};

export const actions: Actions = {
	default: async ({ request }) => {
		// The load guard only hides the form: refuse posts too once the call is closed
		if (!config.callIsOpen) {
			return fail(403, { error: 'The call for applications is closed.' });
		}

		const data = await request.formData();
		const str = (k: string) => data.get(k)?.toString()?.trim() ?? '';

		// Values sent back to refill the form after an error
		const values: Record<string, string> = {};
		for (const field of CALL_FIELDS) {
			if (field !== 'cv' && field !== 'paper' && field !== 'consent') values[field] = str(field);
		}
		values.email = values.email.toLowerCase();
		values.phd_ad_mail = values.phd_ad_mail.toLowerCase();

		const cvFile = data.get('cv');
		const paperFile = data.get('paper');
		const cv = cvFile instanceof File ? cvFile : null;
		const paper = paperFile instanceof File ? paperFile : null;

		// Every error at once, so the applicant fixes them in one go
		const errors: CallErrors = validateCallFields(values, !!data.get('consent'));

		const cvError = validateCallFile(cv, 'CV');
		if (cvError) errors.cv = cvError;
		const paperError = validateCallFile(paper, 'paper or research project');
		if (paperError) errors.paper = paperError;

		const cvBuffer = cv && !errors.cv ? Buffer.from(await cv.arrayBuffer()) : null;
		const paperBuffer = paper && !errors.paper ? Buffer.from(await paper.arrayBuffer()) : null;
		if (cvBuffer && !hasPdfSignature(cvBuffer)) errors.cv = NOT_A_PDF('CV');
		if (paperBuffer && !hasPdfSignature(paperBuffer)) errors.paper = NOT_A_PDF('paper or research project');

		// The selected countries must exist
		if (!errors.nationality || !errors.country) {
			const found = await prisma.countries.findMany({
				where: { id: { in: [Number(values.nationality), Number(values.country)].filter((id) => id > 0) } },
				select: { id: true }
			});
			const known = new Set(found.map((c) => c.id));
			if (!errors.nationality && !known.has(Number(values.nationality)))
				errors.nationality = 'Please select your nationality.';
			if (!errors.country && !known.has(Number(values.country)))
				errors.country = 'Please select the country of your institution.';
		}

		// Field errors go in `errors`; `error` is kept for messages about the whole application
		if (Object.keys(errors).length) {
			return fail(400, { errors, values });
		}

		// The edition applied to, not the clock: a call opened in December belongs to next year
		const currentYear = config.currentYear;

		// === Save files and create database entry ===
		const isPhDStudent = isPhdStatus(values.status);
		const written: string[] = [];
		let replacedFiles: string[] = [];
		try {
			await mkdir(UPLOAD_DIR, { recursive: true });

			const timestamp = Date.now();
			const base = fileBaseName(values.last_name, values.first_name);
			const cvFilename = `${base}_CV_${timestamp}.pdf`;
			const paperFilename = `${base}_PAPER_${timestamp}.pdf`;

			for (const [name, buffer] of [
				[cvFilename, cvBuffer!],
				[paperFilename, paperBuffer!]
			] as const) {
				const path = join(UPLOAD_DIR, name);
				await writeFile(path, buffer);
				written.push(path);
			}

			const fields = {
				call_year: currentYear,
				first_name: values.first_name,
				last_name: values.last_name,
				email: values.email,
				nationality: Number(values.nationality),
				gender: values.gender,
				age: ageAtSession(Number(values.birth_year)),
				status: Number(values.status),
				domain: values.domain,
				diploma: values.diploma,
				university: values.university,
				department: values.department,
				country: Number(values.country),
				title: values.phd_title,
				phd_ad_name: isPhDStudent ? values.phd_ad_name : null,
				phd_ad_mail: isPhDStudent ? values.phd_ad_mail : null,
				phd_year: isPhDStudent ? Number(values.phd_year) : null,
				summary: values.phd_summary,
				cv: cvFilename,
				paper: paperFilename,
				created_at: new Date(),
				updated_at: new Date()
			};

			// A new application with the same email for the same edition replaces the previous one:
			// the latest counts. What admins and reviewers attached to the previous one moves to it.
			replacedFiles = await prisma.$transaction(async (tx) => {
				const previous = await tx.call_submissions.findMany({
					where: { email: values.email, call_year: currentYear },
					orderBy: { id: 'desc' }
				});
				const last = previous[0];
				const created = await tx.call_submissions.create({
					data: {
						...(last && {
							accepted: last.accepted,
							waitlisted: last.waitlisted,
							cancelled: last.cancelled,
							call_group_id: last.call_group_id
						}),
						...fields
					}
				});
				if (!previous.length) return [];
				const ids = previous.map((p) => p.id);
				const moved = { where: { call_submission_id: { in: ids } }, data: { call_submission_id: created.id } };
				await tx.call_reviewer_call_submissions.updateMany(moved);
				await tx.call_notes.updateMany(moved);
				await tx.call_comments.updateMany(moved);
				await tx.call_submissions.deleteMany({ where: { id: { in: ids } } });
				return previous.flatMap((p) => [p.cv, p.paper]);
			});
		} catch (error) {
			console.error('Application submission error:', error);
			// Do not leave files without an application
			await Promise.all(written.map((path) => unlink(path).catch(() => {})));
			return fail(500, {
				error: `An error occurred while saving your application. Please try again; if it happens again, write to ${config.emails.coordination}.`,
				values
			});
		}

		// Files of the replaced application(s), once the new one is saved
		await Promise.all(replacedFiles.map((name) => unlink(join(UPLOAD_DIR, name)).catch(() => {})));

		// Confirmation email: a failure must not lose the application
		try {
			await sendEmail(
				await applicationReceiptEmail({
					firstName: values.first_name,
					lastName: values.last_name,
					email: values.email
				})
			);
		} catch (emailError) {
			console.error('Email sending error (non-fatal):', emailError);
		}

		throw redirect(303, '/call/success');
	}
};

