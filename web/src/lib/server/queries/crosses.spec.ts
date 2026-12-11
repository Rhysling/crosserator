import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../db/open.ts';
import { addCross, addPicture, addPlant, addUser, createTestDb } from '../testing/fixtures.ts';
import {
	SEED_LIST_ROW_LIMIT,
	getCrossBriefsForYear,
	getCrossSummary,
	getCrossesForPollenPlant,
	getNextCrossNumber,
	getSeedList,
	isUniqueCrossNumber
} from './crosses.ts';

let db: Db;
let alice: number;
let bob: number;

beforeEach(() => {
	db = createTestDb();
	alice = addUser(db, 1);
	bob = addUser(db, 2);
});

describe('getSeedList', () => {
	it('filters by genus, name prefix and status', () => {
		addPlant(db, { userId: alice, plantName: 'Apple', genusId: 1, plantStatusId: 1 });
		addPlant(db, { userId: alice, plantName: 'apricot', genusId: 1, plantStatusId: 3 });
		addPlant(db, { userId: alice, plantName: 'Banana', genusId: 1, plantStatusId: 1 });
		addPlant(db, { userId: alice, plantName: 'Avocado', genusId: 2, plantStatusId: 1 });

		const names = (filter: Parameters<typeof getSeedList>[2]) =>
			getSeedList(db, alice, filter).seeds.map((s) => s.plantName);

		expect(names({ genusId: 1 })).toEqual(['Apple', 'apricot', 'Banana']);
		expect(names({ genusId: 1, plantNameLike: 'ap' })).toEqual(['Apple', 'apricot']);
		expect(names({ genusId: 1, plantNameLike: 'ap', status: 3 })).toEqual(['apricot']);
	});

	it('treats % and _ in the name filter literally', () => {
		addPlant(db, { userId: alice, plantName: '50% red' });
		addPlant(db, { userId: alice, plantName: '500 red' });
		expect(
			getSeedList(db, alice, { genusId: 1, plantNameLike: '50%' }).seeds.map((s) => s.plantName)
		).toEqual(['50% red']);
	});

	it('attaches crosses sorted by pollen name, excluding deleted and (by default) failed', () => {
		const seed = addPlant(db, { userId: alice, plantName: 'Seed' });
		const zed = addPlant(db, { userId: alice, plantName: 'Zed' });
		const amy = addPlant(db, { userId: alice, plantName: 'Amy' });
		const pic = addPicture(db, amy);
		addCross(db, { seedPlantId: seed, pollenPlantId: zed });
		addCross(db, { seedPlantId: seed, pollenPlantId: amy });
		addCross(db, { seedPlantId: seed, pollenPlantId: amy, isFailed: true });
		addCross(db, { seedPlantId: seed, pollenPlantId: amy, isDeleted: true });

		const withoutFailed = getSeedList(db, alice, { genusId: 1, plantNameLike: 'Seed' });
		expect(withoutFailed.seeds[0].crosses.map((c) => c.pollenPlantName)).toEqual(['Amy', 'Zed']);
		expect(withoutFailed.seeds[0].crosses[0].pollenPlantPictureIds).toEqual([pic]);

		const withFailed = getSeedList(db, alice, {
			genusId: 1,
			plantNameLike: 'Seed',
			includeFailed: true
		});
		expect(withFailed.seeds[0].crosses).toHaveLength(3);
	});

	it("excludes deleted plants and other users' plants", () => {
		addPlant(db, { userId: alice, plantName: 'Mine' });
		addPlant(db, { userId: alice, plantName: 'Gone', isDeleted: true });
		addPlant(db, { userId: bob, plantName: 'Theirs' });
		expect(getSeedList(db, alice, { genusId: 1 }).seeds.map((s) => s.plantName)).toEqual(['Mine']);
	});

	it('limits the number of seed plants and reports it', () => {
		for (let i = 0; i < SEED_LIST_ROW_LIMIT + 5; i++) addPlant(db, { userId: alice });
		const list = getSeedList(db, alice, { genusId: 1 });
		expect(list.seeds).toHaveLength(SEED_LIST_ROW_LIMIT);
		expect(list.isRowLimited).toBe(true);
	});
});

describe('getCrossSummary and getCrossesForPollenPlant', () => {
	it("only returns the user's own crosses", () => {
		const seed = addPlant(db, { userId: bob });
		const pollen = addPlant(db, { userId: bob });
		const cross = addCross(db, { seedPlantId: seed, pollenPlantId: pollen });

		expect(getCrossSummary(db, alice, cross)).toBeNull();
		expect(getCrossesForPollenPlant(db, alice, pollen)).toEqual([]);
		expect(getCrossSummary(db, bob, cross)?.crossId).toBe(cross);
	});

	it('lists crosses for a pollen plant by seed name, skipping deleted seeds and crosses', () => {
		const pollen = addPlant(db, { userId: alice, plantName: 'Pollen' });
		const b = addPlant(db, { userId: alice, plantName: 'Bravo' });
		const a = addPlant(db, { userId: alice, plantName: 'alpha' });
		const gone = addPlant(db, { userId: alice, plantName: 'Gone', isDeleted: true });
		addCross(db, { seedPlantId: b, pollenPlantId: pollen });
		addCross(db, { seedPlantId: a, pollenPlantId: pollen });
		addCross(db, { seedPlantId: gone, pollenPlantId: pollen });
		addCross(db, { seedPlantId: a, pollenPlantId: pollen, isDeleted: true });

		expect(getCrossesForPollenPlant(db, alice, pollen).map((c) => c.seedPlantName)).toEqual([
			'alpha',
			'Bravo'
		]);
	});
});

describe('cross numbers', () => {
	it('lists a year newest number first, with status names', () => {
		const seed = addPlant(db, { userId: alice, plantStatusId: 4 });
		const pollen = addPlant(db, { userId: alice });
		addCross(db, { seedPlantId: seed, pollenPlantId: pollen, crossNumber: 1 });
		addCross(db, { seedPlantId: seed, pollenPlantId: pollen, crossNumber: 3 });
		addCross(db, {
			seedPlantId: seed,
			pollenPlantId: pollen,
			crossNumber: 2,
			crossNumberYear: 2023
		});

		const briefs = getCrossBriefsForYear(db, alice, 2024);
		expect(briefs.map((b) => b.crossNumber)).toEqual([3, 1]);
		expect(briefs[0].seedPlantStatusName).toBe('Planted');
	});

	it('gives the next number per user and year, ignoring deleted crosses', () => {
		const seed = addPlant(db, { userId: alice });
		const pollen = addPlant(db, { userId: alice });
		addCross(db, { seedPlantId: seed, pollenPlantId: pollen, crossNumber: 4 });
		addCross(db, { seedPlantId: seed, pollenPlantId: pollen, crossNumber: 9, isDeleted: true });

		expect(getNextCrossNumber(db, alice, 2024)).toBe(5);
		expect(getNextCrossNumber(db, alice, 2025)).toBe(1);
		expect(getNextCrossNumber(db, bob, 2024)).toBe(1);
	});

	it('checks cross number uniqueness, ignoring the cross being edited', () => {
		const seed = addPlant(db, { userId: alice });
		const pollen = addPlant(db, { userId: alice });
		const cross = addCross(db, { seedPlantId: seed, pollenPlantId: pollen, crossNumber: 4 });

		expect(isUniqueCrossNumber(db, alice, 2024, 4)).toBe(false);
		expect(isUniqueCrossNumber(db, alice, 2024, 4, cross)).toBe(true);
		expect(isUniqueCrossNumber(db, bob, 2024, 4)).toBe(true);
	});
});
