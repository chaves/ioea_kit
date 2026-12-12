import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { readFile, stat } from 'fs/promises';
import { join } from 'path';
import { prisma } from '#lib/server/db.js';
import { hasAnyRole } from '#lib/server/auth.js';

// Roles of the pages that link to CVs (/auth/submissions, /auth/reviewer)
const CV_READERS = ['admin', 'superadmin', 'program-admin', 'reviewer'];

export const GET: RequestHandler = async ({ params, locals }) => {
	const filePath = params.path;

	// Sanitize: no directory traversal
	if (!filePath || filePath.includes('..') || filePath.startsWith('/')) {
		throw error(400, 'Invalid path');
	}

	// Only allow PDF files
	if (!filePath.toLowerCase().endsWith('.pdf')) {
		throw error(403, 'Forbidden');
	}

	const fullPath = join('uploads', 'call', filePath);

	try {
		await stat(fullPath);
	} catch {
		throw error(404, 'File not found');
	}

	// Applicants' CVs are personal data: only the roles that review applications. Papers stay public
	// (the students' pages link to them).
	const filename = filePath.split('/').pop() ?? 'file.pdf';
	const isCv =
		/_CV_\d+\.pdf$/i.test(filename) ||
		(await prisma.call_submissions.count({ where: { cv: filename } })) > 0;
	if (isCv && !hasAnyRole(locals.session, CV_READERS)) {
		throw error(404, 'File not found');
	}

	const file = await readFile(fullPath);

	return new Response(file, {
		headers: {
			'Content-Type': 'application/pdf',
			'Content-Disposition': `inline; filename="${filename}"`,
			'Cache-Control': isCv ? 'private, no-store' : 'public, max-age=86400',
		},
	});
};
