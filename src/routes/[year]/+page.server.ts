import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { staticConfig } from '#lib/config.js';
import { speakers } from '#lib/server/speakers.js';

export const load: PageServerLoad = async ({ params }) => {
	const year = parseInt(params.year);
	const isCurrent = year === staticConfig.currentYear;

	// For archive years, redirect permanently to the lectures page
	if (!isCurrent) {
		throw redirect(301, `/${year}/lectures`);
	}

	const [lecturers, workshopOrganizers] = await Promise.all([
		speakers(year, 'lectures'),
		speakers(year, 'workshops')
	]);

	return { year, isCurrent, lecturers, workshopOrganizers };
};
