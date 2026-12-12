<script lang="ts">
	import { enhance } from '$app/forms';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import SEO from '#lib/components/SEO.svelte';

	let { data, form } = $props();
	let loading = $state(false);

	const failed = $derived(form && 'error' in form ? form.error : data.valid ? null : data.reason);
</script>

<SEO title="Confirm your subscription" description="Confirm your subscription to the IOEA mailing list." noindex />

<PageHeader title="Mailing list" showSubscribe={false} />

<section class="section-space">
	<div class="container max-w-2xl">
		{#if form && 'confirmed' in form}
			<div class="p-10 bg-green-50 border border-green-200 rounded-2xl text-center">
				<h2 class="text-green-900 text-2xl font-bold mb-4">You are subscribed</h2>
				<p class="text-green-800 text-lg m-0">
					<strong>{form.email}</strong> will receive the IOEA and SIOE announcements. Every email has
					an unsubscribe link.
				</p>
			</div>
		{:else if failed === 'server'}
			<div class="p-8 bg-red-50 border-l-4 border-red-500 rounded-r-lg">
				<p class="m-0 text-red-800">{form && 'message' in form ? form.message : ''}</p>
			</div>
		{:else if failed}
			<div class="p-8 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg">
				<h2 class="text-xl font-bold mb-3">
					{failed === 'expired' ? 'This link has expired' : 'This link is not valid'}
				</h2>
				<p class="m-0">
					Confirmation links are valid for 7 days and must be used exactly as received. Please
					<a href="/community/join">subscribe again</a>: you will receive a new link.
				</p>
			</div>
		{:else if data.valid}
			<div class="p-10 bg-white border border-border rounded-2xl text-center shadow-sm">
				<h2 class="text-primary text-2xl font-bold mb-4">Confirm your subscription</h2>
				<p class="text-lg mb-8">
					Subscribe <strong>{data.email}</strong> to the mailing list shared by IOEA and SIOE
					(a few emails a year)?
				</p>
				<form
					method="POST"
					use:enhance={() => {
						loading = true;
						return async ({ update }) => {
							loading = false;
							await update();
						};
					}}
				>
					{#each Object.entries(data.params) as [name, value] (name)}
						<input type="hidden" {name} {value} />
					{/each}
					<button type="submit" class="btn btn-primary" disabled={loading}>
						{loading ? 'Confirming…' : 'Confirm my subscription'}
					</button>
				</form>
			</div>
		{/if}
	</div>
</section>
