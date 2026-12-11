import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from './db/open.ts';
import { getCrossForEdit, getNextCrossNumbers } from './queries/crosses.ts';
import {
	createCross,
	crossFormValues,
	deleteCross,
	readCrossForm,
	updateCross,
	validateCrossForm
} from './cross-edit.ts';
import { addCross, addPlant, addUser, createTestDb } from './testing/fixtures.ts';

let db: Db;
let alice: number;
let bob: number;
let seed: number;
let pollen: number;

beforeEach(() => {
	db = createTestDb();
	alice = addUser(db, 1);
	bob = addUser(db, 2);
	seed = addPlant(db, { userId: alice, plantName: 'Seed' });
	pollen = addPlant(db, { userId: alice, plantName: 'Pollen' });
});

function crossForm(overrides: Record<string, string | null> = {}): FormData {
	const form = new FormData();
	const fields: Record<string, string | null> = {
		pollenPlantId: String(pollen),
		crossNumberYear: '2025',
		crossNumber: '1',
		crossDate: '2025-03-10',
		threadColor: 'red',
		crossNotes: '',
		outcomeNotes: '',
		isFailed: null,
		...overrides
	};
	for (const [name, value] of Object.entries(fields)) if (value !== null) form.set(name, value);
	return form;
}

function errorsOf(form: FormData, crossId = 0, currentPollenPlantId = 0): string[] {
	const result = validateCrossForm(db, alice, readCrossForm(form), crossId, currentPollenPlantId);
	return result.ok ? [] : result.errors;
}

function validInput(overrides: Record<string, string | null> = {}) {
	const result = validateCrossForm(db, alice, readCrossForm(crossForm(overrides)));
	if (!result.ok) throw new Error(result.errors.join(' '));
	return result.input;
}

describe('validateCrossForm', () => {
	it('accepts a valid form and reads the Failed checkbox', () => {
		expect(validInput()).toMatchObject({
			pollenPlantId: pollen,
			crossNumberYear: 2025,
			crossNumber: 1,
			threadColor: 'red',
			crossNotes: null,
			isFailed: false
		});
		expect(validInput({ isFailed: 'on' }).isFailed).toBe(true);
	});

	it('requires a pollen plant that is the user’s own, live plant', () => {
		const bobs = addPlant(db, { userId: bob });
		const deleted = addPlant(db, { userId: alice, isDeleted: true });
		expect(errorsOf(crossForm({ pollenPlantId: '' }))).toEqual(['Choose a pollen plant.']);
		expect(errorsOf(crossForm({ pollenPlantId: String(bobs) }))).toEqual([
			'Choose a pollen plant from the list.'
		]);
		expect(errorsOf(crossForm({ pollenPlantId: String(deleted) }))).toEqual([
			'Choose a pollen plant from the list.'
		]);
		// An existing cross may keep a pollen parent that was deleted since.
		const cross = addCross(db, {
			seedPlantId: seed,
			pollenPlantId: deleted,
			crossNumberYear: 2020
		});
		expect(errorsOf(crossForm({ pollenPlantId: String(deleted) }), cross, deleted)).toEqual([]);
	});

	it('checks the year and number', () => {
		expect(errorsOf(crossForm({ crossNumberYear: '1850' }))).toEqual(['Choose a cross year.']);
		expect(errorsOf(crossForm({ crossNumber: '' }))).toEqual(['Cross number is required.']);
		expect(errorsOf(crossForm({ crossNumber: '2a' }))).toEqual([
			'Cross number must be a whole number.'
		]);
		// "No year" crosses may be left unnumbered.
		expect(validInput({ crossNumberYear: '0', crossNumber: '' }).crossNumber).toBe(0);
	});

	it('requires the number to be unique per user and year', () => {
		const existing = addCross(db, {
			seedPlantId: seed,
			pollenPlantId: pollen,
			crossNumberYear: 2025,
			crossNumber: 1
		});
		expect(errorsOf(crossForm())).toEqual(['Cross 2025-1 already exists.']);
		expect(errorsOf(crossForm(), existing, pollen)).toEqual([]);
		expect(errorsOf(crossForm({ crossNumberYear: '2024' }))).toEqual([]);

		// Bob's numbering is separate.
		const bobSeed = addPlant(db, { userId: bob });
		addCross(db, {
			seedPlantId: bobSeed,
			pollenPlantId: bobSeed,
			crossNumberYear: 2025,
			crossNumber: 2
		});
		expect(errorsOf(crossForm({ crossNumber: '2' }))).toEqual([]);
	});

	it('checks the date and text lengths', () => {
		expect(errorsOf(crossForm({ crossDate: '2025-13-01' }))).toEqual([
			'Cross date is not a valid date.'
		]);
		expect(
			errorsOf(crossForm({ threadColor: 'x'.repeat(256), crossNotes: 'x'.repeat(2001) }))
		).toEqual([
			'Thread color is longer than 255 characters.',
			'Cross notes are longer than 2000 characters.'
		]);
		expect(validInput({ crossDate: '' }).crossDate).toBe('1900-01-01');
	});
});

describe('createCross, updateCross and deleteCross', () => {
	it('creates, edits and soft-deletes a cross, and the next number follows', () => {
		const id = createCross(db, alice, seed, validInput())!;
		expect(getNextCrossNumbers(db, alice)).toEqual({ 2025: 2 });

		const cross = getCrossForEdit(db, alice, id)!;
		expect(crossFormValues(cross)).toMatchObject({
			pollenPlantId: pollen,
			crossNumber: '1',
			crossDate: '2025-03-10',
			threadColor: 'red',
			crossNotes: ''
		});

		expect(updateCross(db, alice, id, validInput({ crossNumber: '5', isFailed: 'on' }))).toBe(true);
		expect(getCrossForEdit(db, alice, id)).toMatchObject({ crossNumber: 5, isFailed: true });
		expect(getNextCrossNumbers(db, alice)).toEqual({ 2025: 6 });

		expect(deleteCross(db, alice, id)).toBe(true);
		expect(getCrossForEdit(db, alice, id)).toBeNull();
		expect(getNextCrossNumbers(db, alice)).toEqual({});
		expect(updateCross(db, alice, id, validInput())).toBe(false);
	});

	it("will not add a cross to another user's seed plant", () => {
		const bobSeed = addPlant(db, { userId: bob });
		expect(createCross(db, alice, bobSeed, validInput())).toBeNull();
	});

	it("will not change or delete another user's cross", () => {
		const bobSeed = addPlant(db, { userId: bob });
		const bobCross = addCross(db, { seedPlantId: bobSeed, pollenPlantId: bobSeed });
		expect(getCrossForEdit(db, alice, bobCross)).toBeNull();
		expect(updateCross(db, alice, bobCross, validInput())).toBe(false);
		expect(deleteCross(db, alice, bobCross)).toBe(false);
		expect(getCrossForEdit(db, bob, bobCross)).not.toBeNull();
	});
});
