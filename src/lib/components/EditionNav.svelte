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
	const showApply = $derived(year === config.currentYear && config.callIsOpen);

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

<nav
	class="bg-white border-b border-border-light lg:sticky lg:top-[127px] z-40 shadow-[0_1px_3px_rgba(61,58,66,0.06)]"
	aria-label="IOEA {year} sections"
>
	<div class="container flex items-center gap-3">
		<ul
			bind:this={list}
			class="flex flex-1 gap-1 list-none m-0 py-2.5 px-0 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
		>
			{#each links as link (link.href)}
				<li>
					<a
						href={link.href}
						title={link.title}
						aria-current={isActive(link.href) ? 'page' : undefined}
						class="block px-3.5 py-2 text-[0.9375rem] font-medium rounded-md no-underline transition-colors duration-200 {isActive(link.href)
							? 'bg-primary text-white'
							: 'text-text hover:bg-primary-faded hover:text-primary-dark'}"
					>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
		{#if showApply}
			<a
				href="/call"
				class="hidden sm:inline-flex items-center px-4 py-2 rounded-md bg-secondary text-white text-[0.9375rem] font-semibold no-underline whitespace-nowrap transition-colors duration-200 hover:bg-secondary-dark hover:text-white"
			>
				Apply now
			</a>
		{/if}
	</div>
</nav>
