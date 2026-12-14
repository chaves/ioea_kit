<script lang="ts">
	import { page } from '$app/state';
	import { config } from '#lib/config.js';
	import { editionLinks, type EditionAvailability } from '#lib/edition.js';

	interface Props {
		year: number;
		/** Tab to mark active when the page is not one of the tabs (e.g. a lecture's own page) */
		current?: string;
	}

	let { year, current }: Props = $props();

	const links = $derived(editionLinks(year, page.data.edition as EditionAvailability | undefined));
	const isCurrentYear = $derived(year === config.currentYear);
	const showApply = $derived(isCurrentYear && config.callIsOpen);
	const showProgram = $derived(isCurrentYear && !!page.data.programPDFExists);

	// Overview (/YYYY) is active only on itself; the other tabs also cover their sub-pages
	function isActive(href: string): boolean {
		if (current) return href === current;
		const path = page.url.pathname;
		if (href === `/${year}`) return path === href;
		return path === href || path.startsWith(href + '/');
	}

	// On a narrow screen the bar scrolls sideways: bring the active tab into view
	let list = $state<HTMLElement>();
	$effect(() => {
		page.url.pathname;
		const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
		if (list && active) {
			list.scrollLeft = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
		}
	});
</script>

<nav class="bg-white border-b border-border lg:sticky lg:top-[127px] z-40" aria-label="IOEA {year} sections">
	<div class="container flex items-center gap-5">
		<ul
			bind:this={list}
			class="flex flex-1 gap-6 list-none m-0 p-0 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
		>
			{#each links as link (link.href)}
				<li>
					<a
						href={link.href}
						title={link.title}
						aria-current={isActive(link.href) ? 'page' : undefined}
						class="block py-3.5 text-[0.9375rem] font-semibold no-underline transition-colors duration-200 {isActive(link.href)
							? 'text-primary shadow-[inset_0_-2px_0_var(--color-primary)]'
							: 'text-text-light hover:text-primary'}"
					>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
		{#if showProgram}
			<a
				href={`/pdf/${config.program.pdfName}?v=${__BUILD_ID__}`}
				target="_blank"
				class="hidden md:inline text-[0.9375rem] font-semibold text-primary underline decoration-border underline-offset-4 whitespace-nowrap hover:decoration-primary hover:text-primary"
			>
				Programme (PDF)
			</a>
		{/if}
		{#if showApply}
			<a
				href="/call"
				class="hidden sm:inline-flex items-center min-h-[38px] px-4 rounded-lg bg-secondary text-white text-[0.9375rem] font-semibold no-underline whitespace-nowrap transition-colors duration-200 hover:bg-secondary-dark hover:text-white"
			>
				Apply now
			</a>
		{/if}
	</div>
</nav>
