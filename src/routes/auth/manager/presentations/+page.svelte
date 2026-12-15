<script lang="ts">
	import { enhance } from '$app/forms';
	import { refreshAll } from '$app/navigation';
	import { config } from '#lib/config.js';
	import { page } from '$app/state';
	import { fileName, lienType, resolvedLien as resolveLien, themeKind, themeTitle, themeYear } from '#lib/presentations.js';

	interface Presentation {
		id: number;
		id_auteur: number;
		titre: string;
		resume: string;
		lien: string;
		id_themes: number;
		rang: number;
	}

	interface Author {
		id: number;
		prenom: string;
		nom: string;
		instit: string;
		home?: string | null;
	}

	interface Theme {
		id: number;
		theme: string;
		lecwp?: string | null;
		date_new: Date | string;
	}

	interface Props {
		data: {
			presentations: Presentation[];
			authors: Author[];
			themes: Theme[];
		};
		form?: {
			error?: string;
			success?: boolean;
			message?: string;
			action?: string;
		};
	}

	let { data, form }: Props = $props();


	// Upload state per presentation id
	let uploading = $state<Record<number, boolean>>({});
	let uploadError = $state<Record<number, string>>({});

	function authorName(id: number) {
		const a = data.authors.find((a) => a.id === id);
		return a ? `${a.prenom} ${a.nom}` : '—';
	}

	function resolvedLien(p: Presentation): string {
		const themeById = new Map(data.themes.map((t) => [t.id, t]));
		return resolveLien(p.lien, themeYear(themeById.get(p.id_themes)));
	}

	async function handleFileSelect(p: Presentation, input: HTMLInputElement) {
		const file = input.files?.[0];
		if (!file) return;

		const themeById = new Map(data.themes.map((t) => [t.id, t]));
		const year = themeYear(themeById.get(p.id_themes)) || config.currentYear;
		const author = data.authors.find((a) => a.id === p.id_auteur);

		uploading = { ...uploading, [p.id]: true };
		uploadError = { ...uploadError, [p.id]: '' };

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
				const msg = await res.text();
				uploadError = { ...uploadError, [p.id]: msg || 'Upload failed' };
				return;
			}

			const { path } = await res.json();

			// Persist new lien via form action
			const lienFd = new FormData();
			lienFd.append('id', String(p.id));
			lienFd.append('lien', path);
			await fetch('?/updateLien', { method: 'POST', body: lienFd });

			await refreshAll();
		} catch {
			uploadError = { ...uploadError, [p.id]: 'Upload failed' };
		} finally {
			uploading = { ...uploading, [p.id]: false };
			input.value = '';
		}
	}

	// Group by year → theme, most recent year first
	const byYear = $derived(() => {
		const themeById = new Map(data.themes.map((t) => [t.id, t]));
		const yearMap = new Map<number, Map<number, { theme: Theme | undefined; items: Presentation[] }>>();

		for (const p of data.presentations) {
			const t = themeById.get(p.id_themes);
			const year = themeYear(t);
			if (!yearMap.has(year)) yearMap.set(year, new Map());
			const themeMap = yearMap.get(year)!;
			if (!themeMap.has(p.id_themes)) themeMap.set(p.id_themes, { theme: t, items: [] });
			themeMap.get(p.id_themes)!.items.push(p);
		}

		return [...yearMap.entries()]
			.sort(([a], [b]) => b - a)
			.map(([year, themeMap]) => {
				const themes = [...themeMap.values()].sort((a, b) => (a.theme?.id ?? 0) - (b.theme?.id ?? 0));
				return { year, themes, count: themes.reduce((n, g) => n + g.items.length, 0) };
			});
	});
</script>

<svelte:head>
	<title>Presentations | IOEA Admin</title>
</svelte:head>

