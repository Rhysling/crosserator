import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { ImageError, detectImageType, makeDisplay, makeThumb, preparePhoto } from './images.ts';

/** A solid-colour JPEG, optionally with an EXIF orientation tag. */
function jpeg(width: number, height: number, orientation?: number): Promise<Buffer> {
	let image = sharp({
		create: { width, height, channels: 3, background: { r: 200, g: 40, b: 60 } }
	}).jpeg();
	if (orientation) image = image.withMetadata({ orientation });
	return image.toBuffer();
}

/**
 * Like an iPhone photo taken in portrait: the pixels are stored landscape (4032×3024 on the
 * phone, smaller here) with EXIF orientation 6, "rotate 90° clockwise to display".
 * The top half is red and the bottom half blue, so the rotation direction can be checked.
 */
async function iphonePortrait(): Promise<Buffer> {
	const half = (r: number, b: number) =>
		sharp({ create: { width: 400, height: 150, channels: 3, background: { r, g: 0, b } } })
			.png()
			.toBuffer();
	return sharp({ create: { width: 400, height: 300, channels: 3, background: '#000' } })
		.composite([
			{ input: await half(255, 0), top: 0, left: 0 },
			{ input: await half(0, 255), top: 150, left: 0 }
		])
		.jpeg()
		.withMetadata({ orientation: 6 })
		.toBuffer();
}

async function pixel(image: Buffer, x: number, y: number) {
	const { data, info } = await sharp(image).raw().toBuffer({ resolveWithObject: true });
	const i = (y * info.width + x) * info.channels;
	return { r: data[i], g: data[i + 1], b: data[i + 2] };
}

describe('detectImageType', () => {
	it('recognises JPEG, PNG and HEIC by their first bytes', async () => {
		expect(detectImageType(await jpeg(4, 4))).toBe('jpeg');
		const png = await sharp({
			create: { width: 4, height: 4, channels: 3, background: '#fff' }
		})
			.png()
			.toBuffer();
		expect(detectImageType(png)).toBe('png');
		const heic = Buffer.from('000000186674797068656963000000006d696631', 'hex'); // ....ftypheic
		expect(detectImageType(heic)).toBe('heic');
	});

	it('rejects other files', () => {
		expect(detectImageType(Buffer.from('GIF89a......'))).toBeNull();
		expect(detectImageType(Buffer.from('%PDF-1.7'))).toBeNull();
		expect(detectImageType(Buffer.alloc(0))).toBeNull();
	});
});

describe('makeThumb', () => {
	it('fits within 150×150, keeping the aspect ratio', async () => {
		const meta = await sharp(await makeThumb(await jpeg(600, 300))).metadata();
		expect([meta.format, meta.width, meta.height]).toEqual(['jpeg', 150, 75]);
	});

	it('turns an EXIF-rotated iPhone photo upright', async () => {
		const thumb = await makeThumb(await iphonePortrait());
		const meta = await sharp(thumb).metadata();
		// Stored 400×300 landscape; displayed portrait, so the thumbnail is 113×150 (rounded).
		expect(meta.height).toBe(150);
		expect(meta.width).toBe(113);
		expect(meta.orientation ?? 1).toBe(1);
		// Rotating 90° clockwise puts the stored top (red) on the right, the bottom (blue) on the left.
		const left = await pixel(thumb, 10, 75);
		const right = await pixel(thumb, 100, 75);
		expect(left.b).toBeGreaterThan(200);
		expect(left.r).toBeLessThan(60);
		expect(right.r).toBeGreaterThan(200);
		expect(right.b).toBeLessThan(60);
	});
});

describe('makeDisplay', () => {
	it('shrinks large photos to 1600px and leaves small ones alone', async () => {
		const big = await sharp(await makeDisplay(await jpeg(4000, 3000))).metadata();
		expect([big.width, big.height]).toEqual([1600, 1200]);
		const small = await sharp(await makeDisplay(await jpeg(800, 600))).metadata();
		expect([small.width, small.height]).toEqual([800, 600]);
	});

	it('turns an EXIF-rotated photo upright', async () => {
		const meta = await sharp(await makeDisplay(await iphonePortrait())).metadata();
		expect([meta.width, meta.height]).toEqual([300, 400]);
	});
});

describe('preparePhoto', () => {
	it('keeps the original byte-for-byte', async () => {
		const upload = await iphonePortrait();
		const prepared = await preparePhoto(upload);
		expect(prepared.original.equals(upload)).toBe(true);
		expect((await sharp(prepared.thumb).metadata()).height).toBe(150);
	});

	it('rejects files that are not images, or are damaged', async () => {
		await expect(preparePhoto(Buffer.from('hello'))).rejects.toThrow(ImageError);
		const damaged = (await jpeg(100, 100)).subarray(0, 40);
		await expect(preparePhoto(damaged)).rejects.toThrow('could not be read as an image');
	});

	it('rejects a HEIC file it cannot decode', async () => {
		const notReallyHeic = Buffer.concat([
			Buffer.from('000000186674797068656963000000006d696631', 'hex'),
			Buffer.alloc(64)
		]);
		await expect(preparePhoto(notReallyHeic)).rejects.toThrow('could not be read as a HEIC image');
	});
});
