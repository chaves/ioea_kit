import { config, menus } from '#lib/config.js';

/** Pages of the current edition that are shown only once they have content */
export interface EditionAvailability {
	seminars: boolean;
	participants: boolean;
}

export interface EditionLink {
	href: string;
	label: string;
	title: string;
}

/** Menu of an edition: every page for the current year, lectures and workshops for past years */
export function editionLinks(year: number, availability?: EditionAvailability | null): EditionLink[] {
	if (year !== config.currentYear) {
		return [
			{ href: `/${year}/lectures`, label: 'Lectures', title: `Lectures - IOEA ${year}` },
			{ href: `/${year}/workshops`, label: 'Workshops', title: `Workshops - IOEA ${year}` }
		];
	}
	return menus.currentEdition
		.filter((item) => !item.requires || (availability?.[item.requires] ?? true))
		.map(({ href, label, title }) => ({ href, label, title }));
}
