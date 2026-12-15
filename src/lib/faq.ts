// Frequently asked questions about the current session, built from the site
// configuration so dates and fees stay in step with the rest of the site.
// Answers only repeat facts published elsewhere on the site.
import { config, feeIncludes, getArchiveYears } from '#lib/config.js';

export type FaqItem = { question: string; answer: string };

export const ordinal = (n: number) => {
	const two = n % 100;
	const suffix = two >= 11 && two <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
	return `${n}${suffix}`;
};

const tba = (value: string) => value || 'to be announced';

export function faqItems(origin = ''): FaqItem[] {
	const y = config.currentYear;
	const { deadlines, venue, session, prices, emails } = config;
	const editions = getArchiveYears().length;
	const link = (path: string, label: string) => `<a href="${origin}${path}">${label}</a>`;

	return [
		{
			question: 'What is the IOEA?',
			answer: `The Institutional and Organizational Economics Academy (IOEA) is an intensive summer school held annually, formerly known as ESNIE. IOEA ${y} lasts ${session.duration}, from ${session.fullDateRange}. It brings together internationally recognized scholars and young researchers working on institutions, organizations and contracts, with lectures, workshops and seminars. The programmes of ${link('/archives', `${editions} past editions, since ${config.archiveFromYear},`)} are online.`
		},
		{
			question: `When and where does IOEA ${y} take place?`,
			answer: `The ${ordinal(config.sessionNumber)} session takes place on ${session.fullDateRange} at the ${venue.name}, in ${venue.place} (${venue.country}). Since 2027 the school alternates between the Study Center Gerzensee and Cargèse, Corsica, where all earlier editions were held. See ${link(`/${y}/informations`, 'practical information')}.`
		},
		{
			question: 'Who can apply?',
			answer: 'Ph.D. students, post-docs and researchers in economics, management, political science, sociology, law and other social sciences.'
		},
		{
			question: 'How do I apply?',
			answer: `Through the ${link('/call', 'online application form')}. You will be asked for a CV and, as a PDF of 5 MB at most, either a paper (a work in progress is fine) or a presentation of your research project, a summary of your research project and, for Ph.D. students, the name and email of your supervisor.`
		},
		{
			question: 'How are participants selected?',
			answer: 'Participants are selected on the basis of their CV and of a paper or a presentation of their research programme.'
		},
		{
			question: `What are the key dates for IOEA ${y}?`,
			answer: `Application deadline: ${tba(deadlines.application)}. Notification of acceptance: ${tba(deadlines.notification)}. Registration and paper upload: ${tba(deadlines.registration)}. Early application is recommended.`
		},
		{
			question: 'What does the programme look like?',
			answer: `Lectures are given every morning, each on the state of the art of one applied or theoretical topic. In the afternoon, workshops led by invited scholars present a research question or a methodology. The seminars are different: there, in small groups, participants present their own paper or research project and have it discussed by seminar chairs and faculty. See the ${link(`/${y}/lectures`, 'lectures')} and ${link(`/${y}/workshops`, 'workshops')} of IOEA ${y}.`
		},
		{
			question: 'How much does it cost?',
			answer: `Registration fee: ${prices.registration ? `${prices.registration}, everything included (${feeIncludes()})` : 'to be announced'}. The session lasts ${session.duration} and ${session.firstSession}, so participants arrive the day before. Details are published on the ${link(`/${y}/informations`, 'practical information')} page.`
		},
		{
			question: 'Where can I watch past lectures?',
			answer: `Recorded lectures and testimonials are on the ${link('/videos', 'videos page')} and on the IOEA YouTube channel.`
		},
		{
			question: 'How can I contact the organizers?',
			answer: `By email at <a href="mailto:${emails.coordination}">${emails.coordination}</a>. The IOEA is directed by Eric Brousseau (University Paris-Dauphine - PSL). To receive IOEA news and calls, ${link('/community/join', 'join the mailing list')}.`
		}
	];
}

/** The answer without its HTML, for structured data and llms.txt */
export function plainText(html: string): string {
	return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}
