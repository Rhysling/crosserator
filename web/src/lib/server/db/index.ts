import { DATA_DIR } from '$app/env/private';
import path from 'node:path';
import { openDb, type Db } from './open.ts';

export * as schema from './schema.ts';
export type { Db } from './open.ts';

let instance: Db | undefined;

/** The app's database, opened on first use at DATA_DIR/crosserator.db. */
export function getDb(): Db {
	instance ??= openDb(path.join(DATA_DIR, 'crosserator.db'));
	return instance;
}
