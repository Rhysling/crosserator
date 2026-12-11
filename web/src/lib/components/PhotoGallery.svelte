<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { SvelteSet } from 'svelte/reactivity';
	import FormErrors from './FormErrors.svelte';

	interface Props {
		pictureIds: number[];
		plantName: string;
		/** The upload action's result, if any. */
		upload?: { added: number; errors: string[] };
	}

	let { pictureIds, plantName, upload }: Props = $props();

	let dialog: HTMLDialogElement | undefined = $state();
	let index = $state(0);
	let uploading = $state(false);
	const missingThumbs = new SvelteSet<number>();

	const current = $derived(pictureIds[index]);

	function openAt(i: number) {
		index = i;
		dialog?.showModal();
	}

	function step(delta: number) {
		index = (index + delta + pictureIds.length) % pictureIds.length;
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowRight') step(1);
		else if (event.key === 'ArrowLeft') step(-1);
	}

	const confirmDelete = (event: SubmitEvent) => {
		if (!confirm('Delete this photo?')) event.preventDefault();
	};

	const acceptTypes = 'image/jpeg,image/png,image/heic,image/heif,.jpg,.jpeg,.png,.heic,.heif';
</script>

<section aria-labelledby="photos-heading" class="space-y-3">
	<h2 id="photos-heading" class="font-semibold">Photos ({pictureIds.length})</h2>

	{#if pictureIds.length}
		<ul class="flex flex-wrap gap-2" data-testid="photo-thumbs">
			{#each pictureIds as pictureId, i (pictureId)}
				<li>
					<button
						type="button"
						class="block rounded-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
						aria-label="Open photo {i + 1} of {pictureIds.length}"
						onclick={() => openAt(i)}
					>
						{#if missingThumbs.has(pictureId)}
							<span
								class="flex h-24 w-24 items-center justify-center rounded-sm border border-dashed border-stone-300 text-xs text-stone-500"
							>
								No thumbnail
							</span>
						{:else}
							<img
								src={resolve('/photos/[id]/thumb', { id: String(pictureId) })}
								alt=""
								loading="lazy"
								class="h-24 w-auto rounded-sm border border-stone-200 bg-stone-100"
								onerror={() => missingThumbs.add(pictureId)}
							/>
						{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}

	<form
		method="POST"
		action="?/upload"
		enctype="multipart/form-data"
		class="flex flex-wrap items-center gap-3"
		use:enhance={({ formElement }) => {
			uploading = true;
			return async ({ result, update }) => {
				await update({ reset: false });
				if (result.type === 'success') formElement.reset();
				// Some files may have been added even though others were refused.
				else if (result.type === 'failure') await invalidateAll();
				uploading = false;
			};
		}}
	>
		<label class="text-sm">
			<span class="sr-only">Photos to upload</span>
			<input
				type="file"
				name="photos"
				accept={acceptTypes}
				multiple
				required
				class="text-sm file:mr-3 file:rounded-md file:border-0 file:bg-stone-100 file:px-3 file:py-1.5 file:text-sm"
			/>
		</label>
		<button class="btn" disabled={uploading}>{uploading ? 'Uploading…' : 'Upload photos'}</button>
	</form>
	{#if upload?.added}
		<p class="alert-success" role="status">
			Added {upload.added}
			{upload.added === 1 ? 'photo' : 'photos'}.
		</p>
	{/if}
	<FormErrors errors={upload?.errors} />
</section>

<dialog
	bind:this={dialog}
	class="m-auto max-h-[95vh] max-w-[95vw] rounded-lg bg-white p-0 shadow-xl backdrop:bg-black/70"
	aria-label="Photo of {plantName}"
	onkeydown={onKeydown}
>
	{#if current !== undefined}
		<div class="flex flex-col">
			<div class="flex items-center gap-3 border-b border-stone-200 px-4 py-2 text-sm">
				<span data-testid="photo-position">Photo {index + 1} of {pictureIds.length}</span>
				{#if pictureIds.length > 1}
					<button type="button" class="btn py-1" onclick={() => step(-1)}>← Previous</button>
					<button type="button" class="btn py-1" onclick={() => step(1)}>Next →</button>
				{/if}
				<a href="{resolve('/photos/[id]', { id: String(current) })}?download" class="link ml-auto">
					Download original
				</a>
				<form
					method="POST"
					action="?/deletePhoto"
					onsubmit={confirmDelete}
					use:enhance={() =>
						async ({ result, update }) => {
							if (result.type === 'success') dialog?.close();
							await update();
						}}
				>
					<input type="hidden" name="pictureId" value={current} />
					<button class="btn btn-danger py-1">Delete photo</button>
				</form>
				<button type="button" class="btn py-1" onclick={() => dialog?.close()}>Close</button>
			</div>
			<img
				src={resolve('/photos/[id]/display', { id: String(current) })}
				alt="{plantName}, photo {index + 1}"
				class="max-h-[calc(95vh-3.5rem)] w-auto object-contain"
				data-testid="photo-display"
			/>
		</div>
	{/if}
</dialog>
