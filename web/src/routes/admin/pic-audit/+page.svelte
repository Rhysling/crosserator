<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const audit = $derived(data.audit);
	let rebuilding = $state(false);

	const submitOnChange = (event: Event) =>
		(event.currentTarget as HTMLElement).closest('form')?.requestSubmit();

	const viewTitles = {
		problems: 'Photos with missing files',
		notBackedUp: 'Photos not backed up',
		all: 'All photos'
	} as const;
</script>

<svelte:head><title>Photo audit · Crosserator</title></svelte:head>

<h1 class="mb-2 text-2xl font-semibold">Photo audit</h1>
<p class="mb-4 text-sm text-stone-600">
	Compares the photo records with the files on disk. Deleted photos keep their files and aren't
	listed.
</p>

<form method="GET" class="mb-4 flex flex-wrap items-center gap-3" data-testid="audit-filter">
	<label class="flex items-center gap-2 text-sm">
		User
		<select
			name="user"
			class="rounded-md border-stone-300 py-1 text-sm"
			value={data.filter.userId}
			onchange={submitOnChange}
		>
			<option value={0}>All users</option>
			{#each data.users as u (u.id)}<option value={u.id}>{u.displayName}</option>{/each}
		</select>
	</label>
	<label class="flex items-center gap-2 text-sm">
		Show
		<select
			name="view"
			class="rounded-md border-stone-300 py-1 text-sm"
			value={data.filter.view}
			onchange={submitOnChange}
		>
			<option value="problems">Missing files</option>
			<option value="notBackedUp">Not backed up</option>
			<option value="all">All photos</option>
		</select>
	</label>
	<noscript><button class="btn py-1">Show</button></noscript>
</form>

<dl class="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5" data-testid="audit-summary">
	{#each [['Photos', audit.summary.photos], ['Missing original', audit.summary.missingOriginal], ['Missing thumbnail', audit.summary.missingThumb], ['Not backed up', audit.summary.notBackedUp], ['Orphaned files', audit.summary.orphans]] as const as [label, value] (label)}
		<div class="card p-3">
			<dt class="text-xs text-stone-500">{label}</dt>
			<dd class="text-xl font-semibold">{value}</dd>
		</div>
	{/each}
</dl>

{#if audit.summary.missingThumb > 0}
	<form
		method="POST"
		action="?/rebuildThumbs"
		class="mb-4 flex items-center gap-3"
		use:enhance={() => {
			rebuilding = true;
			return async ({ update }) => {
				await update();
				rebuilding = false;
			};
		}}
	>
		<button class="btn" disabled={rebuilding}>
			{rebuilding ? 'Making thumbnails…' : 'Make missing thumbnails'}
		</button>
		<span class="text-sm text-stone-600">From the originals, where the original exists.</span>
	</form>
{/if}
{#if form}
	<p class="alert-success mb-4" role="status">
		Made {form.rebuilt} thumbnail{form.rebuilt === 1 ? '' : 's'}.
		{#if form.failed.length}Could not read photos {form.failed.join(', ')}.{/if}
	</p>
{/if}

<section class="card mb-6 p-0">
	<h2 class="border-b border-stone-100 px-4 py-2 font-semibold">
		{viewTitles[data.filter.view]} ({audit.rows.length})
	</h2>
	{#if audit.rows.length === 0}
		<p class="p-4 text-sm text-stone-600">None.</p>
	{:else}
		<div class="overflow-x-auto">
			<table class="min-w-full text-sm" data-testid="audit-rows">
				<thead class="text-left text-stone-500">
					<tr>
						<th class="px-4 py-2 font-medium">Photo</th>
						<th class="pr-4 font-medium">Plant</th>
						<th class="pr-4 font-medium">Genus</th>
						<th class="pr-4 font-medium">Owner</th>
						<th class="pr-4 font-medium">Original</th>
						<th class="pr-4 font-medium">Thumbnail</th>
						<th class="pr-4 font-medium">Display</th>
						<th class="pr-4 font-medium">Backed up</th>
					</tr>
				</thead>
				<tbody>
					{#each audit.rows as row (row.pictureId)}
						<tr class="border-t border-stone-100" data-picture-id={row.pictureId}>
							<td class="px-4 py-1">{row.pictureId}</td>
							<td class="pr-4">
								{#if row.userId === data.currentUserId && !row.plantIsDeleted}
									<a
										href={resolve('/(collection)/plants/[id]', { id: String(row.plantId) })}
										class="link"
									>
										{row.plantName}
									</a>
								{:else}
									{row.plantName}{row.plantIsDeleted ? ' (deleted)' : ''}
								{/if}
							</td>
							<td class="pr-4">{row.genusName}</td>
							<td class="pr-4">{row.userName}</td>
							<td class="pr-4 {row.hasOriginal ? '' : 'font-medium text-red-700'}">
								{row.hasOriginal ? 'Yes' : 'Missing'}
							</td>
							<td class="pr-4 {row.hasThumb ? '' : 'font-medium text-red-700'}">
								{row.hasThumb ? 'Yes' : 'Missing'}
							</td>
							<td class="pr-4 text-stone-600">{row.hasDisplay ? 'Yes' : 'Original'}</td>
							<td class="pr-4 {row.isBackedUp ? '' : 'text-amber-800'}">
								{row.isBackedUp ? 'Yes' : 'No'}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</section>

<section class="card p-0">
	<h2 class="border-b border-stone-100 px-4 py-2 font-semibold">
		Orphaned files ({audit.orphans.length})
	</h2>
	<p class="px-4 pt-2 text-sm text-stone-600">Files on disk with no photo record, for any user.</p>
	{#if audit.orphans.length === 0}
		<p class="p-4 text-sm text-stone-600">None.</p>
	{:else}
		<ul class="p-4 text-sm" data-testid="audit-orphans">
			{#each audit.orphans as orphan (orphan.pictureId)}
				<li>{orphan.pictureId}: {orphan.files.join(', ')}</li>
			{/each}
		</ul>
	{/if}
</section>
