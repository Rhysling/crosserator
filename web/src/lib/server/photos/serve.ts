import { error } from '@sveltejs/kit';
import fs from 'node:fs';
import { Readable } from 'node:stream';
import { getDb } from '../db/index.ts';
import { parseId } from '../forms.ts';
import { contentTypeOf, detectImageType } from './images.ts';
import { photoRoot } from './index.ts';
import { getOwnPhoto } from './pictures.ts';
import { photoPath, type PhotoKind } from './store.ts';

/** Photo files never change once written, so browsers may keep them; only for this user. */
const CACHE_CONTROL = 'private, max-age=31536000, immutable';

/**
 * Streams one of the user's photo files. Anything that isn't theirs, or is missing, is a 404.
 * `kinds` are tried in order (the display copy falls back to the original for imported photos).
 */
export function servePhoto(
	userId: number,
	idParam: string,
	kinds: PhotoKind[],
	download = false
): Response {
	const id = parseId(idParam) ?? error(404, 'Photo not found.');
	if (!getOwnPhoto(getDb(), userId, id)) error(404, 'Photo not found.');

	const root = photoRoot();
	const file = kinds.map((kind) => photoPath(root, kind, id)).find((f) => fs.existsSync(f));
	if (!file) error(404, 'Photo file not found.');

	const head = Buffer.alloc(16);
	const fd = fs.openSync(file, 'r');
	let size: number;
	try {
		fs.readSync(fd, head, 0, head.length, 0);
		size = fs.fstatSync(fd).size;
	} finally {
		fs.closeSync(fd);
	}
	const type = detectImageType(head);

	const headers = new Headers({
		'content-type': contentTypeOf(type),
		'content-length': String(size),
		'cache-control': CACHE_CONTROL
	});
	if (download) {
		const ext = type === 'png' ? 'png' : 'jpg';
		headers.set('content-disposition', `attachment; filename="photo-${id}.${ext}"`);
	}
	const body = Readable.toWeb(fs.createReadStream(file)) as ReadableStream<Uint8Array>;
	return new Response(body, { headers });
}
