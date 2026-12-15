<script lang="ts">
	import { staticConfig, getConfig, isSessionOver } from '#lib/config.js';
	import SEO from '#lib/components/SEO.svelte';
	import NewsCard from '#lib/components/NewsCard.svelte';
	import type { PageData } from './$types';

	type TestimonialCard =
		| { type: 'text'; name: string; position: string; institution: string; quote: string; photo: string; website?: string | null }
		| { type: 'video'; name: string; institution: string; videoId: string };

	let { data }: { data: PageData } = $props();

	const currentYear = $derived(data.currentYear);
	const randomTestimonials = $derived(data.testimonials);
	const randomVideoTestimonials = $derived(data.videoTestimonials);

	// Get config
	const appConfig = $derived(getConfig());
	const sessionDates = $derived(appConfig.session.fullDateRange);
	const sessionOver = isSessionOver();

	// Get session number from config
	const sessionNumber = $derived(appConfig.sessionNumber);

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

	const aboutLinks = [
		{ href: '/project', label: 'Goals of the IOEA' },
		{ href: '/project/research', label: 'Research areas' },
		{ href: '/community/faculty', label: 'The faculty' },
		{ href: '/archives', label: 'Past editions' },
		{ href: '/community/alumni', label: 'Alumni' },
		{ href: 'https://www.learnioe.org/', label: 'Learn IOE video lectures', external: true }
	];

	const combinedTestimonials = $derived<TestimonialCard[]>([
		...randomTestimonials.map<TestimonialCard>((t) => ({
			type: 'text' as const,
			name: t.name,
			position: t.position,
			institution: t.institution,
			quote: t.quote,
			photo: t.photo,
			website: t.website
		})),
		...randomVideoTestimonials.map<TestimonialCard>((v) => ({
			type: 'video' as const,
			name: v.name,
			institution: v.institution,
			videoId: v.id
		}))
	]);

	// Track which videos have been loaded (iframe shown)
	let loadedVideos = $state(new Set<string>());
	let mainVideoLoaded = $state(false);
	// Screenshots of www.learnioe.org (static/learnioe), each opening the page it shows
	const learnShots = [
		{ src: '/learnioe/learnioe-home.webp', href: 'https://www.learnioe.org/', alt: 'Learn IOE home page: free video lectures in institutional and organizational economics' },
		{ src: '/learnioe/learnioe-topics.webp', href: 'https://www.learnioe.org/topics', alt: 'Learn IOE topics: governance regimes, organizations, institutions, political dynamics' },
		{ src: '/learnioe/learnioe-video.webp', href: 'https://www.learnioe.org/videos', alt: 'A Learn IOE lecture page, with the video and the lecturer' }
	];

	const mainVideoId = 'igkwXFJLjWk';

	// Track which testimonials are expanded
	let expandedQuotes = $state(new Set<number>());
	const maxQuoteLength = 150;

	function toggleQuote(index: number) {
		if (expandedQuotes.has(index)) {
			expandedQuotes.delete(index);
		} else {
			expandedQuotes.add(index);
		}
		expandedQuotes = new Set(expandedQuotes);
	}

	function getTruncatedQuote(quote: string, index: number): string {
		if (expandedQuotes.has(index) || quote.length <= maxQuoteLength) {
			return quote;
		}
		return quote.substring(0, maxQuoteLength) + '...';
	}

	function loadVideo(videoId: string) {
		loadedVideos.add(videoId);
		loadedVideos = new Set(loadedVideos); // Trigger reactivity by creating new Set
	}

	function loadMainVideo() {
		mainVideoLoaded = true;
	}

	function getThumbnailUrl(videoId: string): string {
		// Use maxresdefault for best quality, fallback to hqdefault
		return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
	}
</script>

<SEO
	title="IOEA: Summer School in Institutional & Organizational Economics"
	description="Summer school for Ph.D. students and young researchers in institutional and organizational economics. IOEA {currentYear}: {sessionDates}, {appConfig.venue.name}, {appConfig.venue.country}."
/>

