import { expect, test, type Locator, type Page } from '@playwright/test';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { E2E_BACKUP_DIR, E2E_USERS } from './e2e-users.ts';
import { addPlant, logIn, open } from './helpers.ts';

// Phase 4: uploading, viewing and deleting photos, and the photo audit.

const { pat, mal } = E2E_USERS;

/** An iPhone-style portrait photo: stored landscape with EXIF orientation 6. */
const portraitJpeg = () =>
	sharp({ create: { width: 400, height: 300, channels: 3, background: '#b33' } })
		.jpeg()
		.withMetadata({ orientation: 6 })
		.toBuffer();
const landscapePng = () =>
	sharp({ create: { width: 300, height: 200, channels: 3, background: '#3b3' } })
		.png()
		.toBuffer();

const thumbs = (page: Page) => page.getByTestId('photo-thumbs').locator('img');
const viewer = (page: Page) => page.getByRole('dialog');

async function expectLoaded(image: Locator) {
	await expect(image).toBeVisible();
	await expect
		.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
		.toBeGreaterThan(0);
}

/** Picture ids from the thumbnails' URLs (/photos/{id}/thumb). */
async function pictureIds(page: Page): Promise<number[]> {
	const sources = await thumbs(page).evaluateAll((imgs) =>
		imgs.map((img) => img.getAttribute('src') ?? '')
	);
	return sources.map((src) => Number(/\/photos\/(\d+)\//.exec(src)![1]));
}

async function upload(page: Page, files: { name: string; mimeType: string; buffer: Buffer }[]) {
	await page.getByLabel('Photos to upload').setInputFiles(files);
	await page.getByRole('button', { name: 'Upload photos' }).click();
}

test('uploading, viewing and deleting photos', async ({ page }) => {
	await logIn(page, pat.email, pat.password);
	const plantUrl = await addPlant(page, 'Pat Picture Plant');
	await expect(page.getByRole('heading', { name: 'Photos (0)' })).toBeVisible();

	const original = await portraitJpeg();
	await upload(page, [
		{ name: 'IMG_0001.jpg', mimeType: 'image/jpeg', buffer: original },
		{ name: 'screen.png', mimeType: 'image/png', buffer: await landscapePng() }
	]);
	await expect(page.getByRole('status')).toHaveText('Added 2 photos.');
	await expect(page.getByRole('heading', { name: 'Photos (2)' })).toBeVisible();
	await expect(thumbs(page)).toHaveCount(2);
	for (const thumb of await thumbs(page).all()) await expectLoaded(thumb);

	// The thumbnail is upright: portrait, 150 tall.
	const size = await thumbs(page)
		.first()
		.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]);
	expect(size).toEqual([113, 150]);

	// Thumbnails also show in the plant list.
	await expect(
		page.getByTestId('seed-row').filter({ hasText: 'Pat Picture Plant' }).locator('img')
	).toHaveCount(2);

	// View, and step through.
	await page.getByRole('button', { name: 'Open photo 1 of 2' }).click();
	await expect(viewer(page)).toBeVisible();
	await expect(viewer(page).getByTestId('photo-position')).toHaveText('Photo 1 of 2');
	await expectLoaded(viewer(page).getByTestId('photo-display'));
	await viewer(page).getByRole('button', { name: 'Next →' }).click();
	await expect(viewer(page).getByTestId('photo-position')).toHaveText('Photo 2 of 2');
	await page.keyboard.press('ArrowRight');
	await expect(viewer(page).getByTestId('photo-position')).toHaveText('Photo 1 of 2');

	// The original downloads byte-for-byte.
	const href = await viewer(page)
		.getByRole('link', { name: 'Download original' })
		.getAttribute('href');
	const download = await page.request.get(href!);
	expect(download.status()).toBe(200);
	expect(download.headers()['content-disposition']).toContain('attachment');
	expect(Buffer.from(await download.body()).equals(original)).toBe(true);

	// Delete the first photo.
	const [firstId, secondId] = await pictureIds(page);
	page.once('dialog', (dialog) => dialog.accept());
	await viewer(page).getByRole('button', { name: 'Delete photo' }).click();
	await expect(viewer(page)).toBeHidden();
	await expect(page.getByRole('heading', { name: 'Photos (1)' })).toBeVisible();
	expect(await pictureIds(page)).toEqual([secondId]);
	expect((await page.request.get(`/photos/${firstId}/thumb`)).status()).toBe(404);

	// Still gone after a reload.
	await open(page, plantUrl);
	await expect(thumbs(page)).toHaveCount(1);
});

