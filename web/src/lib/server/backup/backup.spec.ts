import {
	GetObjectCommand,
	ListObjectsV2Command,
	NoSuchKey,
	PutObjectCommand
} from '@aws-sdk/client-s3';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../db/open.ts';
import { plantPictures } from '../db/schema.ts';
import { auditPhotos } from '../photos/audit.ts';
import { addPhotos, deletePhoto } from '../photos/pictures.ts';
import { parsePhotoKey, photoKey, photoPath, writePhotoFile } from '../photos/store.ts';
import { addPicture, addPlant, addUser, createTestDb } from '../testing/fixtures.ts';
import { backupPhotos, restorePhotoFiles, syncPhotos } from './photos.ts';
import { DirTarget, S3Target, backupTargetFrom, type BackupTarget } from './target.ts';

let db: Db;
let tmp: string;
let root: string;
let target: DirTarget;
let plant: number;
let jpeg: Buffer;

beforeEach(async () => {
	db = createTestDb();
	tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'crosserator-backup-'));
	root = path.join(tmp, 'photos');
	target = new DirTarget(path.join(tmp, 'bucket'));
	plant = addPlant(db, { userId: addUser(db, 1) });
	jpeg = await sharp({ create: { width: 200, height: 100, channels: 3, background: '#57a' } })
		.jpeg()
		.toBuffer();
});

afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }));

const upload = async (n = 1) =>
	(await addPhotos(
		db,
		root,
		1,
		plant,
		Array.from({ length: n }, () => ({ name: 'a.jpg', bytes: jpeg }))
	))!.added;

const backedUpAt = (id: number) =>
	db
		.select()
		.from(plantPictures)
		.all()
		.find((p) => p.id === id)?.backedUpAt ?? null;

/** A target whose writes fail until `working` is set. */
class FlakyTarget extends DirTarget {
	working = false;
	override async put(key: string, bytes: Buffer) {
		if (!this.working) throw new Error('bucket unreachable');
		return super.put(key, bytes);
	}
}

describe('photo keys', () => {
	it('round-trip and reject anything else', () => {
		expect(photoKey('thumb', 7)).toBe('thumbs/thm_7.jpg');
		expect(parsePhotoKey('pics/12.jpg')).toEqual({ kind: 'original', id: 12 });
		expect(parsePhotoKey('display/disp_3.jpg')).toEqual({ kind: 'display', id: 3 });
		for (const key of ['pics/thm_1.jpg', 'pics/1.jpg.tmp', 'db/x', 'pics', 'a/pics/1.jpg']) {
			expect(parsePhotoKey(key), key).toBeNull();
		}
	});
});

describe('backupPhotos', () => {
	it('copies all three files and marks the photo', async () => {
		const [id] = await upload();
		expect(await backupPhotos(db, root, target, [id])).toEqual({
			backedUp: 1,
			missingOriginal: 0,
			failed: 0
		});
		expect([...(await target.list()).keys()].sort()).toEqual(
			[photoKey('display', id), photoKey('original', id), photoKey('thumb', id)].sort()
		);
		expect((await target.list()).get(photoKey('original', id))).toBe(jpeg.length);
		expect((await target.get(photoKey('original', id)))!.equals(jpeg)).toBe(true);
		expect(backedUpAt(id)).not.toBeNull();
		expect(auditPhotos(db, root, 0, 'notBackedUp').rows).toEqual([]);
	});

	it('keeps failed photos pending and copies them on the next try', async () => {
		const flaky = new FlakyTarget(path.join(tmp, 'flaky'));
		const [a, b] = await upload(2);
		const failed = await backupPhotos(db, root, flaky);
		expect(failed).toMatchObject({ backedUp: 0, failed: 2 });
		expect(failed.firstError).toContain('bucket unreachable');
		expect(backedUpAt(a)).toBeNull();

		flaky.working = true;
		expect(await backupPhotos(db, root, flaky)).toMatchObject({ backedUp: 2, failed: 0 });
		expect(backedUpAt(b)).not.toBeNull();
		// Nothing left to do.
		expect(await backupPhotos(db, root, flaky)).toMatchObject({ backedUp: 0, failed: 0 });
	});

	it('skips photos without an original, and includes deleted photos', async () => {
		const missing = addPicture(db, plant);
		const [deleted] = await upload();
		deletePhoto(db, 1, deleted, plant);
		expect(await backupPhotos(db, root, target)).toEqual({
			backedUp: 1,
			missingOriginal: 1,
			failed: 0
		});
		expect(backedUpAt(missing)).toBeNull();
		expect(backedUpAt(deleted)).not.toBeNull();
	});
});

