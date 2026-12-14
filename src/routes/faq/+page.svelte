<script lang="ts">
	import { page } from '$app/state';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { config } from '#lib/config.js';
	import { faqItems, plainText } from '#lib/faq.js';

	const items = faqItems();

	const faqJsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		'mainEntity': faqItems(page.url.origin).map((item) => ({
			'@type': 'Question',
			'name': item.question,
			'acceptedAnswer': { '@type': 'Answer', 'text': plainText(item.answer) }
		}))
	});
</script>

<SEO
	title="Frequently asked questions | IOEA {config.currentYear} Summer School"
	description="Who can apply to the IOEA {config.currentYear} summer school, how to apply, key dates, programme, fees and contact."
	jsonLd={faqJsonLd}
/>

<PageHeader title="Frequently asked questions" lede="The IOEA summer school and its {config.currentYear} session in short." />

<section class="section-space">
	<div class="container">
		<div class="max-w-3xl">
			{#each items as item, i (item.question)}
				<section class="py-6 {i > 0 ? 'border-t border-border' : 'pt-0'}">
					<h2 class="m-0 mb-2.5 text-[1.4rem] leading-snug font-semibold text-primary-dark">{item.question}</h2>
					<!-- Answers are written in src/lib/faq.ts, never by users -->
					<p class="m-0 text-[1.05rem] leading-relaxed">{@html item.answer}</p>
				</section>
			{/each}
			{#if config.callIsOpen}
				<p class="mt-8 mb-0"><a href="/call" class="btn btn-secondary no-underline">Apply to IOEA {config.currentYear}</a></p>
			{/if}
		</div>
	</div>
</section>
