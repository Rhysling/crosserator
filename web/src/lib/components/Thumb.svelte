<script lang="ts">
	// A photo thumbnail. Hidden if the file is missing (some old photos never made it to disk).
	let { pictureId, size = 'h-8' }: { pictureId: number; size?: string } = $props();
	let failed = $state(false);
</script>

{#if !failed}
	<img
		src="/photos/{pictureId}/thumb"
		alt=""
		loading="lazy"
		class="{size} inline-block w-auto rounded-sm border border-stone-200 bg-stone-100"
		onerror={() => (failed = true)}
	/>
{/if}
