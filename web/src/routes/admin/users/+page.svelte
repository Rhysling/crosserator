<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	/** The result message for an action on one user's row. */
	const rowResult = (userId: number) =>
		form && 'userId' in form && form.userId === userId ? form : null;
	const createResult = $derived(form?.action === 'create' ? form : null);
</script>

<svelte:head><title>Users · Crosserator</title></svelte:head>

<h1 class="mb-2 text-2xl font-semibold">Users</h1>
<p class="mb-6 text-sm text-stone-600">
	Every user can manage every account. Users can be disabled but not deleted.
</p>

<div class="space-y-4">
	{#each data.users as user (user.id)}
		{@const result = rowResult(user.id)}
		<div class="card" data-testid="user-row" data-email={user.email}>
			<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
				<span class="font-semibold">{user.displayName}</span>
				<span class="text-sm text-stone-600">{user.email}</span>
				{#if user.id === data.currentUserId}
					<span class="rounded bg-stone-100 px-2 py-0.5 text-xs text-stone-600">You</span>
				{/if}
				{#if user.isDisabled}
					<span class="rounded bg-red-100 px-2 py-0.5 text-xs text-red-800">Disabled</span>
				{/if}
				{#if !user.hasPassword}
					<span class="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">No password</span>
				{/if}
			</div>

			{#if result?.message}
				<p class="alert-error mt-3" role="alert">{result.message}</p>
			{:else if result && 'success' in result}
				<p class="alert-success mt-3">{result.success}</p>
			{/if}

			<div class="mt-3 flex flex-wrap items-end gap-3">
				<form method="POST" action="?/setPassword" class="flex items-end gap-2" use:enhance>
					<input type="hidden" name="userId" value={user.id} />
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
					<button class="btn">Set password</button>
				</form>

				{#if user.id !== data.currentUserId}
					<form
						method="POST"
						action={user.isDisabled ? '?/enable' : '?/disable'}
						class="ml-auto"
						use:enhance
					>
						<input type="hidden" name="userId" value={user.id} />
						{#if user.isDisabled}
							<button class="btn">Enable</button>
						{:else}
							<button class="btn btn-danger">Disable</button>
						{/if}
					</form>
				{/if}
			</div>
		</div>
	{/each}
</div>

<form method="POST" action="?/create" class="card mt-8 max-w-md space-y-4" use:enhance>
	<h2 class="text-lg font-semibold">Add a user</h2>
	{#if createResult?.message}
		<p class="alert-error" role="alert">{createResult.message}</p>
	{:else if createResult && 'success' in createResult}
		<p class="alert-success">{createResult.success}</p>
	{/if}
	<label class="label">
		Name
		<input
			class="input"
			name="displayName"
			required
			value={createResult && 'displayName' in createResult ? createResult.displayName : ''}
		/>
	</label>
	<label class="label">
		Email
		<input
			class="input"
			type="email"
			name="email"
			required
			value={createResult && 'email' in createResult ? createResult.email : ''}
		/>
	</label>
	<label class="label">
		Password
		<input
			class="input"
			type="password"
			name="password"
			autocomplete="new-password"
			minlength="8"
			required
		/>
	</label>
	<button class="btn btn-primary">Add user</button>
</form>
