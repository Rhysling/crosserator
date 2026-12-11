<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const message = (action: string) => (form?.action === action ? form : null);

	const crossYears = $derived([...new Set(data.crossStats.map((s) => s.crossNumberYear))]);
	const crossGenera = $derived([...new Set(data.crossStats.map((s) => s.genus))]);
	const crossCell = (genus: string, year: number) =>
		data.crossStats.find((s) => s.genus === genus && s.crossNumberYear === year);
</script>

<svelte:head><title>Account · Crosserator</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold">Account</h1>

<div class="grid gap-6 md:grid-cols-2">
	<form method="POST" action="?/profile" class="card space-y-4" use:enhance>
		<h2 class="text-lg font-semibold">Your details</h2>
		{#if message('profile')?.message}
			<p class="alert-error" role="alert">{message('profile')?.message}</p>
		{:else if message('profile')?.success}
			<p class="alert-success">{message('profile')?.success}</p>
		{/if}
		<label class="label">
			Name
			<input class="input" name="displayName" required value={data.profile.displayName} />
		</label>
		<label class="label">
			Email
			<input class="input" type="email" name="email" required value={data.profile.email} />
		</label>
		<button class="btn btn-primary">Save details</button>
	</form>

	<form method="POST" action="?/password" class="card space-y-4" use:enhance>
		<h2 class="text-lg font-semibold">Change password</h2>
		{#if message('password')?.message}
			<p class="alert-error" role="alert">{message('password')?.message}</p>
		{:else if message('password')?.success}
			<p class="alert-success">{message('password')?.success}</p>
		{/if}
		<label class="label">
			Current password
			<input
				class="input"
				type="password"
				name="current"
				autocomplete="current-password"
				required
			/>
		</label>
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
		<button class="btn btn-primary">Change password</button>
		<p class="text-xs text-stone-500">Changing your password logs you out on other devices.</p>
	</form>
</div>

<section class="card mt-6 overflow-x-auto">
	<h2 class="mb-3 text-lg font-semibold">Plants</h2>
	{#if data.seedPlantStats.length === 0}
		<p class="text-sm text-stone-600">No plants yet.</p>
	{:else}
		<table class="min-w-full text-sm">
			<thead class="text-left text-stone-500">
				<tr>
					<th class="py-1 pr-4 font-medium">Genus</th>
					<th class="py-1 pr-4 text-right font-medium">Live</th>
					<th class="py-1 pr-4 text-right font-medium">Planted</th>
					<th class="py-1 pr-4 text-right font-medium">Sold</th>
					<th class="py-1 pr-4 text-right font-medium">Dead</th>
					<th class="py-1 text-right font-medium">Photos</th>
				</tr>
			</thead>
			<tbody>
				{#each data.seedPlantStats as s (s.genusId)}
					<tr class="border-t border-stone-100">
						<td class="py-1 pr-4">{s.genus}</td>
						<td class="py-1 pr-4 text-right">{s.live}</td>
						<td class="py-1 pr-4 text-right">{s.planted}</td>
						<td class="py-1 pr-4 text-right">{s.sold}</td>
						<td class="py-1 pr-4 text-right">{s.dead}</td>
						<td class="py-1 text-right">
							{s.livePics + s.plantedPics + s.soldPics + s.deadPics}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</section>

<section class="card mt-6 overflow-x-auto">
	<h2 class="mb-1 text-lg font-semibold">Crosses by year</h2>
	<p class="mb-3 text-xs text-stone-500">Successful / failed</p>
	{#if data.crossStats.length === 0}
		<p class="text-sm text-stone-600">No crosses yet.</p>
	{:else}
		<table class="min-w-full text-sm">
			<thead class="text-left text-stone-500">
				<tr>
					<th class="py-1 pr-4 font-medium">Genus</th>
					{#each crossYears as year (year)}
						<th class="py-1 pr-4 text-right font-medium">{year === 0 ? 'No year' : year}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each crossGenera as genus (genus)}
					<tr class="border-t border-stone-100">
						<td class="py-1 pr-4">{genus}</td>
						{#each crossYears as year (year)}
							{@const cell = crossCell(genus, year)}
							<td class="py-1 pr-4 text-right whitespace-nowrap">
								{#if cell}{cell.okCount} / {cell.failedCount}{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</section>
