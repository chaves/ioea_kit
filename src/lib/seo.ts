// Helpers for search titles and descriptions: search engines cut titles
// around 60 characters and descriptions around 160.

/** Cut a text at a word boundary so it fits in `max` characters, with an ellipsis. */
export function clip(text: string, max: number): string {
	const clean = text.replace(/\s+/g, ' ').trim();
	if (clean.length <= max) return clean;
	return `${clean.slice(0, max - 1).replace(/[\s,;:.-]+\S*$/, '')}…`;
}

/** "A, B, C and others": as many names as fit in `max` characters. */
export function nameList(names: string[], max: number): string {
	const unique = [...new Set(names.map((n) => n.trim()).filter(Boolean))];
	const kept: string[] = [];
	for (const name of unique) {
		const candidate = [...kept, name].join(', ');
		if (candidate.length > max) break;
		kept.push(name);
	}
	if (kept.length === 0) return '';
	if (kept.length === unique.length) {
		return kept.length === 1 ? kept[0] : `${kept.slice(0, -1).join(', ')} and ${kept.at(-1)}`;
	}
	return `${kept.join(', ')} and others`;
}

/** "in Cargèse, Corsica" up to 2026, "at the Study Center Gerzensee, Switzerland" afterwards. */
export function venuePhrase(label: string): string {
	return label.startsWith('the ') ? `at ${label}` : `in ${label}`;
}

/** Where a session took place, as a schema.org Place */
export function venuePlace(year: number, current: { name: string; place: string; countryCode: string }) {
	if (year <= 2026) {
		return {
			'@type': 'Place',
			'name': "Institut d'Études Scientifiques de Cargèse",
			'address': { '@type': 'PostalAddress', 'addressLocality': 'Cargèse', 'addressRegion': 'Corsica', 'addressCountry': 'FR' }
		};
	}
	return {
		'@type': 'Place',
		'name': current.name,
		'address': { '@type': 'PostalAddress', 'addressLocality': current.place, 'addressCountry': current.countryCode }
	};
}

/** Reference to the organisation described on every page by SEO.svelte */
export function organizationRef(origin: string) {
	return { '@id': `${origin}/#organization` };
}

/** A Date or date string as YYYY-MM-DD, or undefined */
export function isoDay(value: Date | string | null | undefined): string | undefined {
	if (!value) return undefined;
	const d = new Date(value);
	return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}
