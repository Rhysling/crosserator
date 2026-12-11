<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatDate } from '#lib/dates.ts';
	import { plantStatusClass } from '#lib/plant-status-style.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const submitOnChange = (event: Event) =>
		(event.currentTarget as HTMLElement).closest('form')?.requestSubmit();
</script>

<svelte:head><title>{data.year} crosses · Crosserator</title></svelte:head>

<div class="card">
	<form method="GET" class="mb-4 flex flex-wrap items-center gap-3" data-sveltekit-noscroll>
		<h1 class="text-xl font-semibold">Crosses by number</h1>
		<label class="sr-only" for="cross-year">Year</label>
		<select
			id="cross-year"
			name="year"
			class="rounded-md border-stone-300 py-1 text-sm"
			value={data.year}
			onchange={submitOnChange}
		>
			{#each data.years as y (y.id)}<option value={y.id}>{y.name}</option>{/each}
		</select>
		<noscript><button class="btn">Show</button></noscript>
	</form>

	{#if data.crosses.length === 0}
		<p class="text-sm text-stone-600">No crosses for {data.year}.</p>
	{:else}
		<div class="overflow-x-auto">
			<table class="min-w-full text-sm" data-testid="cross-briefs">
				<thead class="text-left text-stone-500">
					<tr>
						<th class="pr-4 font-medium">Number</th>
						<th class="pr-4 font-medium">Seed / pollen</th>
						<th class="pr-4 font-medium">Date</th>
						<th class="pr-4 font-medium">Thread</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each data.crosses as c (c.crossId)}
						<tr class="border-t border-stone-100">
							<td class="py-1 pr-4 {c.isFailed ? 'text-red-700 line-through' : ''}">
								{c.crossNumber}
							</td>
							<td class="pr-4">
								<a
									href={resolve('/(collection)/plants/[id]', { id: String(c.seedPlantId) })}
									class="hover:underline {plantStatusClass(c.seedPlantStatusId)}"
								>
									{c.seedPlantName}
								</a>
								/
								<span class={plantStatusClass(c.pollenPlantStatusId)}>{c.pollenPlantName}</span>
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
</div>
