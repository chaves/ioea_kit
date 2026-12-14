<script lang="ts" module>
	// 1200x630 photo of Gerzensee (Eric Brousseau), the size social networks expect
	const DEFAULT_IMAGE = '/og-image.jpg';
</script>

<script lang="ts">
	import { page } from '$app/state';
	import { config } from '#lib/config.js';

	interface Props {
		title?: string;
		description?: string;
		canonical?: string;
		ogType?: 'website' | 'article' | 'event';
		ogImage?: string;
		ogImageAlt?: string;
		jsonLd?: any;
		noindex?: boolean;
		/** Square pictures (speaker photos) are shown as a small card */
		twitterCard?: 'summary' | 'summary_large_image';
	}

	let {
		title,
		description,
		canonical,
		ogType = 'website',
		ogImage = DEFAULT_IMAGE,
		ogImageAlt = 'The countryside around the Study Center Gerzensee, Switzerland',
		jsonLd,
		noindex = false,
		twitterCard = 'summary_large_image'
	}: Props = $props();

	const siteName = 'Institutional and Organizational Economics Academy (IOEA)';
	const defaultDescription = 'The Institutional and Organizational Economics Academy (IOEA) is a summer school for Ph.D. students and young researchers, dedicated to the analysis of institutions, organizations and contracts.';

	// Short suffix keeps titles under ~60 chars in search results; skip it when the title already names IOEA
	const fullTitle = $derived(!title ? siteName : title.includes('IOEA') ? title : `${title} | IOEA`);
	const metaDescription = $derived(description || defaultDescription);
	// Query strings (filters, tracking) must not create duplicate canonical URLs
	const url = $derived(canonical || `${page.url.origin}${page.url.pathname}`);

	// Ensure absolute URL for social images
	const absoluteOgImage = $derived(ogImage.startsWith('http') ? ogImage : `${page.url.origin}${ogImage.startsWith('/') ? '' : '/'}${ogImage}`);

	// The organisation is described on every page; a page adds its own data
	// (Event, NewsArticle...) next to it rather than in place of it
	const organizationJsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'EducationalOrganization',
		'@id': `${page.url.origin}/#organization`,
		'name': 'Institutional and Organizational Economics Academy',
		'alternateName': ['IOEA', 'ESNIE'],
		'url': page.url.origin,
		'logo': `${page.url.origin}/site-logo.png`,
		'description': defaultDescription,
		'sameAs': ['https://www.youtube.com/channel/UCI8J34RXhW1Tq7yGTgXlHcQ']
	});

	const jsonLdBlocks = $derived([organizationJsonLd, ...(jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [])]);
	// "<" escaped so a title or abstract can never close the script element
	const serialize = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');
</script>

<svelte:head>
	<!-- Primary Meta Tags -->
	<title>{fullTitle}</title>
	<meta name="description" content={metaDescription} />
	{#if noindex}
		<meta name="robots" content="noindex" />
	{:else}
		<link rel="canonical" href={url} />
	{/if}

	<!-- Open Graph / Facebook -->
	<meta property="og:type" content={ogType} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={metaDescription} />
	<meta property="og:image" content={absoluteOgImage} />
	<meta property="og:image:alt" content={ogImageAlt} />
	{#if ogImage === DEFAULT_IMAGE}
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
	{/if}
	<meta property="og:site_name" content={siteName} />

	<!-- Twitter -->
	<meta name="twitter:card" content={twitterCard} />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={metaDescription} />
	<meta name="twitter:image" content={absoluteOgImage} />

	<link rel="alternate" type="application/rss+xml" title="IOEA News" href="/rss.xml" />

	<!-- Structured Data -->
	{#each jsonLdBlocks as block, i (i)}
		{@html `<script type="application/ld+json">${serialize(block)}<\/script>`}
	{/each}
</svelte:head>
