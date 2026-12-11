<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><title>Choose a new password · Crosserator</title></svelte:head>

<div class="mx-auto max-w-sm">
	<h1 class="mb-4 text-2xl font-semibold">Choose a new password</h1>

	{#if !data.valid}
		<div class="card space-y-3">
			<p class="alert-error">This link has expired or was already used.</p>
			<p class="text-sm">
				<a class="link" href={resolve('/forgot-password')}>Request a new link</a>
			</p>
		</div>
	{:else}
		<form method="POST" class="card space-y-4" use:enhance>
			{#if form?.message}
				<p class="alert-error" role="alert">{form.message}</p>
			{/if}
			<label class="label">
				New password
				<input
					class="input"
					type="password"
					name="password"
					autocomplete="new-password"
					minlength="8"
					required
				/>
			</label>
			<label class="label">
				Confirm new password
				<input
					class="input"
					type="password"
					name="confirm"
					autocomplete="new-password"
					minlength="8"
					required
				/>
			</label>
			<button class="btn btn-primary w-full">Save password</button>
		</form>
	{/if}
</div>
