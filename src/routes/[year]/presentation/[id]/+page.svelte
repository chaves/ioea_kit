<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';
	import EditionNav from '#lib/components/EditionNav.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { page } from '$app/state';
	import { venueLabel, getConfig } from '#lib/config.js';
	import { clip, venuePhrase, venuePlace, organizationRef, isoDay } from '#lib/seo.js';
	import { marked } from 'marked';

	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const typeLabel = $derived(data.presentation.type === 'lectures' ? 'Lecture' : 'Workshop');
	const backUrl = $derived(`/${data.year}/${data.presentation.type}`);

	// Get file extension from link to determine icon type
	function getFileExtension(link: string | null): 'pdf' | 'pptx' | null {
		if (!link) return null;
		const lowerLink = link.toLowerCase();
		if (lowerLink.endsWith('.pdf')) return 'pdf';
		if (lowerLink.endsWith('.pptx') || lowerLink.endsWith('.ppt')) return 'pptx';
		return null;
	}

	const fileExtension = $derived(getFileExtension(data.presentation.link));

	const abstractHtml = $derived(
		data.presentation.abstract ? (marked.parse(data.presentation.abstract) as string) : ''
	);

	const authorName = $derived(`${data.presentation.author.firstName} ${data.presentation.author.lastName}`);
	// The year keeps titles unique when a lecture is given in several sessions
	// and stays near 65 characters: the talk title is cut first
	const seoTitle = $derived.by(() => {
		const suffix = ` - ${authorName} (IOEA ${data.year})`;
		if (!data.presentation.title) return `${typeLabel} by ${authorName} (IOEA ${data.year})`;
		return `${clip(data.presentation.title, Math.max(30, 68 - suffix.length))}${suffix}`;
	});

	// Plain-text abstract for the meta description; placeholders ("&nbsp;", "will be added soon") fall back to a generic sentence
	function plainAbstract(abstract: string | null): string {
		if (!abstract) return '';
		const text = abstract
			.replace(/<[^>]*>/g, ' ')
			.replace(/&nbsp;/g, ' ')
			.replace(/[#*_`>]/g, '')
			.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
			.replace(/\s+/g, ' ')
			.trim();
		if (text.length < 60 || /will be added soon/i.test(text)) return '';
		return text.length <= 160 ? text : `${text.slice(0, 157).replace(/\s+\S*$/, '')}...`;
	}
	const seoDescription = $derived(
		plainAbstract(data.presentation.abstract) ||
			`${typeLabel}${data.presentation.title ? ` "${data.presentation.title}"` : ''} by ${authorName} at the IOEA ${data.year} summer school ${venuePhrase(venueLabel(data.year))}.`
	);

	// A lecture or workshop is a session of the year's summer school
	const presentationJsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'EducationEvent',
		'name': data.presentation.title || `${typeLabel} by ${authorName}`,
		'url': `${page.url.origin}${page.url.pathname}`,
		...(isoDay(data.presentation.date) ? { 'startDate': isoDay(data.presentation.date) } : {}),
		...(seoDescription ? { 'description': seoDescription } : {}),
		'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
		'eventStatus': 'https://schema.org/EventScheduled',
		'location': venuePlace(data.year, getConfig().venue),
		'organizer': organizationRef(page.url.origin),
		'performer': {
			'@type': 'Person',
			'name': authorName,
			...(data.presentation.author.institution ? { 'affiliation': { '@type': 'Organization', 'name': data.presentation.author.institution } } : {}),
			...(data.presentation.author.website ? { 'url': data.presentation.author.website } : {}),
			...(data.presentation.author.photo ? { 'image': `${page.url.origin}/images/lec/${data.presentation.author.photo}` } : {})
		},
		'superEvent': { '@type': 'Event', 'name': `IOEA ${data.year}`, 'url': `${page.url.origin}/${data.year}` }
	});
</script>

<SEO
	title={seoTitle}
	description={seoDescription}
	ogType="article"
	ogImage={data.presentation.author.photo ? `/images/lec/${data.presentation.author.photo}` : undefined}
	twitterCard={data.presentation.author.photo ? 'summary' : 'summary_large_image'}
	jsonLd={presentationJsonLd}
/>

<PageHeader title="{typeLabel} - IOEA {data.year}" />
<EditionNav year={data.year} current={backUrl} />

