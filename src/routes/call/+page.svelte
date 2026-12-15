<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import Sidebar from '#lib/components/Sidebar.svelte';
	import SEO from '#lib/components/SEO.svelte';
	import { TIDY_NOTICE, tidyPaste } from '#lib/utils/tidyPaste.js';
	import { config, phdCompletionYears } from '#lib/config.js';
	import {
		CALL_FIELDS,
		GENDER_OPTIONS,
		birthYears,
		SUMMARY_MAX,
		SUMMARY_MIN,
		TEXT_MAX,
		formatSize,
		hasPdfSignature,
		isPhdStatus,
		validateCallFields,
		validateCallFile,
		type CallErrors,
		type CallField
	} from '#lib/call/validation.js';

	interface Props {
		data: {
			countries: Array<{ id: number; name: string }>;
		};
		form?: {
			error?: string;
			errors?: CallErrors;
			values?: Record<string, string>;
		} | null;
	}

	let { data, form }: Props = $props();

	let loading = $state(false);
	let mounted = $state(false);
	let banner: HTMLDivElement | undefined = $state();
	let statusSelect: HTMLSelectElement | undefined = $state();

	// Field errors: from the server (also without JavaScript), or from the check run in the
	// browser before sending. Each one goes away as soon as the field is changed.
	let errors = $derived<CallErrors>({ ...(form?.errors ?? {}) });
	// A message about the whole application (duplicate, server error, call closed)
	let generalError = $derived(form?.error ?? '');
	const errorList = $derived(CALL_FIELDS.filter((f) => errors[f]));

	let selectedStatus = $derived(form?.values?.status ?? '');
	const isPhDStudent = $derived(isPhdStatus(selectedStatus));
	// Without JavaScript the status cannot reveal the PhD fields: show them from the start
	const showPhdFields = $derived(isPhDStudent || !mounted);

	let summaryLength = $derived((form?.values?.phd_summary ?? '').length);
	let summaryTidied = $state(false);

	type FileField = 'cv' | 'paper';
	const fileLabels: Record<FileField, string> = { cv: 'CV', paper: 'paper or research project' };
	let files = $state<Record<FileField, File | null>>({ cv: null, paper: null });
	let fileInputs = $state<Record<FileField, HTMLInputElement | undefined>>({ cv: undefined, paper: undefined });

	onMount(() => {
		mounted = true;
		// A status picked while the page was still loading
		if (statusSelect && statusSelect.value !== selectedStatus) selectedStatus = statusSelect.value;
		// Files kept by the browser (back button, reload)
		for (const field of ['cv', 'paper'] as const) {
			const file = fileInputs[field]?.files?.[0];
			if (file) void chooseFile(field, file);
		}
	});

	function clearError(field: string) {
		if (field in errors) errors = { ...errors, [field]: undefined };
	}

	function onFieldEdit(e: Event) {
		const name = (e.target as HTMLInputElement | null)?.name;
		if (name && name !== 'cv' && name !== 'paper') clearError(name);
	}

	function removeFile(field: FileField) {
		files[field] = null;
		const input = fileInputs[field];
		if (input) input.value = '';
	}

	// Checks a chosen file at once: type, size and PDF signature
	async function chooseFile(field: FileField, file: File | null) {
		clearError(field);
		let message = validateCallFile(file, fileLabels[field]);
		if (!message && file) {
			const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
			if (!hasPdfSignature(head))
				message = `Your ${fileLabels[field]} does not look like a PDF file. Please export it as PDF.`;
		}
		if (message && file) {
			removeFile(field);
			errors = { ...errors, [field]: message };
			return;
		}
		files[field] = file;
	}

	async function showErrors() {
		await tick();
		banner?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		banner?.focus({ preventScroll: true });
	}

	const inputClass =
		'w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent';
	const fieldClass = (field: CallField) =>
		`${inputClass} ${errors[field] ? 'border-red-500 bg-red-50/40' : 'border-border'}`;
	const describedBy = (field: CallField, hint?: string) =>
		[errors[field] ? `${field}-error` : '', hint ?? ''].filter(Boolean).join(' ') || undefined;
