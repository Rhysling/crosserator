<script lang="ts">
	import { resolve } from '$app/paths';
	import PlantForm from '#lib/components/PlantForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Edit {data.plantName} · Crosserator</title></svelte:head>

<div class="card">
	<h1 class="mb-4 text-xl font-semibold">Edit {data.plantName}</h1>
	<PlantForm
		values={form?.values ?? data.values}
		errors={form?.errors}
		cancelHref={resolve('/(collection)/plants/[id]', { id: String(data.plantId) })}
		submitLabel="Save"
		stamps={data.stamps}
	/>
</div>
