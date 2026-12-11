import { describe, expect, it } from 'vitest';
import { addCross, addPicture, addPlant, addUser, createTestDb } from '../testing/fixtures.ts';
import { getCrossStats, getSeedPlantStats } from './stats.ts';

describe('getCrossStats', () => {
	it('counts ok and failed crosses per genus and year for one user', () => {
		const db = createTestDb();
		const alice = addUser(db, 1);
		const bob = addUser(db, 2);
		const seed = addPlant(db, { userId: alice, genusId: 2 });
		const pollen = addPlant(db, { userId: alice, genusId: 2 });
		addCross(db, { seedPlantId: seed, pollenPlantId: pollen });
		addCross(db, { seedPlantId: seed, pollenPlantId: pollen, isFailed: true });
		addCross(db, { seedPlantId: seed, pollenPlantId: pollen, isDeleted: true });
		addCross(db, { seedPlantId: seed, pollenPlantId: pollen, crossNumberYear: 2023 });

		expect(getCrossStats(db, alice)).toEqual([
			{ genusId: 2, genus: 'Cyclamen', crossNumberYear: 2023, okCount: 1, failedCount: 0 },
			{ genusId: 2, genus: 'Cyclamen', crossNumberYear: 2024, okCount: 1, failedCount: 1 }
		]);
		expect(getCrossStats(db, bob)).toEqual([]);
	});
});

describe('getSeedPlantStats', () => {
	it('counts plants and pictures per status, including Planted', () => {
		const db = createTestDb();
		const alice = addUser(db, 1);
		const live = addPlant(db, { userId: alice, plantStatusId: 1 });
		const planted = addPlant(db, { userId: alice, plantStatusId: 4 });
		addPlant(db, { userId: alice, plantStatusId: 3 });
		addPlant(db, { userId: alice, plantStatusId: 1, isDeleted: true });
		addPicture(db, live);
		addPicture(db, live);
		addPicture(db, live, true);
		addPicture(db, planted);

		expect(getSeedPlantStats(db, alice)).toEqual([
			{
				genusId: 1,
				genus: 'Hellebore',
				live: 1,
				sold: 0,
				dead: 1,
				planted: 1,
				livePics: 2,
				soldPics: 0,
				deadPics: 0,
				plantedPics: 1
			}
		]);
	});
});
