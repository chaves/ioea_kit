/**
 * Start a new edition: empty the participant tables of the previous session.
 *
 * The students_* tables have no year column, so last year's participants would
 * otherwise show up on the new edition's pages. Everything that is keyed by
 * year is KEPT: call_submissions (call_year) with their notes and comments,
 * students_validations (call_year), chairs (year). Reviewer assignments are
 * removed only for submissions of earlier calls, so the reviewer screens start
 * empty for the new call. User accounts are not touched.
 *
 * Every deleted row is first written to logs/clear-previous-year-<timestamp>.json.
 *
 *   npx tsx --env-file=.env scripts/clear-previous-year.ts            # dry run: counts only
 *   npx tsx --env-file=.env scripts/clear-previous-year.ts --apply    # backup + delete
 */
import { PrismaClient } from '@prisma/client';
import { mkdir, writeFile } from 'fs/promises';
import { config } from '../src/lib/config.js';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');

async function main() {
	const year = config.currentYear;
	console.log(`Preparing the ${year} edition${apply ? '' : ' (dry run)'}\n`);

	const oldSubmissionIds = (
		await prisma.call_submissions.findMany({ where: { call_year: { lt: year } }, select: { id: true } })
	).map((s) => s.id);

	const rows = {
		students: await prisma.students.findMany(),
		students_groups: await prisma.students_groups.findMany(),
		students_papers: await prisma.students_papers.findMany(),
		students_persons: await prisma.students_persons.findMany(),
		students_travels: await prisma.students_travels.findMany(),
		call_reviewer_call_submissions: await prisma.call_reviewer_call_submissions.findMany({
			where: { call_submission_id: { in: oldSubmissionIds } }
		})
	};

	for (const [table, list] of Object.entries(rows)) console.log(`${table.padEnd(32)} ${list.length} rows to delete`);
	const kept = await prisma.call_submissions.groupBy({ by: ['call_year'], _count: true });
	console.log(`\nKept: call_submissions ${kept.map((k) => `${k.call_year}: ${k._count}`).join(', ') || 'none'}, with their notes and comments`);

	if (!apply) {
		console.log('\nDry run only. Re-run with --apply to back up and delete.');
		return;
	}

	await mkdir('logs', { recursive: true });
	const file = `logs/clear-previous-year-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
	await writeFile(file, JSON.stringify(rows, (_k, v) => (typeof v === 'bigint' ? v.toString() : v), 1));
	console.log(`\nBackup written to ${file}`);

	await prisma.$transaction([
		prisma.students_travels.deleteMany(),
		prisma.students_persons.deleteMany(),
		prisma.students_papers.deleteMany(),
		prisma.students_groups.deleteMany(),
		prisma.call_reviewer_call_submissions.deleteMany({ where: { call_submission_id: { in: oldSubmissionIds } } }),
		prisma.students.deleteMany()
	]);
	console.log('Done.');
}

main()
	.catch((e) => {
		console.error(e);
		process.exitCode = 1;
	})
	.finally(() => prisma.$disconnect());
