import { NO_YEAR, nextCrossNumber } from '../../cross-years.ts';
import { plantStatusName } from '../../lookups.ts';
import type { Db } from '../db/open.ts';
import { escapeLike, parseIdList, pictureIdsOf, pollenCrossCountOf } from './sql.ts';

// Every query takes the logged-in user's id; a cross belongs to the owner of its seed plant.

export const SEED_LIST_ROW_LIMIT = 100;

export interface CrossSummary {
	crossId: number;
	seedPlantId: number;
	pollenPlantId: number;
	pollenPlantName: string;
	pollenPlantPictureIds: number[];
	crossNumberYear: number;
	crossNumber: number;
	crossDate: string;
	threadColor: string | null;
	isFailed: boolean;
}

type CrossSummaryRow = Omit<CrossSummary, 'pollenPlantPictureIds' | 'isFailed'> & {
	pollenPlantPictureIds: string | null;
	isFailed: number;
};

const CROSS_SUMMARY_COLUMNS = `
	c.id AS crossId, c.seed_plant_id AS seedPlantId, c.pollen_plant_id AS pollenPlantId,
	pp.plant_name AS pollenPlantName, ${pictureIdsOf('pp')} AS pollenPlantPictureIds,
	c.cross_number_year AS crossNumberYear, c.cross_number AS crossNumber,
	c.cross_date AS crossDate, c.thread_color AS threadColor, c.is_failed AS isFailed`;

const toCrossSummary = (row: CrossSummaryRow): CrossSummary => ({
	...row,
	pollenPlantPictureIds: parseIdList(row.pollenPlantPictureIds),
	isFailed: row.isFailed === 1
});

/** Replaces the CrossSummary view (returned after a cross is saved). */
export function getCrossSummary(db: Db, userId: number, crossId: number): CrossSummary | null {
	const row = db.$client
		.prepare<{ userId: number; crossId: number }, CrossSummaryRow>(
			`SELECT ${CROSS_SUMMARY_COLUMNS}
			   FROM crosses c
			   JOIN plants sp ON sp.id = c.seed_plant_id
			   JOIN plants pp ON pp.id = c.pollen_plant_id
			  WHERE c.id = @crossId AND sp.user_id = @userId`
		)
		.get({ userId, crossId });
	return row ? toCrossSummary(row) : null;
}

/** A seed plant's non-deleted crosses, for the plant page. */
export function getCrossesForSeedPlant(
	db: Db,
	userId: number,
	seedPlantId: number
): CrossSummary[] {
	return db.$client
		.prepare<{ userId: number; seedPlantId: number }, CrossSummaryRow>(
			`SELECT ${CROSS_SUMMARY_COLUMNS}
			   FROM crosses c
			   JOIN plants sp ON sp.id = c.seed_plant_id
			   JOIN plants pp ON pp.id = c.pollen_plant_id
			  WHERE c.seed_plant_id = @seedPlantId AND sp.user_id = @userId AND c.is_deleted = 0
			  ORDER BY c.cross_number_year DESC, c.cross_number DESC, c.id DESC`
		)
		.all({ userId, seedPlantId })
		.map(toCrossSummary);
}

export interface SeedListFilter {
	genusId: number;
	/** Plant name prefix, case-insensitive. */
	plantNameLike?: string;
	/** 0 = any status. */
	status?: number;
	includeFailed?: boolean;
}

export interface SeedListItem {
	plantId: number;
	genusId: number;
	plantName: string;
	plantStatusId: number;
	pictureIds: number[];
	pollenCount: number;
	crosses: CrossSummary[];
}

export interface SeedList {
	seeds: SeedListItem[];
	/** True when the seed list hit SEED_LIST_ROW_LIMIT and more plants may match. */
	isRowLimited: boolean;
}

/**
 * The main list: seed plants matching the filter, each with its crosses.
 * Replaces SeedCrossSummaryDb.FilteredList. Unlike the old app, deleted crosses are excluded.
 */
