import sharp from 'sharp';

// Image processing for photo uploads. No SvelteKit imports, so scripts and tests can use it.

// The machine is small; don't keep decoded images in sharp's cache between requests.
sharp.cache(false);

export const THUMB_SIZE = 150;
export const DISPLAY_SIZE = 1600;

export type ImageType = 'jpeg' | 'png' | 'heic';

/** The image type from a file's first bytes, or null if it isn't one we accept. */
export function detectImageType(bytes: Uint8Array): ImageType | null {
	if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
		return 'jpeg';
	}
	const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
	if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) return 'png';
	// ISO base media file: '....ftyp' then a brand. iPhones write 'heic' (or 'heix', 'mif1').
	if (bytes.length >= 12 && ascii(bytes, 4, 8) === 'ftyp') {
		const brand = ascii(bytes, 8, 12);
		if (['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) {
			return 'heic';
		}
	}
	return null;
}

const ascii = (bytes: Uint8Array, start: number, end: number) =>
	String.fromCharCode(...bytes.subarray(start, end));

export function contentTypeOf(type: ImageType | null): string {
	return type === 'png' ? 'image/png' : 'image/jpeg';
}

export interface PreparedPhoto {
	/** The file to keep as the original: the upload byte-for-byte, or a JPEG made from HEIC. */
	original: Buffer;
	/** At most 150×150, upright, JPEG. */
	thumb: Buffer;
	/** At most 1600×1600 (never enlarged), upright, JPEG. */
	display: Buffer;
}

export class ImageError extends Error {}

/** Checks an upload and makes its thumbnail and display copies. Throws ImageError if unusable. */
export async function preparePhoto(upload: Buffer): Promise<PreparedPhoto> {
	const type = detectImageType(upload);
	if (!type) throw new ImageError('is not a JPEG, PNG or HEIC image');

	const original = type === 'heic' ? await heicToJpeg(upload) : upload;
	try {
		const [thumb, display] = await Promise.all([makeThumb(original), makeDisplay(original)]);
		return { original, thumb, display };
	} catch {
		throw new ImageError('could not be read as an image');
	}
}

/** `.rotate()` with no angle turns the image upright using its EXIF orientation. */
export function makeThumb(image: Buffer): Promise<Buffer> {
	return sharp(image)
		.rotate()
		.resize(THUMB_SIZE, THUMB_SIZE, { fit: 'inside' })
		.jpeg({ quality: 80 })
		.toBuffer();
}

export function makeDisplay(image: Buffer): Promise<Buffer> {
	return sharp(image)
		.rotate()
		.resize(DISPLAY_SIZE, DISPLAY_SIZE, { fit: 'inside', withoutEnlargement: true })
		.jpeg({ quality: 85 })
		.toBuffer();
}

/**
 * sharp's prebuilt libvips can't decode HEVC-based HEIC (patent licensing), so it is decoded
 * with libheif compiled to WebAssembly. libheif applies the file's rotation while decoding.
 */
async function heicToJpeg(upload: Buffer): Promise<Buffer> {
	let image: { width: number; height: number; data: Uint8ClampedArray };
	try {
		const { default: decode } = await import('heic-decode');
		image = await decode({ buffer: upload });
	} catch {
		throw new ImageError('could not be read as a HEIC image');
	}
	const pixels = Buffer.from(image.data.buffer, image.data.byteOffset, image.data.byteLength);
	return sharp(pixels, {
		raw: { width: image.width, height: image.height, channels: 4 }
	})
		.jpeg({ quality: 92 })
		.toBuffer();
}
