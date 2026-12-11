import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import fs from 'node:fs';
import path from 'node:path';
import * as schema from './schema.ts';

// This module has no SvelteKit imports so the scripts in /scripts can use it directly.

export type Db = BetterSQLite3Database<typeof schema> & { $client: Database.Database };

export interface OpenDbOptions {
	/** Folder of drizzle-kit migrations. Defaults to ./drizzle relative to the working directory. */
	migrationsFolder?: string;
}

/** Opens (creating if needed) a SQLite database and applies any pending migrations. */
export function openDb(file: string, options: OpenDbOptions = {}): Db {
	if (file !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });

	const client = new Database(file);
	// WAL is required by Litestream and lets reads run during a write.
	client.pragma('journal_mode = WAL');
	client.pragma('synchronous = NORMAL');
	client.pragma('foreign_keys = ON');
	client.pragma('busy_timeout = 5000');

	const db = drizzle({ client, schema });
	migrate(db, { migrationsFolder: options.migrationsFolder ?? path.resolve('drizzle') });
	return db;
}
