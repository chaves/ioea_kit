import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { staticConfig } from '#lib/config.js';
import { prisma } from '#lib/server/db.js';

type SpeakerRow = {
	id: number;
	prenom: string | null;
	nom: string | null;
	instit: string | null;
	photo: string | null;
	titre: string | null;
};

// Speakers of one kind of session ('lectures' or 'workshops'), in programme order
async function speakers(year: number, kind: 'lectures' | 'workshops') {
	const rows = await prisma.$queryRaw<SpeakerRow[]>`
		SELECT
			e_presentation.id,
			e_auteurs.prenom,
			e_auteurs.nom,
			e_auteurs.instit,
			e_auteurs.photo,
			e_presentation.titre
		FROM e_presentation
		JOIN e_themes ON e_presentation.id_themes = e_themes.id
		LEFT JOIN e_auteurs ON e_presentation.id_auteur = e_auteurs.id
		WHERE YEAR(e_themes.date_new) = ${year} AND e_themes.lecwp = ${kind}
		ORDER BY e_themes.date_new ASC, e_themes.theme ASC, e_presentation.rang ASC
	`;
	return rows.map((r) => ({
		id: r.id,
		firstName: r.prenom ?? '',
		lastName: r.nom ?? '',
		institution: r.instit ?? '',
		photo: r.photo?.trim() || null,
		title: r.titre?.trim() || null
	}));
}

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
