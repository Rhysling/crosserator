import { and, eq } from 'drizzle-orm';
import { dateInputValue, parseDateInput } from '../dates.ts';
import {
	MAX_NAME,
	MIN_NAME,
	PLANT_TEXT_FIELDS,
	maxLengthOf,
	type PlantFormValues,
	type PlantTextField
} from '../edit-forms.ts';
import { PLANT_STATUS, isGenusId, isPlantFormId, isPlantStatusId } from '../lookups.ts';
import type { Db } from './db/open.ts';
import { plants } from './db/schema.ts';
import { formText } from './forms.ts';
import { isUniquePlantName, type PlantDetail } from './queries/plants.ts';

// Creating, editing and deleting plants. Every function takes the logged-in user's id and
// only touches that user's plants.

export interface PlantInput {
	plantName: string;
	genusId: number;
	formId: number;
	plantStatusId: number;
	acquiredDate: string;
	text: Record<PlantTextField, string | null>;
}

/** Form values for a new plant. */
export function newPlantFormValues(genusId: number): PlantFormValues {
	const values = {
		plantName: '',
		acquiredDate: '',
		genusId,
		formId: 0,
		plantStatusId: PLANT_STATUS.Live
	} as PlantFormValues;
	for (const { name } of PLANT_TEXT_FIELDS) values[name] = '';
	return values;
}

/** Form values for editing a saved plant. */
export function plantFormValues(plant: PlantDetail): PlantFormValues {
	const values = {
		plantName: plant.plantName,
		acquiredDate: dateInputValue(plant.acquiredDate),
		genusId: plant.genusId,
		formId: plant.formId,
		plantStatusId: plant.plantStatusId
	} as PlantFormValues;
	for (const { name } of PLANT_TEXT_FIELDS) values[name] = plant[name] ?? '';
	return values;
}

export type PlantFormResult =
	| { ok: true; input: PlantInput; values: PlantFormValues }
	| { ok: false; errors: string[]; values: PlantFormValues };

export function readPlantForm(form: FormData): PlantFormValues {
	const values = {
		plantName: formText(form, 'plantName').trim(),
		acquiredDate: formText(form, 'acquiredDate').trim(),
		genusId: Number(formText(form, 'genusId')),
		formId: Number(formText(form, 'formId')),
		plantStatusId: Number(formText(form, 'plantStatusId'))
	} as PlantFormValues;
	for (const { name } of PLANT_TEXT_FIELDS) values[name] = formText(form, name).trim();
	return values;
}

/** Validates the plant form. Checks the name is unique among the user's other plants. */
export function validatePlantForm(
	db: Db,
	userId: number,
	values: PlantFormValues,
	plantId = 0
): PlantFormResult {
	const errors: string[] = [];

	if (!values.plantName) errors.push('Plant name is required.');
	else if (values.plantName.length < MIN_NAME || values.plantName.length > MAX_NAME) {
		errors.push(`Plant name must be between ${MIN_NAME} and ${MAX_NAME} characters.`);
	} else if (!isUniquePlantName(db, userId, values.plantName, plantId)) {
		errors.push('This plant name is already used.');
	}

	if (!isGenusId(values.genusId)) errors.push('Choose a genus.');
	if (!isPlantFormId(values.formId)) errors.push('Choose a plant form.');
	if (!isPlantStatusId(values.plantStatusId)) errors.push('Choose a status.');

	const acquiredDate = parseDateInput(values.acquiredDate);
	if (!acquiredDate) errors.push('Acquired date is not a valid date.');

	const text = {} as Record<PlantTextField, string | null>;
	for (const { name, label } of PLANT_TEXT_FIELDS) {
		const max = maxLengthOf(name);
		if (values[name].length > max) errors.push(`${label} is longer than ${max} characters.`);
		text[name] = values[name] || null;
	}

	if (errors.length) return { ok: false, errors, values };
	return {
		ok: true,
		values,
		input: {
			plantName: values.plantName,
			genusId: values.genusId,
			formId: values.formId,
			plantStatusId: values.plantStatusId,
			acquiredDate: acquiredDate!,
			text
		}
	};
}

export function createPlant(db: Db, userId: number, input: PlantInput, now = new Date()): number {
	const stamp = now.toISOString();
	return db
		.insert(plants)
		.values({
			userId,
			plantName: input.plantName,
			genusId: input.genusId,
			formId: input.formId,
			plantStatusId: input.plantStatusId,
			acquiredDate: input.acquiredDate,
			...input.text,
			createdAt: stamp,
			modifiedAt: stamp
		})
		.returning({ id: plants.id })
		.get().id;
}

/** Returns false if the plant isn't the user's (or is deleted). */
export function updatePlant(
	db: Db,
	userId: number,
	plantId: number,
	input: PlantInput,
	now = new Date()
): boolean {
	const result = db
		.update(plants)
		.set({
			plantName: input.plantName,
			genusId: input.genusId,
			formId: input.formId,
			plantStatusId: input.plantStatusId,
			acquiredDate: input.acquiredDate,
			...input.text,
			modifiedAt: now.toISOString()
		})
		.where(and(eq(plants.id, plantId), eq(plants.userId, userId), eq(plants.isDeleted, false)))
		.run();
	return result.changes === 1;
}

/** Soft delete. Its crosses and photos are kept. Returns false if the plant isn't the user's. */
export function deletePlant(db: Db, userId: number, plantId: number, now = new Date()): boolean {
	const result = db
		.update(plants)
		.set({ isDeleted: true, modifiedAt: now.toISOString() })
		.where(and(eq(plants.id, plantId), eq(plants.userId, userId), eq(plants.isDeleted, false)))
		.run();
	return result.changes === 1;
}