describe('syncPhotos and restorePhotoFiles', () => {
	it('pushes imported files, marks complete photos, and restores a lost disk', async () => {
		// Imported photos: original and thumbnail on disk, no display copy, never backed up.
		const imported = addPicture(db, plant);
		writePhotoFile(root, 'original', imported, jpeg);
		writePhotoFile(root, 'thumb', imported, jpeg);
		const noFiles = addPicture(db, plant);
		writePhotoFile(root, 'thumb', 999, jpeg); // orphan: copied, but no photo to mark

		const dry = await syncPhotos(db, root, target, { dryRun: true });
		expect(dry).toEqual({ uploaded: 3, marked: 1, remoteOnly: [] });
		expect((await target.list()).size).toBe(0);
		expect(backedUpAt(imported)).toBeNull();

		expect(await syncPhotos(db, root, target)).toEqual({ uploaded: 3, marked: 1, remoteOnly: [] });
		expect(backedUpAt(imported)).not.toBeNull();
		expect(backedUpAt(noFiles)).toBeNull();
		expect(await syncPhotos(db, root, target)).toEqual({ uploaded: 0, marked: 0, remoteOnly: [] });

		// The volume is lost: every file comes back from the backup.
		fs.rmSync(root, { recursive: true });
		expect((await syncPhotos(db, root, target, { dryRun: true })).remoteOnly).toHaveLength(3);
		expect(await restorePhotoFiles(root, target)).toBe(3);
		expect(fs.readFileSync(photoPath(root, 'original', imported)).equals(jpeg)).toBe(true);
		expect(fs.existsSync(photoPath(root, 'thumb', 999))).toBe(true);
		expect(await restorePhotoFiles(root, target)).toBe(0);
	});

	it('replaces a backed-up file whose size differs from the one on disk', async () => {
		writePhotoFile(root, 'original', 5, jpeg);
		await target.put(photoKey('original', 5), Buffer.from('a different, older file'));
		expect((await syncPhotos(db, root, target)).uploaded).toBe(1);
		expect((await target.get(photoKey('original', 5)))!.equals(jpeg)).toBe(true);
		expect((await syncPhotos(db, root, target)).uploaded).toBe(0);
	});
});

describe('S3Target', () => {
	/** A fake S3 client holding objects in a map, listing two keys per page. */
	function fakeS3() {
		const objects = new Map<string, Buffer>();
		const sent: string[] = [];
		const client = {
			send(command: unknown): Promise<unknown> {
				if (command instanceof PutObjectCommand) {
					const { Bucket, Key, Body } = command.input;
					sent.push(`put ${Bucket}/${Key}`);
					objects.set(Key!, Body as Buffer);
					return Promise.resolve({});
				}
				if (command instanceof GetObjectCommand) {
					const body = objects.get(command.input.Key!);
					if (!body) return Promise.reject(new NoSuchKey({ message: 'missing', $metadata: {} }));
					return Promise.resolve({
						Body: { transformToByteArray: () => Promise.resolve(new Uint8Array(body)) }
					});
				}
				if (command instanceof ListObjectsV2Command) {
					const keys = [...objects.keys()]
						.filter((k) => k.startsWith(command.input.Prefix!))
						.sort();
					const start = Number(command.input.ContinuationToken ?? 0);
					const next = start + 2;
					return Promise.resolve({
						Contents: keys
							.slice(start, next)
							.map((Key) => ({ Key, Size: objects.get(Key)!.length })),
						IsTruncated: next < keys.length,
						NextContinuationToken: String(next)
					});
				}
				return Promise.reject(new Error('unexpected command'));
			}
		};
		return { client: client as never, objects, sent };
	}

	it('stores photos under photos/ and lists every page', async () => {
		const { client, objects, sent } = fakeS3();
		const s3: BackupTarget = new S3Target('crosserator', client);
		objects.set('db/generations/0', Buffer.from('litestream'));
		for (const key of ['pics/1.jpg', 'thumbs/thm_1.jpg', 'pics/2.jpg']) {
			await s3.put(key, Buffer.from(key));
		}
		expect(sent[0]).toBe('put crosserator/photos/pics/1.jpg');
		expect(await s3.list()).toEqual(
			new Map([
				['pics/1.jpg', 10],
				['pics/2.jpg', 10],
				['thumbs/thm_1.jpg', 16]
			])
		);
		expect((await s3.get('pics/2.jpg'))!.toString()).toBe('pics/2.jpg');
		expect(await s3.get('pics/3.jpg')).toBeNull();
		expect(s3.name).toBe('s3://crosserator/photos/');
	});

	it('is chosen from the environment', () => {
		expect(backupTargetFrom({ BUCKET_NAME: 'b' })).toBeInstanceOf(S3Target);
		expect(backupTargetFrom({ BACKUP_DIR: tmp })).toBeInstanceOf(DirTarget);
		expect(backupTargetFrom({})).toBeNull();
	});
});