<div class="admin-page">
	<header class="auth-header">
		<h1>Presentations</h1>
		<a href="/auth/manager/presentations/new" class="btn btn-primary">+ New presentation</a>
	</header>

	{#if page.url.searchParams.has('deleted')}
		<div class="alert alert-success">Presentation deleted.</div>
	{/if}
	{#if form?.message}
		<div class="alert {form.success ? 'alert-success' : 'alert-error'}">
			{form.message}
		</div>
	{/if}
	{#if form?.error && !form?.message}
		<div class="alert alert-error">{form.error}</div>
	{/if}

	<!-- Stats -->
	<div class="stats-grid">
		<div class="stat-card">
			<span class="stat-value">{data.presentations.length}</span>
			<span class="stat-label">Total</span>
		</div>
		<div class="stat-card">
			<span class="stat-value">{data.themes.length}</span>
			<span class="stat-label">Themes</span>
		</div>
		<div class="stat-card">
			<span class="stat-value">{data.authors.length}</span>
			<span class="stat-label">Authors</span>
		</div>
	</div>

	<!-- Presentations grouped by theme -->
	{#if data.presentations.length === 0}
		<p class="empty-state">No presentations yet.</p>
	{:else}
		{#each byYear() as { year, themes, count }, yi (year)}
			<details class="year-section" open={yi === 0}>
				<summary class="year-heading">
					<svg class="chevron" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
					{year > 0 ? year : 'Unknown year'}
					<span class="year-count">{count} presentation{count !== 1 ? 's' : ''}</span>
				</summary>

				{#each themes as group}
					<div class="theme-block">
						<h3 class="theme-heading" class:untitled={!group.theme?.theme?.trim()}>
							{#if group.theme?.lecwp}
								<span class="type-tag">{group.theme.lecwp === 'lectures' ? 'Lecture' : 'Workshop'}</span>
							{/if}
							{themeTitle(group.theme)}
							{#if group.theme}
								<a href="/auth/manager/presentations/new?theme={group.theme.id}" class="add-link">+ Add a presentation</a>
							{/if}
						</h3>

				<div class="table-container">
					<table class="data-table">
						<colgroup>
							<col class="c-id" />
							<col />
							<col class="c-author" />
							<col class="c-rang" />
							<col class="c-file" />
							<col class="c-actions" />
						</colgroup>
						<thead>
							<tr>
								<th>#</th>
								<th>Title</th>
								<th>Author</th>
								<th>Order</th>
								<th>File</th>
								<th><span class="sr-only">Actions</span></th>
							</tr>
						</thead>
						<tbody>
							{#each group.items as p}
								{@const type = lienType(p.lien)}
								{@const href = resolvedLien(p)}
									<tr>
										<td class="text-muted">{p.id}</td>
										<td class="font-medium">
											<a href="/auth/manager/presentations/{p.id}" class="title-link">{#if p.titre?.trim()}{p.titre}{:else}<span class="text-muted untitled">Untitled</span>{/if}</a>
										</td>
										<td>{authorName(p.id_auteur)}</td>
										<td>{p.rang}</td>
										<td class="file-cell">
											<div class="file-line">
												{#if href}
													<a href={href} target="_blank" rel="noopener noreferrer" class="file-link" title={p.lien}>
														<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
														<span class="file-name">{type === 'external' ? 'External link' : fileName(p.lien)}</span>
													</a>
												{:else}
													<span class="text-muted">No file</span>
												{/if}
											</div>
											<div class="file-actions">
												<label class="link-btn" class:loading={uploading[p.id]}>
													{uploading[p.id] ? 'Uploading…' : href ? 'Replace' : 'Upload'}
													<input
														type="file"
														accept=".pdf,.ppt,.pptx"
														class="hidden-input"
														disabled={uploading[p.id]}
														onchange={(e) => handleFileSelect(p, e.currentTarget as HTMLInputElement)}
													/>
												</label>
												{#if type === 'managed'}
													<form
														method="POST"
														action="?/deleteFile"
														use:enhance={({ cancel }) => {
															if (!confirm(`Remove the file of "${p.titre}"?`)) cancel();
														}}
														class="inline-form"
													>
														<input type="hidden" name="id" value={p.id} />
														<input type="hidden" name="lien" value={p.lien} />
														<button type="submit" class="link-btn link-danger">Remove</button>
													</form>
												{/if}
											</div>
											{#if uploadError[p.id]}
												<span class="upload-error">{uploadError[p.id]}</span>
											{/if}
										</td>
										<td>
											<div class="action-buttons">
												<a href="/auth/manager/presentations/{p.id}" class="btn btn-secondary btn-sm">Edit</a>
												<form
													method="POST"
													action="?/delete"
													use:enhance={({ cancel }) => {
														if (!confirm(`Delete "${p.titre || 'this presentation'}"?`)) cancel();
													}}
													class="inline-form"
												>
													<input type="hidden" name="id" value={p.id} />
													<button type="submit" class="btn btn-danger btn-sm">Delete</button>
												</form>
											</div>
										</td>
									</tr>
							{/each}
						</tbody>
					</table>
				</div>
					</div>
				{/each}
			</details>
		{/each}
	{/if}
</div>

<style>
	.admin-page {
		padding: 2rem;
	}

	.auth-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 2rem;
	}

	.auth-header h1 {
		margin: 0;
		font-size: 1.75rem;
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.stat-card {
		background: white;
		padding: 1.25rem;
		border-radius: 0.5rem;
		border: 1px solid var(--color-border);
		text-align: center;
	}

	.stat-value {
		display: block;
		font-size: 1.75rem;
		font-weight: 700;
		color: var(--color-primary);
	}

	.stat-label {
		font-size: 0.85rem;
		color: var(--color-text-light);
	}

	.year-section {
		margin-bottom: 3rem;
	}

	.year-heading {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--color-primary);
		margin: 0 0 1.25rem;
		padding-bottom: 0.5rem;
		border-bottom: 3px solid var(--color-primary);
		cursor: pointer;
	}

	.year-heading {
		list-style: none;
		align-items: center;
	}

	.year-heading::-webkit-details-marker {
		display: none;
	}

	.chevron {
		flex-shrink: 0;
		transition: transform 0.15s;
	}

	.year-section[open] .chevron {
		transform: rotate(90deg);
	}

	.year-section:not([open]) .year-heading {
		margin-bottom: 0;
		border-bottom-width: 1px;
	}

	.year-section:not([open]) {
		margin-bottom: 1rem;
	}

	.year-count {
		font-size: 0.85rem;
		font-weight: 500;
		color: var(--color-text-light);
	}

	.theme-block {
		margin-bottom: 1.75rem;
	}

	.theme-heading.untitled {
		font-style: italic;
		font-weight: 400;
	}

	.theme-heading {
		font-size: 1rem;
		font-weight: 600;
		color: var(--color-text-light);
		margin: 0 0 0.5rem;
		padding-left: 0.75rem;
		border-left: 3px solid var(--color-border);
	}

	.table-container {
		background: white;
		border-radius: 0.5rem;
		overflow: hidden;
		border: 1px solid var(--color-border);
	}

	.data-table {
		width: 100%;
		border-collapse: collapse;
	}

	.data-table th,
	.data-table td {
		padding: 0.75rem 1rem;
		text-align: left;
		border-bottom: 1px solid var(--color-border);
	}

	.data-table th {
		background: var(--color-bg-alt);
		font-weight: 600;
		font-size: 0.85rem;
		color: var(--color-text-light);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.font-medium {
		font-weight: 500;
	}

	.text-muted {
		color: var(--color-text-light);
		font-size: 0.9rem;
	}

	.data-table {
		table-layout: fixed;
	}

	.c-id { width: 4rem; }
	.c-author { width: 13rem; }
	.c-rang { width: 5rem; }
	.c-file { width: 16rem; }
	.c-actions { width: 9.5rem; }

	.data-table td {
		vertical-align: middle;
		overflow-wrap: anywhere;
	}

	.title-link {
		color: inherit;
		text-decoration: none;
	}

	.title-link:hover {
		color: var(--color-primary);
		text-decoration: underline;
	}

	.add-link {
		margin-left: 0.75rem;
		font-family: 'Source Sans 3', system-ui, sans-serif;
		font-style: normal;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--color-secondary, #5a9fa2);
		text-decoration: none;
	}

	.add-link:hover {
		text-decoration: underline;
	}

	.untitled {
		font-style: italic;
	}

	.file-line {
		min-width: 0;
	}

	.file-link {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		max-width: 100%;
		font-size: 0.85rem;
		color: var(--color-primary);
		text-decoration: none;
	}

	.file-link:hover .file-name {
		text-decoration: underline;
	}

	.file-link svg {
		flex-shrink: 0;
	}

	.file-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.file-actions {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		margin-top: 0.3rem;
	}

	.link-btn {
		background: none;
		border: none;
		padding: 0;
		font: inherit;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--color-secondary, #5a9fa2);
		cursor: pointer;
	}

	.link-btn:hover {
		text-decoration: underline;
	}

	.link-btn.loading {
		opacity: 0.6;
		cursor: wait;
	}

	.link-danger {
		color: #b91c1c;
	}

	.hidden-input {
		display: none;
	}

	.upload-error {
		display: block;
		font-size: 0.75rem;
		color: #991b1b;
		margin-top: 0.2rem;
	}

	.type-tag {
		display: inline-block;
		margin-right: 0.5rem;
		padding: 0.1rem 0.5rem;
		border-radius: 9999px;
		background: var(--color-bg-alt);
		border: 1px solid var(--color-border);
		font-family: 'Source Sans 3', system-ui, sans-serif;
		font-style: normal;
		color: var(--color-text-light);
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		vertical-align: middle;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	.action-buttons {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}

	.inline-form {
		display: inline;
	}

	.btn-sm {
		padding: 0.35rem 0.75rem;
		font-size: 0.8rem;
	}

	.btn-secondary {
		background: var(--color-bg-alt);
		color: var(--color-text);
		border: 1px solid var(--color-border);
		border-radius: 0.375rem;
		cursor: pointer;
		transition: all 0.2s;
	}

	.btn-secondary:hover {
		background: var(--color-border);
	}

	.btn-danger {
		background: #fee2e2;
		color: #991b1b;
		border: 1px solid #fca5a5;
		border-radius: 0.375rem;
		cursor: pointer;
		transition: all 0.2s;
	}

	.btn-danger:hover {
		background: #fecaca;
	}



	.empty-state {
		color: var(--color-text-light);
		font-style: italic;
	}

	.alert {
		padding: 1rem;
		border-radius: 0.5rem;
		margin-bottom: 1.5rem;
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

	@media (max-width: 767px) {
		.table-container {
			overflow-x: auto;
		}

		.action-buttons {
			flex-direction: column;
		}
	}
</style>
