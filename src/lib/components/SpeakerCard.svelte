<script lang="ts">
	// A lecture or workshop card: speaker (photo, name, institution) and the talk title.
	// Used by the edition overview and the Lectures and Workshops pages.
	interface Props {
		href: string;
		firstName: string;
		lastName: string;
		institution?: string | null;
		photo?: string | null;
		title?: string | null;
		abstract?: string | null;
		link?: string | null;
		/** Speaker's personal page, shown as a "Website" link (full card only) */
		website?: string | null;
		/** One block (photo, name, institution, title): for lists such as the edition overview */
		compact?: boolean;
		/** Centred card with a large photo: for the edition overview grid */
		portrait?: boolean;
	}

	let { href, firstName, lastName, institution, photo, title, abstract, link, website, compact = false, portrait = false }: Props = $props();

	const PLACEHOLDER = '/images/placeholder-person.jpg';
	const name = $derived(`${firstName} ${lastName}`.trim());
</script>

{#if portrait}
<a {href} class="no-underline text-inherit block group h-full">
	<div class="bg-white rounded-lg border border-border text-center px-3 py-4 sm:px-4 sm:py-5 h-full transition-colors duration-200 group-hover:border-primary-light">
		<img
			src={photo ? `/images/lec/${photo}` : PLACEHOLDER}
			alt=""
			loading="lazy"
			class="block w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-3 rounded-full object-cover outline outline-[3px] outline-offset-2 outline-[#e9e4f0]"
			onerror={(e) => {
				const img = e.currentTarget as HTMLImageElement;
				if (!img.src.endsWith(PLACEHOLDER)) img.src = PLACEHOLDER;
			}}
		/>
		<h3 class="m-0 text-base sm:text-lg font-semibold leading-snug">{name}</h3>
		{#if institution}
			<p class="m-0 mt-0.5 text-[0.8rem] sm:text-sm text-text-light leading-snug">{institution}</p>
		{/if}
		{#if title}
			<p class="m-0 mt-3 text-sm sm:text-[0.95rem] font-semibold leading-snug text-primary group-hover:text-primary-dark transition-colors">{title}</p>
		{:else}
			<p class="m-0 mt-3 text-sm sm:text-[0.95rem] italic text-text-muted">Title to be announced</p>
		{/if}
	</div>
</a>
{:else if compact}
<a {href} class="no-underline text-inherit block group h-full">
	<div class="bg-white rounded-lg border border-border flex gap-4 items-start p-4 h-full transition-colors duration-200 group-hover:border-primary-light">
		<img
			src={photo ? `/images/lec/${photo}` : PLACEHOLDER}
			alt=""
			loading="lazy"
			class="w-14 h-14 rounded-full object-cover flex-shrink-0"
			onerror={(e) => {
				const img = e.currentTarget as HTMLImageElement;
				if (!img.src.endsWith(PLACEHOLDER)) img.src = PLACEHOLDER;
			}}
		/>
		<div class="min-w-0">
			<h3 class="m-0 text-base font-semibold leading-snug">{name}</h3>
			{#if institution}
				<p class="m-0 text-sm text-text-light leading-snug">{institution}</p>
			{/if}
			{#if title}
				<p class="m-0 mt-2 text-[0.95rem] font-semibold leading-snug text-primary group-hover:text-primary-dark transition-colors">{title}</p>
			{:else}
				<p class="m-0 mt-2 text-[0.95rem] italic text-text-muted">Title to be announced</p>
			{/if}
		</div>
	</div>
</a>
{:else}
<!-- The title link is stretched over the whole card (after:inset-0); the Website and
     materials links sit above it, so no link is nested in another -->
<div class="relative group h-full">
	<div class="bg-white rounded-lg border border-border flex gap-5 items-start px-5 py-5 h-full transition-colors duration-200 group-hover:border-primary-light">
		<img
			src={photo ? `/images/lec/${photo}` : PLACEHOLDER}
			alt=""
			loading="lazy"
			class="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover flex-shrink-0"
			onerror={(e) => {
				const img = e.currentTarget as HTMLImageElement;
				if (!img.src.endsWith(PLACEHOLDER)) img.src = PLACEHOLDER;
			}}
		/>
		<div class="min-w-0 flex-1">
			<h3 class="m-0 font-serif text-[1.3rem] sm:text-[1.4rem] font-semibold leading-snug text-text">{name}</h3>
			{#if institution}
				<p class="m-0 mt-0.5 text-base text-text-light leading-snug">{institution}</p>
			{/if}
			{#if website}
				<a
					href={website}
					target="_blank"
					rel="noopener"
					class="relative z-10 inline-flex items-center gap-1 mt-1 text-[0.9375rem] font-semibold text-secondary-dark no-underline hover:underline"
				>
					Website
					<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M7 17 17 7"></path><path d="M8 7h9v9"></path></svg>
					<span class="sr-only">of {name} (opens in a new tab)</span>
				</a>
			{/if}
			<a {href} class="block no-underline text-inherit after:absolute after:inset-0 after:content-[''] after:rounded-lg">
				{#if title}
					<p class="m-0 mt-2.5 font-serif text-[1.15rem] leading-snug text-primary group-hover:text-primary-dark group-hover:underline decoration-1 underline-offset-4">{title}</p>
				{:else}
					<p class="m-0 mt-2.5 font-serif text-[1.15rem] italic text-text-muted">Title to be announced</p>
				{/if}
			</a>
			{#if abstract}
				<div class="m-0 mt-3 text-base leading-relaxed text-text line-clamp-5">{@html abstract}</div>
			{/if}
			{#if link}
				<a
					href={link}
					target="_blank"
					rel="noopener"
					class="relative z-10 inline-block mt-2 text-secondary-dark font-semibold text-[0.9375rem] no-underline hover:underline"
				>
					View materials →
				</a>
			{/if}
		</div>
	</div>
</div>
{/if}