test('files that are not photos are refused', async ({ page }) => {
	await logIn(page, pat.email, pat.password);
	await addPlant(page, 'Pat Refusal Plant');
	await upload(page, [
		{ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('not a photo') },
		{ name: 'ok.png', mimeType: 'image/png', buffer: await landscapePng() }
	]);
	await expect(page.getByRole('alert')).toHaveText('notes.txt is not a JPEG, PNG or HEIC image.');
	await expect(page.getByRole('heading', { name: 'Photos (1)' })).toBeVisible();
});

test("another user's photos return 404", async ({ browser }) => {
	const owner = await browser.newPage();
	await logIn(owner, pat.email, pat.password);
	const plantUrl = await addPlant(owner, 'Pat Private Plant');
	await upload(owner, [{ name: 'a.png', mimeType: 'image/png', buffer: await landscapePng() }]);
	await expect(thumbs(owner)).toHaveCount(1);
	const [id] = await pictureIds(owner);

	const page = await browser.newPage();
	await logIn(page, mal.email, mal.password);
	for (const url of [`/photos/${id}`, `/photos/${id}/thumb`, `/photos/${id}/display`]) {
		expect((await page.request.get(url)).status(), url).toBe(404);
	}
	const origin = { origin: new URL(page.url()).origin };
	const post = (action: string, form: Record<string, string>) =>
		page.request.post(`${new URL(plantUrl).pathname}?/${action}`, {
			form,
			headers: origin,
			maxRedirects: 0
		});
	expect((await post('deletePhoto', { pictureId: String(id) })).status()).toBe(404);
	expect(
		(
			await page.request.post(`${new URL(plantUrl).pathname}?/upload`, {
				multipart: {
					photos: { name: 'x.png', mimeType: 'image/png', buffer: await landscapePng() }
				},
				headers: origin,
				maxRedirects: 0
			})
		).status()
	).toBe(404);

	// Logged out, photos are not served at all.
	const anonymous = await browser.newContext();
	const response = await anonymous.request.get(`${origin.origin}/photos/${id}/thumb`, {
		maxRedirects: 0
	});
	expect(response.status()).toBe(303);
	expect(response.headers()['location']).toMatch(/^\/login/);

	// The owner still has it.
	expect((await owner.request.get(`/photos/${id}/thumb`)).status()).toBe(200);
	await anonymous.close();
	await owner.close();
	await page.close();
});

test('the photo audit lists photos and missing files', async ({ page }) => {
	await logIn(page, pat.email, pat.password);
	await addPlant(page, 'Pat Audit Plant');
	await upload(page, [{ name: 'a.png', mimeType: 'image/png', buffer: await landscapePng() }]);
	await expect(thumbs(page)).toHaveCount(1);
	const [id] = await pictureIds(page);

	await page.getByRole('link', { name: 'Photo audit' }).click();
	await expect(page.getByRole('heading', { name: 'Photo audit' })).toBeVisible();
	const filter = page.getByTestId('audit-filter');
	await filter.getByLabel('User').selectOption({ label: pat.displayName });
	await filter.getByLabel('Show').selectOption({ label: 'All photos' });
	await expect(page).toHaveURL(/view=all/);

	const row = page.getByTestId('audit-rows').locator(`tr[data-picture-id="${id}"]`);
	await expect(row).toContainText('Pat Audit Plant');
	// Uploads are backed up straight away (to a folder in tests, Tigris in production).
	await expect(row.locator('td').last()).toHaveText('Yes');
	for (const file of [`pics/${id}.jpg`, `thumbs/thm_${id}.jpg`, `display/disp_${id}.jpg`]) {
		expect(fs.existsSync(path.join(E2E_BACKUP_DIR, 'photos', file)), file).toBe(true);
	}
	await expect(row).toContainText(pat.displayName);
	await expect(row.getByRole('link', { name: 'Pat Audit Plant' })).toBeVisible();

	// New uploads have all their files, so none are listed as missing.
	await filter.getByLabel('Show').selectOption({ label: 'Missing files' });
	await expect(page.getByTestId('audit-summary')).toContainText(/Missing original\s*0/);
	await expect(page.getByRole('heading', { name: 'Photos with missing files (0)' })).toBeVisible();
	await expect(page.getByTestId('audit-summary')).toContainText(/Not backed up\s*0/);
});
