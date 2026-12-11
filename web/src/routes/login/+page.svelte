<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let submitting = $state(false);
</script>

<svelte:head><title>Log in · Crosserator</title></svelte:head>

<div class="mx-auto max-w-sm">
	<h1 class="mb-4 text-2xl font-semibold">Log in</h1>

	<form
		method="POST"
		class="card space-y-4"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update();
				submitting = false;
			};
		}}
	>
		{#if data.passwordReset}
			<p class="alert-success">Your password was changed. Log in with the new one.</p>
		{/if}
		{#if form?.message}
			<p class="alert-error" role="alert">{form.message}</p>
		{/if}

		<label class="label">
			Email
			<input
				class="input"
				type="email"
				name="email"
				autocomplete="username"
				required
				value={form?.email ?? ''}
			/>
		</label>
		<label class="label">
			Password
			<input
				class="input"
				type="password"
				name="password"
				autocomplete="current-password"
				required
			/>
		</label>

		<button class="btn btn-primary w-full" disabled={submitting}>Log in</button>
		<p class="text-center text-sm">
			<a class="link" href={resolve('/forgot-password')}>Forgot your password?</a>
		</p>
	</form>
</div>
