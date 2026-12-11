<script lang="ts">
	import { enhance } from '$app/forms';
	import FormErrors from './FormErrors.svelte';
	import { crossYearOptions, nextCrossNumber } from '../cross-years.ts';
	import { formatDate } from '../dates.ts';
	import { MAX_NOTES, MAX_TEXT, type CrossFormValues } from '../edit-forms.ts';

	interface Props {
		values: CrossFormValues;
		errors?: string[];
		/** Possible pollen parents (the seed plant's genus). */
		pollenPlants: { id: number; name: string }[];
		/** Next free number per year, for filling in the number when the year changes. */
		nextNumbers: Record<number, number>;
		currentYear: number;
		isNew: boolean;
		cancelHref: string;
		/** Form action; the new-cross page includes its `seed` query parameter. */
		action?: string;
		stamps?: { createdAt: string; modifiedAt: string };
	}

	let {
		values,
		errors,
		pollenPlants,
		nextNumbers,
		currentYear,
		isNew,
		cancelHref,
		action = '?/save',
		stamps
	}: Props = $props();

	let year = $derived(values.crossNumberYear);
	let crossNumber = $derived(values.crossNumber);
	let saving = $state(false);

	const years = $derived(crossYearOptions(currentYear, values.crossNumberYear));
	const next = $derived(nextCrossNumber(nextNumbers, year));

	function yearChanged() {
		// A new cross takes the next free number for the chosen year, as in the old app.
		if (isNew) crossNumber = String(next);
	}
</script>

<form
	method="POST"
	{action}
	class="space-y-4"
	use:enhance={() => {
		saving = true;
		return async ({ update }) => {
			await update();
			saving = false;
		};
	}}
>
	<FormErrors {errors} />

	<label class="label">
		Pollen plant
		<select class="input" name="pollenPlantId" value={values.pollenPlantId} required>
			<option value="">Choose…</option>
			{#each pollenPlants as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
		</select>
	</label>

	<div class="grid gap-4 sm:grid-cols-3">
		<label class="label">
			Cross year
			<select class="input" name="crossNumberYear" bind:value={year} onchange={yearChanged}>
				{#each years as y (y.id)}<option value={y.id}>{y.name}</option>{/each}
			</select>
		</label>
		<label class="label">
			Cross number
			<input
				class="input"
				name="crossNumber"
				inputmode="numeric"
				pattern="[0-9]*"
				bind:value={crossNumber}
			/>
		</label>
		<label class="label">
			Cross date
			<input class="input" type="date" name="crossDate" value={values.crossDate} />
		</label>
	</div>
	{#if year !== 0}
		<p class="-mt-2 text-xs text-stone-500" data-testid="next-number">
			Next free number for {year}: {next}
		</p>
	{/if}

	<label class="flex items-center gap-2 text-sm font-medium text-stone-700">
		<input
			type="checkbox"
			name="isFailed"
			class="rounded border-stone-300"
			checked={values.isFailed}
		/>
		Failed
	</label>

	<label class="label">
		Thread color
		<input class="input" name="threadColor" maxlength={MAX_TEXT} value={values.threadColor} />
	</label>
	<label class="label">
		Cross notes
		<textarea
			class="input"
			name="crossNotes"
			rows="3"
			maxlength={MAX_NOTES}
			value={values.crossNotes}></textarea>
	</label>
	<label class="label">
		Outcome notes
		<textarea
			class="input"
			name="outcomeNotes"
			rows="3"
			maxlength={MAX_NOTES}
			value={values.outcomeNotes}></textarea>
	</label>

	{#if stamps}
		<p class="text-xs text-stone-500">
			Created {formatDate(stamps.createdAt)} · Modified {formatDate(stamps.modifiedAt)}
		</p>
	{/if}

	<div class="flex items-center gap-3">
		<button class="btn btn-primary" disabled={saving}>{isNew ? 'Add cross' : 'Save'}</button>
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- callers pass a resolved path -->
		<a href={cancelHref} class="link text-sm">Cancel</a>
	</div>
</form>
