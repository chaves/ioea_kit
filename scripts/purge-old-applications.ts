/**
 * Delete the applications of people who were not selected, one year after their session,
 * as stated on /privacy.
 *
 * An application is purged when:
 *   - its session is over by more than a year (we count from 1 July of the year after
 *     call_year: sessions take place in June);
 *   - and the applicant did not take part: not accepted, waitlisted (whether or not also
 *     marked accepted: the export reads accepted + waitlisted as "Rejected"), or cancelled.
 *
 * For each one: the CV and paper files, the reviewer notes and comments, the reviewer
 * assignments, and the application row are deleted. No backup is written: keeping a copy
 * would defeat the purpose. Participants' applications are kept: their papers are on the
 * public edition pages.
 *
 *   npx tsx --env-file=.env scripts/purge-old-applications.ts            # dry run: lists only
 *   npx tsx --env-file=.env scripts/purge-old-applications.ts --apply    # delete
 */
import { PrismaClient } from '@prisma/client';
import { unlink } from 'fs/promises';
import { join } from 'path';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');

function sessionPlusOneYearIsOver(callYear: number, now = new Date()): boolean {
	return now >= new Date(callYear + 1, 6, 1);
}

async function main() {
	const years = (await prisma.call_submissions.groupBy({ by: ['call_year'] }))
		.map((g) => g.call_year)
		.filter((y) => sessionPlusOneYearIsOver(y))
		.sort();
	console.log(`Purging applications not selected${apply ? '' : ' (dry run)'}`);
	console.log(`Calls whose session ended more than a year ago: ${years.join(', ') || 'none'}\n`);

	const toPurge = await prisma.call_submissions.findMany({
		where: {
			call_year: { in: years },
			OR: [{ accepted: false }, { waitlisted: true }, { cancelled: true }]
		},
		select: { id: true, call_year: true, email: true, cv: true, paper: true }
	});

	for (const year of years) {
		const n = toPurge.filter((s) => s.call_year === year).length;
		const kept = await prisma.call_submissions.count({ where: { call_year: year } });
		console.log(`${year}: ${n} applications to delete, ${kept - n} participants kept`);
	}

	if (!apply) {
		console.log('\nDry run only. Re-run with --apply to delete.');
		return;
	}

	let filesDeleted = 0;
	for (const s of toPurge) {
		for (const file of [s.cv, s.paper]) {
			if (!file) continue;
			try {
				await unlink(join('uploads', 'call', String(s.call_year), file));
				filesDeleted++;
			} catch {
				// Already gone
			}
		}
	}

	const ids = toPurge.map((s) => s.id);
	await prisma.$transaction([
		prisma.call_notes.deleteMany({ where: { call_submission_id: { in: ids } } }),
		prisma.call_comments.deleteMany({ where: { call_submission_id: { in: ids } } }),
		prisma.call_reviewer_call_submissions.deleteMany({ where: { call_submission_id: { in: ids } } }),
		prisma.call_submissions.deleteMany({ where: { id: { in: ids } } })
	]);
	console.log(`\nDeleted ${ids.length} applications and ${filesDeleted} files.`);
}

main()
	.catch((e) => {
		console.error(e);
		process.exitCode = 1;
	})
	.finally(() => prisma.$disconnect());
