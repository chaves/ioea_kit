<script lang="ts">
	// Fonts served from ioea.eu, not Google Fonts: no visitor IP sent to Google
	import '@fontsource/lora/400.css';
	import '@fontsource/lora/600.css';
	import '@fontsource/lora/700.css';
	import '@fontsource/source-sans-3/300.css';
	import '@fontsource/source-sans-3/400.css';
	import '@fontsource/source-sans-3/500.css';
	import '@fontsource/source-sans-3/600.css';
	import '@fontsource/source-sans-3/700.css';
	import '../app.css';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { page } from '$app/state';

	let { children } = $props();

	// The back-to-top button appears once the reader is two screens down
	let scrollY = $state(0);
	let innerHeight = $state(800);
	const showTop = $derived(scrollY > innerHeight * 2);

	// Admin and student portals have their own fixed sidebar: no public header/footer there
	// (it hid the top of the sidebar). Standalone auth pages (login, passwords) keep them.
	const standalonePaths = ['/auth/login', '/auth/forgot-password', '/auth/reset-password', '/auth/change-password', '/auth/verify-email'];
	const isPortal = $derived(
		/^\/(auth|students|program-admin)(\/|$)/.test(page.url.pathname) && !standalonePaths.includes(page.url.pathname)
	);

	// Same rule as hooks.server.ts, kept in step on client-side navigation
	$effect(() => {
		const isPublic = !/^\/(auth|students|program-admin)(\/|$)/.test(page.url.pathname);
		document.documentElement.classList.toggle('site', isPublic);
	});
</script>

<svelte:head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<link rel="icon" href="/favicon.ico" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>

<div class="app">
	{#if !isPortal}
		<Header />
	{/if}

	<main>
		{@render children()}
	</main>

	{#if !isPortal}
		<Footer />
	{/if}
</div>

<svelte:window bind:scrollY bind:innerHeight />

<!-- Scroll to top button -->
<button
	class="scroll-top"
	class:visible={showTop}
	tabindex={showTop ? 0 : -1}
	onclick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
	aria-label="Scroll to top"
>
	<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<polyline points="18 15 12 9 6 15"></polyline>
	</svg>
</button>

<style>
	.app {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
	}

	main {
		flex: 1;
	}

	.scroll-top {
		position: fixed;
		bottom: 1.5rem;
		right: 1.5rem;
		width: 40px;
		height: 40px;
		background-color: white;
		color: var(--color-primary);
		border: 1px solid var(--color-border);
		border-radius: 50%;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.2s ease, border-color 0.2s ease;
		z-index: 50;
	}

	.scroll-top.visible {
		opacity: 1;
		pointer-events: auto;
	}

	.scroll-top:hover {
		border-color: var(--color-primary);
	}
</style>
