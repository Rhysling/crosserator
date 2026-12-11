// Shared SQL fragments and row helpers for the query modules.
// These replace the SQL Server views and dbo.fnPlantPicturesArray_ByPlant.

/** Comma-separated ids of a plant's non-deleted pictures, in id order (NULL if none). */
export const pictureIdsOf = (plantAlias: string) =>
	`(SELECT group_concat(x.id, ',' ORDER BY x.id) FROM plant_pictures x
	  WHERE x.plant_id = ${plantAlias}.id AND x.is_deleted = 0)`;

/** Number of non-deleted crosses where the plant is the seed parent. */
export const seedCrossCountOf = (plantAlias: string) =>
	`(SELECT count(*) FROM crosses x WHERE x.seed_plant_id = ${plantAlias}.id AND x.is_deleted = 0)`;

/** Number of non-deleted crosses where the plant is the pollen parent. */
export const pollenCrossCountOf = (plantAlias: string) =>
	`(SELECT count(*) FROM crosses x WHERE x.pollen_plant_id = ${plantAlias}.id AND x.is_deleted = 0)`;

/** Parses a group_concat id list ('3,7,9' or NULL) into numbers. */
export function parseIdList(value: string | null | undefined): number[] {
	if (!value) return [];
	return value.split(',').map(Number);
}

/** Escapes LIKE wildcards so user text matches literally (use with ESCAPE '\'). */
export function escapeLike(value: string): string {
	return value.replace(/[\\%_]/g, (ch) => '\\' + ch);
}
