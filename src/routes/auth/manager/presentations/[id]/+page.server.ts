import { error, fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { hasRole } from '#lib/server/auth.js';
import { prisma } from '#lib/server/db.js';
import { unlink } from 'fs/promises';
import { join } from 'path';

// One page per presentation: /auth/manager/presentations/<id>, or /new to create one
// (?theme=<id> preselects the theme).

function isSuperadmin(locals: App.Locals) {
	return !!locals.session && hasRole(locals.session, 'superadmin');
}

function parseId(param: string): number | null {
	if (param === 'new') return null;
	const id = parseInt(param);
	if (!id) throw error(404, 'Presentation not found');
	return id;
}

export const load: PageServerLoad = async ({ locals, params, url }) => {
	if (!isSuperadmin(locals)) throw redirect(303, '/auth');

	const id = parseId(params.id);
	const [presentation, authors, themes] = await Promise.all([
		id ? prisma.e_presentation.findUnique({ where: { id } }) : Promise.resolve(null),
		prisma.e_auteurs.findMany({ orderBy: [{ nom: 'asc' }, { prenom: 'asc' }] }),
		prisma.e_themes.findMany({ orderBy: [{ date_new: 'desc' }, { id: 'asc' }] }),
	]);
	if (id && !presentation) throw error(404, 'Presentation not found');

	// ?theme=<id> preselects a session, if it exists
	const themeParam = parseInt(url.searchParams.get('theme') ?? '') || 0;
	const presetTheme = themes.some((t) => t.id === themeParam) ? themeParam : 0;

	return {
		isNew: !id,
		presentation: presentation ?? {
			id: 0,
			titre: '',
			resume: '',
			lien: '',
			id_auteur: 0,
			id_themes: presetTheme,
			rang: 1,
		},
		authors,
		themes,
		saved: url.searchParams.has('saved'),
	};
};

export const actions: Actions = {
	save: async ({ request, locals, params }) => {
		if (!isSuperadmin(locals)) return fail(403, { error: 'Forbidden' });

		const id = parseId(params.id);
		const data = await request.formData();
		const titre = (data.get('titre') as string)?.trim() ?? '';
		const resume = (data.get('resume') as string)?.trim() ?? '';
		const lien = (data.get('lien') as string)?.trim() ?? '';
		const id_auteur = parseInt(data.get('id_auteur') as string) || 0;
		const id_themes = parseInt(data.get('id_themes') as string) || 0;
		const rang = parseInt(data.get('rang') as string) || 1;

		if (!titre) return fail(400, { error: 'The title is required.' });

		const fields = { titre, resume, lien, id_auteur, id_themes, rang };
		if (id) {
			await prisma.e_presentation.update({ where: { id }, data: fields });
			return { success: true, message: 'Presentation saved.' };
		}

		const created = await prisma.e_presentation.create({ data: fields });
		throw redirect(303, `/auth/manager/presentations/${created.id}?saved`);
	},

	// Called after a file upload, so the new file is kept even if the form is not saved
	updateLien: async ({ request, locals, params }) => {
		if (!isSuperadmin(locals)) return fail(403, { error: 'Forbidden' });

		const id = parseId(params.id);
		if (!id) return fail(400, { error: 'Save the presentation before adding a file.' });
		const lien = ((await request.formData()).get('lien') as string)?.trim() ?? '';
		await prisma.e_presentation.update({ where: { id }, data: { lien } });
		return { success: true, message: 'File uploaded.' };
	},

	deleteFile: async ({ locals, params }) => {
		if (!isSuperadmin(locals)) return fail(403, { error: 'Forbidden' });

		const id = parseId(params.id);
		if (!id) return fail(400, { error: 'No presentation.' });
		const presentation = await prisma.e_presentation.findUnique({ where: { id } });
		if (!presentation) throw error(404, 'Presentation not found');

		// Delete the physical file only for managed uploads
		const lien = presentation.lien;
		if (lien.startsWith('/slides/')) {
			const relative = lien.slice('/slides/'.length);
			if (!relative.includes('..')) {
				await unlink(join('uploads', 'presentations', relative)).catch(() => {});
			}
		}

		await prisma.e_presentation.update({ where: { id }, data: { lien: '' } });
		return { success: true, message: 'File removed.' };
	},

	delete: async ({ locals, params }) => {
		if (!isSuperadmin(locals)) return fail(403, { error: 'Forbidden' });

		const id = parseId(params.id);
		if (!id) return fail(400, { error: 'No presentation.' });
		await prisma.e_presentation.delete({ where: { id } });
		throw redirect(303, '/auth/manager/presentations?deleted');
	},
};
