import { openDb, type Db } from '../db/open.ts';
import * as s from '../db/schema.ts';

// Helpers for building small in-memory databases in unit tests.

const STAMP = '2024-01-01T00:00:00.000Z';

export function createTestDb(): Db {
	return openDb(':memory:');
}

export function addUser(db: Db, id: number, email = `user${id}@example.test`): number {
	db.insert(s.users)
		.values({ id, email, displayName: `User ${id}`, createdAt: STAMP })
		.run();
	return id;
}

let nextPlantId = 1;
export function addPlant(db: Db, values: Partial<s.NewPlant> & { userId: number }): number {
	const id = values.id ?? nextPlantId++;
	db.insert(s.plants)
		.values({
			plantName: `Plant ${id}`,
			genusId: 1,
			plantStatusId: 1,
			acquiredDate: '2020-01-01',
			createdAt: STAMP,
			modifiedAt: STAMP,
			...values,
			id
		})
		.run();
	return id;
}

let nextCrossId = 1;
export function addCross(
	db: Db,
	values: Partial<s.NewCross> & { seedPlantId: number; pollenPlantId: number }
): number {
	const id = values.id ?? nextCrossId++;
	db.insert(s.crosses)
		.values({
			crossNumberYear: 2024,
			crossNumber: id,
			crossDate: '2024-03-01',
			createdAt: STAMP,
			modifiedAt: STAMP,
			...values,
			id
		})
		.run();
	return id;
}

export function addPicture(db: Db, plantId: number, isDeleted = false): number {
	const row = db.insert(s.plantPictures).values({ plantId, isDeleted }).returning().get();
	return row.id;
}
