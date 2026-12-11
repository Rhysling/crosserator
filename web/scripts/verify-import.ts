/**
 * Compares the new SQLite queries with snapshots of the old SQL Server views
 * (view_*.json, written by export-mssql.ps1). Step 3 of the migration.
 *
 *   npm run db:verify -- [--from data/export] [--db data/crosserator.db]
 *
 * Exits non-zero if any value differs.
 */
import path from 'node:path';
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { openDb } from '../src/lib/server/db/open.ts';
import { getPlantDetail } from '../src/lib/server/queries/plants.ts';
import {
	getCrossBriefsForYear,
	getCrossesForPollenPlant
} from '../src/lib/server/queries/crosses.ts';
import { getCrossStats, getSeedPlantStats } from '../src/lib/server/queries/stats.ts';

const { values: args } = parseArgs({
	options: {
		from: { type: 'string', default: 'data/export' },
		db: { type: 'string', default: 'data/crosserator.db' }
	}
});

type Row = Record<string, unknown>;
const read = (name: string) =>
	JSON.parse(fs.readFileSync(path.join(args.from, `${name}.json`), 'utf8')) as Row[];

const db = openDb(path.resolve(args.db));
const problems: string[] = [];
let compared = 0;

/** Compares field pairs [label, old, new] and records any differences. */
function check(context: string, pairs: [string, unknown, unknown][]) {
	compared++;
	for (const [label, oldValue, newValue] of pairs) {
		if (oldValue !== newValue) {
			problems.push(
				`${context}: ${label} was ${JSON.stringify(oldValue)}, now ${JSON.stringify(newValue)}`
			);
		}
	}
}

const ids = (list: number[]) => list.join(',');
const groupBy = <T>(rows: T[], key: (row: T) => string) => {
	const map = new Map<string, T[]>();
	for (const row of rows) map.set(key(row), [...(map.get(key(row)) ?? []), row]);
	return map;
};

// ---- PlantDetail ----
for (const v of read('view_PlantDetail')) {
	const n = getPlantDetail(db, v.UserId as number, v.PlantId as number);
	if (!n) {
		problems.push(`PlantDetail ${String(v.PlantId)}: missing`);
		continue;
	}
	check(`PlantDetail ${n.id}`, [
		['plantName', v.PlantName, n.plantName],
		['genusId', v.GenusId, n.genusId],
		['photo', v.Photo, n.photo],
		['notes', v.Notes, n.notes],
		['formId', v.FormId, n.formId],
		['acquiredDate', v.AcquiredDate, n.acquiredDate],
		['modifiedAt', v.ModifiedDate, n.modifiedAt],
		['plantStatusId', v.PlantStatusId, n.plantStatusId],
		['isDeleted', v.IsDeleted, n.isDeleted],
		['pictureIds', v.PictureIds ?? '', ids(n.pictureIds)],
		['crossCount', v.CrossCount, n.crossCount],
		['pollenCount', v.PollenCount, n.pollenCount]
	]);
}

// ---- CrossStats ----
for (const [userId, oldRows] of groupBy(read('view_CrossStats'), (r) => String(r.UserId))) {
	const newRows = getCrossStats(db, Number(userId));
	if (newRows.length !== oldRows.length)
		problems.push(`CrossStats user ${userId}: ${oldRows.length} rows, now ${newRows.length}`);
	for (const v of oldRows) {
		const n = newRows.find(
			(r) => r.genusId === v.GenusId && r.crossNumberYear === v.CrossNumberYear
		);
		check(`CrossStats user ${userId} genus ${String(v.GenusId)} ${String(v.CrossNumberYear)}`, [
			['okCount', v.OkCount, n?.okCount],
			['failedCount', v.FailedCount, n?.failedCount]
		]);
	}
}

// ---- SeedPlantStats ----
for (const [userId, oldRows] of groupBy(read('view_SeedPlantStats'), (r) => String(r.UserId))) {
	const newRows = getSeedPlantStats(db, Number(userId));
	if (newRows.length !== oldRows.length)
		problems.push(`SeedPlantStats user ${userId}: ${oldRows.length} rows, now ${newRows.length}`);
	for (const v of oldRows) {
		const n = newRows.find((r) => r.genusId === v.GenusId);
		check(`SeedPlantStats user ${userId} genus ${String(v.GenusId)}`, [
			['live', v.Live, n?.live],
			['sold', v.Sold, n?.sold],
			['dead', v.Dead, n?.dead],
			['livePics', v.LivePics, n?.livePics],
			['soldPics', v.SoldPics, n?.soldPics],
			['deadPics', v.DeadPics, n?.deadPics]
		]);
	}
}

// ---- SeedCrossBrief (crosses by year) ----
for (const [key, oldRows] of groupBy(
	read('view_SeedCrossBrief'),
	(r) => `${String(r.UserId)}/${String(r.CrossNumberYear)}`
)) {
	const [userId, year] = key.split('/').map(Number);
	const newRows = getCrossBriefsForYear(db, userId, year);
	if (newRows.length !== oldRows.length)
		problems.push(`SeedCrossBrief ${key}: ${oldRows.length} rows, now ${newRows.length}`);
	for (const v of oldRows) {
		const n = newRows.find((r) => r.crossId === v.CrossId);
		check(`SeedCrossBrief cross ${String(v.CrossId)}`, [
			['crossNumber', v.CrossNumber, n?.crossNumber],
			['crossDate', v.CrossDate, n?.crossDate],
			['seedPlantName', v.SeedPlantName, n?.seedPlantName],
			['seedPlantStatusName', v.SeedPlantStatusName, n?.seedPlantStatusName],
			['pollenPlantName', v.PollenPlantName, n?.pollenPlantName],
			['threadColor', v.ThreadColor, n?.threadColor],
			['isFailed', v.IsFailed, n?.isFailed]
		]);
	}
}

// ---- SeedCrossSummary (crosses for a pollen plant) ----
for (const [key, oldRows] of groupBy(
	read('view_SeedCrossSummary'),
	(r) => `${String(r.UserId)}/${String(r.PollenPlantId)}`
)) {
	const [userId, pollenPlantId] = key.split('/').map(Number);
	const newRows = getCrossesForPollenPlant(db, userId, pollenPlantId);
	if (newRows.length !== oldRows.length)
		problems.push(`SeedCrossSummary ${key}: ${oldRows.length} rows, now ${newRows.length}`);
	for (const v of oldRows) {
		const n = newRows.find((r) => r.crossId === v.CrossId);
		check(`SeedCrossSummary cross ${String(v.CrossId)}`, [
			['seedPlantName', v.SeedPlantName, n?.seedPlantName],
			['seedPlantPictureIds', v.SeedPlantPictureIds ?? '', ids(n?.seedPlantPictureIds ?? [])],
			['pollenPlantPictureIds', v.PollenPlantPictureIds ?? '', ids(n?.pollenPlantPictureIds ?? [])],
			['seedPlantPollenCount', v.SeedPlantPollenCount, n?.seedPlantPollenCount],
			['crossNumber', v.CrossNumber, n?.crossNumber],
			['isFailed', v.IsFailed, n?.isFailed]
		]);
	}
}

db.$client.close();

console.log(`Compared ${compared} rows against the old SQL Server views.`);
if (problems.length) {
	console.log(`${problems.length} difference(s):`);
	for (const p of problems.slice(0, 40)) console.log(`  ${p}`);
	if (problems.length > 40) console.log(`  ...and ${problems.length - 40} more`);
	process.exit(1);
}
console.log('All values match.');