</script>

{#snippet fieldError(field: CallField)}
	{#if errors[field]}
		<p id="{field}-error" class="mt-1 text-sm text-red-700">{errors[field]}</p>
	{/if}
{/snippet}

{#snippet fileZone(field: FileField, label: string, hint: string)}
	<div class="mb-6">
		<label for={field} class="block mb-2 font-medium text-text">{label} *</label>
		<div
			class="relative border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 hover:border-primary hover:bg-bg-alt focus-within:ring-2 focus-within:ring-primary {errors[field]
				? 'border-red-500 bg-red-50/40'
				: files[field]
					? 'border-secondary bg-bg-alt'
					: 'border-border'}"
		>
			<input
				type="file"
				id={field}
				name={field}
				accept=".pdf,application/pdf"
				required
				aria-invalid={errors[field] ? 'true' : undefined}
				aria-describedby={describedBy(field, `${field}-hint`)}
				class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
				bind:this={fileInputs[field]}
				onchange={(e) => chooseFile(field, e.currentTarget.files?.[0] ?? null)}
			/>
			{#if files[field]}
				<p class="m-0 text-primary font-semibold break-all">{files[field]?.name}</p>
				<p class="m-0 mt-1 text-sm text-text-light">
					{formatSize(files[field]?.size ?? 0)} · click or drop another file to replace it
				</p>
				<button
					type="button"
					class="relative z-10 mt-3 text-sm underline text-text-light hover:text-primary bg-transparent border-0 cursor-pointer"
					onclick={() => removeFile(field)}
				>
					Remove
				</button>
			{:else}
				<p class="m-0 text-text-light">Choose a PDF file or drag it here</p>
			{/if}
		</div>
		{@render fieldError(field)}
		<p id="{field}-hint" class="text-sm text-text-light mt-2">{hint}</p>
	</div>
{/snippet}

<SEO
	title="Apply to IOEA {config.currentYear}, PhD Summer School"
	description="Apply to the IOEA {config.currentYear} summer school ({config.session.fullDateRange}, {config.venue.name}). Open to Ph.D. students, post-docs and young researchers.{config.deadlines.application ? ` Deadline: ${config.deadlines.application}.` : ''}"
/>

<PageHeader title="Application form - IOEA {config.currentYear}" />

<section class="section-space">
	<div class="container">
		<div class="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
			<div class="main-content">
				{#if config.deadlines.application || config.deadlines.notification}
					<!-- The sidebar with the dates is hidden on small screens -->
					<p class="lg:hidden mb-6 p-4 bg-bg-alt rounded-lg text-sm">
						{#if config.deadlines.application}<strong>Deadline:</strong> {config.deadlines.application}{/if}
						{#if config.deadlines.application && config.deadlines.notification}<br />{/if}
						{#if config.deadlines.notification}<strong>Notification:</strong> {config.deadlines.notification}{/if}
					</p>
				{/if}

				{#if generalError || errorList.length}
					<div
						bind:this={banner}
						tabindex="-1"
						role="alert"
						class="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg focus:outline-none scroll-mt-32"
					>
						{#if generalError}
							<p class="text-sm font-semibold text-red-800 m-0">{generalError}</p>
						{/if}
						{#if errorList.length}
							<p class="text-sm font-semibold text-red-800 m-0 {generalError ? 'mt-2' : ''}">
								{errorList.length === 1
									? 'Please correct the field below:'
									: `Please correct the ${errorList.length} fields below:`}
							</p>
							<ul class="mt-2 mb-0 pl-5 text-sm text-red-700 list-disc">
								{#each errorList as field (field)}
									<li><a href="#{field}" class="text-red-700 underline">{errors[field]}</a></li>
								{/each}
							</ul>
						{/if}
					</div>
				{/if}

				<form
					method="POST"
					enctype="multipart/form-data"
					oninput={onFieldEdit}
					onchange={onFieldEdit}
					use:enhance={({ formData, cancel }) => {
						// Check everything before sending: nothing is uploaded while a field is wrong,
						// and the chosen files stay selected
						const values: Record<string, string> = {};
						for (const field of CALL_FIELDS) values[field] = String(formData.get(field) ?? '').trim();
						const found: CallErrors = validateCallFields(values, formData.has('consent'));
						for (const field of ['cv', 'paper'] as const) {
							const message = errors[field] ?? validateCallFile(files[field], fileLabels[field]);
							if (message) found[field] = message;
						}
						if (Object.keys(found).length) {
							cancel();
							errors = found;
							generalError = '';
							void showErrors();
							return;
						}

						loading = true;
						return async ({ result, update }) => {
							if (result.type === 'redirect') {
								await goto(result.location);
								return;
							}
							loading = false;
							await update({ reset: false });
							// A file refused by the server must be chosen again
							if (result.type === 'failure') {
								for (const field of ['cv', 'paper'] as const) if (errors[field]) removeFile(field);
							}
							void showErrors();
						};
					}}
					class="space-y-8 [&_input]:scroll-mt-40 [&_select]:scroll-mt-40 [&_textarea]:scroll-mt-40"
					novalidate
				>
					<p class="text-sm text-text-light m-0">Fields marked with * are required.</p>

					<!-- Section 1: Personal Information -->
					<div class="bg-white p-8 rounded-lg border border-border">
						<div class="flex items-center gap-3 mb-6 pb-3 border-b-2 border-border">
							<span class="flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full font-semibold text-sm">1</span>
							<h2 class="m-0">{config.callSteps[1]}</h2>
						</div>

						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div class="mb-4">
								<label for="first_name" class="block mb-2 font-medium text-text">First Name *</label>
								<input
									type="text"
									id="first_name"
									name="first_name"
									class={fieldClass('first_name')}
									aria-invalid={errors.first_name ? 'true' : undefined}
									aria-describedby={describedBy('first_name')}
									required
									maxlength={TEXT_MAX}
									defaultValue={form?.values?.first_name ?? ''}
									autocomplete="given-name"
								/>
								{@render fieldError('first_name')}
							</div>
							<div class="mb-4">
								<label for="last_name" class="block mb-2 font-medium text-text">Last Name *</label>
								<input
									type="text"
									id="last_name"
									name="last_name"
									class={fieldClass('last_name')}
									aria-invalid={errors.last_name ? 'true' : undefined}
									aria-describedby={describedBy('last_name')}
									required
									maxlength={TEXT_MAX}
									defaultValue={form?.values?.last_name ?? ''}
									autocomplete="family-name"
								/>
								{@render fieldError('last_name')}
							</div>
						</div>

						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div class="mb-4">
								<label for="email" class="block mb-2 font-medium text-text">Email Address *</label>
								<input
									type="email"
									id="email"
									name="email"
									class={fieldClass('email')}
									aria-invalid={errors.email ? 'true' : undefined}
									aria-describedby={describedBy('email')}
									required
									maxlength={TEXT_MAX}
									defaultValue={form?.values?.email ?? ''}
									autocomplete="email"
									placeholder="name@example.com"
								/>
								{@render fieldError('email')}
							</div>
							<div class="mb-4">
								<label for="nationality" class="block mb-2 font-medium text-text">Nationality *</label>
								<select
									id="nationality"
									name="nationality"
									class={fieldClass('nationality')}
									aria-invalid={errors.nationality ? 'true' : undefined}
									aria-describedby={describedBy('nationality')}
									required
								>
									<option value="">Select a country</option>
									{#each data.countries as country (country.id)}
										<option value={country.id} selected={form?.values?.nationality === String(country.id)}>
											{country.name}
										</option>
									{/each}
								</select>
								{@render fieldError('nationality')}
							</div>
						</div>

						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div class="mb-4">
								<label for="gender" class="block mb-2 font-medium text-text">Gender *</label>
								<select
									id="gender"
									name="gender"
									class={fieldClass('gender')}
									aria-invalid={errors.gender ? 'true' : undefined}
									aria-describedby={describedBy('gender')}
									required
								>
									<option value="">Select</option>
									{#each Object.entries(GENDER_OPTIONS) as [code, label] (code)}
										<option value={code} selected={form?.values?.gender === code}>{label}</option>
									{/each}
								</select>
								{@render fieldError('gender')}
							</div>
							<div class="mb-4">
								<label for="birth_year" class="block mb-2 font-medium text-text">Year of Birth *</label>
								<input
									type="number"
									id="birth_year"
									name="birth_year"
									class={fieldClass('birth_year')}
									aria-invalid={errors.birth_year ? 'true' : undefined}
									aria-describedby={describedBy('birth_year')}
									required
									min={birthYears.min}
									max={birthYears.max}
									step="1"
									inputmode="numeric"
									autocomplete="bday-year"
									placeholder="e.g. {birthYears.max - 10}"
									defaultValue={form?.values?.birth_year ?? ''}
								/>
								{@render fieldError('birth_year')}
							</div>
						</div>

						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div class="mb-4">
								<label for="status" class="block mb-2 font-medium text-text">Current Status *</label>
								<select
									id="status"
									name="status"
									class={fieldClass('status')}
									aria-invalid={errors.status ? 'true' : undefined}
									aria-describedby={describedBy('status')}
									required
									bind:this={statusSelect}
									onchange={(e) => (selectedStatus = e.currentTarget.value)}
								>
									<option value="">Select</option>
									{#each Object.entries(config.statusOptions) as [value, label] (value)}
										<option {value} selected={selectedStatus === value}>{label}</option>
									{/each}
								</select>
								{@render fieldError('status')}
							</div>
							<div class="mb-4">
								<label for="domain" class="block mb-2 font-medium text-text">Research Domain *</label>
								<input
									type="text"
									id="domain"
									name="domain"
									class={fieldClass('domain')}
									aria-invalid={errors.domain ? 'true' : undefined}
									aria-describedby={describedBy('domain')}
									required
									maxlength={TEXT_MAX}
									placeholder="e.g., Economics, Management, Law"
									defaultValue={form?.values?.domain ?? ''}
								/>
								{@render fieldError('domain')}
							</div>
						</div>

						<div class="mb-4">
							<label for="diploma" class="block mb-2 font-medium text-text">Highest Diploma Obtained *</label>
							<input
								type="text"
								id="diploma"
								name="diploma"
								class={fieldClass('diploma')}
								aria-invalid={errors.diploma ? 'true' : undefined}
								aria-describedby={describedBy('diploma')}
								required
								maxlength={TEXT_MAX}
								placeholder="e.g., Master in Economics"
								defaultValue={form?.values?.diploma ?? ''}
							/>
							{@render fieldError('diploma')}
						</div>
					</div>

					<!-- Section 2: Affiliation & Project -->
					<div class="bg-white p-8 rounded-lg border border-border">
						<div class="flex items-center gap-3 mb-6 pb-3 border-b-2 border-border">
							<span class="flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full font-semibold text-sm">2</span>
							<h2 class="m-0">{config.callSteps[2]}</h2>
						</div>

						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div class="mb-4">
								<label for="university" class="block mb-2 font-medium text-text">University / Institution *</label>
								<input
									type="text"
									id="university"
									name="university"
									class={fieldClass('university')}
									aria-invalid={errors.university ? 'true' : undefined}
									aria-describedby={describedBy('university')}
									required
									maxlength={TEXT_MAX}
									autocomplete="organization"
									defaultValue={form?.values?.university ?? ''}
								/>
								{@render fieldError('university')}
							</div>
							<div class="mb-4">
								<label for="department" class="block mb-2 font-medium text-text">Department *</label>
								<input
									type="text"
									id="department"
									name="department"
									class={fieldClass('department')}
									aria-invalid={errors.department ? 'true' : undefined}
									aria-describedby={describedBy('department')}
									required
									maxlength={TEXT_MAX}
									defaultValue={form?.values?.department ?? ''}
								/>
								{@render fieldError('department')}
							</div>
						</div>

						<div class="mb-4">
							<label for="country" class="block mb-2 font-medium text-text">Institution Country *</label>
							<select
								id="country"
								name="country"
								class={fieldClass('country')}
								aria-invalid={errors.country ? 'true' : undefined}
								aria-describedby={describedBy('country')}
								required
							>
								<option value="">Select a country</option>
								{#each data.countries as country (country.id)}
									<option value={country.id} selected={form?.values?.country === String(country.id)}>
										{country.name}
									</option>
								{/each}
							</select>
							{@render fieldError('country')}
						</div>

						<h3 class="mt-6 mb-4 pb-2 border-b border-border text-lg">
							{isPhDStudent ? 'PhD Project' : 'Research Project'}
						</h3>

						<div class="mb-4">
							<label for="phd_title" class="block mb-2 font-medium text-text">
								{isPhDStudent ? 'Title of PhD' : 'Title of Research Project'} *
							</label>
							<input
								type="text"
								id="phd_title"
								name="phd_title"
								class={fieldClass('phd_title')}
								aria-invalid={errors.phd_title ? 'true' : undefined}
								aria-describedby={describedBy('phd_title')}
								required
								maxlength={TEXT_MAX}
								defaultValue={form?.values?.phd_title ?? ''}
							/>
							{@render fieldError('phd_title')}
						</div>

						{#if showPhdFields}
							{#if !mounted}
								<p class="text-sm text-text-light mb-4">For PhD students only:</p>
							{/if}
							<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div class="mb-4">
									<label for="phd_ad_name" class="block mb-2 font-medium text-text">Supervisor Name *</label>
									<input
										type="text"
										id="phd_ad_name"
										name="phd_ad_name"
										class={fieldClass('phd_ad_name')}
										aria-invalid={errors.phd_ad_name ? 'true' : undefined}
										aria-describedby={describedBy('phd_ad_name')}
										required
										maxlength={TEXT_MAX}
										defaultValue={form?.values?.phd_ad_name ?? ''}
									/>
									{@render fieldError('phd_ad_name')}
								</div>
								<div class="mb-4">
									<label for="phd_ad_mail" class="block mb-2 font-medium text-text">Supervisor Email *</label>
									<input
										type="email"
										id="phd_ad_mail"
										name="phd_ad_mail"
										class={fieldClass('phd_ad_mail')}
										aria-invalid={errors.phd_ad_mail ? 'true' : undefined}
										aria-describedby={describedBy('phd_ad_mail')}
										required
										maxlength={TEXT_MAX}
										defaultValue={form?.values?.phd_ad_mail ?? ''}
									/>
									{@render fieldError('phd_ad_mail')}
								</div>
							</div>

							<div class="mb-4">
								<label for="phd_year" class="block mb-2 font-medium text-text">Expected Year of Completion *</label>
								<input
									type="number"
									id="phd_year"
									name="phd_year"
									class={fieldClass('phd_year')}
									aria-invalid={errors.phd_year ? 'true' : undefined}
									aria-describedby={describedBy('phd_year')}
									required
									min={phdCompletionYears.min}
									max={phdCompletionYears.max}
									step="1"
									inputmode="numeric"
									placeholder={String(config.currentYear + 1)}
									defaultValue={form?.values?.phd_year ?? ''}
								/>
								{@render fieldError('phd_year')}
							</div>
						{/if}

						<div class="mb-4">
							<label for="phd_summary" class="block mb-2 font-medium text-text">
								{isPhDStudent ? 'PhD Research Summary' : 'Research Summary'} *
							</label>
							<textarea
								id="phd_summary"
								name="phd_summary"
								class="{fieldClass('phd_summary')} resize-y min-h-[150px]"
								aria-invalid={errors.phd_summary ? 'true' : undefined}
								aria-describedby={describedBy('phd_summary', 'phd_summary-count')}
								rows="8"
								required
								maxlength={SUMMARY_MAX}
								defaultValue={form?.values?.phd_summary ?? ''}
								oninput={(e) => {
									summaryLength = e.currentTarget.value.trim().length;
									summaryTidied = false;
								}}
								onpaste={(e) => {
									if (tidyPaste(e)) summaryTidied = true;
								}}
								placeholder={isPhDStudent
									? 'Describe your PhD research, methodology, and expected contributions...'
									: 'Describe your research interests, current projects, and contributions...'}
							></textarea>
							{#if summaryTidied}
								<p class="mt-2 mb-0 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
									{TIDY_NOTICE}
								</p>
							{/if}
							<div class="flex justify-between gap-4 mt-1 text-sm">
								<div>{@render fieldError('phd_summary')}</div>
								<p
									id="phd_summary-count"
									class="m-0 shrink-0 {summaryLength < SUMMARY_MIN ? 'text-red-700' : 'text-text-light'}"
								>
									{summaryLength} / {SUMMARY_MAX} characters{summaryLength < SUMMARY_MIN
										? ` (minimum ${SUMMARY_MIN})`
										: ''}
								</p>
							</div>
						</div>
					</div>

					<!-- Section 3: File Uploads -->
					<div class="bg-white p-8 rounded-lg border border-border">
						<div class="flex items-center gap-3 mb-6 pb-3 border-b-2 border-border">
							<span class="flex items-center justify-center w-8 h-8 bg-secondary text-white rounded-full font-semibold text-sm">3</span>
							<h2 class="m-0">{config.callSteps[3]}</h2>
						</div>

						<p class="text-text-light mb-6">
							Please upload your CV and, in PDF format, either a paper (a work in progress is fine)
							or a presentation of your research project. Maximum file size: 5 MB per file.
						</p>

						{@render fileZone('cv', 'Curriculum Vitae (CV)', 'PDF format, max 5 MB.')}
						{@render fileZone(
							'paper',
							'Paper or research project',
							'PDF format, max 5 MB. A paper, even a work in progress, or a presentation of your research project.'
						)}

						<div class="mt-6">
							<label class="flex gap-3 cursor-pointer text-sm text-text-light">
								<input
									type="checkbox"
									id="consent"
									name="consent"
									required
									aria-invalid={errors.consent ? 'true' : undefined}
									aria-describedby={describedBy('consent')}
									class="mt-1 flex-shrink-0"
								/>
								<span>
									I confirm that the information provided is accurate and I agree to the
									processing of my personal data for the purpose of this application, as
									described in the <a href="/privacy" target="_blank" rel="noopener">privacy policy</a>
									(opens in a new tab, so your form is kept).
								</span>
							</label>
							{@render fieldError('consent')}
						</div>
					</div>

					<!-- Submit Button -->
					<div class="text-right">
						<button type="submit" class="btn btn-primary" disabled={loading}>
							{#if loading}
								<span class="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
								Sending your application…
							{:else}
								Submit Application
							{/if}
						</button>
					</div>
				</form>
			</div>

			<aside class="sticky top-[100px] self-start hidden lg:block">
				<Sidebar showBrochure={false} showPhotos={false} />

				<div class="sidebar-widget bg-bg-alt rounded-lg p-6 mt-6">
					<h3 class="mb-4 text-lg font-semibold text-primary">Important Dates</h3>
					<ul class="list-none p-0 m-0">
						<li class="py-3 border-b border-border last:border-b-0">
							<strong>Deadline:</strong><br />
							{config.deadlines.application}
						</li>
						<li class="py-3 border-b border-border last:border-b-0">
							<strong>Notification:</strong><br />
							{config.deadlines.notification}
						</li>
					</ul>
				</div>
			</aside>
		</div>
	</div>
</section>
