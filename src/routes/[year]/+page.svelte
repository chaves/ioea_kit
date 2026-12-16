<script lang="ts">
	import { page } from '$app/state';
	import SEO from '#lib/components/SEO.svelte';
	import EditionNav from '#lib/components/EditionNav.svelte';
	import SpeakerCard from '#lib/components/SpeakerCard.svelte';
	import { getConfig, staticConfig, isSessionOver, sessionIsoDate, feeIncludes } from '#lib/config.js';
	import { venuePlace, organizationRef } from '#lib/seo.js';

	interface Speaker {
		id: number;
		firstName: string;
		lastName: string;
		institution: string;
		photo: string | null;
		title: string | null;
	}

	interface Props {
		data: {
			year: number;
			isCurrent: boolean;
			lecturers: Speaker[];
			workshopOrganizers: Speaker[];
		};
	}

	let { data }: Props = $props();
	const year = $derived(data.year);
	const appConfig = $derived(getConfig());

	const sessionNumber = $derived(appConfig.sessionNumber);
	const venue = $derived(appConfig.venue);
	const deadlines = $derived(appConfig.deadlines);

	// Calculate ordinal suffix (1st, 2nd, 3rd, 4th, etc.)
	function getOrdinal(num: number): string {
		const lastDigit = num % 10;
		const lastTwoDigits = num % 100;

		// Handle special cases: 11th, 12th, 13th (not 11st, 12nd, 13rd)
		if (lastTwoDigits >= 11 && lastTwoDigits <= 13) {
			return 'th';
		}

		// Handle regular cases
		if (lastDigit === 1) return 'st';
		if (lastDigit === 2) return 'nd';
		if (lastDigit === 3) return 'rd';
		return 'th';
	}

	const sessionOrdinal = $derived(getOrdinal(sessionNumber));
	const sessionOver = isSessionOver();

	const venueImg = (name: string) => `/images/venue/${year}/${name}`;
	const programHref = $derived(
		page.data.programPDFExists ? `/pdf/${appConfig.program.pdfName}?v=${__BUILD_ID__}` : `/${year}/lectures`
	);
	// Top border of each date card, in the logo colours
	const dateAccents = ['border-t-primary', 'border-t-secondary', 'border-t-[#4fb161]'];

	// Key dates of the call, shown next to the application button
	const keyDates = $derived(
		[
			{ label: 'Application deadline', value: deadlines.application },
			{ label: 'Notification of acceptance', value: deadlines.notification },
			{ label: 'Registration and paper upload', value: deadlines.registration }
		].filter((d) => d.value)
	);

	const eventJsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'Event',
		'name': `IOEA ${year} - ${sessionNumber}${sessionOrdinal} session`,
		'description': `The ${sessionNumber}${sessionOrdinal} session of the Institutional and Organizational Economics Academy, ${appConfig.session.dateRange} ${year} at the ${venue.name}, ${venue.country}.`,
		'startDate': sessionIsoDate(appConfig.session.startDate),
		'endDate': sessionIsoDate(appConfig.session.endDate),
		'eventStatus': 'https://schema.org/EventScheduled',
		'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
		'location': venuePlace(year),
		'image': [`${page.url.origin}/og-image.jpg`],
		'url': `${page.url.origin}/${year}`,
		'organizer': organizationRef(page.url.origin),
		'audience': { '@type': 'EducationalAudience', 'audienceType': 'Ph.D. students, post-docs and young researchers' },
		'performer': [...data.lecturers, ...data.workshopOrganizers].map((s) => ({
			'@type': 'Person',
			'name': `${s.firstName} ${s.lastName}`,
			...(s.institution ? { 'affiliation': { '@type': 'Organization', 'name': s.institution } } : {})
		})),
		...(appConfig.callIsOpen
			? { 'offers': { '@type': 'Offer', 'url': `${page.url.origin}/call`, 'availability': 'https://schema.org/InStock', 'category': 'Application' } }
			: {})
	});
</script>

<SEO
	title="IOEA {year} Summer School, {appConfig.session.dateRange}, {venue.name}"
	description="The {sessionNumber}{sessionOrdinal} IOEA summer school for Ph.D. students and young researchers in institutional and organizational economics: {appConfig.session.dateRange} {year}, {venue.name}, {venue.country}."
	jsonLd={eventJsonLd}
/>

<section
	class="edition-hero relative text-white"
	style="--hero: url('{venueImg(venue.heroImage)}.webp')"
