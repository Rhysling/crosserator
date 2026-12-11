import { genusName } from '../../lookups.ts';
import type { Db } from '../db/open.ts';

// Stats shown on the account page.

export interface CrossStat {
	genusId: number;
	genus: string;
	crossNumberYear: number;
	okCount: number;
	failedCount: number;
}

/** Non-deleted crosses per genus and year. Replaces the CrossStats view. */
export function getCrossStats(db: Db, userId: number): CrossStat[] {
	return db.$client
		.prepare<{ userId: number }, Omit<CrossStat, 'genus'>>(
			`SELECT p.genus_id AS genusId, c.cross_number_year AS crossNumberYear,
			        sum(c.is_failed = 0) AS okCount, sum(c.is_failed = 1) AS failedCount
			   FROM crosses c JOIN plants p ON p.id = c.seed_plant_id
			  WHERE p.user_id = @userId AND c.is_deleted = 0
			  GROUP BY p.genus_id, c.cross_number_year
			  ORDER BY p.genus_id, c.cross_number_year`
		)
		.all({ userId })
		.map((r) => ({ ...r, genus: genusName(r.genusId) }));
}

export interface SeedPlantStat {
	genusId: number;
	genus: string;
	live: number;
	sold: number;
	dead: number;
	planted: number;
	livePics: number;
	soldPics: number;
	deadPics: number;
	plantedPics: number;
}

/**
 * Non-deleted plants (and their picture counts) per genus and status.
 * Replaces the SeedPlantStats view, adding the Planted status the old view left out.
 */
export function getSeedPlantStats(db: Db, userId: number): SeedPlantStat[] {
	return db.$client
		.prepare<{ userId: number }, Omit<SeedPlantStat, 'genus'>>(
			`SELECT p.genus_id AS genusId,
			        sum(p.plant_status_id = 1) AS live,
			        sum(p.plant_status_id = 2) AS sold,
			        sum(p.plant_status_id = 3) AS dead,
			        sum(p.plant_status_id = 4) AS planted,
			        sum(CASE WHEN p.plant_status_id = 1 THEN coalesce(pc.n, 0) ELSE 0 END) AS livePics,
			        sum(CASE WHEN p.plant_status_id = 2 THEN coalesce(pc.n, 0) ELSE 0 END) AS soldPics,
			        sum(CASE WHEN p.plant_status_id = 3 THEN coalesce(pc.n, 0) ELSE 0 END) AS deadPics,
			        sum(CASE WHEN p.plant_status_id = 4 THEN coalesce(pc.n, 0) ELSE 0 END) AS plantedPics
			   FROM plants p
			   LEFT JOIN (SELECT plant_id, count(*) AS n FROM plant_pictures
			               WHERE is_deleted = 0 GROUP BY plant_id) pc ON pc.plant_id = p.id
			  WHERE p.user_id = @userId AND p.is_deleted = 0
			  GROUP BY p.genus_id
			  ORDER BY p.genus_id`
		)
		.all({ userId })
		.map((r) => ({ ...r, genus: genusName(r.genusId) }));
}
