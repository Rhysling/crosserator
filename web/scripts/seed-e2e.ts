/**
 * Creates a fresh database for the Playwright tests (run by playwright.config.ts).
 * Each test file uses its own users so the files don't interfere with each other.
 */
import fs from 'node:fs';
import path from 'node:path';
import { openDb } from '../src/lib/server/db/open.ts';
import * as s from '../src/lib/server/db/schema.ts';
import { createUser } from '../src/lib/server/users.ts';
import { E2E_DATA_DIR, E2E_USERS } from '../tests/e2e-users.ts';

fs.rmSync(E2E_DATA_DIR, { recursive: true, force: true });
const db = openDb(path.join(E2E_DATA_DIR, 'crosserator.db'));

for (const user of Object.values(E2E_USERS)) {
	const result = await createUser(db, user);
	if (!result.ok) throw new Error(`${user.email}: ${result.message}`);
}

// A plant and a cross for the account page stats.
const owner = Object.values(E2E_USERS)[0];
const ownerId = db
	.select()
	.from(s.users)
	.all()
	.find((u) => u.email === owner.email)!.id;
const stamp = new Date().toISOString();
const [seed, pollen] = ['Seed Plant', 'Pollen Plant'].map(
	(plantName) =>
		db
			.insert(s.plants)
			.values({
				userId: ownerId,
				plantName,
				genusId: 1,
				plantStatusId: 1,
				acquiredDate: '2024-01-01',
				createdAt: stamp,
				modifiedAt: stamp
			})
			.returning()
			.get().id
);
db.insert(s.crosses)
	.values({
		seedPlantId: seed,
		pollenPlantId: pollen,
		crossNumberYear: 2024,
		crossNumber: 1,
		crossDate: '2024-03-01',
		createdAt: stamp,
		modifiedAt: stamp
	})
	.run();

db.$client.close();
console.log(`Seeded ${E2E_DATA_DIR}`);
