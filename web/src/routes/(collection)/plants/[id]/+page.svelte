<script lang="ts">
	import { resolve } from '$app/paths';
	import Thumb from '#lib/components/Thumb.svelte';
	import { crossLabel } from '#lib/cross-years.ts';
	import { formatDate } from '#lib/dates.ts';
	import { genusName, plantFormName, plantStatusName } from '#lib/lookups.ts';
	import { plantStatusClass } from '#lib/plant-status-style.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const plant = $derived(data.plant);
	const plantId = $derived(String(plant.id));

	const fields = $derived([
		['Origin', plant.origin],
		['Photo', plant.photo],
		['Sepals', plant.sepals],
		['Reverse', plant.reverse],
		['Nectaries', plant.nectaries],
		['Other', plant.other],
		['Plant form', [plantFormName(plant.formId), plant.formNote].filter(Boolean).join(' – ')],
		['Foliage', plant.foliage],
		['Notes', plant.notes],
		['Acquired from', plant.acquiredFrom],
		['Acquired date', formatDate(plant.acquiredDate)],
		['Status', plantStatusName(plant.plantStatusId)]
	] as const);

	const confirmDelete = (event: SubmitEvent) => {
		if (!confirm(`Delete ${plant.plantName}? Its crosses are kept.`)) event.preventDefault();
	};
</script>

<svelte:head><title>{plant.plantName} · Crosserator</title></svelte:head>

<article class="card space-y-6">
	<header class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
		<h1 class="text-xl font-semibold {plantStatusClass(plant.plantStatusId)}">
			{plant.plantName}
		</h1>
		<span class="text-sm text-stone-500">{genusName(plant.genusId)}</span>
		<div class="ml-auto flex gap-2">
			<a href={resolve('/(collection)/plants/[id]/edit', { id: plantId })} class="btn">
				Edit plant
			</a>
			<a href="{resolve('/(collection)/crosses/new')}?seed={plantId}" class="btn">Add cross</a>
		</div>
	</header>

	{#if plant.pictureIds.length}
		<div class="flex flex-wrap gap-2" aria-label="Photos">
			{#each plant.pictureIds as pictureId (pictureId)}
				<Thumb {pictureId} size="h-24" />
			{/each}
		</div>
	{/if}

	<dl class="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]" data-testid="plant-fields">
		{#each fields as [label, value] (label)}
			<dt class="font-medium text-stone-500">{label}</dt>
			<dd class="whitespace-pre-line">{value ?? ''}</dd>
		{/each}
		<dt class="font-medium text-stone-500">Created / modified</dt>
		<dd class="text-stone-600">
			{formatDate(plant.createdAt)} / {formatDate(plant.modifiedAt)}
		</dd>
	</dl>

	<section>
		<h2 class="mb-2 font-semibold">Crosses as seed parent ({data.seedCrosses.length})</h2>
		{#if data.seedCrosses.length === 0}
			<p class="text-sm text-stone-600">None yet.</p>
		{:else}
			<div class="overflow-x-auto">
				<table class="min-w-full text-sm" data-testid="seed-crosses">
					<thead class="text-left text-stone-500">
						<tr>
							<th class="pr-4 font-medium">Pollen parent</th>
							<th class="pr-4 font-medium">Number</th>
							<th class="pr-4 font-medium">Date</th>
							<th class="pr-4 font-medium">Thread</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						{#each data.seedCrosses as c (c.crossId)}
							<tr class="border-t border-stone-100">
								<td class="py-1 pr-4 {c.isFailed ? 'text-red-700 line-through' : ''}">
									<a
										href={resolve('/(collection)/plants/[id]', { id: String(c.pollenPlantId) })}
										class="hover:underline"
									>
										{c.pollenPlantName}
									</a>
								</td>
								<td class="pr-4 whitespace-nowrap">
									{crossLabel(c.crossNumberYear, c.crossNumber)}
								</td>
								<td class="pr-4 whitespace-nowrap">{formatDate(c.crossDate)}</td>
								<td class="pr-4">{c.threadColor ?? ''}</td>
								<td>
									<a
										href={resolve('/(collection)/crosses/[id]/edit', { id: String(c.crossId) })}
										class="link"
									>
										Edit
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>

	<section id="pollen">
		<h2 class="mb-2 font-semibold">Crosses as pollen parent ({data.pollenCrosses.length})</h2>
		{#if data.pollenCrosses.length === 0}
			<p class="text-sm text-stone-600">None.</p>
		{:else}
			<div class="overflow-x-auto">
				<table class="min-w-full text-sm" data-testid="pollen-crosses">
					<thead class="text-left text-stone-500">
						<tr>
							<th class="pr-4 font-medium">Seed parent</th>
							<th class="pr-4 font-medium">Number</th>
							<th class="pr-4 font-medium">Date</th>
							<th class="pr-4 font-medium">Thread</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						{#each data.pollenCrosses as c (c.crossId)}
							<tr class="border-t border-stone-100">
								<td class="py-1 pr-4 {c.isFailed ? 'text-red-700 line-through' : ''}">
									<a
										href={resolve('/(collection)/plants/[id]', { id: String(c.seedPlantId) })}
										class="hover:underline {plantStatusClass(c.seedPlantStatusId)}"
									>
										{c.seedPlantName}
									</a>
								</td>
								<td class="pr-4 whitespace-nowrap">
									{crossLabel(c.crossNumberYear, c.crossNumber)}
								</td>
								<td class="pr-4 whitespace-nowrap">{formatDate(c.crossDate)}</td>
								<td class="pr-4">{c.threadColor ?? ''}</td>
								<td>
									<a
										href={resolve('/(collection)/crosses/[id]/edit', { id: String(c.crossId) })}
										class="link"
									>
										Edit
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>

	<form
		method="POST"
		action="?/delete"
		class="border-t border-stone-100 pt-4"
		onsubmit={confirmDelete}
	>
		<button class="btn btn-danger">Delete plant</button>
	</form>
</article>
