<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { marked } from 'marked';
	import { config } from '#lib/config.js';
	import { fileName, lienType, resolvedLien, themeKind, themeTitle, themeYear } from '#lib/presentations.js';
	import type { PageData, ActionData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	// Editable copy of the record, reset when another presentation is loaded
	let p = $state({ ...data.presentation });
	let loadedId = $state(data.presentation.id);
	$effect(() => {
		if (data.presentation.id !== loadedId) {
			p = { ...data.presentation };
			loadedId = data.presentation.id;
		}
	});

	let previewAbstract = $state(false);
	let uploading = $state(false);
	let uploadError = $state('');
	let saving = $state(false);

	const author = $derived(data.authors.find((a) => a.id === Number(p.id_auteur)));
	const theme = $derived(data.themes.find((t) => t.id === Number(p.id_themes)));
	const year = $derived(themeYear(theme) || config.currentYear);
	const storedLien = $derived(data.presentation.lien);
	const fileHref = $derived(resolvedLien(storedLien, year));
	const fileKind = $derived(lienType(storedLien));

	// Themes grouped by year for the select, most recent first
	const themesByYear = $derived.by(() => {
		const groups = new Map<number, typeof data.themes>();
		for (const t of data.themes) {
			const y = themeYear(t);
			if (!groups.has(y)) groups.set(y, []);
			groups.get(y)!.push(t);
		}
		return [...groups.entries()].sort(([a], [b]) => b - a);
	});

	const backHref = '/auth/manager/presentations';

	async function upload(input: HTMLInputElement) {
		const file = input.files?.[0];
		if (!file) return;
		uploading = true;
		uploadError = '';
		try {
			const fd = new FormData();
			fd.append('file', file);
			fd.append('year', String(year));
			if (author) {
				fd.append('lastName', author.nom);
				fd.append('firstName', author.prenom);
			}
			const res = await fetch('/auth/manager/presentations/upload', { method: 'POST', body: fd });
			if (!res.ok) {
				uploadError = (await res.text()) || 'Upload failed';
				return;
			}
			const { path } = await res.json();
			const lienFd = new FormData();
			lienFd.append('lien', path);
			const saved = await fetch('?/updateLien', { method: 'POST', body: lienFd, headers: { 'x-sveltekit-action': 'true' } });
			const result = saved.ok ? await saved.json() : null;
			if (result?.type !== 'success') {
				uploadError = 'The file was uploaded but could not be attached.';
				return;
			}
			p.lien = path;
			await invalidateAll();
		} catch {
			uploadError = 'Upload failed';
		} finally {
			uploading = false;
			input.value = '';
		}
	}
</script>

<svelte:head>
	<title>{data.isNew ? 'New presentation' : p.titre || 'Presentation'} | IOEA Admin</title>
</svelte:head>

<div class="edit-page">
	<a href={backHref} class="back-link">← All presentations</a>

	<header class="page-head">
		<h1>{data.isNew ? 'New presentation' : 'Edit presentation'}</h1>
		{#if !data.isNew && theme}
			<p class="context">
				{#if themeKind(theme)}<span class="type-tag">{themeKind(theme)}</span>{/if}
				{year} · {themeTitle(theme)}
			</p>
		{/if}
	</header>

	{#if form?.error}
		<div class="alert alert-error" role="alert">{form.error}</div>
	{:else if form?.message || data.saved}
		<div class="alert alert-success" role="status">{form?.message ?? 'Presentation created.'}</div>
	{/if}

	<form
		method="POST"
		action="?/save"
		id="presentation-form"
		use:enhance={() => {
			saving = true;
			return async ({ update }) => {
				await update({ reset: false });
				saving = false;
			};
		}}
	>
		<section class="card">
			<h2>Presentation</h2>

			<div class="field">
				<label for="titre" class="form-label">Title *</label>
				<input id="titre" name="titre" type="text" class="form-input" required bind:value={p.titre} />
			</div>

			<div class="row">
				<div class="field grow">
					<label for="theme" class="form-label">Session (theme)</label>
					<select id="theme" name="id_themes" class="form-input" bind:value={p.id_themes}>
						<option value={0}>— No session —</option>
						{#each themesByYear as [y, list] (y)}
							<optgroup label={y ? String(y) : 'Unknown year'}>
								{#each list as t (t.id)}
									<option value={t.id}>{themeKind(t) ? `${themeKind(t)} · ` : ''}{themeTitle(t)}</option>
								{/each}
							</optgroup>
						{/each}
					</select>
				</div>
				<div class="field narrow">
					<label for="rang" class="form-label">Order</label>
					<input id="rang" name="rang" type="number" min="1" class="form-input" bind:value={p.rang} />
				</div>
			</div>
		</section>

		<section class="card">
			<h2>Speaker</h2>
			<div class="field">
				<label for="auteur" class="form-label">Author</label>
				<select id="auteur" name="id_auteur" class="form-input" bind:value={p.id_auteur}>
					<option value={0}>— No author —</option>
					{#each data.authors as a (a.id)}
						<option value={a.id}>{a.nom}, {a.prenom}{a.instit ? ` — ${a.instit}` : ''}</option>
					{/each}
				</select>
			</div>
			{#if author}
				<dl class="author-info">
					<dt>Personal page</dt>
					<dd>
						{#if author.home?.trim()}
							<a href={author.home} target="_blank" rel="noopener noreferrer">{author.home}</a>
						{:else}
							<span class="missing">None recorded</span>
						{/if}
					</dd>
					<dt>Institution</dt>
					<dd>{author.instit || '—'}</dd>
				</dl>
				<p class="hint">The personal page belongs to the author, not to this presentation: change it in <a href="/auth/manager/authors">Authors</a>.</p>
			{/if}
		</section>

		<section class="card">
			<div class="card-head">
				<h2>Abstract</h2>
				<button type="button" class="toggle" onclick={() => (previewAbstract = !previewAbstract)}>
					{previewAbstract ? 'Edit' : 'Preview'}
				</button>
			</div>
			{#if previewAbstract}
				<div class="md-preview">{@html marked.parse(p.resume || '*No abstract.*')}</div>
				<input type="hidden" name="resume" value={p.resume} />
			{:else}
				<textarea id="resume" name="resume" class="form-input" rows="8" bind:value={p.resume} aria-label="Abstract"></textarea>
				<p class="hint">Markdown: **bold**, *italic*, lists, links.</p>
			{/if}
		</section>

		<section class="card">
			<h2>Slides / materials</h2>
			{#if data.isNew}
				<p class="hint">Save the presentation first, then upload its slides here.</p>
			{:else}
				<div class="file-box">
					{#if fileHref}
						<a href={fileHref} target="_blank" rel="noopener noreferrer" class="file-link">
							<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
							{fileKind === 'external' ? storedLien : fileName(storedLien)}
						</a>
					{:else}
						<span class="no-file">No file yet.</span>
					{/if}
					<div class="file-actions">
						<label class="btn btn-secondary btn-sm upload-btn" class:busy={uploading}>
							{uploading ? 'Uploading…' : fileHref ? 'Replace file…' : 'Upload a file…'}
							<input type="file" accept=".pdf,.ppt,.pptx" class="hidden-input" disabled={uploading} onchange={(e) => upload(e.currentTarget)} />
						</label>
						{#if fileHref}
							<button
								type="submit"
								form="delete-file-form"
								class="btn btn-sm btn-danger-outline"
							>Remove file</button>
						{/if}
					</div>
				</div>
				{#if uploadError}<p class="error-text">{uploadError}</p>{/if}
				<p class="hint">PDF or PowerPoint. The file is named after the speaker and the year, and is saved at once.</p>
			{/if}

			<details class="advanced" open={fileKind === 'external' || (data.isNew && !!p.lien)}>
				<summary>Use a link instead of a file</summary>
				<div class="field">
					<label for="lien" class="form-label">Materials URL</label>
					<input id="lien" name="lien" type="text" class="form-input" placeholder="https://… (slides hosted elsewhere)" bind:value={p.lien} />
					<p class="hint">Shown on the public site as “View materials”. Not for the speaker's personal page.</p>
				</div>
			</details>
		</section>

		<div class="actions-bar">
			<button type="submit" class="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : data.isNew ? 'Create presentation' : 'Save changes'}</button>
			<a href={backHref} class="cancel-link">Cancel</a>
		</div>
	</form>

	{#if !data.isNew}
		<!-- Forms outside the main form (HTML forbids nesting) -->
		<form
			id="delete-file-form"
			method="POST"
			action="?/deleteFile"
			use:enhance={({ cancel }) => {
				if (!confirm('Remove the file of this presentation?')) return cancel();
				return async ({ update }) => {
					await update({ reset: false });
					p.lien = '';
				};
			}}
		></form>

		<section class="danger-zone">
			<h2>Delete this presentation</h2>
			<p>It disappears from the programme and the archives. Its file is not deleted.</p>
			<form
				method="POST"
				action="?/delete"
				use:enhance={({ cancel }) => {
					if (!confirm(`Delete "${data.presentation.titre || 'this presentation'}"? This cannot be undone.`)) cancel();
				}}
			>
				<button type="submit" class="btn btn-sm btn-danger-outline">Delete presentation</button>
			</form>
		</section>
	{/if}
</div>

<style>
	.edit-page {
		padding: 2rem;
		max-width: 860px;
	}

	.back-link {
		display: inline-block;
		margin-bottom: 1rem;
		font-size: 0.9rem;
		color: var(--color-primary);
		text-decoration: none;
	}

	.back-link:hover {
		text-decoration: underline;
	}

	.page-head {
		margin-bottom: 1.5rem;
	}

	.page-head h1 {
		margin: 0;
		font-size: 1.75rem;
	}

	.context {
		margin: 0.35rem 0 0;
		color: var(--color-text-light);
		font-size: 0.95rem;
	}

	.type-tag {
		display: inline-block;
		margin-right: 0.4rem;
		padding: 0.05rem 0.5rem;
		border-radius: 9999px;
		border: 1px solid var(--color-border);
		background: var(--color-bg-alt);
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.card {
		background: white;
		border: 1px solid var(--color-border);
		border-radius: 0.5rem;
		padding: 1.5rem;
		margin-bottom: 1.25rem;
	}

	.card h2,
	.danger-zone h2 {
		margin: 0 0 1rem;
		font-size: 1.1rem;
	}

	.card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1rem;
	}

	.card-head h2 {
		margin: 0;
	}

	.field {
		margin-bottom: 1rem;
	}

	.field:last-child {
		margin-bottom: 0;
	}

	.row {
		display: flex;
		gap: 1rem;
	}

	.grow {
		flex: 1;
		min-width: 0;
	}

	.narrow {
		width: 7rem;
	}

	.author-info {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 0.35rem 1rem;
		margin: 0.5rem 0 0;
		font-size: 0.9rem;
	}

	.author-info dt {
		color: var(--color-text-light);
	}

	.author-info dd {
		margin: 0;
		overflow-wrap: anywhere;
	}

	.author-info a,
	.hint a {
		color: var(--color-primary);
	}

	.missing {
		color: #b45309;
	}

	.hint {
		margin: 0.5rem 0 0;
		font-size: 0.8rem;
		color: var(--color-text-light);
	}

	.toggle {
		font-size: 0.8rem;
		padding: 0.2rem 0.7rem;
		background: var(--color-bg-alt);
		border: 1px solid var(--color-border);
		border-radius: 0.25rem;
		cursor: pointer;
		color: var(--color-primary);
	}

	.md-preview {
		min-height: 8rem;
		padding: 0.75rem;
		border: 1px solid var(--color-border);
		border-radius: 0.375rem;
		background: var(--color-bg-alt);
		line-height: 1.6;
	}

	.md-preview :global(p) {
		margin: 0 0 0.75rem;
	}

	.file-box {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.9rem 1rem;
		border: 1px dashed var(--color-border);
		border-radius: 0.5rem;
		background: var(--color-bg-alt);
	}

	.file-link {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-width: 0;
		color: var(--color-primary);
		font-weight: 500;
		overflow-wrap: anywhere;
	}

	.no-file {
		color: var(--color-text-light);
	}

	.file-actions {
		display: flex;
		gap: 0.5rem;
	}

	.upload-btn {
		cursor: pointer;
	}

	.upload-btn.busy {
		opacity: 0.6;
		cursor: wait;
	}

	.hidden-input {
		display: none;
	}

	.error-text {
		margin: 0.5rem 0 0;
		font-size: 0.85rem;
		color: #991b1b;
	}

	.advanced {
		margin-top: 1rem;
	}

	.advanced summary {
		cursor: pointer;
		font-size: 0.85rem;
		color: var(--color-text-light);
		margin-bottom: 0.75rem;
	}

	.actions-bar {
		position: sticky;
		bottom: 0;
		display: flex;
		gap: 0.75rem;
		padding: 1rem 0;
		background: var(--color-bg);
		border-top: 1px solid var(--color-border);
	}

	.actions-bar {
		align-items: center;
	}

	.cancel-link {
		color: var(--color-text-light);
		font-weight: 500;
		text-decoration: none;
	}

	.cancel-link:hover {
		color: var(--color-text);
		text-decoration: underline;
	}

	.btn-sm {
		padding: 0.4rem 0.85rem;
		font-size: 0.85rem;
	}

	.btn-danger-outline {
		background: white;
		color: #b91c1c;
		border: 1px solid #fca5a5;
		border-radius: 0.375rem;
		cursor: pointer;
	}

	.btn-danger-outline:hover {
		background: #fef2f2;
	}

	.danger-zone {
		margin-top: 2.5rem;
		padding: 1.25rem 1.5rem;
		border: 1px solid #fecaca;
		border-radius: 0.5rem;
	}

	.danger-zone p {
		margin: 0 0 1rem;
		font-size: 0.9rem;
		color: var(--color-text-light);
	}

	.alert {
		padding: 0.85rem 1rem;
		border-radius: 0.5rem;
		margin-bottom: 1.25rem;
		font-size: 0.9rem;
	}

	.alert-success {
		background: #f0fdf4;
		border: 1px solid #bbf7d0;
		color: #166534;
	}

	.alert-error {
		background: #fef2f2;
		border: 1px solid #fecaca;
		color: #991b1b;
	}

	@media (max-width: 640px) {
		.edit-page {
			padding: 1rem;
		}

		.row {
			flex-direction: column;
		}

		.narrow {
			width: 100%;
		}
	}
</style>
