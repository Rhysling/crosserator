<script lang="ts">
	import { resolve } from '$app/paths';
	import CrossForm from '#lib/components/CrossForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Add cross · Crosserator</title></svelte:head>

<div class="card">
	<h1 class="mb-4 text-xl font-semibold">Add cross for {data.seed.plantName}</h1>
	<CrossForm
		values={form?.values ?? data.values}
		errors={form?.errors}
		pollenPlants={data.pollenPlants}
		nextNumbers={data.nextNumbers}
		currentYear={data.currentYear}
		isNew={true}
		action="?seed={data.seed.id}&/save"
		cancelHref={resolve('/(collection)/plants/[id]', { id: String(data.seed.id) })}
	/>
</div>
