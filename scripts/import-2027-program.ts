/**
 * Import the IOEA 2027 program (Study Center Gerzensee, 9-12 June 2027).
 *
 * Source: the programme grid and the speakers' sheets sent by the organizers
 * (December 2026). Titles still "to be provided" are left empty: the pages
 * hide an empty title. Re-runnable: themes, authors and presentations are
 * looked up before being created, and existing rows are updated in place.
 *
 *   npx tsx --env-file=.env scripts/import-2027-program.ts            # dry run
 *   npx tsx --env-file=.env scripts/import-2027-program.ts --apply    # write
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');

type Author = {
	first: string;
	last: string;
	institution: string;
	website?: string;
	photo?: string; // file in static/images/lec
};

type Talk = { author: Author; title: string; abstract: string };

type Day = {
	date: string; // YYYY-MM-DD
	theme: string;
	lectures: Talk[];
	workshops: Talk[];
};

const program: Day[] = [
	{
		date: '2027-06-09',
		theme: 'Organizational Economics',
		lectures: [
			{
				author: {
					first: 'Ricardo',
					last: 'Alonso',
					institution: 'London School of Economics',
					website: 'https://sites.google.com/site/ricardoalonsowebsite',
					photo: 'ricardo_alonso.jpg'
				},
				title: '',
				abstract: ''
			},
			{
				author: {
					first: 'Andrea',
					last: 'Prat',
					institution: 'Columbia University',
					website: 'https://www.columbia.edu/~ap3116/',
					photo: 'andrea_prat.jpg'
				},
				title: 'Organizational Capital: Theory and Measurement',
				abstract:
					'Why do otherwise similar firms exhibit persistent differences in performance? What role do CEOs play? This lecture explores organizational capital as a slowly evolving intangible asset shaped by corporate leadership. I present a theoretical framework linking organizational capital to management practices and firm dynamics, alongside evidence on how CEOs allocate their time and how their behavior relates to firm performance. I then discuss how employee reviews and language models can be used to measure organizational capital and examine its economic implications.'
			}
		],
		workshops: [
			{
				author: {
					first: 'Seda',
					last: 'Basihos',
					institution: 'Özyeğin University',
					website: 'https://www.sedabasihos.com',
					photo: 'seda_basihos.jpg'
				},
				title: 'Market Power, Political Power, and Democratic Institutions',
				abstract:
					'How does the concentration of economic power shape political institutions and democratic outcomes? This workshop reviews recent theoretical and empirical advances in the literature on market power and political influence, at the intersection of industrial organization, political economy, and institutional economics. Particular attention is given to the mechanisms through which economic power translates into political influence, its implications for democratic institutions and democratic backsliding, and the methodological approaches used to identify these relationships. The workshop concludes by highlighting emerging research directions and open questions in the field.'
			},
			{
				author: {
					first: 'Zhaotian',
					last: 'Luo',
					institution: 'Harris School, University of Chicago',
					website: 'https://www.luozhaotian.net',
					photo: 'zhaotian_luo.jpg'
				},
				title: 'A Relational Theory of Power Alternation',
				abstract:
					'We study why and how rival elites voluntarily alternate power. Two parties repeatedly choose whether to cooperate, while the incumbent can make concessions and transfer power at a cost. The key friction is imperfect monitoring: political constraints sometimes prevent concessions, but the opposition cannot verify whether the incumbent is constrained. We show that power alternation is necessary for sustained cooperation and that, whenever sustained cooperation is feasible, every Pareto efficient equilibrium combines ongoing concessions with recurrent power transfers. Power alternation disciplines concessions without interrupting cooperation. Pareto efficient equilibria entail norms governing when incumbencies end, how new incumbencies begin, and how continuation play is prescribed within incumbencies. Together, these norms maximize the stability of power subject to sustaining cooperation. Paradoxically, a higher cost of power transfer can undermine power stability: compensating outgoing incumbents leaves incoming incumbents less able to sustain cooperation while retaining power.'
			}
		]
	},
	{
		date: '2027-06-10',
		theme: 'The Quest for Prosperity and Satisfaction',
		lectures: [
			{
				author: {
					first: 'Oded',
					last: 'Galor',
					institution: 'Brown University',
					website: 'https://odedgalor.com',
					photo: 'oded_galor.jpg'
				},
				title: 'Engines of Growth and Seeds of Inequality in the Wealth of Nations',
				abstract:
					'What sparked humanity’s leap from stagnation to prosperity? What lies at the core of inequality among nations? Drawing on Unified Growth Theory, the lecture will explore the evolution of societies over the entire course of human history, uncovering the universal wheels of change that have governed the journey of humanity, driven the growth process, and shaped inequality in the wealth of nations.'
			},
			{
				author: {
					first: 'Robert',
					last: 'Dur',
					institution: 'Erasmus University Rotterdam',
					website: 'https://personal.eur.nl/dur/',
					photo: 'robert_dur.jpg'
				},
				title: 'The Search for Meaning in Work and Life',
				abstract:
					'Many people aspire to lead a meaningful life. But what makes life meaningful? And how can work and the organization of work contribute to it? We will explore what people consider to be a meaningful life, which people find it important to lead a meaningful life, and whether (and if so what) people need to give up for it. We also discuss consequences for organizations and the organization of work.'
			}
		],
		workshops: [
			{
				author: {
					first: 'Alexia',
					last: 'Delfino',
					institution: 'Bocconi University',
					website: 'https://sites.google.com/view/alexiadelfino/home',
					photo: 'alexia_delfino.jpg'
				},
				title: 'Advances in Field Experiments with and within Organizations',
				abstract:
					'Field experiments offer a powerful way to study how organizations work and how their policies affect workers. This workshop explores the opportunities and challenges of experimental research with and within organizations, including recent advances at the intersection of personnel and behavioral economics. We will consider how organizational context, data availability, and partnerships shape experimental design and what researchers can learn, as well as how combining methods and samples can broaden research insights. The session will also offer practical advice for developing collaborations and conducting rigorous, relevant field research.'
			},
			{
				author: {
					first: 'Bo',
					last: 'Yang',
					institution: 'University of Hong Kong',
					website: 'https://bo-yang.org/',
					photo: 'bo_yang.jpg'
				},
				title: 'Integrating Market and Nonmarket Strategies',
				abstract:
					'This talk explores how firms integrate market and nonmarket strategies to achieve competitive advantage. In particular, it examines how various forms of firm–government interaction, including political connections, lobbying, and other corporate political activities, are intertwined with firms’ market strategies, such as supply chain management and technological innovation. More broadly, the talk seeks to advance our understanding of how firms navigate and shape their institutional environments to strategically position themselves amid evolving technological and geopolitical landscapes.'
			}
		]
	},
	{
		date: '2027-06-11',
		theme: 'Methodology for and Application of IOE',
		lectures: [
			{
				author: {
					first: 'Elliott',
					last: 'Ash',
					institution: 'ETH Zurich',
					website: 'https://elliottash.com',
					photo: 'elliott_ash.jpg'
				},
				title: 'Language Models as Instruments for Institutional and Organizational Economics',
				abstract:
					'Much of what institutional and organizational economists study is written down: laws, contracts, court decisions, regulations, corporate disclosures and internal communications. This lecture surveys how text-as-data methods and large language models can measure institutions and organizational behavior at scale. It covers measurement design and validation, the main pitfalls (leakage, prompt sensitivity, model bias), and how to use these measures for causal inference. Examples come from law, courts, politics and firms, and the lecture ends with practical advice for researchers starting such projects.'
			},
			{
				author: { first: 'Nicholas', last: 'Argyres', institution: 'Washington University in St. Louis' },
				title: 'Strategic Management Meets Institutional and Organizational Economics',
				abstract:
					'This lecture will introduce students to the strategy field, discuss its history and major tendencies, and then show and discuss how organizational economics has (and has not) contributed to the field, and outline promising research areas in strategy for students trained in institutional and organizational economics.'
			}
		],
		workshops: [
			{
				author: {
					first: 'Virginia',
					last: 'Minni',
					institution: 'Booth School, University of Chicago',
					website: 'https://virginiaminni.github.io',
					photo: 'virginia_minni.jpg'
				},
				title: 'Making the Invisible Hand Visible: Managers and the Allocation of Talent Inside Firms',
				abstract:
					'How do managers shape the allocation of talent inside firms, and with what consequences for productivity and inequality? This workshop will draw on recent empirical research using detailed personnel and task-level data to study how managers match workers to jobs, recognize and promote talent, and reorganize work following technology adoption. The discussion will connect these findings to broader questions about firm organization and economic development.'
			},
			{
				author: {
					first: 'Sara',
					last: 'Guidi',
					institution: 'University of East Anglia',
					website: 'https://www.eui.eu/people?id=sara-guidi',
					photo: 'sara_guidi.jpg'
				},
				title: '',
				abstract: ''
			}
		]
	},
	{
		date: '2027-06-12',
		theme: 'Economics of Governance',
		lectures: [
			{
				author: { first: 'Anja', last: 'Shortland', institution: 'King’s College London' },
				title: 'Insurance as Governance in Criminal Markets',
				abstract:
					'The insurance as governance literature studies how insurers shape behaviour, manage risks and exercise power augmenting or replacing state regulation. Trades between legal entities and the criminal underworld (e.g. kidnap / piracy / art recovery / ransomware) are interesting case studies. By developing expertise and protocols to guide the insured through these tricky transactions, collecting information about criminals’ trustworthiness and punishing breaches of (implicit) contracts insurance provides predictability in these markets. However, this also risks feeding the underlying criminal business models.'
			},
			{
				author: { first: 'Maria', last: 'Guadalupe', institution: 'INSEAD' },
				title: 'Matching, Selection and the Boundaries of the Firm: Where Are the Complementarities in Mergers?',
				abstract: ''
			}
		],
		workshops: [
			{
				author: {
					first: 'Ameet',
					last: 'Morjaria',
					institution: 'Imperial College London',
					website: 'https://sites.google.com/site/ameetmorjaria/ameet-morjaria',
					photo: 'ameet_morjaria.jpg'
				},
				title: 'Governance of Non-Integration – Empirics',
				abstract:
					'This session focuses on recent empirical work on cooperation between independent organizations in supply relationships, outsourcing arrangements, alliances, joint ventures, and broader forms of polycentric governance. The central frictions are contractual incompleteness and the absence of a central authority. A recurring theme across this work is that cooperation depends on the shadow of the future. When parties interact repeatedly, the prospect of losing future gains from trade gives them a reason to honor commitments today, even when those commitments cannot be formally enforced. We will examine how much cooperation independent parties can sustain and how outside options affect their incentives to cooperate. We will also consider how formal governance structures support cooperation and shape participation by allocating control rights, codifying rules, and coordinating enforcement. Finally, we will ask how coalitions shape collective outcomes as the number of parties grows and coordinating enforcement becomes a collective action problem in its own right.'
			},
			{
				author: {
					first: 'Emily',
					last: 'Sellars',
					institution: 'Yale University',
					website: 'https://emilysellars.com/',
					photo: 'emily_sellars.jpg'
				},
				title: 'State Building and Organizational Economics',
				abstract:
					'This talk will discuss the connection between the literatures on state building and organizational economics. Some interesting recent work in this field has applied insights from the economics of the firm to understand the timing, form, and political economy of state formation. The talk will cover some of the benefits and challenges with applying models and theory designed to understand firms to the problem of state building. I will highlight some important differences in how firms and states have been studied and some new exciting research directions in this field.'
			}
		]
	}
];

const log = (msg: string) => console.log(`${apply ? '' : '[dry run] '}${msg}`);

async function findOrCreateTheme(date: string, theme: string, lecwp: 'lectures' | 'workshops') {
	const day = new Date(`${date}T00:00:00Z`);
	const existing = await prisma.e_themes.findFirst({ where: { date_new: day, lecwp } });
	if (existing) {
		if (existing.theme !== theme) {
			log(`theme ${existing.id} ${date} ${lecwp}: rename "${existing.theme}" -> "${theme}"`);
			if (apply) await prisma.e_themes.update({ where: { id: existing.id }, data: { theme } });
		}
		return existing.id;
	}
	log(`theme ${date} ${lecwp} "${theme}": create`);
	if (!apply) return -1;
	const created = await prisma.e_themes.create({ data: { theme, lecwp, date_new: day } });
	// e_presentation.id_themes is an unsigned TINYINT: ids above 255 would be truncated
	if (created.id > 255) throw new Error(`e_themes id ${created.id} no longer fits e_presentation.id_themes (TINYINT)`);
	return created.id;
}

async function findOrCreateAuthor(a: Author) {
	const existing = await prisma.e_auteurs.findFirst({ where: { prenom: a.first, nom: a.last } });
	if (existing) {
		// Keep what is already recorded; only fill fields that are still empty
		const data: { home?: string; photo?: string; instit?: string } = {};
		if (!existing.home && a.website) data.home = a.website;
		if (!existing.photo && a.photo) data.photo = a.photo;
		if (!existing.instit && a.institution) data.instit = a.institution;
		if (Object.keys(data).length) {
			log(`author ${existing.id} ${a.first} ${a.last}: fill ${Object.keys(data).join(', ')}`);
			if (apply) await prisma.e_auteurs.update({ where: { id: existing.id }, data });
		}
		return existing.id;
	}
	log(`author ${a.first} ${a.last} (${a.institution}): create`);
	if (!apply) return -1;
	const created = await prisma.e_auteurs.create({
		data: { prenom: a.first, nom: a.last, instit: a.institution, home: a.website ?? '', photo: a.photo ?? '' }
	});
	return created.id;
}

async function editionThemeIds(): Promise<number[]> {
	const themes = await prisma.e_themes.findMany({
		where: { date_new: { gte: new Date('2027-01-01'), lt: new Date('2028-01-01') } },
		select: { id: true }
	});
	return themes.map((t) => t.id);
}

async function upsertTalk(talk: Talk, themeId: number, rang: number) {
	const authorId = await findOrCreateAuthor(talk.author);
	const name = `${talk.author.first} ${talk.author.last}`;
	if (themeId < 0 || authorId < 0) {
		log(`presentation ${name} #${rang} "${talk.title || '(title to be announced)'}": create`);
		return;
	}
	// Look in every 2027 theme, so a talk moved to another slot is moved, not duplicated
	const existing = await prisma.e_presentation.findFirst({
		where: { id_auteur: authorId, id_themes: { in: await editionThemeIds() } }
	});
	const data = { titre: talk.title, resume: talk.abstract, rang };
	if (existing) {
		// Never blank out a title or abstract entered since in the admin
		const update = {
			rang,
			id_themes: themeId,
			...(talk.title ? { titre: talk.title } : {}),
			...(talk.abstract ? { resume: talk.abstract } : {})
		};
		const moved = existing.id_themes !== themeId ? ` (moved from theme ${existing.id_themes} to ${themeId})` : '';
		log(`presentation ${existing.id} ${name}: update${moved}`);
		if (apply) await prisma.e_presentation.update({ where: { id: existing.id }, data: update });
		return;
	}
	log(`presentation ${name} #${rang} "${talk.title || '(title to be announced)'}": create`);
	if (apply) await prisma.e_presentation.create({ data: { ...data, id_auteur: authorId, id_themes: themeId, lien: '' } });
}

async function main() {
	const max = await prisma.e_themes.aggregate({ _max: { id: true } });
	console.log(`Highest e_themes id before import: ${max._max.id} (TINYINT limit 255)`);

	for (const day of program) {
		const lecturesTheme = await findOrCreateTheme(day.date, day.theme, 'lectures');
		// Workshop themes carry no name, as in previous years
		const workshopsTheme = await findOrCreateTheme(day.date, '', 'workshops');
		for (const [i, talk] of day.lectures.entries()) await upsertTalk(talk, lecturesTheme, i + 1);
		for (const [i, talk] of day.workshops.entries()) await upsertTalk(talk, workshopsTheme, i + 1);
	}
	if (!apply) console.log('\nDry run only. Re-run with --apply to write.');
}

main()
	.catch((e) => {
		console.error(e);
		process.exitCode = 1;
	})
	.finally(() => prisma.$disconnect());
