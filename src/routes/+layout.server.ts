import type { LayoutServerLoad } from './$types';
import { getConfig } from '#lib/config.js';
import { access } from 'fs/promises';
import { join } from 'path';
import { constants } from 'fs';
import { editionAvailability } from '#lib/server/edition.js';

async function checkProgramPDFExists(): Promise<boolean> {
	try {
		const config = getConfig();
		const pdfPath = join(process.cwd(), 'static', 'pdf', config.program.pdfName);
		await access(pdfPath, constants.F_OK);
		return true;
	} catch {
		return false;
	}
}

export const load: LayoutServerLoad = async ({ locals }) => {
	const [programPDFExists, edition] = await Promise.all([checkProgramPDFExists(), editionAvailability()]);

	return {
		session: locals.session,
		programPDFExists,
		edition
	};
};

