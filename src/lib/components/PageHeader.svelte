<script lang="ts">
	import { page } from '$app/state';
	// Light page header: an optional breadcrumb, the title in Lora and an optional lede.
	// A title written "Lectures - IOEA 2027" becomes the crumb "IOEA 2027" and the title "Lectures".
	interface Props {
		title: string;
		/** One sentence under the title */
		lede?: string;
		/** Kept for existing callers: the mailing list link now lives in the footer */
		showSubscribe?: boolean;
	}

	let { title, lede }: Props = $props();

	const parts = $derived(title.match(/^(.*\S)\s+-\s+IOEA (\d{4})$/));
	const heading = $derived(parts ? parts[1] : title);
	const year = $derived(parts ? parts[2] : null);

	// Same trail for search engines (BreadcrumbList)
	const breadcrumbJsonLd = $derived(
		year
			? {
					'@context': 'https://schema.org',
					'@type': 'BreadcrumbList',
					'itemListElement': [
						{ '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${page.url.origin}/` },
						{ '@type': 'ListItem', 'position': 2, 'name': `IOEA ${year}`, 'item': `${page.url.origin}/${year}` },
						{ '@type': 'ListItem', 'position': 3, 'name': heading, 'item': `${page.url.origin}${page.url.pathname}` }
					]
				}
			: null
	);
</script>

<svelte:head>
	{#if breadcrumbJsonLd}
		{@html `<script type="application/ld+json">${JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c')}<\/script>`}
	{/if}
</svelte:head>

<section class="bg-bg border-b border-border">
	<div class="container pt-9 pb-7">
		{#if year}
			<nav aria-label="Breadcrumb" class="mb-1.5 text-sm text-text-light">
				<a href="/{year}" class="text-text-light no-underline hover:text-primary hover:underline">IOEA {year}</a>
				<span aria-hidden="true" class="mx-1.5">/</span>
				<span aria-current="page">{heading}</span>
			</nav>
		{/if}
		<h1 class="m-0 text-[2rem] sm:text-[2.5rem] leading-[1.15] font-semibold text-primary-dark">{heading}</h1>
		{#if lede}
			<p class="m-0 mt-2 text-lg text-text-light max-w-[62ch]">{lede}</p>
		{/if}
	</div>
</section>
