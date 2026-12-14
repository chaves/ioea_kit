import { prisma } from '#lib/server/db.js';
import { config } from '#lib/config.js';
import type { EditionAvailability } from '#lib/edition.js';

// Which pages of the current edition have content yet. Asked on every page (header menu),
// so the answer is kept for a few minutes.
const TTL = 5 * 60_000;
let cached: { at: number; value: EditionAvailability } | null = null;

export async function editionAvailability(): Promise<EditionAvailability> {
	if (cached && Date.now() - cached.at < TTL) return cached.value;
	try {
		const [chairs, students] = await Promise.all([
			prisma.chairs.count({ where: { year: config.currentYear } }),
			// The students tables hold the current edition only (emptied each year)
			prisma.students.count()
		]);
		const value = { seminars: chairs > 0, participants: students > 0 };
		cached = { at: Date.now(), value };
		return value;
	} catch (e) {
		console.error('Edition availability check failed', e);
		return { seminars: true, participants: true };
	}
}
