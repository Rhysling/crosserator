<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>Forgot password · Crosserator</title></svelte:head>

<div class="mx-auto max-w-sm">
	<h1 class="mb-4 text-2xl font-semibold">Forgot your password?</h1>

	{#if form?.sent}
		<div class="card space-y-3">
			<p class="alert-success">
				If <strong>{form.email}</strong> belongs to a Crosserator account, we've sent it a link to reset
				the password. The link works for 1 hour.
			</p>
			<p class="text-sm"><a class="link" href={resolve('/login')}>Back to log in</a></p>
		</div>
	{:else}
		<form method="POST" class="card space-y-4" use:enhance>
			<p class="text-sm text-stone-600">
				Enter your email address and we'll send you a link to choose a new password.
			</p>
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
			<button class="btn btn-primary w-full">Send reset link</button>
			<p class="text-center text-sm"><a class="link" href={resolve('/login')}>Back to log in</a></p>
		</form>
	{/if}
</div>
