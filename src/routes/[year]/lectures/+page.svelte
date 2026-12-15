<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import EditionNav from '#lib/components/EditionNav.svelte';
	import SpeakerCard from '#lib/components/SpeakerCard.svelte';

	import { page } from '$app/state';
	import { venueLabel } from '#lib/config.js';
	import { nameList, venuePhrase } from '#lib/seo.js';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// One colour of the logo per day
	const DAY_COLOURS = ['#C85399', '#7A6294', '#70BABE', '#4FB161', '#D5D945'];

	// Search description: year, venue and as many speakers as fit
	const seoIntro = $derived(`Lectures of the IOEA ${data.year} summer school ${venuePhrase(venueLabel(data.year))}`);
	const seoSpeakers = $derived(
		nameList(
			data.themeGroups.flatMap((t) => t.lectures.map((l) => `${l.author.firstName} ${l.author.lastName}`)),
			150 - seoIntro.length - 6
		)
	);

	// The programme as a list of talks, each pointing to its own page
	const listJsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		'name': `IOEA ${data.year} lectures`,
		'itemListElement': data.themeGroups
			.flatMap((t) => t.lectures)
			.filter((l) => l.id)
			.map((l, i) => ({
				'@type': 'ListItem',
				'position': i + 1,
				'url': `${page.url.origin}/${data.year}/presentation/${l.id}`,
				'name': `${l.title || 'Lecture'} (${l.author.firstName} ${l.author.lastName})`
			}))
	});
</script>

<SEO
	title="IOEA {data.year} Lectures: Institutional and Organizational Economics"
	description={seoSpeakers ? `${seoIntro}, by ${seoSpeakers}.` : `${seoIntro}: institutional and organizational economics.`}
	jsonLd={listJsonLd}
/>

<PageHeader title="Lectures - IOEA {data.year}" lede="Each morning, a leading scholar presents the state of the art on one applied or theoretical topic." />
<EditionNav year={data.year} />

<section class="section-space">
	<div class="container">
		<div>
			<div class="main-content min-w-0">
				{#if data.themeGroups.length > 0}
					<div class="flex flex-col gap-0">
						{#each data.themeGroups as theme, index}
							<section class="mb-12">
								<header class="flex items-baseline gap-3.5 border-b border-border pb-2.5 mb-5">
									<span aria-hidden="true" class="w-2.5 h-2.5 rounded-full flex-shrink-0 -translate-y-0.5" style="background: {DAY_COLOURS[index % DAY_COLOURS.length]}"></span>
									<div>
										{#if theme.dateFormatted}
											<p class="m-0 text-[0.8rem] font-bold uppercase tracking-[0.09em] text-secondary-dark">{theme.dateFormatted}</p>
										{/if}
										<h2 class="m-0 mt-0.5 text-[1.6rem] leading-snug font-semibold text-primary-dark">{theme.name}</h2>
									</div>
								</header>

								<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
									{#each theme.lectures as lecture}
										<SpeakerCard
											href="/{data.year}/presentation/{lecture.id}"
											firstName={lecture.author.firstName}
											lastName={lecture.author.lastName}
											institution={lecture.author.institution}
											photo={lecture.author.photo}
											title={lecture.title}
											abstract={lecture.abstract}
											link={lecture.link}
											website={lecture.author.website}
										/>
									{/each}
								</div>
							</section>
						{/each}
					</div>
				{:else}
					<div class="text-center py-12 bg-bg-alt rounded-lg text-text-light">
						<p>Lecture information for IOEA {data.year} will be available soon.</p>
					</div>
				{/if}
			</div>

		</div>
	</div>
</section>


