// Shared helpers for the presentations admin (list and edit pages)

export interface ThemeLike {
	id: number;
	theme: string;
	lecwp?: string | null;
	date_new: Date | string | null;
}

export type LienType = 'managed' | 'external' | 'legacy' | 'empty';

export function themeYear(t: ThemeLike | undefined | null): number {
	if (!t?.date_new) return 0;
	return new Date(t.date_new).getFullYear();
}

/** Workshop sessions were often stored without a name: show their type and date instead */
export function themeTitle(t: ThemeLike | undefined | null): string {
	if (t?.theme?.trim()) return t.theme;
	if (!t) return 'No theme';
	const date = t.date_new
		? new Date(t.date_new).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
		: '';
	return `Untitled ${t.lecwp === 'lectures' ? 'lecture' : 'workshop'} session${date ? ` — ${date}` : ''}`;
}

export function themeKind(t: ThemeLike | undefined | null): string {
	if (!t?.lecwp) return '';
	return t.lecwp === 'lectures' ? 'Lecture' : 'Workshop';
}

export function lienType(lien: string): LienType {
	if (!lien) return 'empty';
	if (lien.startsWith('/slides/')) return 'managed';
	if (lien.includes('http')) return 'external';
	return 'legacy';
}

/** Same logic as the public site for legacy files (bare filename → /pdf/textes_{year}/filename) */
export function resolvedLien(lien: string, year: number): string {
	if (!lien) return '';
	if (lien.startsWith('/') || lien.includes('http')) return lien;
	return `/pdf/textes_${year}/${lien}`;
}

export function fileName(lien: string): string {
	const last = lien.split('/').filter(Boolean).pop() ?? lien;
	try {
		return decodeURIComponent(last);
	} catch {
		return last;
	}
}
