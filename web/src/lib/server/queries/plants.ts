import type { Db } from '../db/open.ts';
import { parseIdList, pictureIdsOf, pollenCrossCountOf, seedCrossCountOf } from './sql.ts';

// Every query takes the logged-in user's id and only returns that user's rows.

export interface PlantDetail {
	id: number;
	userId: number;
	plantName: string;
	genusId: number;
	photo: string | null;
	origin: string | null;
	sepals: string | null;
	reverse: string | null;
	nectaries: string | null;
	other: string | null;
	formId: number;
	formNote: string | null;
	foliage: string | null;
	notes: string | null;
	acquiredFrom: string | null;
	acquiredDate: string;
	plantStatusId: number;
	isDeleted: boolean;
	createdAt: string;
	modifiedAt: string;
	pictureIds: number[];
	crossCount: number;
	pollenCount: number;
}

type PlantDetailRow = Omit<PlantDetail, 'isDeleted' | 'pictureIds'> & {
	isDeleted: number;
	pictureIds: string | null;
};

/** Replaces the PlantDetail view. Deleted plants are returned too (check isDeleted). */
export function getPlantDetail(db: Db, userId: number, plantId: number): PlantDetail | null {
	const row = db.$client
		.prepare<{ userId: number; plantId: number }, PlantDetailRow>(
			`SELECT p.id, p.user_id AS userId, p.plant_name AS plantName, p.genus_id AS genusId,
			        p.photo, p.origin, p.sepals, p.reverse, p.nectaries, p.other,
			        p.form_id AS formId, p.form_note AS formNote, p.foliage, p.notes,
			        p.acquired_from AS acquiredFrom, p.acquired_date AS acquiredDate,
			        p.plant_status_id AS plantStatusId, p.is_deleted AS isDeleted,
			        p.created_at AS createdAt, p.modified_at AS modifiedAt,
			        ${pictureIdsOf('p')} AS pictureIds,
			        ${seedCrossCountOf('p')} AS crossCount,
			        ${pollenCrossCountOf('p')} AS pollenCount
			   FROM plants p
			  WHERE p.id = @plantId AND p.user_id = @userId`
		)
		.get({ userId, plantId });

	if (!row) return null;
	return { ...row, isDeleted: row.isDeleted === 1, pictureIds: parseIdList(row.pictureIds) };
}

export interface SeedPlantSummary {
	plantId: number;
	genusId: number;
	plantName: string;
	plantStatusId: number;
	pictureIds: number[];
	pollenCount: number;
	createdAt: string;
	modifiedAt: string;
}

/** Replaces the SeedPlantSummary view (returned after a plant is saved). */
export function getSeedPlantSummary(
	db: Db,
	userId: number,
	plantId: number
): SeedPlantSummary | null {
	const row = db.$client
		.prepare<
			{ userId: number; plantId: number },
			Omit<SeedPlantSummary, 'pictureIds'> & { pictureIds: string | null }
		>(
			`SELECT p.id AS plantId, p.genus_id AS genusId, p.plant_name AS plantName,
			        p.plant_status_id AS plantStatusId,
			        ${pictureIdsOf('p')} AS pictureIds,
			        ${pollenCrossCountOf('p')} AS pollenCount,
			        p.created_at AS createdAt, p.modified_at AS modifiedAt
			   FROM plants p
			  WHERE p.id = @plantId AND p.user_id = @userId`
		)
		.get({ userId, plantId });

	return row ? { ...row, pictureIds: parseIdList(row.pictureIds) } : null;
}

/** True if no other non-deleted plant of this user has the name (case-insensitive, trimmed). */
export function isUniquePlantName(
	db: Db,
	userId: number,
	name: string,
	excludePlantId = 0
): boolean {
	const row = db.$client
		.prepare<{ userId: number; name: string; excludePlantId: number }, { n: number }>(
			`SELECT count(*) AS n FROM plants
			  WHERE user_id = @userId AND id <> @excludePlantId AND is_deleted = 0
			    AND lower(plant_name) = lower(@name)`
		)
		.get({ userId, name: name.trim(), excludePlantId });
	return row?.n === 0;
}

export interface PlantName {
	id: number;
	name: string;
}

/** Non-deleted plants of one genus, for the seed and pollen parent pick-lists. */
export function listPlantNamesForGenus(db: Db, userId: number, genusId: number): PlantName[] {
	return db.$client
		.prepare<{ userId: number; genusId: number }, PlantName>(
			`SELECT id, plant_name AS name FROM plants
			  WHERE user_id = @userId AND genus_id = @genusId AND is_deleted = 0
			  ORDER BY plant_name COLLATE NOCASE`
		)
		.all({ userId, genusId });
}
