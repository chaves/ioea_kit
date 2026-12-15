<script lang="ts">
	import PageHeader from '#lib/components/PageHeader.svelte';
	import EditionNav from '#lib/components/EditionNav.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { venueLabel } from '#lib/config.js';

	interface Props {
		data: {
			year: number;
		};
	}

	let { data }: Props = $props();
</script>

<SEO
	title="Meetings - IOEA {data.year}"
	description="Meetings and side events held during the IOEA {data.year} session in {venueLabel(data.year)}."
/>

<PageHeader title="Bilateral and Informal Meetings - IOEA {data.year}" />
<EditionNav year={data.year} />

<section class="section-space">
	<div class="container">
		<div>
			<div class="main-content min-w-0 max-w-4xl">
				<p class="text-lg sm:text-xl font-medium text-text leading-relaxed mb-10">
					Having world-class researchers and young scientists in the same place for several days allows multiple informal and bilateral meetings. IOEA allows networking and provide participants and lecturers with multiple occasions to launch co-operative projects.
				</p>
			</div>

		</div>
	</div>
</section>

