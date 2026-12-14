<script lang="ts">
	// Side column of the content pages: a short list of resources, in text,
	// so that it supports the page instead of competing with it.
	import { config } from '#lib/config.js';
	import { page } from '$app/state';

	interface Props {
		showBrochure?: boolean;
		showPhotos?: boolean;
		showProgram?: boolean;
	}

	let { showBrochure = true, showPhotos = true, showProgram }: Props = $props();

	const programPDFExists = $derived((page.data.programPDFExists as boolean | undefined) ?? false);
	const shouldShowProgram = $derived(showProgram ?? programPDFExists);
	const year = config.currentYear;

	const links = $derived(
		[
			shouldShowProgram && {
				href: `/pdf/${config.program.pdfName}?v=${__BUILD_ID__}`,
				label: `Programme ${year}`,
				note: 'PDF',
				external: true
			},
			{ href: `/${year}`, label: `IOEA ${year}`, note: config.callIsOpen ? 'Call open' : '', external: false },
			showBrochure && {
				href: `/pdf/${config.brochure.name}?v=${__BUILD_ID__}`,
				label: 'Brochure',
				note: 'PDF',
				external: true
			},
			showPhotos && { href: '/community/photos', label: 'Photo gallery', note: '', external: false },
			{ href: '/community/join', label: 'Mailing list', note: '', external: false }
		].filter(Boolean) as { href: string; label: string; note: string; external: boolean }[]
	);
</script>

<nav class="border-t-2 border-primary pt-4" aria-label="Resources">
	<h2 class="m-0 mb-2 font-sans text-[0.8rem] font-bold uppercase tracking-[0.09em] text-text-light">Resources</h2>
	<ul class="list-none m-0 p-0">
		{#each links as link (link.href)}
			<li class="border-b border-border">
				<a
					href={link.href}
					target={link.external ? '_blank' : undefined}
					class="flex items-baseline justify-between gap-3 py-3 font-semibold text-primary no-underline hover:text-primary-dark hover:underline"
				>
					<span>{link.label}</span>
					{#if link.note}
						<span class="text-sm font-semibold uppercase tracking-wider text-text-light">{link.note}</span>
					{/if}
				</a>
			</li>
		{/each}
	</ul>
</nav>