<section class="section-space">
	<div class="container">
		<article class="max-w-3xl">
			<p class="m-0 mb-3 text-[0.8rem] font-bold uppercase tracking-[0.09em] text-secondary-dark">
				{#if data.presentation.theme}{data.presentation.theme}{/if}{#if data.presentation.theme && data.presentation.date}<span aria-hidden="true">{' · '}</span>{/if}{#if data.presentation.date}{new Date(data.presentation.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}{/if}
			</p>

			{#if data.presentation.title}
				<h2 class="m-0 mb-6 text-[1.75rem] sm:text-[2.1rem] leading-[1.2] font-semibold text-primary-dark">{data.presentation.title}</h2>
			{:else}
				<h2 class="m-0 mb-6 text-[1.75rem] italic font-normal text-text-muted">Title to be announced</h2>
			{/if}

			<div class="flex items-center gap-6 py-6 border-y border-border">
				{#if data.presentation.author.photo}
					<img
						src={`/images/lec/${data.presentation.author.photo}`}
						alt=""
						class="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover flex-shrink-0"
						onerror={(e) => {
							(e.currentTarget as HTMLImageElement).style.display = 'none';
						}}
					/>
				{/if}
				<div>
					<p class="m-0 font-serif text-[1.5rem] sm:text-[1.75rem] font-semibold leading-snug text-text">
						{#if data.presentation.author.website}
							<a href={data.presentation.author.website} target="_blank" rel="noopener" class="text-text underline decoration-1 decoration-border underline-offset-4 hover:text-primary hover:decoration-primary">{authorName}</a>
						{:else}
							{authorName}
						{/if}
					</p>
					{#if data.presentation.author.institution}
						<p class="m-0 mt-1 text-lg text-text-light">{data.presentation.author.institution}</p>
					{/if}
					{#if data.presentation.author.website}
						<a
							href={data.presentation.author.website}
							target="_blank"
							rel="noopener"
							class="inline-flex items-center gap-1 mt-2 text-base font-semibold text-secondary-dark no-underline hover:underline"
						>
							Website
							<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M7 17 17 7"></path><path d="M8 7h9v9"></path></svg>
							<span class="sr-only">of {authorName} (opens in a new tab)</span>
						</a>
					{/if}
				</div>
			</div>

			{#if data.presentation.abstract}
				<div class="mt-8 abstract-markdown">
					<h3 class="m-0 mb-3 font-sans text-[0.8rem] font-bold uppercase tracking-[0.09em] text-text-light">Abstract</h3>
					<div class="abstract-content text-text leading-relaxed text-[1.05rem] max-w-[68ch]">{@html abstractHtml}</div>
				</div>
			{/if}

			{#if data.presentation.link}
				<p class="mt-8 mb-0">
					<a href={data.presentation.link} target="_blank" rel="noopener" class="btn btn-outline no-underline">
						{fileExtension ? 'Download the presentation' : 'View materials'}{#if data.presentation.fileSize} ({data.presentation.fileSize}){/if} →
					</a>
				</p>
			{/if}

			<nav aria-label="Other {data.presentation.type ?? 'talks'}" class="grid grid-cols-1 sm:grid-cols-2 gap-4 {data.presentation.abstract || data.presentation.link ? 'mt-12 pt-6 border-t border-border' : 'pt-6'}">
				<div>
					{#if data.previous}
						<a href="/{data.year}/presentation/{data.previous.id}" class="block no-underline group">
							<span class="block text-sm text-text-light">← Previous</span>
							<span class="block font-semibold text-primary group-hover:underline">{data.previous.speaker}</span>
							{#if data.previous.title}<span class="block text-[0.9375rem] text-text-light">{data.previous.title}</span>{/if}
						</a>
					{/if}
				</div>
				<div class="sm:text-right">
					{#if data.next}
						<a href="/{data.year}/presentation/{data.next.id}" class="block no-underline group">
							<span class="block text-sm text-text-light">Next →</span>
							<span class="block font-semibold text-primary group-hover:underline">{data.next.speaker}</span>
							{#if data.next.title}<span class="block text-[0.9375rem] text-text-light">{data.next.title}</span>{/if}
						</a>
					{/if}
				</div>
			</nav>
			<p class="mt-6 mb-0"><a href={backUrl} class="font-semibold">← All {data.presentation.type === 'lectures' ? 'lectures' : 'workshops'}</a></p>
		</article>
	</div>
</section>

<style>
	.abstract-content :global(p) {
		margin: 0 0 1em;
	}

	.abstract-content :global(p:last-child) {
		margin-bottom: 0;
	}

	.abstract-content :global(ul),
	.abstract-content :global(ol) {
		margin: 0 0 1em;
		padding-left: 1.5em;
	}

	.abstract-content :global(li) {
		margin-bottom: 0.35em;
	}

	.abstract-content :global(strong) {
		font-weight: 600;
	}

	.abstract-content :global(em) {
		font-style: italic;
	}

	.abstract-content :global(code) {
		font-size: 0.9em;
		background: var(--color-bg-alt, #f3f1f5);
		padding: 0.15em 0.4em;
		border-radius: 0.25rem;
	}

	.abstract-content :global(pre) {
		overflow-x: auto;
		background: var(--color-bg-alt, #f3f1f5);
		padding: 1rem;
		border-radius: 0.375rem;
		margin: 0 0 1em;
	}

	.abstract-content :global(pre code) {
		background: none;
		padding: 0;
	}

	.abstract-content :global(a) {
		color: var(--color-primary);
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	.abstract-content :global(a:hover) {
		color: var(--color-secondary);
	}

	.abstract-content :global(h1),
	.abstract-content :global(h2),
	.abstract-content :global(h3) {
		font-size: 1.1em;
		font-weight: 600;
		margin: 1em 0 0.5em;
		color: var(--color-text);
	}

	.abstract-content :global(blockquote) {
		border-left: 4px solid var(--color-primary);
		margin: 0 0 1em;
		padding-left: 1rem;
		color: var(--color-text-light);
	}
</style>
