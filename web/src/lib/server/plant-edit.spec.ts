import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from './db/open.ts';
import { getPlantDetail } from './queries/plants.ts';
import {
	createPlant,
	deletePlant,
	newPlantFormValues,
	readPlantForm,
	updatePlant,
	validatePlantForm
} from './plant-edit.ts';
import { addPlant, addUser, createTestDb } from './testing/fixtures.ts';

let db: Db;
let alice: number;
let bob: number;

beforeEach(() => {
	db = createTestDb();
	alice = addUser(db, 1);
	bob = addUser(db, 2);
});

function plantForm(overrides: Record<string, string> = {}): FormData {
	const form = new FormData();
	const fields = {
		plantName: 'Snow Queen',
		genusId: '1',
		formId: '3',
		plantStatusId: '1',
		acquiredDate: '2023-04-05',
		origin: 'Seed',
		notes: '',
		...overrides
	};
	for (const [name, value] of Object.entries(fields)) form.set(name, value);
	return form;
}

function validInput(userId: number, overrides: Record<string, string> = {}, plantId = 0) {
	const result = validatePlantForm(db, userId, readPlantForm(plantForm(overrides)), plantId);
	if (!result.ok) throw new Error(result.errors.join(' '));
	return result.input;
}

describe('validatePlantForm', () => {
	it('accepts a valid form, trimming text and turning blank fields into null', () => {
		const result = validatePlantForm(
			db,
			alice,
			readPlantForm(plantForm({ plantName: '  Snow Queen  ', origin: ' Seed ' }))
		);
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.input.plantName).toBe('Snow Queen');
		expect(result.input.text.origin).toBe('Seed');
		expect(result.input.text.notes).toBeNull();
		expect(result.input.acquiredDate).toBe('2023-04-05');
	});

	it('stores a blank acquired date as the empty date', () => {
		expect(validInput(alice, { acquiredDate: '' }).acquiredDate).toBe('1900-01-01');
	});

	it('reports every problem at once and keeps the typed values', () => {
		const result = validatePlantForm(
			db,
			alice,
			readPlantForm(
				plantForm({
					plantName: 'x',
					genusId: '42',
					formId: '7',
					plantStatusId: '0',
					acquiredDate: '2023-02-30',
					origin: 'o'.repeat(256)
				})
			)
		);
		expect(result.ok).toBe(false);
		if (result.ok) return;
		expect(result.errors).toEqual([
			'Plant name must be between 2 and 200 characters.',
			'Choose a genus.',
			'Choose a plant form.',
			'Choose a status.',
			'Acquired date is not a valid date.',
			'Origin is longer than 255 characters.'
		]);
		expect(result.values.plantName).toBe('x');
	});

	it('requires a name unique among the user’s own live plants', () => {
		const existing = addPlant(db, { userId: alice, plantName: 'Snow Queen' });
		addPlant(db, { userId: bob, plantName: 'Bob Only' });
		addPlant(db, { userId: alice, plantName: 'Gone', isDeleted: true });

		const clash = validatePlantForm(db, alice, readPlantForm(plantForm()));
		expect(clash.ok ? [] : clash.errors).toEqual(['This plant name is already used.']);

		// Editing the plant itself, another user's name and a deleted plant's name are fine.
		expect(validatePlantForm(db, alice, readPlantForm(plantForm()), existing).ok).toBe(true);
		expect(
			validatePlantForm(db, alice, readPlantForm(plantForm({ plantName: 'Bob Only' }))).ok
		).toBe(true);
		expect(validatePlantForm(db, alice, readPlantForm(plantForm({ plantName: 'Gone' }))).ok).toBe(
			true
		);
	});
});

describe('newPlantFormValues', () => {
	it('starts a live plant in the given genus', () => {
		const values = newPlantFormValues(3);
		expect(values.genusId).toBe(3);
		expect(values.plantStatusId).toBe(1);
		expect(values.notes).toBe('');
	});
});

describe('createPlant, updatePlant and deletePlant', () => {
	it('creates, updates and soft-deletes the user’s plant', () => {
		const id = createPlant(db, alice, validInput(alice), new Date('2024-05-01T00:00:00Z'));
		expect(getPlantDetail(db, alice, id)).toMatchObject({
			plantName: 'Snow Queen',
			origin: 'Seed',
			createdAt: '2024-05-01T00:00:00.000Z'
		});

		const changed = validInput(alice, { plantName: 'Snow King', plantStatusId: '3' }, id);
		expect(updatePlant(db, alice, id, changed, new Date('2024-06-01T00:00:00Z'))).toBe(true);
		expect(getPlantDetail(db, alice, id)).toMatchObject({
			plantName: 'Snow King',
			plantStatusId: 3,
			createdAt: '2024-05-01T00:00:00.000Z',
			modifiedAt: '2024-06-01T00:00:00.000Z'
		});

		expect(deletePlant(db, alice, id)).toBe(true);
		expect(getPlantDetail(db, alice, id)?.isDeleted).toBe(true);
		// A deleted plant can't be changed or deleted again.
		expect(updatePlant(db, alice, id, changed)).toBe(false);
		expect(deletePlant(db, alice, id)).toBe(false);
	});

	it("will not change or delete another user's plant", () => {
		const bobs = addPlant(db, { userId: bob, plantName: 'Bob Plant' });
		expect(updatePlant(db, alice, bobs, validInput(alice))).toBe(false);
		expect(deletePlant(db, alice, bobs)).toBe(false);
		expect(getPlantDetail(db, bob, bobs)).toMatchObject({
			plantName: 'Bob Plant',
			isDeleted: false
		});
	});
});
