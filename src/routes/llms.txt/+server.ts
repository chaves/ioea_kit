// /llms.txt: a plain summary of the IOEA for AI assistants and answer engines
// (https://llmstxt.org), generated from the configuration and the programme.
import { config, feeIncludes } from '#lib/config.js';
import { faqItems, ordinal, plainText } from '#lib/faq.js';
import { speakers } from '#lib/server/speakers.js';

export async function GET({ url }) {
	const site = url.origin;
	const y = config.currentYear;
	const [lecturers, organizers] = await Promise.all([
		speakers(y, 'lectures').catch(() => []),
		speakers(y, 'workshops').catch(() => [])
	]);
	const line = (s: { firstName: string; lastName: string; institution: string; title: string | null }) =>
		`- ${s.firstName} ${s.lastName}${s.institution ? ` (${s.institution})` : ''}${s.title ? `: ${s.title}` : ''}`;

	const body = [
		'# Institutional and Organizational Economics Academy (IOEA)',
		'',
		`> The IOEA is an intensive summer school for Ph.D. students, post-docs and young researchers in institutional and organizational economics, held annually (formerly ESNIE). IOEA ${y}, its ${ordinal(config.sessionNumber)} session, takes place over ${config.session.duration}, ${config.session.fullDateRange}, at the ${config.venue.name}, ${config.venue.place}, ${config.venue.country}.`,
		'',
		'Institutional and organizational economics studies institutions, organizations and contracts with theoretical and empirical methods. The academy is open to economists and to researchers in management, political science, sociology, law and other social sciences. Earlier editions (2002-2026) lasted one week and were held in Cargèse, Corsica; since 2027 the school alternates between the Study Center Gerzensee (odd years) and Cargèse (even years).',
		'',
		`## IOEA ${y}`,
		'',
		`- Dates: ${config.session.fullDateRange} (${config.session.duration}; ${config.session.firstSession})`,
		`- Venue: ${config.venue.name}, ${config.venue.place}, ${config.venue.country}`,
		`- Applications: ${config.callIsOpen ? `open, deadline ${config.deadlines.application || 'to be announced'}` : 'closed'}`,
		...(config.deadlines.notification ? [`- Notification of acceptance: ${config.deadlines.notification}`] : []),
		...(config.deadlines.registration ? [`- Registration and paper upload: ${config.deadlines.registration}`] : []),
		`- Fees: ${config.prices.registration ? `${config.prices.registration}, everything included (${feeIncludes()})` : 'to be announced'}`,
		`- Contact: ${config.emails.coordination}`,
		'',
		...(lecturers.length ? [`### Lecturers`, '', ...lecturers.map(line), ''] : []),
		...(organizers.length ? [`### Workshop organizers`, '', ...organizers.map(line), ''] : []),
		'## Frequently asked questions',
		'',
		...faqItems().flatMap((item) => [`### ${item.question}`, '', plainText(item.answer), '']),
		'## Key pages',
		'',
		`- [IOEA ${y} overview](${site}/${y}): dates, speakers, programme`,
		`- [Application form](${site}/call)`,
		`- [Lectures ${y}](${site}/${y}/lectures) and [workshops ${y}](${site}/${y}/workshops)`,
		`- [Practical information](${site}/${y}/informations): venue, fees, contact`,
		`- [Frequently asked questions](${site}/faq)`,
		`- [The project](${site}/project): goals and history of the academy`,
		`- [News](${site}/news)`,
		'',
		'## Optional',
		'',
		`- [Past editions since ${config.archiveFromYear}](${site}/archives): programmes, lectures and workshops of every session`,
		`- [Videos](${site}/videos): recorded lectures and interviews`,
		`- [Faculty](${site}/community/faculty) and [alumni](${site}/community/alumni)`,
		''
	].join('\n');

	return new Response(body, {
		headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' }
	});
}