<section class="home-hero relative text-white" style="--hero: url('/images/venue/{currentYear}/{appConfig.venue.heroImage}.webp')">
	<div class="container py-14 sm:py-[4.5rem]">
		<p class="m-0 mb-3 text-[0.8rem] font-bold uppercase tracking-[0.09em] text-[#cfe8e9]">
			{sessionNumber}<sup class="text-[0.7em]">{sessionOrdinal}</sup> session · {appConfig.session.dateRange} {currentYear}
		</p>
		<h1 class="m-0 mb-4 text-[2.1rem] sm:text-[2.4rem] leading-[1.12] font-semibold text-white xl:whitespace-nowrap">Institutional and Organizational Economics Academy</h1>
		<p class="m-0 mb-7 max-w-[60ch] text-lg sm:text-[1.2rem] leading-relaxed text-[#ece6f3]">
			A summer school for Ph.D. students and young researchers. IOEA {currentYear} {sessionOver ? 'was held' : 'takes place'} on {sessionDates} at the {appConfig.venue.name}, {appConfig.venue.country}.{appConfig.callIsOpen && appConfig.deadlines.application ? ` Applications are open until ${appConfig.deadlines.application}.` : ''}
		</p>
		<div class="flex flex-wrap gap-3">
			{#if appConfig.callIsOpen}
				<a href="/call" class="btn btn-secondary no-underline">Apply now</a>
			{:else}
				<a href="/community/join" class="btn btn-secondary no-underline">Join our mailing list</a>
			{/if}
			<a href="/{currentYear}" class="btn no-underline border-[1.5px] border-solid border-white text-white bg-transparent hover:bg-white hover:text-primary">Discover IOEA {currentYear}</a>
		</div>
	</div>
	{#if appConfig.venue.photoCredit}
		<p class="absolute right-3 bottom-2 m-0 px-2 py-0.5 rounded bg-black/45 text-[0.8rem] text-white">Photo: {appConfig.venue.photoCredit}</p>
	{/if}
</section>

<!-- Latest News: full width right under the hero, like SIOE. The layout follows
     the number of articles so a single one never sits alone in an empty grid. -->
{#if data.recentNews.length > 0}
	<section class="pt-12 pb-4" aria-labelledby="latest-news">
		<div class="container">
			<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 mb-5">
				<h2 id="latest-news" class="m-0">Latest news</h2>
				<a href="/news" class="font-semibold">All news →</a>
			</div>
			<NewsCard article={data.recentNews[0]} headingLevel="h3" featured eager />
		</div>
	</section>
{/if}

<!-- About: a short lead beside the video. The full presentation lives on
     /project, so the news above stay within the first screen. -->
<section class="section-space">
	<div class="container">
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
			<div>
				<h2 class="mb-5">About the IOEA</h2>
				<p class="mb-6 text-lg leading-relaxed">
					In more than twenty years of existence, the <strong class="font-semibold text-primary">Institutional and Organizational Economics Academy</strong>
					has become one of the most prominent summer schools in research on institutions, organizations and contracts.
					Every year, internationally recognized scholars and young researchers meet
					for lectures, workshops on a research question or a method, and seminars where
					participants present their own research.
				</p>
				<ul class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 p-0 m-0 list-none">
					{#each aboutLinks as link (link.href)}
						<li class="border-b border-border">
							<a
								href={link.href}
								class="flex justify-between items-center py-2.5 font-semibold text-primary hover:text-secondary"
								{...link.external ? { target: '_blank', rel: 'noopener' } : {}}
							>
								{link.label}<span aria-hidden="true">→</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
			<div>
				<div class="relative pb-[56.25%] h-0 overflow-hidden rounded-lg bg-black">
					{#if mainVideoLoaded}
						<iframe
							width="560"
							height="315"
							src="https://www.youtube-nocookie.com/embed/{mainVideoId}?autoplay=1"
							title="IOEA Presentation"
							frameborder="0"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
							allowfullscreen
							class="absolute top-0 left-0 w-full h-full"
						></iframe>
					{:else}
						<button
							type="button"
							class="flex absolute top-0 left-0 justify-center items-center p-0 w-full h-full bg-transparent border-0 transition-opacity duration-200 cursor-pointer hover:opacity-90"
							onclick={loadMainVideo}
							aria-label="Play IOEA Presentation"
						>
							<img
								src={getThumbnailUrl(mainVideoId)}
								alt="IOEA Presentation"
								loading="lazy"
								class="object-cover absolute top-0 left-0 w-full h-full"
								onerror={(e) => {
									// Fallback to hqdefault if maxresdefault doesn't exist
									const img = e.currentTarget as HTMLImageElement;
									img.src = `https://img.youtube.com/vi/${mainVideoId}/hqdefault.jpg`;
								}}
							/>
							<span class="relative z-10 grid place-items-center w-14 h-14 rounded-full bg-white/95" aria-hidden="true">
								<svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#5d4a78" /></svg>
							</span>
						</button>
					{/if}
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Voices: full width, so the lower half of the page no longer leaves the
     sidebar column empty -->
<section class="section-space border-t border-border">
	<div class="container">
		<h2 class="mb-6">Faculty and participants on the IOEA</h2>
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each combinedTestimonials as item}
				{#if item.type === 'video'}
					<div class="flex flex-col gap-3">
						<div class="relative pb-[56.25%] h-0 overflow-hidden rounded-lg bg-black">
							{#if loadedVideos.has(item.videoId)}
								<iframe
									src={`https://www.youtube-nocookie.com/embed/${item.videoId}?autoplay=1`}
									title={`${item.name} - ${item.institution}`}
									frameborder="0"
									allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
									allowfullscreen
									class="absolute top-0 left-0 w-full h-full"
								></iframe>
							{:else}
								<button
									type="button"
									class="flex absolute top-0 left-0 justify-center items-center p-0 w-full h-full bg-transparent border-0 transition-opacity duration-200 cursor-pointer hover:opacity-90"
									onclick={() => loadVideo(item.videoId)}
									aria-label="Play {item.name}"
								>
									<img
										src={getThumbnailUrl(item.videoId)}
										alt="{item.name}"
										loading="lazy"
										class="object-cover absolute top-0 left-0 w-full h-full"
										onerror={(e) => {
											const img = e.currentTarget as HTMLImageElement;
											img.src = `https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`;
										}}
									/>
									<span class="relative z-10 grid place-items-center w-14 h-14 rounded-full bg-white/95" aria-hidden="true">
								<svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#5d4a78" /></svg>
							</span>
								</button>
							{/if}
						</div>
						<div class="flex-1">
							<div class="flex flex-col gap-1">
								<strong class="font-semibold text-text">{item.name}</strong>
								<span class="text-[0.9375rem] text-text-light">{item.institution}</span>
							</div>
						</div>
					</div>
				{/if}
			{/each}
			{#each [{ id: 'aKZikF2fXxQ', year: 2026 }, { id: 'avcC11fXzlA', year: 2025 }] as vid}
				<div class="flex flex-col gap-3">
					<div class="relative pb-[56.25%] h-0 overflow-hidden rounded-lg bg-black">
						{#if loadedVideos.has(vid.id)}
							<iframe
								src="https://www.youtube-nocookie.com/embed/{vid.id}?autoplay=1"
								title="IOEA {vid.year} - Participants' impressions"
								frameborder="0"
								allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
								allowfullscreen
								class="absolute top-0 left-0 w-full h-full"
							></iframe>
						{:else}
							<button
								type="button"
								class="flex absolute top-0 left-0 justify-center items-center p-0 w-full h-full bg-transparent border-0 transition-opacity duration-200 cursor-pointer hover:opacity-90"
								onclick={() => loadVideo(vid.id)}
								aria-label="Play IOEA {vid.year} - Participants' impressions"
							>
								<img
									src={getThumbnailUrl(vid.id)}
									alt="IOEA {vid.year} - Participants' impressions"
									loading="lazy"
									class="object-cover absolute top-0 left-0 w-full h-full"
									onerror={(e) => {
										const img = e.currentTarget as HTMLImageElement;
										img.src = `https://img.youtube.com/vi/${vid.id}/hqdefault.jpg`;
									}}
								/>
								<span class="relative z-10 grid place-items-center w-14 h-14 rounded-full bg-white/95" aria-hidden="true">
								<svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#5d4a78" /></svg>
							</span>
							</button>
						{/if}
					</div>
					<div class="flex-1">
						<div class="flex flex-col gap-1">
							<strong class="font-semibold text-text">Participants</strong>
							<span class="text-[0.9375rem] text-text-light">IOEA {vid.year}</span>
						</div>
					</div>
				</div>
			{/each}
		</div>
		<div class="mt-8 text-center">
			<a href="/videos" class="btn btn-outline no-underline">Watch more videos →</a>
		</div>

		<h2 class="mt-16 mb-6">What alumni and faculty say</h2>
		<div class="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6 mb-6">
			{#each combinedTestimonials as item, index}
				{#if item.type === 'text'}
					<figure class="flex gap-5 m-0 pt-6 border-t border-border">
						<div class="overflow-hidden flex-shrink-0 w-16 h-16 rounded-full">
							<img
								src={item.photo}
								alt={item.name}
								class="object-cover w-full h-full"
								onerror={(e) => {
									const img = e.currentTarget as HTMLImageElement;
									img.src = '/images/placeholder-person.jpg';
								}}
							/>
						</div>
						<div class="flex-1">
							<blockquote class="font-serif text-primary-dark mb-2 m-0 p-0 text-[1.15rem] leading-relaxed">
								“{getTruncatedQuote(item.quote, index)}”
							</blockquote>
							{#if item.quote.length > maxQuoteLength}
								<button
									type="button"
									class="p-0 mb-3 text-sm font-semibold underline bg-transparent border-0 cursor-pointer text-primary hover:text-primary-dark"
									onclick={() => toggleQuote(index)}
								>
									{expandedQuotes.has(index) ? 'Read less' : 'Read more'}
								</button>
							{/if}
							<div class="flex flex-col gap-1">
								<strong class="font-semibold text-text">
									{#if item.website}
										<a href={item.website} target="_blank" rel="noopener" class="font-semibold text-primary hover:text-secondary">
											{item.name}
										</a>
									{:else}
										{item.name}
									{/if}
								</strong>
								<span class="text-sm text-text-light">{item.position}</span>
								<span class="text-sm text-text-light">{item.institution}</span>
							</div>
						</div>
					</figure>
				{/if}
			{/each}
		</div>
		<div class="mt-8 text-center">
			<a href="/community/testimonials" class="btn btn-outline no-underline">Read more testimonials →</a>
		</div>
	</div>
</section>

<!-- Learn IOE: the free video lectures of the IOE network, shown with its
     own logo and screenshots of the site (captured December 2026) -->
<section class="section-space bg-bg-alt border-t border-border" aria-labelledby="learn-ioe">
	<div class="container">
		<div class="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-14 items-center">
			<div>
				<a href="https://www.learnioe.org/" target="_blank" rel="noopener" class="inline-block mb-6 no-underline">
					<img src="/learnioe/logo.svg" alt="Learn IOE" width="438" height="81" class="block h-12 w-auto" />
					<span class="sr-only"> (opens in a new tab)</span>
				</a>
				<p class="m-0 mb-2 text-[0.8rem] font-bold uppercase tracking-[0.09em] text-secondary-dark">Free video lectures</p>
				<h2 id="learn-ioe" class="mb-4">Learn institutional and organizational economics online</h2>
				<p class="mb-6 text-lg leading-relaxed">
					Short lectures by leading scholars on how institutions, organizations and governance shape economic life,
					grouped by topic and keyword so they can be watched in any order or used in class.
					Learn IOE is coordinated by the Governance and Regulation Chair at Université Paris-Dauphine - PSL.
				</p>
				<div class="flex flex-wrap gap-3">
					<a href="https://www.learnioe.org/videos" target="_blank" rel="noopener" class="btn btn-secondary no-underline">Browse the lectures<span class="sr-only"> (opens in a new tab)</span></a>
					<a href="https://www.learnioe.org/topics" target="_blank" rel="noopener" class="btn btn-outline no-underline">Explore the topics<span class="sr-only"> (opens in a new tab)</span></a>
				</div>
			</div>
			<div class="grid grid-cols-2 gap-4">
				{#each learnShots as shot, i (shot.src)}
					<a
						href={shot.href}
						target="_blank"
						rel="noopener"
						class="block overflow-hidden rounded-lg border border-border bg-white no-underline transition-colors hover:border-primary-light {i === 0 ? 'col-span-2' : ''}"
					>
						<img src={shot.src} alt={shot.alt} width="1280" height="720" loading="lazy" class="block w-full h-auto" />
						<span class="sr-only"> (opens in a new tab)</span>
					</a>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.home-hero {
		background-image:
			linear-gradient(90deg, rgba(45, 34, 62, 0.92) 0%, rgba(45, 34, 62, 0.74) 50%, rgba(45, 34, 62, 0.25) 100%),
			var(--hero);
		background-color: #3f3352;
		background-size: cover;
		background-position: center 60%;
	}
	@media (max-width: 640px) {
		.home-hero {
			background-image: linear-gradient(rgba(45, 34, 62, 0.86), rgba(45, 34, 62, 0.86)), var(--hero);
		}
	}
</style>