export function getSeedList(db: Db, userId: number, filter: SeedListFilter): SeedList {
	const where = ['p.user_id = @userId', 'p.genus_id = @genusId', 'p.is_deleted = 0'];
	const params: Record<string, number | string> = { userId, genusId: filter.genusId };

	const nameLike = filter.plantNameLike?.trim();
	if (nameLike) {
		where.push(`p.plant_name LIKE @nameLike ESCAPE '\\'`);
		params.nameLike = escapeLike(nameLike) + '%';
	}
	if (filter.status && filter.status > 0) {
		where.push('p.plant_status_id = @status');
		params.status = filter.status;
	}

	const seedRows = db.$client
		.prepare<
			Record<string, number | string>,
			Omit<SeedListItem, 'pictureIds' | 'crosses'> & { pictureIds: string | null }
		>(
			`SELECT p.id AS plantId, p.genus_id AS genusId, p.plant_name AS plantName,
			        p.plant_status_id AS plantStatusId,
			        ${pictureIdsOf('p')} AS pictureIds,
			        ${pollenCrossCountOf('p')} AS pollenCount
			   FROM plants p
			  WHERE ${where.join(' AND ')}
			  ORDER BY p.plant_name COLLATE NOCASE
			  LIMIT ${SEED_LIST_ROW_LIMIT}`
		)
		.all(params);

	if (seedRows.length === 0) return { seeds: [], isRowLimited: false };

	const crossRows = db.$client
		.prepare<{ seedIds: string }, CrossSummaryRow>(
			`SELECT ${CROSS_SUMMARY_COLUMNS}
			   FROM crosses c
			   JOIN plants pp ON pp.id = c.pollen_plant_id
			  WHERE c.seed_plant_id IN (SELECT value FROM json_each(@seedIds))
			    AND c.is_deleted = 0
			    ${filter.includeFailed ? '' : 'AND c.is_failed = 0'}
			  ORDER BY pp.plant_name COLLATE NOCASE, c.id`
		)
		.all({ seedIds: JSON.stringify(seedRows.map((s) => s.plantId)) });

	const crossesBySeed = new Map<number, CrossSummary[]>();
	for (const row of crossRows) {
		const list = crossesBySeed.get(row.seedPlantId) ?? [];
		list.push(toCrossSummary(row));
		crossesBySeed.set(row.seedPlantId, list);
	}

	return {
		seeds: seedRows.map((s) => ({
			...s,
			pictureIds: parseIdList(s.pictureIds),
			crosses: crossesBySeed.get(s.plantId) ?? []
		})),
		isRowLimited: seedRows.length === SEED_LIST_ROW_LIMIT
	};
}

export interface PollenPlantCross {
	crossId: number;
	genusId: number;
	seedPlantId: number;
	seedPlantName: string;
	seedPlantStatusId: number;
	seedPlantPictureIds: number[];
	seedPlantPollenCount: number;
	pollenPlantId: number;
	pollenPlantName: string;
	pollenPlantPictureIds: number[];
	crossNumberYear: number;
	crossNumber: number;
	crossDate: string;
	threadColor: string | null;
	isFailed: boolean;
}

/** Crosses that used a plant as the pollen parent. Replaces SeedCrossSummaryDb.ForPollenPlant. */
export function getCrossesForPollenPlant(
	db: Db,
	userId: number,
	pollenPlantId: number
): PollenPlantCross[] {
	type Row = Omit<
		PollenPlantCross,
		'seedPlantPictureIds' | 'pollenPlantPictureIds' | 'isFailed'
	> & {
		seedPlantPictureIds: string | null;
		pollenPlantPictureIds: string | null;
		isFailed: number;
	};

	return db.$client
		.prepare<{ userId: number; pollenPlantId: number }, Row>(
			`SELECT c.id AS crossId, sp.genus_id AS genusId,
			        sp.id AS seedPlantId, sp.plant_name AS seedPlantName,
			        sp.plant_status_id AS seedPlantStatusId,
			        ${pictureIdsOf('sp')} AS seedPlantPictureIds,
			        ${pollenCrossCountOf('sp')} AS seedPlantPollenCount,
			        pp.id AS pollenPlantId, pp.plant_name AS pollenPlantName,
			        ${pictureIdsOf('pp')} AS pollenPlantPictureIds,
			        c.cross_number_year AS crossNumberYear, c.cross_number AS crossNumber,
			        c.cross_date AS crossDate, c.thread_color AS threadColor, c.is_failed AS isFailed
			   FROM crosses c
			   JOIN plants sp ON sp.id = c.seed_plant_id
			   JOIN plants pp ON pp.id = c.pollen_plant_id
			  WHERE c.pollen_plant_id = @pollenPlantId AND sp.user_id = @userId
			    AND c.is_deleted = 0 AND sp.is_deleted = 0
			  ORDER BY sp.plant_name COLLATE NOCASE, c.id`
		)
		.all({ userId, pollenPlantId })
		.map((r) => ({
			...r,
			seedPlantPictureIds: parseIdList(r.seedPlantPictureIds),
			pollenPlantPictureIds: parseIdList(r.pollenPlantPictureIds),
			isFailed: r.isFailed === 1
		}));
}

export interface CrossBrief {
	crossId: number;
	genusId: number;
	seedPlantId: number;
	seedPlantName: string;
	seedPlantStatusId: number;
	seedPlantStatusName: string;
	pollenPlantId: number;
	pollenPlantName: string;
	pollenPlantStatusId: number;
	pollenPlantStatusName: string;
	crossNumberYear: number;
	crossNumber: number;
	crossDate: string;
	threadColor: string | null;
	isFailed: boolean;
}