>
	<div class="container py-14 sm:py-16">
		<div class="max-w-[640px]">
			<p class="m-0 mb-3 text-[0.8rem] font-bold uppercase tracking-[0.08em] text-[#cfe8e9]">
				{sessionNumber}<sup class="text-[0.7em]">{sessionOrdinal}</sup> session · {appConfig.session.dateRange} {year}
			</p>
			<h1 class="m-0 mb-4 font-serif text-[2.1rem] sm:text-[2.9rem] font-bold leading-[1.08] text-white">IOEA {year} at the {venue.name}</h1>
			<p class="m-0 mb-7 text-lg sm:text-[1.2rem] leading-relaxed text-[#ece6f3]">
				A summer school for Ph.D. students and young researchers: lectures, workshops and seminars with leading scholars of institutional and organizational economics, in {venue.place}, {venue.country}.
			</p>
			<div class="flex flex-wrap gap-3">
				{#if appConfig.callIsOpen}
					<a href="/call" class="inline-flex items-center min-h-12 px-6 rounded-[10px] bg-secondary text-white font-bold no-underline hover:bg-secondary-dark hover:text-white transition-colors">Submit your application</a>
				{/if}
				<a href={programHref} target={page.data.programPDFExists ? '_blank' : undefined} class="inline-flex items-center min-h-12 px-6 rounded-[10px] border-[1.5px] border-white text-white font-semibold no-underline hover:bg-white hover:text-primary transition-colors">See the programme</a>
			</div>
		</div>
	</div>
	{#if venue.photoCredit}
		<p class="absolute right-3 bottom-2 m-0 px-2 py-0.5 rounded bg-black/45 text-[0.8rem] text-white">Photo: {venue.photoCredit}</p>
	{/if}
</section>
<EditionNav {year} />

<section class="section-space">
	<div class="container max-w-6xl">
		{#if sessionOver}
			<div class="p-8 mb-12 bg-bg-alt rounded-lg border border-border">
				<p class="m-0 text-xl font-semibold text-text">IOEA {year} took place on {appConfig.session.fullDateRange} at the {venue.name}.</p>
				<p class="m-0 mt-3 text-base text-text">
					The call for applications for the next session will be announced on this website.
					<a href="/community/join">Join our mailing list</a> to be notified.
				</p>
			</div>
		{:else}
			{#if !appConfig.callIsOpen}
				<div class="p-6 mb-6 bg-bg-alt rounded-lg border border-border">
					<p class="m-0 text-lg font-semibold text-text">The call for applications is currently closed.</p>
					<p class="m-0 mt-2 text-base text-text"><a href="/community/join">Join our mailing list</a> to be notified when it opens.</p>
				</div>
			{/if}
			{#if keyDates.length}
				<dl class="grid grid-cols-1 sm:grid-cols-3 gap-4 m-0 mb-4">
					{#each keyDates as d, i (d.label)}
						<div class="bg-white rounded-lg border border-border border-t-4 {dateAccents[i]} px-5 py-4">
							<dt class="text-[0.8rem] font-bold uppercase tracking-wider text-text-light">{d.label}</dt>
							<dd class="m-0 mt-1 font-serif text-2xl font-bold text-primary">{d.value}</dd>
							{#if i === 0 && appConfig.callIsOpen}
								<dd class="m-0 mt-0.5 text-sm font-semibold text-[#b4235a]">Early application recommended</dd>
							{/if}
						</div>
					{/each}
				</dl>
			{/if}
			{#if appConfig.callIsOpen && deadlines.assessment && deadlines.application}
				<p class="m-0 text-sm font-semibold text-text-light">Applications are continuously assessed from {deadlines.assessment} until {deadlines.application}.</p>
			{/if}
			{#if year === appConfig.currentYear}
				<div class="mt-6 px-5 py-4 bg-bg-alt rounded-lg border border-border text-base leading-relaxed">
					<p class="m-0">
						<strong class="text-primary">{appConfig.session.duration[0].toUpperCase() + appConfig.session.duration.slice(1)}, {appConfig.session.fullDateRange}</strong>:
						{appConfig.session.firstSession}, so participants arrive the day before.
					</p>
					{#if appConfig.prices.registration}
						<p class="m-0 mt-1">
							<strong class="text-primary">Registration fee: {appConfig.prices.registration}</strong>,
							{feeIncludes()}. <a href="/{year}/informations">Practical information</a>
						</p>
					{/if}
				</div>
			{/if}
		{/if}

		{#if data.lecturers.length}
			<div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 mt-12 mb-6 border-b border-border pb-2">
				<h2 class="m-0 text-[1.9rem] font-bold text-primary">Lecturers</h2>
				<a href="/{year}/lectures" class="text-[0.95rem] font-semibold text-primary no-underline hover:underline">Lectures by day →</a>
			</div>
			<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
				{#each data.lecturers as s (s.id)}
					<SpeakerCard href="/{year}/presentation/{s.id}" firstName={s.firstName} lastName={s.lastName} institution={s.institution} photo={s.photo} title={s.title} portrait />
				{/each}
			</div>
		{/if}

		{#if data.workshopOrganizers.length}
			<div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 mt-14 mb-6 border-b border-border pb-2">
				<h2 class="m-0 text-[1.9rem] font-bold text-primary">Workshop organizers</h2>
				<a href="/{year}/workshops" class="text-[0.95rem] font-semibold text-primary no-underline hover:underline">Workshops by day →</a>
			</div>
			<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
				{#each data.workshopOrganizers as s (s.id)}
					<SpeakerCard href="/{year}/presentation/{s.id}" firstName={s.firstName} lastName={s.lastName} institution={s.institution} photo={s.photo} title={s.title} portrait />
				{/each}
			</div>
		{/if}

		<div class="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-10 items-center mt-16">
			<div>
				<h2 class="m-0 mb-4 text-[1.9rem] font-bold text-primary">About the Academy</h2>
				<p class="m-0 mb-4 text-lg leading-relaxed text-text">
					Using rigorous methodologies, Institutional and Organizational Economics focuses on the theoretical and empirical analysis of institutions, organizations and contracts, as well as on the conditions under which these arrangements emerge and evolve.
				</p>
				{#if Number(year) >= 2027}
					<!-- From 2027 IOEA is led by four co-directors, as on /community/organizers -->
					<p class="m-0 text-base text-text-light"><strong class="text-text">Co-Directors:</strong> Eric Brousseau (University Paris-Dauphine - PSL), Simon Porcher (University Paris-Dauphine - PSL), Jens Prüfer (Tilburg University) and Giorgio Zanarone (HEC Lausanne, University of Lausanne)</p>
				{:else}
					<p class="m-0 text-base text-text-light"><strong class="text-text">Director:</strong> Eric Brousseau (University Paris-Dauphine - PSL)</p>
				{/if}
			</div>
			<figure class="m-0">
				<picture>
					<source srcset="{venueImg(venue.aboutImage)}.webp" type="image/webp" />
					<img src="{venueImg(venue.aboutImage)}.jpg" alt="The main building of the {venue.name}" loading="lazy" class="block w-full aspect-[4/3] object-cover rounded-lg" />
				</picture>
				{#if venue.photoCredit}
					<figcaption class="mt-2 text-sm text-text-light">{venue.name}. Photo: {venue.photoCredit}</figcaption>
				{/if}
			</figure>
		</div>

		<div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2 mt-10">
			<div>
				<h3 class="mt-6 mb-3 text-xl font-bold text-primary">Objectives</h3>
				<ul class="text-base leading-relaxed m-0 pl-5 space-y-2">
					<li>To promote the use of appropriate methods to analyze governance, structures and dynamics of collectives and communities.</li>
					<li>To provide researchers with up to date synthesis on the evolutions of the research program.</li>
					<li>To develop networking and cooperation among researchers and among their institutions.</li>
				</ul>
			</div>
			<div>
				<h3 class="mt-6 mb-3 text-xl font-bold text-primary">Program</h3>
				<p class="m-0 text-base leading-relaxed text-text">Formal lectures are given every morning. Each lecture is dedicated to the extensive presentation of the state of the art of the discipline on a specific applied or theoretical topic. In the afternoon, workshops led by invited scholars present either a research question or a methodology. The seminars are something else: there, in small groups, the participants present their own paper or research project and have it discussed by seminar chairs and recognized scholars in the field.</p>
			</div>
			<div>
				<h3 class="mt-6 mb-3 text-xl font-bold text-primary">Public</h3>
				<p class="m-0 text-base leading-relaxed text-text">Ph.D. students, Post-docs and researchers, in Economics, Management, Political Science, Sociology, Law and other social sciences.</p>
			</div>
			{#if !sessionOver}
				<div>
					<h3 class="mt-6 mb-3 text-xl font-bold text-primary">Registrations</h3>
					<p class="m-0 text-base leading-relaxed text-text">Participants are selected on the basis of their CV and of a paper (even a work in progress) or a presentation of their research project.</p>
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.edition-hero {
		background-image:
			linear-gradient(90deg, rgba(45, 34, 62, 0.92) 0%, rgba(45, 34, 62, 0.75) 45%, rgba(45, 34, 62, 0.2) 100%),
			var(--hero);
		background-size: cover;
		background-position: center 60%;
	}
	@media (max-width: 640px) {
		.edition-hero {
			background-image: linear-gradient(rgba(45, 34, 62, 0.85), rgba(45, 34, 62, 0.85)), var(--hero);
		}
	}
</style>
