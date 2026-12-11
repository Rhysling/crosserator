import fs from 'node:fs';
import { genusName } from '../../lookups.ts';
import type { Db } from '../db/open.ts';
import { makeDisplay, makeThumb } from './images.ts';
import { listPhotoFileIds, photoPath, writePhotoFile } from './store.ts';

// The photo audit (ported from PicAuditVmDb): compares photo rows with the files on disk.
// Deleted photos keep their files on purpose, so they are neither missing nor orphaned.

export interface AuditRow {
	pictureId: number;
	plantId: number;
	plantName: string;
	plantIsDeleted: boolean;
	genusName: string;
	userId: number;
	userName: string;
	hasOriginal: boolean;
	hasThumb: boolean;
	hasDisplay: boolean;
	isBackedUp: boolean;
}

export type AuditView = 'problems' | 'notBackedUp' | 'all';

export interface Audit {
	summary: {
		photos: number;
		missingOriginal: number;
		missingThumb: number;
		notBackedUp: number;
		orphans: number;
	};
	rows: AuditRow[];
	/** Files whose id has no photo row at all. */
	orphans: { pictureId: number; files: string[] }[];
}

const hasMissingFile = (r: AuditRow) => !r.hasOriginal || !r.hasThumb;

/** `userId` 0 means all users. Orphaned files have no owner, so they are always listed. */
export function auditPhotos(db: Db, root: string, userId: number, view: AuditView): Audit {
	const files = {
		original: listPhotoFileIds(root, 'original'),
		thumb: listPhotoFileIds(root, 'thumb'),
		display: listPhotoFileIds(root, 'display')
	};

	const records = db.$client
		.prepare<
			[],
			{
				pictureId: number;
				isDeleted: number;
				backedUpAt: string | null;
				plantId: number;
				plantName: string;
				plantIsDeleted: number;
				genusId: number;
				userId: number;
				userName: string;
			}
		>(
			`SELECT x.id AS pictureId, x.is_deleted AS isDeleted, x.backed_up_at AS backedUpAt,
			        p.id AS plantId, p.plant_name AS plantName, p.is_deleted AS plantIsDeleted,
			        p.genus_id AS genusId, u.id AS userId, u.display_name AS userName
			   FROM plant_pictures x
			   JOIN plants p ON p.id = x.plant_id
			   JOIN users u ON u.id = p.user_id
			  ORDER BY u.display_name, p.plant_name COLLATE NOCASE, x.id`
		)
		.all();

	const known = new Set(records.map((r) => r.pictureId));
	const all: AuditRow[] = records
		.filter((r) => !r.isDeleted && (userId === 0 || r.userId === userId))
		.map((r) => ({
			pictureId: r.pictureId,
			plantId: r.plantId,
			plantName: r.plantName,
			plantIsDeleted: r.plantIsDeleted === 1,
			genusName: genusName(r.genusId),
			userId: r.userId,
			userName: r.userName,
			hasOriginal: files.original.has(r.pictureId),
			hasThumb: files.thumb.has(r.pictureId),
			hasDisplay: files.display.has(r.pictureId),
			isBackedUp: r.backedUpAt !== null
		}));

	const orphanIds = new Set(
		[...files.original, ...files.thumb, ...files.display].filter((id) => !known.has(id))
	);
	const orphans = [...orphanIds]
		.sort((a, b) => a - b)
		.map((pictureId) => ({
			pictureId,
			files: [
				files.original.has(pictureId) && 'original',
				files.thumb.has(pictureId) && 'thumbnail',
				files.display.has(pictureId) && 'display'
			].filter((f): f is string => !!f)
		}));

	const rows =
		view === 'all'
			? all
			: view === 'notBackedUp'
				? all.filter((r) => !r.isBackedUp)
				: all.filter(hasMissingFile);

	return {
		summary: {
			photos: all.length,
			missingOriginal: all.filter((r) => !r.hasOriginal).length,
			missingThumb: all.filter((r) => !r.hasThumb).length,
			notBackedUp: all.filter((r) => !r.isBackedUp).length,
			orphans: orphans.length
		},
		rows,
		orphans
	};
}

/**
 * Makes thumbnails (and display copies) for photos that have an original but no thumbnail.
 * `userId` 0 means all users. Returns how many were made and the ids that failed.
 */
export async function rebuildMissingThumbs(
	db: Db,
	root: string,
	userId: number
): Promise<{ rebuilt: number; failed: number[] }> {
	const audit = auditPhotos(db, root, userId, 'problems');
	const result = { rebuilt: 0, failed: [] as number[] };
	for (const row of audit.rows) {
		if (!row.hasOriginal || row.hasThumb) continue;
		try {
			const original = fs.readFileSync(photoPath(root, 'original', row.pictureId));
			writePhotoFile(root, 'thumb', row.pictureId, await makeThumb(original));
			if (!row.hasDisplay) {
				writePhotoFile(root, 'display', row.pictureId, await makeDisplay(original));
			}
			result.rebuilt++;
		} catch {
			result.failed.push(row.pictureId);
		}
	}
	return result;
}
