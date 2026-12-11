import { and, eq, inArray } from 'drizzle-orm';
import { NO_YEAR } from '../cross-years.ts';
import { EMPTY_DATE, dateInputValue, parseDateInput } from '../dates.ts';
import { MAX_NOTES, MAX_TEXT, type CrossFormValues } from '../edit-forms.ts';
import type { Db } from './db/open.ts';
import { crosses, plants } from './db/schema.ts';
import { formText } from './forms.ts';
import { isUniqueCrossNumber, type CrossForEdit } from './queries/crosses.ts';

// Creating, editing and deleting crosses. A cross belongs to the owner of its seed plant;
// both parents must be the logged-in user's plants.

export interface CrossInput {
	pollenPlantId: number;
	crossNumberYear: number;
	crossNumber: number;
	crossDate: string;
	threadColor: string | null;
	crossNotes: string | null;
	outcomeNotes: string | null;
	isFailed: boolean;
}

/** Form values for editing a saved cross. */
export function crossFormValues(cross: CrossForEdit): CrossFormValues {
	return {
		pollenPlantId: cross.pollenPlantId,
		crossNumberYear: cross.crossNumberYear,
		crossNumber: String(cross.crossNumber),
		crossDate: dateInputValue(cross.crossDate),
		threadColor: cross.threadColor ?? '',
		crossNotes: cross.crossNotes ?? '',
		outcomeNotes: cross.outcomeNotes ?? '',
		isFailed: cross.isFailed
	};
}

/** Form values for a new cross. */
export function newCrossFormValues(year: number, crossNumber: number): CrossFormValues {
	return {
		pollenPlantId: 0,
		crossNumberYear: year,
		crossNumber: String(crossNumber),
		crossDate: '',
		threadColor: '',
		crossNotes: '',
		outcomeNotes: '',
		isFailed: false
	};
}

export type CrossFormResult =
	| { ok: true; input: CrossInput; values: CrossFormValues }
	| { ok: false; errors: string[]; values: CrossFormValues };

export function readCrossForm(form: FormData): CrossFormValues {
	return {
		pollenPlantId: Number(formText(form, 'pollenPlantId')),
		crossNumberYear: Number(formText(form, 'crossNumberYear')),
		crossNumber: formText(form, 'crossNumber').trim(),
		crossDate: formText(form, 'crossDate').trim(),
		threadColor: formText(form, 'threadColor').trim(),
		crossNotes: formText(form, 'crossNotes').trim(),
		outcomeNotes: formText(form, 'outcomeNotes').trim(),
		isFailed: form.get('isFailed') !== null
	};
}

/** True if the plant is the user's and not deleted. */
function isOwnPlant(db: Db, userId: number, plantId: number): boolean {
	return !!db
		.select({ id: plants.id })
		.from(plants)
		.where(and(eq(plants.id, plantId), eq(plants.userId, userId), eq(plants.isDeleted, false)))
		.get();
}

/**
 * Validates the cross form. `crossId` is 0 for a new cross; `currentPollenPlantId` lets an
 * existing cross keep a pollen parent that has since been deleted.
 */
export function validateCrossForm(
	db: Db,
	userId: number,
	values: CrossFormValues,
	crossId = 0,
	currentPollenPlantId = 0
): CrossFormResult {
	const errors: string[] = [];

	const keepsPollen = crossId !== 0 && values.pollenPlantId === currentPollenPlantId;
	if (!values.pollenPlantId) errors.push('Choose a pollen plant.');
	else if (!keepsPollen && !isOwnPlant(db, userId, values.pollenPlantId)) {
		errors.push('Choose a pollen plant from the list.');
	}

	const year = values.crossNumberYear;
	if (!Number.isInteger(year) || (year !== NO_YEAR && (year < 1900 || year > 2200))) {
		errors.push('Choose a cross year.');
	}

	const crossNumber =
		values.crossNumber === '' && year === NO_YEAR ? 0 : Number(values.crossNumber);
	if (values.crossNumber !== '' && !/^\d+$/.test(values.crossNumber)) {
		errors.push('Cross number must be a whole number.');
	} else if (values.crossNumber === '' && year !== NO_YEAR) {
		errors.push('Cross number is required.');
	} else if (!isUniqueCrossNumber(db, userId, year, crossNumber, crossId)) {
		errors.push(`Cross ${year}-${crossNumber} already exists.`);
	}

	const crossDate = parseDateInput(values.crossDate);
	if (!crossDate) errors.push('Cross date is not a valid date.');

	if (values.threadColor.length > MAX_TEXT) {
		errors.push(`Thread color is longer than ${MAX_TEXT} characters.`);
	}
	if (values.crossNotes.length > MAX_NOTES) {
		errors.push(`Cross notes are longer than ${MAX_NOTES} characters.`);
	}
	if (values.outcomeNotes.length > MAX_NOTES) {
		errors.push(`Outcome notes are longer than ${MAX_NOTES} characters.`);
	}

	if (errors.length) return { ok: false, errors, values };
	return {
		ok: true,
		values,
		input: {
			pollenPlantId: values.pollenPlantId,
			crossNumberYear: year,
			crossNumber,
			crossDate: crossDate ?? EMPTY_DATE,
			threadColor: values.threadColor || null,
			crossNotes: values.crossNotes || null,
			outcomeNotes: values.outcomeNotes || null,
			isFailed: values.isFailed
		}
	};
}

/** Returns the new cross's id, or null if the seed plant isn't the user's. */
export function createCross(
	db: Db,
	userId: number,
	seedPlantId: number,
	input: CrossInput,
	now = new Date()
): number | null {
	if (!isOwnPlant(db, userId, seedPlantId)) return null;
	const stamp = now.toISOString();
	return db
		.insert(crosses)
		.values({ seedPlantId, ...input, createdAt: stamp, modifiedAt: stamp })
		.returning({ id: crosses.id })
		.get().id;
}

/** Subquery: ids of all of the user's plants (deleted ones too, so their crosses stay editable). */
const userPlantIds = (db: Db, userId: number) =>
	db.select({ id: plants.id }).from(plants).where(eq(plants.userId, userId));

/** Returns false if the cross isn't the user's (or is deleted). */
export function updateCross(
	db: Db,
	userId: number,
	crossId: number,
	input: CrossInput,
	now = new Date()
): boolean {
	const result = db
		.update(crosses)
		.set({ ...input, modifiedAt: now.toISOString() })
		.where(
			and(
				eq(crosses.id, crossId),
				eq(crosses.isDeleted, false),
				inArray(crosses.seedPlantId, userPlantIds(db, userId))
			)
		)
		.run();
	return result.changes === 1;
}

/** Soft delete. Returns false if the cross isn't the user's. */
export function deleteCross(db: Db, userId: number, crossId: number, now = new Date()): boolean {
	const result = db
		.update(crosses)
		.set({ isDeleted: true, modifiedAt: now.toISOString() })
		.where(
			and(
				eq(crosses.id, crossId),
				eq(crosses.isDeleted, false),
				inArray(crosses.seedPlantId, userPlantIds(db, userId))
			)
		)
		.run();
	return result.changes === 1;
}
