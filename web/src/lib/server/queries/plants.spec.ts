import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../db/open.ts';
import { addCross, addPicture, addPlant, addUser, createTestDb } from '../testing/fixtures.ts';
import {
	getPlantDetail,
	getSeedPlantSummary,
	isUniquePlantName,
	listPlantNamesForGenus
} from './plants.ts';

let db: Db;
let alice: number;
let bob: number;

beforeEach(() => {
	db = createTestDb();
	alice = addUser(db, 1);
	bob = addUser(db, 2);
});

describe('getPlantDetail', () => {
	it('returns picture ids in order, skipping deleted pictures', () => {
		const plant = addPlant(db, { userId: alice });
		const p1 = addPicture(db, plant);
		addPicture(db, plant, true);
		const p3 = addPicture(db, plant);

		expect(getPlantDetail(db, alice, plant)?.pictureIds).toEqual([p1, p3]);
	});

	it('counts non-deleted crosses as seed and as pollen parent', () => {
		const a = addPlant(db, { userId: alice });
		const b = addPlant(db, { userId: alice });
		addCross(db, { seedPlantId: a, pollenPlantId: b });
		addCross(db, { seedPlantId: a, pollenPlantId: b });
		addCross(db, { seedPlantId: a, pollenPlantId: b, isDeleted: true });
		addCross(db, { seedPlantId: b, pollenPlantId: a });

		const detail = getPlantDetail(db, alice, a);
		expect(detail?.crossCount).toBe(2);
		expect(detail?.pollenCount).toBe(1);
	});

	it("does not return another user's plant", () => {
		const plant = addPlant(db, { userId: bob });
		expect(getPlantDetail(db, alice, plant)).toBeNull();
		expect(getSeedPlantSummary(db, alice, plant)).toBeNull();
	});

	it('returns deleted plants with isDeleted set', () => {
		const plant = addPlant(db, { userId: alice, isDeleted: true });
		expect(getPlantDetail(db, alice, plant)?.isDeleted).toBe(true);
	});
});

describe('isUniquePlantName', () => {
	it('ignores case and surrounding spaces', () => {
		addPlant(db, { userId: alice, plantName: 'Dragnet' });
		expect(isUniquePlantName(db, alice, '  dragnet ')).toBe(false);
	});

	it('ignores the plant being edited, deleted plants and other users', () => {
		const self = addPlant(db, { userId: alice, plantName: 'Dragnet' });
		addPlant(db, { userId: alice, plantName: 'Gone', isDeleted: true });
		addPlant(db, { userId: bob, plantName: 'Shared' });

		expect(isUniquePlantName(db, alice, 'Dragnet', self)).toBe(true);
		expect(isUniquePlantName(db, alice, 'Gone')).toBe(true);
		expect(isUniquePlantName(db, alice, 'Shared')).toBe(true);
	});
});

describe('listPlantNamesForGenus', () => {
	it("lists the user's non-deleted plants of one genus, sorted case-insensitively", () => {
		addPlant(db, { userId: alice, plantName: 'beta', genusId: 1 });
		addPlant(db, { userId: alice, plantName: 'Alpha', genusId: 1 });
		addPlant(db, { userId: alice, plantName: 'Gamma', genusId: 2 });
		addPlant(db, { userId: alice, plantName: 'Deleted', genusId: 1, isDeleted: true });
		addPlant(db, { userId: bob, plantName: 'Other', genusId: 1 });

		expect(listPlantNamesForGenus(db, alice, 1).map((p) => p.name)).toEqual(['Alpha', 'beta']);
	});
});
