import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../db/open.ts';
import { getPlantDetail } from '../queries/plants.ts';
import { addPlant, addUser, createTestDb } from '../testing/fixtures.ts';
import { auditPhotos, rebuildMissingThumbs } from './audit.ts';
import { addPhotos, deletePhoto, getOwnPhoto, MAX_FILES_PER_UPLOAD } from './pictures.ts';
import { photoPath, writePhotoFile } from './store.ts';

let db: Db;
let root: string;
let alice: number;
let bob: number;
let plant: number;
let jpeg: Buffer;

beforeEach(async () => {
	db = createTestDb();
	root = fs.mkdtempSync(path.join(os.tmpdir(), 'crosserator-photos-'));
	alice = addUser(db, 1);
	bob = addUser(db, 2);
	plant = addPlant(db, { userId: alice, plantName: 'Alice Plant' });
	jpeg = await sharp({ create: { width: 320, height: 240, channels: 3, background: '#3a7' } })
		.jpeg()
		.toBuffer();
});

afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

describe('addPhotos', () => {
	it('saves the original, display copy and thumbnail for each file', async () => {
		const result = await addPhotos(db, root, alice, plant, [
			{ name: 'a.jpg', bytes: jpeg },
			{ name: 'b.jpg', bytes: jpeg }
		]);
		expect(result?.errors).toEqual([]);
		expect(result?.added).toHaveLength(2);
		const [id] = result!.added;
		expect(fs.readFileSync(photoPath(root, 'original', id)).equals(jpeg)).toBe(true);
		expect(fs.existsSync(photoPath(root, 'thumb', id))).toBe(true);
		expect(fs.existsSync(photoPath(root, 'display', id))).toBe(true);
		expect(getPlantDetail(db, alice, plant)?.pictureIds).toEqual(result!.added);
	});

	it('reports bad files and still adds the good ones', async () => {
		const result = await addPhotos(db, root, alice, plant, [
			{ name: 'notes.txt', bytes: Buffer.from('not a photo') },
			{ name: 'good.jpg', bytes: jpeg }
		]);
		expect(result?.errors).toEqual(['notes.txt is not a JPEG, PNG or HEIC image.']);
		expect(result?.added).toHaveLength(1);
	});

	it('limits the number of files per upload', async () => {
		const files = Array.from({ length: MAX_FILES_PER_UPLOAD + 1 }, () => ({
			name: 'x.jpg',
			bytes: jpeg
		}));
		const result = await addPhotos(db, root, alice, plant, files);
		expect(result?.added).toEqual([]);
		expect(result?.errors).toHaveLength(1);
	});

	it("refuses another user's plant and deleted plants", async () => {
		const deleted = addPlant(db, { userId: alice, isDeleted: true });
		expect(await addPhotos(db, root, bob, plant, [{ name: 'a.jpg', bytes: jpeg }])).toBeNull();
		expect(await addPhotos(db, root, alice, deleted, [{ name: 'a.jpg', bytes: jpeg }])).toBeNull();
	});
});

describe('getOwnPhoto and deletePhoto', () => {
	it('only finds and deletes the owner’s live photos, keeping the files', async () => {
		const [id] = (await addPhotos(db, root, alice, plant, [{ name: 'a.jpg', bytes: jpeg }]))!.added;
		expect(getOwnPhoto(db, alice, id)).toEqual({ id, plantId: plant });
		expect(getOwnPhoto(db, bob, id)).toBeNull();

		expect(deletePhoto(db, bob, id, plant)).toBe(false);
		expect(deletePhoto(db, alice, id, plant + 1)).toBe(false);
		expect(deletePhoto(db, alice, id, plant)).toBe(true);

		expect(getOwnPhoto(db, alice, id)).toBeNull();
		expect(getPlantDetail(db, alice, plant)?.pictureIds).toEqual([]);
		expect(fs.existsSync(photoPath(root, 'original', id))).toBe(true);
	});
});

describe('auditPhotos', () => {
	it('finds missing files and orphans, skipping deleted photos', async () => {
		const [ok, noThumb, noOriginal, deleted] = (await addPhotos(
			db,
			root,
			alice,
			plant,
			Array.from({ length: 4 }, () => ({ name: 'a.jpg', bytes: jpeg }))
		))!.added;
		fs.rmSync(photoPath(root, 'thumb', noThumb));
		fs.rmSync(photoPath(root, 'original', noOriginal));
		deletePhoto(db, alice, deleted, plant);
		fs.rmSync(photoPath(root, 'thumb', deleted));
		writePhotoFile(root, 'thumb', 9999, jpeg);

		const bobPlant = addPlant(db, { userId: bob });
		const [bobs] = (await addPhotos(db, root, bob, bobPlant, [{ name: 'b.jpg', bytes: jpeg }]))!
			.added;
		fs.rmSync(photoPath(root, 'thumb', bobs));

		const audit = auditPhotos(db, root, 0, 'problems');
		expect(audit.summary).toEqual({
			photos: 4,
			missingOriginal: 1,
			missingThumb: 2,
			notBackedUp: 4,
			orphans: 1
		});
		expect(audit.rows.map((r) => r.pictureId).sort()).toEqual([noThumb, noOriginal, bobs].sort());
		expect(audit.orphans).toEqual([{ pictureId: 9999, files: ['thumbnail'] }]);

		const mine = auditPhotos(db, root, alice, 'all');
		expect(mine.rows.map((r) => r.pictureId)).toEqual([ok, noThumb, noOriginal]);
		expect(mine.rows[0]).toMatchObject({
			plantName: 'Alice Plant',
			genusName: 'Hellebore',
			userName: 'User 1',
			hasOriginal: true,
			hasThumb: true,
			hasDisplay: true,
			isBackedUp: false
		});
		expect(auditPhotos(db, root, alice, 'notBackedUp').rows).toHaveLength(3);
	});

	it('rebuilds missing thumbnails where the original exists', async () => {
		const [noThumb, noBoth] = (await addPhotos(
			db,
			root,
			alice,
			plant,
			Array.from({ length: 2 }, () => ({ name: 'a.jpg', bytes: jpeg }))
		))!.added;
		fs.rmSync(photoPath(root, 'thumb', noThumb));
		fs.rmSync(photoPath(root, 'display', noThumb));
		fs.rmSync(photoPath(root, 'thumb', noBoth));
		fs.rmSync(photoPath(root, 'original', noBoth));

		expect(await rebuildMissingThumbs(db, root, alice)).toEqual({ rebuilt: 1, failed: [] });
		expect(fs.existsSync(photoPath(root, 'thumb', noThumb))).toBe(true);
		expect(fs.existsSync(photoPath(root, 'display', noThumb))).toBe(true);
		expect(auditPhotos(db, root, alice, 'problems').summary.missingThumb).toBe(1);
	});
});
