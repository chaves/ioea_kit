import { redirect, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { prisma } from '#lib/server/db.js';
import { hasAnyRole, hasRole } from '#lib/server/auth.js';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { config } from '#lib/config.js';

type Decision = 'pending' | 'accepted' | 'waitlisted' | 'rejected';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.session || !hasAnyRole(locals.session, ['admin', 'program-admin'])) {
		throw redirect(302, '/auth/login');
	}

	const rawFilter = url.searchParams.get('filter') ?? 'all';
	const normalizedFilter = rawFilter === 'review' ? 'waitlisted' : rawFilter;
	const filter: 'all' | Decision =
		normalizedFilter === 'pending' ||
		normalizedFilter === 'accepted' ||
		normalizedFilter === 'waitlisted' ||
		normalizedFilter === 'rejected'
			? normalizedFilter
			: 'all';

	// One call per edition: show the current one unless another year is asked for
	const yearRows = await prisma.call_submissions.groupBy({ by: ['call_year'] });
	const years = [...new Set([config.currentYear, ...yearRows.map((r) => r.call_year)])].sort((a, b) => b - a);
	const requestedYear = Number(url.searchParams.get('year'));
	const year = years.includes(requestedYear) ? requestedYear : config.currentYear;

	const submissions = await prisma.call_submissions.findMany({
		where: { call_year: year },
		orderBy: { created_at: 'desc' }
	});

	const notes = await prisma.call_notes.findMany();

	const countries = await prisma.countries.findMany();
	const countryMap = new Map(countries.map((c) => [c.id, c.name]));

	const allSubmissions = submissions.map((s) => {
		const submissionNotes = notes.filter((n) => n.call_submission_id === s.id);
		const avgNote =
			submissionNotes.length > 0
				? submissionNotes.reduce((sum, n) => sum + n.note, 0) / submissionNotes.length
				: null;

		// State encoding using existing columns only (no DB migration):
		// 00 = pending, 10 = accepted, 01 = waitlisted, 11 = rejected.
		const decision: Decision =
			s.accepted && s.waitlisted
				? 'rejected'
				: s.accepted
					? 'accepted'
					: s.waitlisted
						? 'waitlisted'
						: 'pending';

		return {
			// Keep bigint IDs as strings to avoid precision loss in JS.
			id: s.id.toString(),
			callYear: s.call_year,
			firstName: s.first_name,
			lastName: s.last_name,
			email: s.email,
			nationality: countryMap.get(s.nationality) ?? null,
			country: countryMap.get(s.country) ?? null,
			university: s.university,
			department: s.department,
			status: s.status,
			age: s.age,
			gender: s.gender,
			title: s.title,
			summary: s.summary,
			cv: s.cv || null,
			paper: s.paper || null,
			phdAdvisorName: s.phd_ad_name || null,
			phdAdvisorEmail: s.phd_ad_mail || null,
			avgNote,
			decision
		};
	});

	const stats = {
		total: allSubmissions.length,
		pending: allSubmissions.filter((s) => s.decision === 'pending').length,
		accepted: allSubmissions.filter((s) => s.decision === 'accepted').length,
		waitlisted: allSubmissions.filter((s) => s.decision === 'waitlisted').length,
		rejected: allSubmissions.filter((s) => s.decision === 'rejected').length
	};

	let filtered = allSubmissions;
	if (filter !== 'all') {
		filtered = allSubmissions.filter((s) => s.decision === filter);
	}

	return {
		submissions: filtered,
		stats,
		filter,
		year,
		years,
		isSuperAdmin: hasRole(locals.session, 'superadmin'),
	};
};

export const actions: Actions = {
	accept: async ({ locals, request }) => {
		if (!locals.session || !hasAnyRole(locals.session, ['admin', 'program-admin'])) {
			return fail(403, { error: 'Access denied' });
		}

		const formData = await request.formData();
		const submissionIdStr = String(formData.get('submission_id') ?? '');

		if (!/^\d+$/.test(submissionIdStr)) {
			return fail(400, { error: 'Invalid submission ID' });
		}

		const submissionId = BigInt(submissionIdStr);

		await prisma.call_submissions.update({
			where: { id: submissionId },
			data: {
				accepted: true,
				waitlisted: false
			}
		});

		return { success: true };
	},

	reject: async ({ locals, request }) => {
		if (!locals.session || !hasAnyRole(locals.session, ['admin', 'program-admin'])) {
			return fail(403, { error: 'Access denied' });
		}

		const formData = await request.formData();
		const submissionIdStr = String(formData.get('submission_id') ?? '');

		if (!/^\d+$/.test(submissionIdStr)) {
			return fail(400, { error: 'Invalid submission ID' });
		}

		const submissionId = BigInt(submissionIdStr);

		await prisma.call_submissions.update({
			where: { id: submissionId },
			data: {
				accepted: true,
				waitlisted: true
			}
		});

		return { success: true };
	},

	waitlist: async ({ locals, request }) => {
		if (!locals.session || !hasAnyRole(locals.session, ['admin', 'program-admin'])) {
			return fail(403, { error: 'Access denied' });
		}

		const formData = await request.formData();
		const submissionIdStr = String(formData.get('submission_id') ?? '');

		if (!/^\d+$/.test(submissionIdStr)) {
			return fail(400, { error: 'Invalid submission ID' });
		}

		const submissionId = BigInt(submissionIdStr);

		await prisma.call_submissions.update({
			where: { id: submissionId },
			data: {
				accepted: false,
				waitlisted: true
			}
		});

		return { success: true };
	},

	delete: async ({ locals, request }) => {
		if (!locals.session || !hasRole(locals.session, 'superadmin')) {
			return fail(403, { error: 'Superadmin access required' });
		}

		const formData = await request.formData();
		const submissionIdStr = String(formData.get('submission_id') ?? '');

		if (!/^\d+$/.test(submissionIdStr)) {
			return fail(400, { error: 'Invalid submission ID' });
		}

		const submissionId = BigInt(submissionIdStr);

		// Fetch submission to get file paths
		const submission = await prisma.call_submissions.findUnique({
			where: { id: submissionId }
		});

		if (!submission) {
			return fail(404, { error: 'Submission not found' });
		}

		// Delete related notes and comments first
		await prisma.call_notes.deleteMany({
			where: { call_submission_id: submissionId }
		});
		await prisma.call_comments.deleteMany({
			where: { call_submission_id: submissionId }
		});
		await prisma.call_reviewer_call_submissions.deleteMany({
			where: { call_submission_id: submissionId }
		});
		await prisma.call_submissions.delete({
			where: { id: submissionId }
		});

		// Delete uploaded files
		const uploadDir = join('uploads', 'call', String(submission.call_year));
		if (submission.cv) {
			try {
				await unlink(join(uploadDir, submission.cv));
			} catch {
				/* file may not exist */
			}
		}
		if (submission.paper) {
			try {
				await unlink(join(uploadDir, submission.paper));
			} catch {
				/* file may not exist */
			}
		}

		return { success: true };
	}
};
