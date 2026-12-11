import { and, eq } from 'drizzle-orm';
import type { Db } from '../db/open.ts';
import { plantPictures, plants } from '../db/schema.ts';
import { ImageError, preparePhoto } from './images.ts';
import { removePhotoFiles, writePhotoFile } from './store.ts';

// Photo records. Every function takes the logged-in user's id and only touches that user's
// photos (a photo belongs to the owner of its plant).

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_FILES_PER_UPLOAD = 20;

export interface UploadFile {
	name: string;
	bytes: Buffer;
}

export interface UploadResult {
	added: number[];
	errors: string[];
}

function isOwnLivePlant(db: Db, userId: number, plantId: number): boolean {
	return !!db
		.select({ id: plants.id })
		.from(plants)
		.where(and(eq(plants.id, plantId), eq(plants.userId, userId), eq(plants.isDeleted, false)))
		.get();
}

/**
 * Adds photos to one of the user's plants. Each file is checked and processed before its row is
 * created; a file that fails is reported and the others are still added.
 * Returns null if the plant isn't the user's.
 */
export async function addPhotos(
	db: Db,
	root: string,
	userId: number,
	plantId: number,
	files: UploadFile[]
): Promise<UploadResult | null> {
	if (!isOwnLivePlant(db, userId, plantId)) return null;

	const result: UploadResult = { added: [], errors: [] };
	if (files.length > MAX_FILES_PER_UPLOAD) {
		result.errors.push(`Upload at most ${MAX_FILES_PER_UPLOAD} photos at a time.`);
		return result;
	}

	for (const file of files) {
		if (file.bytes.length > MAX_UPLOAD_BYTES) {
			result.errors.push(`${file.name} is larger than 25 MB.`);
			continue;
		}
		let prepared;
		try {
			prepared = await preparePhoto(file.bytes);
		} catch (e) {
			if (!(e instanceof ImageError)) throw e;
			result.errors.push(`${file.name} ${e.message}.`);
			continue;
		}

		const id = db
			.insert(plantPictures)
			.values({ plantId })
			.returning({ id: plantPictures.id })
			.get().id;
		try {
			writePhotoFile(root, 'original', id, prepared.original);
			writePhotoFile(root, 'display', id, prepared.display);
			writePhotoFile(root, 'thumb', id, prepared.thumb);
		} catch (e) {
			removePhotoFiles(root, id);
			db.delete(plantPictures).where(eq(plantPictures.id, id)).run();
			throw e;
		}
		result.added.push(id);
	}
	return result;
}

/** A non-deleted photo of the user's, or null. */
export function getOwnPhoto(
	db: Db,
	userId: number,
	pictureId: number
): { id: number; plantId: number } | null {
	return (
		db
			.select({ id: plantPictures.id, plantId: plantPictures.plantId })
			.from(plantPictures)
			.innerJoin(plants, eq(plants.id, plantPictures.plantId))
			.where(
				and(
					eq(plantPictures.id, pictureId),
					eq(plantPictures.isDeleted, false),
					eq(plants.userId, userId)
				)
			)
			.get() ?? null
	);
}

/** Soft delete; the files are kept. Returns false if the photo isn't the user's. */
export function deletePhoto(db: Db, userId: number, pictureId: number, plantId: number): boolean {
	const photo = getOwnPhoto(db, userId, pictureId);
	if (!photo || photo.plantId !== plantId) return false;
	db.update(plantPictures).set({ isDeleted: true }).where(eq(plantPictures.id, pictureId)).run();
	return true;
}
