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
	<div class="bg-white rounded-xl border border-border text-center px-3 py-4 sm:px-4 sm:py-5 h-full shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_18px_rgba(0,0,0,0.1)] group-hover:border-primary">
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
			<p class="m-0 mt-3 text-sm sm:text-[0.95rem] font-semibold leading-snug text-primary group-hover:text-secondary transition-colors">{title}</p>
		{:else}
			<p class="m-0 mt-3 text-sm sm:text-[0.95rem] italic text-text-muted">Title to be announced</p>
		{/if}
	</div>
</a>
{:else if compact}
<a {href} class="no-underline text-inherit block group h-full">
	<div class="bg-white rounded-xl border border-border flex gap-4 items-start p-4 h-full shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_18px_rgba(0,0,0,0.1)] group-hover:border-primary">
		<img
			src={photo ? `/images/lec/${photo}` : PLACEHOLDER}
			alt=""
			loading="lazy"
			class="w-14 h-14 rounded-full object-cover border-2 border-white shadow-[0_2px_6px_rgba(0,0,0,0.12)] flex-shrink-0"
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
				<p class="m-0 mt-2 text-[0.95rem] font-semibold leading-snug text-primary group-hover:text-secondary transition-colors">{title}</p>
			{:else}
				<p class="m-0 mt-2 text-[0.95rem] italic text-text-muted">Title to be announced</p>
			{/if}
		</div>
	</div>
</a>
{:else}
<a {href} class="no-underline text-inherit block group h-full">
	<div
		class="bg-white rounded-xl border border-border overflow-hidden flex flex-col h-full shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-all duration-300 cursor-pointer group-hover:-translate-y-1 group-hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] group-hover:border-primary"
	>
		<div
			class="flex gap-4 items-center p-5 bg-gradient-to-br from-bg-alt to-white/80 border-b border-border relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-gradient-to-r after:from-transparent after:via-primary after:to-transparent after:opacity-0 group-hover:after:opacity-100 after:transition-opacity after:duration-300"
		>
			<img
				src={photo ? `/images/lec/${photo}` : PLACEHOLDER}
				alt={name}
				loading="lazy"
				class="w-[72px] h-[72px] rounded-full object-cover border-[3px] border-white shadow-[0_2px_8px_rgba(0,0,0,0.1)] transition-all duration-300 flex-shrink-0 group-hover:scale-105 group-hover:shadow-[0_4px_12px_rgba(0,0,0,0.15)]"
				onerror={(e) => {
					const img = e.currentTarget as HTMLImageElement;
					if (!img.src.endsWith(PLACEHOLDER)) img.src = PLACEHOLDER;
				}}
			/>
			<div class="flex-1 min-w-0">
				<h3 class="mb-1 text-[1.1rem] font-semibold">{name}</h3>
				{#if institution}
					<p class="text-text-light text-sm m-0 leading-snug">{institution}</p>
				{/if}
			</div>
		</div>
		<div class="p-6 flex flex-col gap-4 flex-1">
			{#if title}
				<h4 class="text-primary m-0 text-lg font-bold leading-snug group-hover:text-secondary transition-colors">{title}</h4>
			{:else}
				<p class="m-0 text-base italic text-text-muted">Title to be announced</p>
			{/if}
			{#if abstract}
				<p class="text-text leading-relaxed m-0 text-base">{@html abstract}</p>
			{/if}
			{#if link}
				<button
					type="button"
					onclick={(e) => {
						e.stopPropagation();
						e.preventDefault();
						if (link) window.open(link, '_blank', 'noopener');
					}}
					class="bg-transparent border-0 p-0 text-secondary font-bold text-base mt-auto inline-flex items-center gap-2 transition-all duration-200 no-underline cursor-pointer font-inherit hover:text-secondary-dark hover:gap-3"
				>
					View materials →
				</button>
			{/if}
		</div>
	</div>
</a>
{/if}
