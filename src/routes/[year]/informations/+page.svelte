<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';
	import EditionNav from '#lib/components/EditionNav.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { config } from '#lib/config.js';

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

	// Free text from the config; an empty value is shown as "To be announced"
	const costs: { label: string; value: string }[] = [
		{ label: 'Registration fees', value: config.prices.registration },
		{ label: 'Accommodation', value: config.prices.accommodation },
		{ label: 'Meals', value: config.prices.meals }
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
		<div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
			<div class="main-content">
				<div class="mb-12">
					<h2 class="mb-8 text-primary text-2xl font-bold border-b-2 border-secondary pb-2">Venue</h2>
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
				</div>

				<div class="mb-12">
					<h2 class="mb-8 text-primary text-2xl font-bold border-b-2 border-secondary pb-2">Financial information</h2>
					<ul class="list-none p-0 m-0 space-y-8">
						{#each costs as cost (cost.label)}
							<li class="leading-relaxed text-base sm:text-[1.05rem] text-text">
								<strong class="text-lg font-bold text-primary block mb-2">{cost.label}</strong>
								{cost.value || 'To be announced.'}
							</li>
						{/each}
					</ul>
					<p class="mt-8 text-base text-text-light">
						Travel and accommodation details will be published on this page.
						<a href="/community/join" class="text-link">Join our mailing list</a> to be notified.
					</p>
				</div>
				<div class="mb-12">
					<h2 class="mb-8 text-primary text-2xl font-bold border-b-2 border-secondary pb-2">Contact Information</h2>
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

			<aside class="sticky top-[200px] self-start hidden lg:block">
				<Sidebar />
			</aside>
		</div>
	</div>
</section>

