<script lang="ts">
	import { resolve } from '$app/paths';
	import PlantForm from '#lib/components/PlantForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Add plant · Crosserator</title></svelte:head>

<div class="card">
	<h1 class="mb-4 text-xl font-semibold">Add plant</h1>
	<PlantForm
		values={form?.values ?? data.values}
		errors={form?.errors}
		cancelHref={resolve('/(collection)')}
		submitLabel="Add plant"
	/>
</div>
