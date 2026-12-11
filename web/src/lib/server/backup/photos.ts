import { and, asc, eq, inArray, isNull } from 'drizzle-orm';
import fs from 'node:fs';
import type { Db } from '../db/open.ts';
import { plantPictures } from '../db/schema.ts';
import {
	PHOTO_KINDS,
	listPhotoFileIds,
	parsePhotoKey,
	photoKey,
	photoPath,
	writePhotoFile
} from '../photos/store.ts';
import type { BackupTarget } from './target.ts';

// Copies photo files to the backup target and records it in plant_pictures.backed_up_at.
// Deleted photos are backed up too, since their files are kept. No SvelteKit imports.

export type PhotoBackupResult = 'backedUp' | 'missingOriginal';

/** Copies one photo's files and marks it backed up. Throws if the target fails. */
export async function backupPhoto(
	db: Db,
	root: string,
	target: BackupTarget,
	pictureId: number,
	now = new Date()
): Promise<PhotoBackupResult> {
	if (!fs.existsSync(photoPath(root, 'original', pictureId))) return 'missingOriginal';
	for (const kind of PHOTO_KINDS) {
		const file = photoPath(root, kind, pictureId);
		if (fs.existsSync(file)) await target.put(photoKey(kind, pictureId), fs.readFileSync(file));
	}
	db.update(plantPictures)
		.set({ backedUpAt: now.toISOString() })
		.where(eq(plantPictures.id, pictureId))
		.run();
	return 'backedUp';
}

export interface BackupSummary {
	backedUp: number;
	/** Photos with no original on disk, which can't be backed up. */
	missingOriginal: number;
	failed: number;
	/** The first error, for the log. */
	firstError?: string;
}

/** Backs up the given photos, or every photo not yet backed up. Failures are counted, not thrown. */
export async function backupPhotos(
	db: Db,
	root: string,
	target: BackupTarget,
	pictureIds?: number[]
): Promise<BackupSummary> {
	const pending = db
		.select({ id: plantPictures.id })
		.from(plantPictures)
		.where(
			pictureIds
				? and(isNull(plantPictures.backedUpAt), inArray(plantPictures.id, pictureIds))
				: isNull(plantPictures.backedUpAt)
		)
		.orderBy(asc(plantPictures.id))
		.all();

	const summary: BackupSummary = { backedUp: 0, missingOriginal: 0, failed: 0 };
	for (const { id } of pending) {
		try {
			summary[await backupPhoto(db, root, target, id)]++;
		} catch (e) {
			summary.failed++;
			summary.firstError ??= `photo ${id}: ${e instanceof Error ? e.message : String(e)}`;
		}
	}
	return summary;
}

export interface SyncReport {
	/** Local files copied to the target: missing there, or there with a different size. */
	uploaded: number;
	/** Photos newly marked as backed up. */
	marked: number;
	/** Photo files in the target that aren't on disk (fetch them with restorePhotoFiles). */
	remoteOnly: string[];
}

/**
 * Full reconcile, for the first push of imported photos and for repairs: copies every photo
 * file on disk that the target lacks or holds at a different size (e.g. a test-site photo with
 * the same id as an imported one), then marks each photo whose files are all in the target.
 */
export async function syncPhotos(
	db: Db,
	root: string,
	target: BackupTarget,
	{ dryRun = false, now = new Date() } = {}
): Promise<SyncReport> {
	const remote = await target.list();
	const report: SyncReport = { uploaded: 0, marked: 0, remoteOnly: [] };

	const local = new Set<string>();
	for (const kind of PHOTO_KINDS) {
		for (const id of listPhotoFileIds(root, kind)) {
			const key = photoKey(kind, id);
			const file = photoPath(root, kind, id);
			const size = fs.statSync(file).size;
			local.add(key);
			if (remote.get(key) === size) continue;
			if (!dryRun) await target.put(key, fs.readFileSync(file));
			remote.set(key, size);
			report.uploaded++;
		}
	}
	report.remoteOnly = [...remote.keys()]
		.filter((key) => parsePhotoKey(key) && !local.has(key))
		.sort();

	const unmarked = db
		.select({ id: plantPictures.id })
		.from(plantPictures)
		.where(isNull(plantPictures.backedUpAt))
		.all();
	for (const { id } of unmarked) {
		const keys = PHOTO_KINDS.filter((kind) => local.has(photoKey(kind, id))).map((kind) =>
			photoKey(kind, id)
		);
		const complete = local.has(photoKey('original', id)) && keys.every((k) => remote.has(k));
		if (!complete) continue;
		if (!dryRun) {
			db.update(plantPictures)
				.set({ backedUpAt: now.toISOString() })
				.where(eq(plantPictures.id, id))
				.run();
		}
		report.marked++;
	}
	return report;
}

/** Downloads every photo file in the target that isn't on disk. Returns how many. */
export async function restorePhotoFiles(
	root: string,
	target: BackupTarget,
	{ dryRun = false } = {}
): Promise<number> {
	let restored = 0;
	for (const key of (await target.list()).keys()) {
		const photo = parsePhotoKey(key);
		if (!photo || fs.existsSync(photoPath(root, photo.kind, photo.id))) continue;
		if (!dryRun) {
			const bytes = await target.get(key);
			if (!bytes) continue;
			writePhotoFile(root, photo.kind, photo.id, bytes);
		}
		restored++;
	}
	return restored;
}
