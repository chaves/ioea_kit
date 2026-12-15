<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';
	import EditionNav from '#lib/components/EditionNav.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { config, feeIncludes } from '#lib/config.js';

	interface Props {
		data: {
			year: number;
		};
	}

	let { data }: Props = $props();

	const venuePhotos = [
		{ file: 'gerzensee-1', alt: 'The main building of the Study Center Gerzensee' },
		{ file: 'gerzensee-2', alt: 'View of the Alps from the grounds of the Study Center Gerzensee' },
		{ file: 'gerzensee-3', alt: 'The lake at the edge of the Study Center grounds' },
		{ file: 'gerzensee-4', alt: 'View over the Study Center grounds towards the Alps' }
	];

</script>

<SEO
	title="Practical information - IOEA {data.year}"
	description="Practical information for the IOEA {data.year} session including travel, accommodation, and registration details."
/>

<PageHeader title="Practical information - IOEA {data.year}" />
<EditionNav year={data.year} />

<section class="section-space">
	<div class="container">
		<div>
			<div class="main-content min-w-0 max-w-4xl">
				<div class="mb-12">
					<h2 class="mb-8 text-primary-dark text-[1.6rem] font-semibold border-b border-border pb-2">Venue</h2>
					<p class="leading-relaxed mb-6 text-base sm:text-[1.1rem] text-text">
						IOEA {data.year} will be held at the <strong class="font-bold">{config.venue.name}</strong>,
						{config.venue.place} ({config.venue.country}), on {config.session.fullDateRange}.
					</p>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
						{#each venuePhotos as photo, i (photo.file)}
							<picture>
								<source srcset="/images/venue/{data.year}/{photo.file}.webp" type="image/webp" />
								<img
									src="/images/venue/{data.year}/{photo.file}.jpg"
									alt={photo.alt}
									width="1400"
									height="1050"
									loading={i < 2 ? 'eager' : 'lazy'}
									class="w-full h-auto rounded-lg object-cover aspect-[4/3]"
								/>
							</picture>
						{/each}
					</div>
					{#if config.venue.photoCredit}
						<p class="mt-2 mb-0 text-sm text-text-light">Photos: {config.venue.photoCredit}</p>
					{/if}
				</div>

				<div class="mb-12">
					<h2 class="mb-8 text-primary-dark text-[1.6rem] font-semibold border-b border-border pb-2">Financial information</h2>
					<p class="leading-relaxed mb-0 text-base sm:text-[1.05rem] text-text">
						<strong class="text-lg font-bold text-primary block mb-2">Registration fee</strong>
						{#if config.prices.registration}
							<strong class="font-bold">{config.prices.registration}</strong>, everything included:
							{feeIncludes()}.
						{:else}
							To be announced.
						{/if}
					</p>
					<p class="mt-8 text-base text-text-light">
						Other questions: see the <a href="/faq" class="text-link">FAQ</a>.
					</p>
				</div>

				<div class="mb-12">
					<h2 class="mb-8 text-primary-dark text-[1.6rem] font-semibold border-b border-border pb-2">Travel and accommodation</h2>
					<p class="leading-relaxed mb-6 text-base sm:text-[1.1rem] text-text">
						Participants stay and have their meals on site, at the {config.venue.name}.
						{#if data.year === config.currentYear}The session lasts {config.session.duration}, {config.session.fullDateRange}:
							{config.session.firstSession}, so plan to arrive the day before.{/if}
					</p>
					<ul class="list-disc pl-6 m-0 space-y-3 text-base sm:text-[1.05rem] text-text">
						<li>
							<a href={config.venue.locationPage} target="_blank" rel="noopener noreferrer" class="text-link font-medium">How to get to the Study Center</a>
							(airports, train, bus and car)
						</li>
						<li>
							<a href={config.venue.website} target="_blank" rel="noopener noreferrer" class="text-link font-medium">Study Center Gerzensee website</a>
						</li>
						<li>
							<a href={config.venue.hotelWebsite} target="_blank" rel="noopener noreferrer" class="text-link font-medium">Hotel Schloss Gerzensee</a>
							(rooms and restaurant)
						</li>
					</ul>
				</div>
				<div class="mb-12">
					<h2 class="mb-8 text-primary-dark text-[1.6rem] font-semibold border-b border-border pb-2">Contact Information</h2>
					<p class="leading-relaxed mb-6 text-base sm:text-[1.1rem] text-text">
						<strong class="font-bold">Email</strong> : <a href="mailto:{config.emails.coordination}" class="text-link font-medium">{config.emails.coordination}</a>
					</p>
					<p class="leading-relaxed mb-0 text-base sm:text-[1.1rem] text-text">
						<strong class="font-bold">Postal address</strong> :<br />
						<span class="block mt-2">
							Professor Eric Brousseau<br />
							Université Paris Dauphine<br />
							Place du Maréchal de Lattre de Tassigny<br />
							75 775 Paris Cedex 16<br />
							France
						</span>
					</p>
				</div>

			</div>

		</div>
	</div>
</section>

