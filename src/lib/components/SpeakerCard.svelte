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
		/** One block (photo, name, institution, title): for lists such as the edition overview */
		compact?: boolean;
		/** Centred card with a large photo: for the edition overview grid */
		portrait?: boolean;
	}

	let { href, firstName, lastName, institution, photo, title, abstract, link, compact = false, portrait = false }: Props = $props();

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
<a {href} class="no-underline text-inherit block group h-full">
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
			{#if title}
				<p class="m-0 mt-2.5 font-serif text-[1.15rem] leading-snug text-primary group-hover:text-primary-dark group-hover:underline decoration-1 underline-offset-4">{title}</p>
			{:else}
				<p class="m-0 mt-2.5 font-serif text-[1.15rem] italic text-text-muted">Title to be announced</p>
			{/if}
			{#if abstract}
				<p class="m-0 mt-2 text-[0.9375rem] leading-relaxed text-text-light line-clamp-3">{@html abstract}</p>
			{/if}
			{#if link}
				<button
					type="button"
					onclick={(e) => {
						e.stopPropagation();
						e.preventDefault();
						if (link) window.open(link, '_blank', 'noopener');
					}}
					class="mt-2 bg-transparent border-0 p-0 text-secondary-dark font-semibold text-[0.9375rem] cursor-pointer font-inherit hover:underline"
				>
					View materials →
				</button>
			{/if}
		</div>
	</div>
</a>
{/if}
