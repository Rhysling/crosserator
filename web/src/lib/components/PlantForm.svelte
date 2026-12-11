<script lang="ts">
	import { enhance } from '$app/forms';
	import FormErrors from './FormErrors.svelte';
	import { MAX_NAME, PLANT_TEXT_FIELDS, maxLengthOf, type PlantFormValues } from '../edit-forms.ts';
	import { formatDate } from '../dates.ts';
	import { GENERA, PLANT_FORMS, PLANT_STATUSES } from '../lookups.ts';

	interface Props {
		values: PlantFormValues;
		errors?: string[];
		cancelHref: string;
		submitLabel: string;
		stamps?: { createdAt: string; modifiedAt: string };
	}

	let { values, errors, cancelHref, submitLabel, stamps }: Props = $props();
	let saving = $state(false);
</script>

<form
	method="POST"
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
		Plant name
		<input
			class="input"
			name="plantName"
			required
			maxlength={MAX_NAME}
			value={values.plantName}
			autocomplete="off"
		/>
	</label>

	<div class="grid gap-4 sm:grid-cols-2">
		<label class="label">
			Genus
			<select class="input" name="genusId" value={values.genusId}>
				{#each GENERA as g (g.id)}<option value={g.id}>{g.name}</option>{/each}
			</select>
		</label>
		<label class="label">
			Status
			<select class="input" name="plantStatusId" value={values.plantStatusId}>
				{#each PLANT_STATUSES as s (s.id)}<option value={s.id}>{s.name}</option>{/each}
			</select>
		</label>
	</div>

	<label class="label">
		Plant form
		<select class="input" name="formId" value={values.formId}>
			{#each PLANT_FORMS as f (f.id)}<option value={f.id}>{f.name}</option>{/each}
		</select>
	</label>

	{#each PLANT_TEXT_FIELDS as field (field.name)}
		<label class="label">
			{field.label}
			{#if field.name === 'notes'}
				<textarea
					class="input"
					name="notes"
					rows="4"
					maxlength={maxLengthOf('notes')}
					value={values.notes}></textarea>
			{:else}
				<input
					class="input"
					name={field.name}
					maxlength={maxLengthOf(field.name)}
					value={values[field.name]}
				/>
			{/if}
		</label>
	{/each}

	<label class="label sm:w-1/2">
		Acquired date
		<input class="input" type="date" name="acquiredDate" value={values.acquiredDate} />
	</label>

	{#if stamps}
		<p class="text-xs text-stone-500">
			Created {formatDate(stamps.createdAt)} · Modified {formatDate(stamps.modifiedAt)}
		</p>
	{/if}

	<div class="flex items-center gap-3">
		<button class="btn btn-primary" disabled={saving}>{submitLabel}</button>
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- callers pass a resolved path -->
		<a href={cancelHref} class="link text-sm">Cancel</a>
	</div>
</form>
