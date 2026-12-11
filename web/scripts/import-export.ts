/**
 * Builds a fresh SQLite database (and photo folders) from the JSON written by export-mssql.ps1.
 * Step 2 of the migration; run `npm run db:verify` afterwards.
 *
 *   npm run db:import -- [--from data/export] [--db data/crosserator.db]
 *                        [--photos ../Crosserator/PlantPics] [--force]
 *
 * --photos is the old PlantPics folder (containing Pics/ and Thumbs/); files are copied to
 * <db folder>/photos/pics and <db folder>/photos/thumbs. --force replaces an existing database.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { isGenusId, isPlantFormId, isPlantStatusId } from '../src/lib/lookups.ts';
import { openDb } from '../src/lib/server/db/open.ts';
import * as s from '../src/lib/server/db/schema.ts';

const { values: args } = parseArgs({
	options: {
		from: { type: 'string', default: 'data/export' },
		db: { type: 'string', default: 'data/crosserator.db' },
		photos: { type: 'string' },
		force: { type: 'boolean', default: false }
	}
});

// ---- Source rows (as exported by SQL Server FOR JSON) ----

interface SrcUser {
	Id: number;
	Email: string | null;
	UserName: string;
	DisplayName: string | null;
}
interface SrcPlant {
	PlantId: number;
	UserId: number;
	PlantName: string;
	GenusId: number;
	Photo: string | null;
	Origin: string | null;
	Sepals: string | null;
	Reverse: string | null;
	Nectaries: string | null;
	Other: string | null;
	FormId: number;
	FormNote: string | null;
	Foliage: string | null;
	Notes: string | null;
	AcquiredFrom: string | null;
	AcquiredDate: string;
	CreateDate: string;
	ModifiedDate: string;
	PlantStatusId: number;
	IsDeleted: boolean;
}
interface SrcCross {
	CrossId: number;
	SeedPlantId: number;
	PollenPlantId: number;
	CrossNumberYear: number;
	CrossNumber: number;
	CrossDate: string;
	ThreadColor: string | null;
	CrossNotes: string | null;
	OutcomeNotes: string | null;
	IsFailed: boolean;
	IsDeleted: boolean;
	CreateDate: string;
	ModifiedDate: string;
}
interface SrcPicture {
	Id: number;
	PlantId: number;
	IsDeleted: boolean;
}

function readExport<T>(name: string): T[] {
	const file = path.join(args.from, `${name}.json`);
	if (!fs.existsSync(file)) throw new Error(`Missing ${file}. Run npm run db:export first.`);
	return JSON.parse(fs.readFileSync(file, 'utf8')) as T[];
}

function insertInChunks<T>(insert: (rows: T[]) => void, rows: T[], size = 400): void {
	for (let i = 0; i < rows.length; i += size) insert(rows.slice(i, i + size));
}

// ---- Database ----

const dbFile = path.resolve(args.db);
if (fs.existsSync(dbFile)) {
	if (!args.force) {
		console.error(`${dbFile} already exists. Use --force to replace it.`);
		process.exit(1);
	}
	for (const suffix of ['', '-wal', '-shm']) fs.rmSync(dbFile + suffix, { force: true });
}

const users = readExport<SrcUser>('users');
const plants = readExport<SrcPlant>('plants');
const crosses = readExport<SrcCross>('crosses');
const pictures = readExport<SrcPicture>('plant_pictures');

const warnings: string[] = [];
for (const p of plants) {
	if (!isGenusId(p.GenusId)) warnings.push(`Plant ${p.PlantId}: unknown genus ${p.GenusId}`);
	if (!isPlantFormId(p.FormId)) warnings.push(`Plant ${p.PlantId}: unknown form ${p.FormId}`);
	if (!isPlantStatusId(p.PlantStatusId))
		warnings.push(`Plant ${p.PlantId}: unknown status ${p.PlantStatusId}`);
}
const plantOwner = new Map(plants.map((p) => [p.PlantId, p.UserId]));
for (const c of crosses) {
	if (plantOwner.get(c.SeedPlantId) !== plantOwner.get(c.PollenPlantId))
		warnings.push(`Cross ${c.CrossId}: seed and pollen plants belong to different users`);
}

const db = openDb(dbFile);
const importedAt = new Date().toISOString();

db.transaction((tx) => {
	insertInChunks(
		(rows) => tx.insert(s.users).values(rows).run(),
		users.map((u) => ({
			id: u.Id,
			email: (u.Email ?? u.UserName).trim(),
			displayName: u.DisplayName?.trim() || (u.Email ?? u.UserName),
			passwordHash: null, // passwords are set fresh with scripts/set-password.ts
			isDisabled: false,
			createdAt: importedAt
		}))
	);
	insertInChunks(
		(rows) => tx.insert(s.plants).values(rows).run(),
		plants.map((p) => ({
			id: p.PlantId,
			userId: p.UserId,
			plantName: p.PlantName,
			genusId: p.GenusId,
			photo: p.Photo,
			origin: p.Origin,
			sepals: p.Sepals,
			reverse: p.Reverse,
			nectaries: p.Nectaries,
			other: p.Other,
			formId: p.FormId,
			formNote: p.FormNote,
			foliage: p.Foliage,
			notes: p.Notes,
			acquiredFrom: p.AcquiredFrom,
			acquiredDate: p.AcquiredDate,
			plantStatusId: p.PlantStatusId,
			isDeleted: p.IsDeleted,
			createdAt: p.CreateDate,
			modifiedAt: p.ModifiedDate
		}))
	);
	insertInChunks(
		(rows) => tx.insert(s.crosses).values(rows).run(),
		crosses.map((c) => ({
			id: c.CrossId,
			seedPlantId: c.SeedPlantId,
			pollenPlantId: c.PollenPlantId,
			crossNumberYear: c.CrossNumberYear,
			crossNumber: c.CrossNumber,
			crossDate: c.CrossDate,
			threadColor: c.ThreadColor,
			crossNotes: c.CrossNotes,
			outcomeNotes: c.OutcomeNotes,
			isFailed: c.IsFailed,
			isDeleted: c.IsDeleted,
			createdAt: c.CreateDate,
			modifiedAt: c.ModifiedDate
		}))
	);
	insertInChunks(
		(rows) => tx.insert(s.plantPictures).values(rows).run(),
		pictures.map((p) => ({ id: p.Id, plantId: p.PlantId, isDeleted: p.IsDeleted }))
	);
});

// ---- Row count check ----

const count = (table: string) =>
	(db.$client.prepare(`SELECT count(*) AS n FROM ${table}`).get() as { n: number }).n;

const checks = [
	['users', users.length],
	['plants', plants.length],
	['crosses', crosses.length],
	['plant_pictures', pictures.length]
] as const;

let failed = false;
console.log('\nTable            Source   SQLite');
for (const [table, expected] of checks) {
	const actual = count(table);
	if (actual !== expected) failed = true;
	console.log(
		`${table.padEnd(16)} ${String(expected).padStart(6)}   ${String(actual).padStart(6)}${actual === expected ? '' : '   MISMATCH'}`
	);
}

// ---- Photos ----

if (args.photos) {
	const photoRoot = path.join(path.dirname(dbFile), 'photos');
	const copyMatching = (fromDir: string, toDir: string, pattern: RegExp) => {
		fs.mkdirSync(toDir, { recursive: true });
		const ids = new Set<number>();
		for (const name of fs.readdirSync(fromDir)) {
			const match = pattern.exec(name);
			if (!match) continue;
			fs.copyFileSync(path.join(fromDir, name), path.join(toDir, name));
			ids.add(Number(match[1]));
		}
		return ids;
	};

	const picIds = copyMatching(
		path.join(args.photos, 'Pics'),
		path.join(photoRoot, 'pics'),
		/^(\d+)\.jpg$/i
	);
	const thumbIds = copyMatching(
		path.join(args.photos, 'Thumbs'),
		path.join(photoRoot, 'thumbs'),
		/^thm_(\d+)\.jpg$/i
	);

	const active = pictures.filter((p) => !p.IsDeleted);
	const known = new Set(pictures.map((p) => p.Id));
	console.log(`\nPhotos copied to ${photoRoot}`);
	console.log(`  originals: ${picIds.size}, thumbnails: ${thumbIds.size}`);
	console.log(
		`  active pictures missing original:  ${active.filter((p) => !picIds.has(p.Id)).length} of ${active.length}`
	);
	console.log(
		`  active pictures missing thumbnail: ${active.filter((p) => !thumbIds.has(p.Id)).length} of ${active.length}`
	);
	console.log(
		`  files with no database row:        ${[...picIds, ...thumbIds].filter((id) => !known.has(id)).length}`
	);
}

if (warnings.length) {
	console.log(`\n${warnings.length} warning(s):`);
	for (const w of warnings.slice(0, 20)) console.log(`  ${w}`);
	if (warnings.length > 20) console.log(`  ...and ${warnings.length - 20} more`);
}

db.$client.close();
console.log(failed ? '\nImport FAILED: row counts differ.' : `\nImported into ${dbFile}`);
process.exit(failed ? 1 : 0);
