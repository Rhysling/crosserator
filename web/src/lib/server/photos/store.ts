import fs from 'node:fs';
import path from 'node:path';

// Photo files on disk, under <DATA_DIR>/photos. File names match the old app's:
//   pics/{id}.jpg         the original (PNG uploads keep their bytes despite the name)
//   thumbs/thm_{id}.jpg   150px thumbnail
//   display/disp_{id}.jpg 1600px display copy (none for imported photos; the original is used)
// Files are never changed once written, and are kept when a photo is deleted.

export type PhotoKind = 'original' | 'thumb' | 'display';

const LAYOUT: Record<PhotoKind, { dir: string; name: (id: number) => string; pattern: RegExp }> = {
	original: { dir: 'pics', name: (id) => `${id}.jpg`, pattern: /^(\d+)\.jpg$/i },
	thumb: { dir: 'thumbs', name: (id) => `thm_${id}.jpg`, pattern: /^thm_(\d+)\.jpg$/i },
	display: { dir: 'display', name: (id) => `disp_${id}.jpg`, pattern: /^disp_(\d+)\.jpg$/i }
};

export const PHOTO_KINDS = Object.keys(LAYOUT) as PhotoKind[];

/** The file's path relative to the photo folder, with '/' separators, e.g. 'thumbs/thm_7.jpg'. */
export function photoKey(kind: PhotoKind, id: number): string {
	return `${LAYOUT[kind].dir}/${LAYOUT[kind].name(id)}`;
}

/** The reverse of photoKey, or null for anything that isn't a photo file. */
export function parsePhotoKey(key: string): { kind: PhotoKind; id: number } | null {
	const [dir, name, ...rest] = key.split('/');
	if (rest.length || !name) return null;
	for (const kind of PHOTO_KINDS) {
		const match = LAYOUT[kind].dir === dir && LAYOUT[kind].pattern.exec(name);
		if (match && name === LAYOUT[kind].name(Number(match[1]))) {
			return { kind, id: Number(match[1]) };
		}
	}
	return null;
}

export function photoPath(root: string, kind: PhotoKind, id: number): string {
	return path.join(root, ...photoKey(kind, id).split('/'));
}

/** Writes via a temporary file and rename, so a half-written file is never served. */
export function writePhotoFile(root: string, kind: PhotoKind, id: number, bytes: Buffer): void {
	const file = photoPath(root, kind, id);
	fs.mkdirSync(path.dirname(file), { recursive: true });
	const temp = `${file}.${process.pid}.tmp`;
	fs.writeFileSync(temp, bytes);
	fs.renameSync(temp, file);
}

export function removePhotoFiles(root: string, id: number): void {
	for (const kind of PHOTO_KINDS) fs.rmSync(photoPath(root, kind, id), { force: true });
}

/** Ids of all files of one kind. */
export function listPhotoFileIds(root: string, kind: PhotoKind): Set<number> {
	const dir = path.join(root, LAYOUT[kind].dir);
	const ids = new Set<number>();
	if (!fs.existsSync(dir)) return ids;
	for (const name of fs.readdirSync(dir)) {
		const match = LAYOUT[kind].pattern.exec(name);
		if (match) ids.add(Number(match[1]));
	}
	return ids;
}
