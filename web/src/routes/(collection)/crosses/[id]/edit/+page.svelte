<script lang="ts">
	import { resolve } from '$app/paths';
	import CrossForm from '#lib/components/CrossForm.svelte';
	import { crossLabel } from '#lib/cross-years.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const cross = $derived(data.cross);
	const label = $derived(crossLabel(cross.crossNumberYear, cross.crossNumber));

	const confirmDelete = (event: SubmitEvent) => {
		if (!confirm('Delete this cross?')) event.preventDefault();
	};
</script>

<svelte:head><title>Edit cross {label} · Crosserator</title></svelte:head>

<div class="card">
	<h1 class="mb-1 text-xl font-semibold">Edit cross {label}</h1>
	<p class="mb-4 text-sm text-stone-600">
		Seed parent:
		<a href={resolve('/(collection)/plants/[id]', { id: String(cross.seedPlantId) })} class="link">
			{cross.seedPlantName}
		</a>
		{#if cross.crossNumberYear}
			· <a href="{resolve('/(collection)/crosses')}?year={cross.crossNumberYear}" class="link">
				All {cross.crossNumberYear} crosses by number
			</a>
		{/if}
	</p>
	<CrossForm
		values={form?.values ?? data.values}
		errors={form?.errors}
		pollenPlants={data.pollenPlants}
		nextNumbers={data.nextNumbers}
		currentYear={data.currentYear}
		isNew={false}
		cancelHref={resolve('/(collection)/plants/[id]', { id: String(cross.seedPlantId) })}
		stamps={{ createdAt: cross.createdAt, modifiedAt: cross.modifiedAt }}
	/>
	<form
		method="POST"
		action="?/delete"
		class="mt-6 border-t border-stone-100 pt-4"
		onsubmit={confirmDelete}
	>
		<button class="btn btn-danger">Delete cross</button>
	</form>
</div>
