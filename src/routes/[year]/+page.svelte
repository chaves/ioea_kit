<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import EditionNav from '#lib/components/EditionNav.svelte';
	import SpeakerCard from '#lib/components/SpeakerCard.svelte';
	import { getConfig, staticConfig, isSessionOver, sessionIsoDate } from '#lib/config.js';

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
		'location': {
			'@type': 'Place',
			'name': venue.name,
			'address': {
				'@type': 'PostalAddress',
				'addressLocality': venue.place,
				'addressCountry': venue.countryCode
			}
		},
		'organizer': {
			'@type': 'EducationalOrganization',
			'name': 'Institutional and Organizational Economics Academy',
			'url': 'https://www.ioea.eu'
		}
	});
</script>

<SEO
	title="IOEA {year} - {sessionNumber}{sessionOrdinal} session"
	description="IOEA {year}, the {sessionNumber}{sessionOrdinal} session of the Institutional and Organizational Economics Academy, {appConfig.session.dateRange} {year} at the {venue.name}, {venue.country}."
	ogType="event"
	jsonLd={eventJsonLd}
/>

<PageHeader title="IOEA {year}" />
<EditionNav {year} />

<section class="section-space">
	<div class="container">
		<div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
			<div class="main-content min-w-0">
				<h2 class="mb-8 text-2xl font-semibold leading-snug text-primary">
					{sessionNumber}<sup class="text-[0.6em] leading-none">{sessionOrdinal}</sup> session of the Institutional and Organizational Economics Academy {appConfig.session.dateRange} {year} at the {venue.name} ({venue.country})
				</h2>

				{#if appConfig.callIsOpen}
					<div class="bg-gradient-to-br from-primary to-secondary rounded-2xl p-7 sm:p-8 mb-12 shadow-lg text-white">
						<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
							<div>
								<h3 class="m-0 mb-2 text-2xl font-bold text-white">Applications Now Open for IOEA {year}!</h3>
								<p class="m-0 text-white/95 leading-relaxed">
									As the number of available positions is limited, early submission of applications is strongly encouraged.
								</p>
							</div>
							<a
								href="/call"
								class="inline-flex flex-shrink-0 items-center justify-center gap-2 bg-white text-primary px-6 py-3.5 rounded-xl font-bold text-lg shadow-md hover:shadow-xl hover:text-primary-dark transition-all duration-200 no-underline"
							>
								<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
									<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
									<polyline points="14 2 14 8 20 8"></polyline>
									<line x1="16" y1="13" x2="8" y2="13"></line>
									<line x1="16" y1="17" x2="8" y2="17"></line>
								</svg>
								Submit Your Application
							</a>
						</div>
						{#if keyDates.length}
							<dl class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 mb-0">
								{#each keyDates as d (d.label)}
									<div class="bg-white/15 rounded-lg px-4 py-3">
										<dt class="text-xs font-bold uppercase tracking-wider text-white/85">{d.label}</dt>
										<dd class="m-0 mt-1 text-lg font-bold text-white">{d.value}</dd>
									</div>
								{/each}
							</dl>
						{/if}
						{#if deadlines.assessment && deadlines.application}
							<p class="mt-5 mb-0 text-sm font-bold text-white uppercase tracking-wide">
								Applications will be continuously assessed from {deadlines.assessment} until {deadlines.application}
							</p>
						{/if}
					</div>
				{:else}
					<div class="p-8 mb-12 bg-bg-alt rounded-xl border-l-8 border-border">
						{#if sessionOver}
							<p class="text-xl font-semibold text-text">
								IOEA {year} took place on {appConfig.session.fullDateRange} at the {venue.name}.
							</p>
							<p class="mt-3 text-base text-text">
								The call for applications for the next session will be announced on this website.
								<a href="/community/join">Join our mailing list</a> to be notified.
							</p>
						{:else}
							<p class="text-xl font-semibold text-text">
								The call for applications is currently closed.
							</p>
							<p class="mt-3 text-base text-text">
								<a href="/community/join">Join our mailing list</a> to be notified when it opens.
							</p>
							{#if keyDates.length}
								<dl class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 mb-0">
									{#each keyDates as d (d.label)}
										<div class="bg-white rounded-lg px-4 py-3 border border-border">
											<dt class="text-xs font-bold uppercase tracking-wider text-text-light">{d.label}</dt>
											<dd class="m-0 mt-1 text-lg font-bold text-primary">{d.value}</dd>
										</div>
									{/each}
								</dl>
							{/if}
						{/if}
					</div>
				{/if}

				{#if data.lecturers.length}
					<div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 mt-12 mb-6 border-b-2 border-secondary pb-2">
						<h3 class="m-0 text-2xl font-bold text-primary">Lecturers</h3>
						<a href="/{year}/lectures" class="text-sm font-semibold text-secondary-dark no-underline hover:underline">Lectures by day →</a>
					</div>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
						{#each data.lecturers as s (s.id)}
							<SpeakerCard href="/{year}/presentation/{s.id}" firstName={s.firstName} lastName={s.lastName} institution={s.institution} photo={s.photo} title={s.title} compact />
						{/each}
					</div>
				{/if}

				{#if data.workshopOrganizers.length}
					<div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 mt-12 mb-6 border-b-2 border-secondary pb-2">
						<h3 class="m-0 text-2xl font-bold text-primary">Workshop organizers</h3>
						<a href="/{year}/workshops" class="text-sm font-semibold text-secondary-dark no-underline hover:underline">Workshops by day →</a>
					</div>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
						{#each data.workshopOrganizers as s (s.id)}
							<SpeakerCard href="/{year}/presentation/{s.id}" firstName={s.firstName} lastName={s.lastName} institution={s.institution} photo={s.photo} title={s.title} compact />
						{/each}
					</div>
				{/if}

				<h3 class="mt-12 mb-6 text-2xl font-bold text-primary border-b-2 border-secondary pb-2">Director</h3>
				<p class="text-base sm:text-[1.05rem] leading-relaxed mb-8 text-text">
					<strong class="font-bold">Eric Brousseau</strong> (University Paris-Dauphine - PSL)
				</p>

				<h3 class="mt-12 mb-6 text-2xl font-bold text-primary border-b-2 border-secondary pb-2">About the Academy</h3>
				<p class="text-lg sm:text-[1.1rem] leading-relaxed mb-8 text-text font-medium">
					Using rigorous methodologies, Institutional and Organizational Economics focuses on the theoretical and empirical analysis of institutions, organizations and contracts, as well as on the conditions under which these arrangements emerge and evolve.
				</p>

				<h4 class="mt-10 mb-4 text-xl font-bold text-primary">Objectives</h4>
				<ul class="text-base sm:text-[1.05rem] leading-relaxed mb-8 pl-6 space-y-3">
					<li class="pl-2">To promote the use of appropriate methods to analyze governance, structures and dynamics of collectives and communities.</li>
					<li class="pl-2">To provide researchers with up to date synthesis on the evolutions of the research program.</li>
					<li class="pl-2">To develop networking and cooperation among researchers and among their institutions.</li>
				</ul>

				<h4 class="mt-10 mb-4 text-xl font-bold text-primary">Public</h4>
				<p class="text-base sm:text-[1.05rem] leading-relaxed mb-8 text-text">Ph.D. students, Post-docs and researchers, in Economics, Management, Political Science, Sociology, Law and other social sciences.</p>

				<h4 class="mt-10 mb-4 text-xl font-bold text-primary">Program</h4>
				<p class="text-base sm:text-[1.05rem] leading-relaxed mb-8 text-text">Formal lectures are given every morning. Each lecture is dedicated to the extensive presentation of the state of the art of the discipline on a specific applied or theoretical topic. Afternoons are dedicated to workshops devoted either to research questions or methodologies. Seminars, held in the second part of the afternoon, allow the participants to have their work discussed by recognized scholars in the field.</p>

				{#if !sessionOver}
					<h4 class="mt-10 mb-4 text-xl font-bold text-primary">Registrations</h4>
					<p class="text-base sm:text-[1.05rem] leading-relaxed mb-8 text-text">Attendants will be selected on the basis of their resume, and of a paper or of a presentation of their research program.</p>
				{/if}
			</div>

			<aside class="sticky top-[200px] self-start hidden lg:block">
				<Sidebar />
			</aside>
		</div>
	</div>
</section>
