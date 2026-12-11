<script lang="ts">
	let { errors }: { errors: string[] | undefined } = $props();
</script>

{#if errors?.length}
	<div class="alert-error" role="alert">
		{#if errors.length === 1}
			{errors[0]}
		{:else}
			<ul class="list-disc pl-5">
				{#each errors as message (message)}<li>{message}</li>{/each}
			</ul>
		{/if}
	</div>
{/if}
