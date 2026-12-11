<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Thumb from '#lib/components/Thumb.svelte';
	import { crossLabel } from '#lib/cross-years.ts';
	import { formatDate } from '#lib/dates.ts';
	import { GENERA, PLANT_STATUSES } from '#lib/lookups.ts';
	import { plantStatusClass } from '#lib/plant-status-style.ts';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// On small screens only one panel shows: the list on `/`, otherwise the page.
	const onList = $derived(page.url.pathname === '/');

	const selectedPlantId = $derived(
		page.route.id?.startsWith('/(collection)/plants/[id]') ? Number(page.params.id) : null
	);
	const selectedCrossId = $derived(
		page.route.id === '/(collection)/crosses/[id]/edit' ? Number(page.params.id) : null
	);

	const submitOnChange = (event: Event) =>
		(event.currentTarget as HTMLElement).closest('form')?.requestSubmit();
</script>

<div class="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
	<section
		class="{onList ? 'block' : 'hidden lg:block'} lg:sticky lg:top-4 lg:self-start"
		aria-label="Plant list"
	>
		<form
			method="GET"
			action={resolve('/(collection)')}
			class="card mb-3 space-y-2 p-3"
			data-sveltekit-keepfocus
			data-sveltekit-noscroll
			data-testid="list-filter"
		>
			<div class="flex flex-wrap items-center gap-2">
				<label class="sr-only" for="filter-genus">Genus</label>
				<select
					id="filter-genus"
					name="genus"
					class="rounded-md border-stone-300 py-1 text-sm"
					value={data.filter.genusId}
					onchange={submitOnChange}
				>
					{#each GENERA as g (g.id)}<option value={g.id}>{g.name}</option>{/each}
				</select>
				<label class="sr-only" for="filter-status">Status</label>
				<select
					id="filter-status"
					name="status"
					class="rounded-md border-stone-300 py-1 text-sm"
					value={data.filter.status}
					onchange={submitOnChange}
				>
					<option value={0}>All statuses</option>
					{#each PLANT_STATUSES as s (s.id)}<option value={s.id}>{s.name}</option>{/each}
				</select>
				<a
					href="{resolve('/(collection)/plants/new')}?genus={data.filter.genusId}"
					class="btn btn-primary ml-auto py-1"
				>
					Add plant
				</a>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				<label class="sr-only" for="filter-name">Name starts with</label>
				<input
					id="filter-name"
					name="name"
					type="search"
					placeholder="Name starts with…"
					class="min-w-0 flex-1 rounded-md border-stone-300 py-1 text-sm"
					value={data.filter.name}
				/>
				<label class="flex items-center gap-1 text-sm text-stone-700">
					<input
						type="checkbox"
						name="failed"
						value="0"
						class="rounded border-stone-300"
						checked={!data.filter.includeFailed}
						onchange={submitOnChange}
					/>
					Hide failed crosses
				</label>
				<button class="btn py-1">Filter</button>
			</div>
		</form>

		<div class="card overflow-y-auto p-0 lg:max-h-[calc(100vh-14rem)]" data-testid="seed-list">
			{#if data.seeds.length === 0}
				<p class="p-4 text-sm text-stone-600">No plants match the filter.</p>
			{:else}
				<ul class="divide-y divide-stone-100 text-sm">
					{#each data.seeds as seed (seed.plantId)}
						<li
							class={seed.plantId === selectedPlantId ? 'bg-emerald-50' : ''}
							data-testid="seed-row"
							data-plant-name={seed.plantName}
						>
							<div class="flex items-center gap-2 px-3 py-1.5">
								<a
									href={resolve('/(collection)/plants/[id]', { id: String(seed.plantId) })}
									class="font-medium hover:underline {plantStatusClass(seed.plantStatusId)}"
								>
									{seed.plantName}
								</a>
								<span class="flex gap-1">
									{#each seed.pictureIds as pictureId (pictureId)}
										<Thumb {pictureId} size="h-6" />
									{/each}
								</span>
								<span class="ml-auto flex shrink-0 gap-3 text-xs">
									{#if seed.pollenCount > 0}
										<a
											href="{resolve('/(collection)/plants/[id]', {
												id: String(seed.plantId)
											})}#pollen"
											class="link"
										>
											Pollen ({seed.pollenCount})
										</a>
									{/if}
									<a
										href="{resolve('/(collection)/crosses/new')}?seed={seed.plantId}"
										class="link whitespace-nowrap"
									>
										Add cross
									</a>
								</span>
							</div>
							{#if seed.crosses.length}
								<table class="mb-1 ml-6 text-xs text-stone-600">
									<tbody>
										{#each seed.crosses as cross (cross.crossId)}
											<tr
												class={cross.crossId === selectedCrossId ? 'bg-emerald-50' : ''}
												data-testid="cross-row"
											>
												<td class="py-0.5 pr-3 {cross.isFailed ? 'text-red-700 line-through' : ''}">
													{cross.pollenPlantName}
												</td>
												<td class="pr-3 whitespace-nowrap">
													{crossLabel(cross.crossNumberYear, cross.crossNumber)}
												</td>
												<td class="pr-3 whitespace-nowrap">{formatDate(cross.crossDate)}</td>
												<td class="pr-3">{cross.threadColor ?? ''}</td>
												<td>
													<a
														href={resolve('/(collection)/crosses/[id]/edit', {
															id: String(cross.crossId)
														})}
														class="link"
													>
														Edit
													</a>
												</td>
											</tr>
										{/each}
									</tbody>
								</table>
							{/if}
						</li>
					{/each}
				</ul>
				{#if data.isRowLimited}
					<p class="border-t border-stone-100 p-3 text-sm text-amber-800">
						Showing the first {data.seeds.length} plants. Narrow the filter to see more.
					</p>
				{/if}
			{/if}
		</div>
	</section>

	<section class={onList ? 'hidden lg:block' : 'block'}>
		{#if !onList}
			<a href={resolve('/(collection)')} class="link mb-3 inline-block text-sm lg:hidden">
				← Plant list
			</a>
		{/if}
		{@render children()}
	</section>
</div>