/** All of a year's crosses, newest number first. Replaces SeedCrossBriefDb.ForCrossYear. */
export function getCrossBriefsForYear(db: Db, userId: number, year: number): CrossBrief[] {
	type Row = Omit<CrossBrief, 'seedPlantStatusName' | 'pollenPlantStatusName' | 'isFailed'> & {
		isFailed: number;
	};

	return db.$client
		.prepare<{ userId: number; year: number }, Row>(
			`SELECT c.id AS crossId, sp.genus_id AS genusId,
			        sp.id AS seedPlantId, sp.plant_name AS seedPlantName,
			        sp.plant_status_id AS seedPlantStatusId,
			        pp.id AS pollenPlantId, pp.plant_name AS pollenPlantName,
			        pp.plant_status_id AS pollenPlantStatusId,
			        c.cross_number_year AS crossNumberYear, c.cross_number AS crossNumber,
			        c.cross_date AS crossDate, c.thread_color AS threadColor, c.is_failed AS isFailed
			   FROM crosses c
			   JOIN plants sp ON sp.id = c.seed_plant_id
			   JOIN plants pp ON pp.id = c.pollen_plant_id
			  WHERE sp.user_id = @userId AND c.cross_number_year = @year AND c.is_deleted = 0
			  ORDER BY c.cross_number DESC, c.id DESC`
		)
		.all({ userId, year })
		.map((r) => ({
			...r,
			seedPlantStatusName: plantStatusName(r.seedPlantStatusId),
			pollenPlantStatusName: plantStatusName(r.pollenPlantStatusId),
			isFailed: r.isFailed === 1
		}));
}

/**
 * Next unused cross number for each year that has crosses (highest non-deleted number + 1).
 * Years with no crosses start at 1; see nextCrossNumber.
 */
export function getNextCrossNumbers(db: Db, userId: number): Record<number, number> {
	const rows = db.$client
		.prepare<{ userId: number }, { year: number; maxNumber: number }>(
			`SELECT c.cross_number_year AS year, max(c.cross_number) AS maxNumber
			   FROM crosses c JOIN plants sp ON sp.id = c.seed_plant_id
			  WHERE sp.user_id = @userId AND c.is_deleted = 0 AND c.cross_number_year <> 0
			  GROUP BY c.cross_number_year`
		)
		.all({ userId });
	return Object.fromEntries(rows.map((r) => [r.year, r.maxNumber + 1]));
}

/** Next unused cross number for one year (0 for "No year"). */
export function getNextCrossNumber(db: Db, userId: number, year: number): number {
	return nextCrossNumber(getNextCrossNumbers(db, userId), year);
}

export interface CrossForEdit {
	id: number;
	seedPlantId: number;
	seedPlantName: string;
	genusId: number;
	pollenPlantId: number;
	pollenPlantName: string;
	pollenPlantIsDeleted: boolean;
	crossNumberYear: number;
	crossNumber: number;
	crossDate: string;
	threadColor: string | null;
	crossNotes: string | null;
	outcomeNotes: string | null;
	isFailed: boolean;
	createdAt: string;
	modifiedAt: string;
}

/** A non-deleted cross of the user's, with its seed plant's name and genus. */
export function getCrossForEdit(db: Db, userId: number, crossId: number): CrossForEdit | null {
	const row = db.$client
		.prepare<
			{ userId: number; crossId: number },
			Omit<CrossForEdit, 'isFailed' | 'pollenPlantIsDeleted'> & {
				isFailed: number;
				pollenPlantIsDeleted: number;
			}
		>(
			`SELECT c.id, c.seed_plant_id AS seedPlantId, sp.plant_name AS seedPlantName,
			        sp.genus_id AS genusId, c.pollen_plant_id AS pollenPlantId,
			        pp.plant_name AS pollenPlantName, pp.is_deleted AS pollenPlantIsDeleted,
			        c.cross_number_year AS crossNumberYear, c.cross_number AS crossNumber,
			        c.cross_date AS crossDate, c.thread_color AS threadColor,
			        c.cross_notes AS crossNotes, c.outcome_notes AS outcomeNotes,
			        c.is_failed AS isFailed, c.created_at AS createdAt, c.modified_at AS modifiedAt
			   FROM crosses c
			   JOIN plants sp ON sp.id = c.seed_plant_id
			   JOIN plants pp ON pp.id = c.pollen_plant_id
			  WHERE c.id = @crossId AND sp.user_id = @userId AND c.is_deleted = 0`
		)
		.get({ userId, crossId });
	return row
		? { ...row, isFailed: row.isFailed === 1, pollenPlantIsDeleted: row.pollenPlantIsDeleted === 1 }
		: null;
}

/**
 * True if no other non-deleted cross of this user has the same year and number.
 * "No year" crosses aren't numbered, so they never clash.
 */
export function isUniqueCrossNumber(
	db: Db,
	userId: number,
	year: number,
	crossNumber: number,
	excludeCrossId = 0
): boolean {
	if (year === NO_YEAR) return true;
	const row = db.$client
		.prepare<
			{ userId: number; year: number; crossNumber: number; excludeCrossId: number },
			{ n: number }
		>(
			`SELECT count(*) AS n
			   FROM crosses c JOIN plants sp ON sp.id = c.seed_plant_id
			  WHERE sp.user_id = @userId AND c.id <> @excludeCrossId AND c.is_deleted = 0
			    AND c.cross_number_year = @year AND c.cross_number = @crossNumber`
		)
		.get({ userId, year, crossNumber, excludeCrossId });
	return row?.n === 0;
}
