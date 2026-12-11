import { expect, test, type Page } from '@playwright/test';
import { E2E_USERS } from './e2e-users.ts';
import { logIn, open } from './helpers.ts';

// Phase 3: the plant list, plant pages and cross editing.
// Alice owns "Seed Plant" × "Pollen Plant" cross 2024-1 (scripts/seed-e2e.ts) and is never
// modified. Cleo creates her own records; Mal tries to reach Alice's.

const { alice, cleo, mal } = E2E_USERS;
const year = new Date().getFullYear();

const seedList = (page: Page) => page.getByTestId('seed-list');
const seedRows = (page: Page) => page.getByTestId('seed-row');
const filter = (page: Page) => page.getByTestId('list-filter');
const plantForm = (page: Page) => page.locator('form[method="POST"]', { hasText: 'Plant name' });

async function addPlant(page: Page, name: string, fields: Record<string, string> = {}) {
	await open(page, '/plants/new');
	await page.getByLabel('Plant name').fill(name);
	for (const [label, value] of Object.entries(fields)) {
		await page.getByLabel(label, { exact: true }).fill(value);
	}
	await page.getByRole('button', { name: 'Add plant' }).click();
	await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
	return page.url();
}

test.describe('plant list filter', () => {
	test('filters by name, genus and status, and the URL can be bookmarked', async ({ page }) => {
		await logIn(page, alice.email, alice.password);
		await open(page, '/');
		await expect(seedRows(page)).toHaveCount(2);
		await expect(seedList(page).getByTestId('cross-row')).toContainText(['Pollen Plant']);

		await filter(page).getByLabel('Name starts with').fill('poll');
		await filter(page).getByRole('button', { name: 'Filter' }).click();
		await expect(page).toHaveURL(/[?&]name=poll/);
		await expect(seedRows(page)).toHaveCount(1);
		await expect(seedRows(page)).toHaveAttribute('data-plant-name', 'Pollen Plant');

		await filter(page).getByLabel('Genus').selectOption({ label: 'Cyclamen' });
		await expect(page).toHaveURL(/[?&]genus=2/);
		await expect(seedList(page)).toContainText('No plants match the filter.');

		// A bookmarked filter opens as it was saved.
		await open(page, '/?genus=1&name=Seed&status=1');
		await expect(seedRows(page)).toHaveCount(1);
		await expect(seedRows(page)).toHaveAttribute('data-plant-name', 'Seed Plant');
		await expect(filter(page).getByLabel('Name starts with')).toHaveValue('Seed');

		// Status: Alice has no sold plants.
		await filter(page).getByLabel('Status').selectOption({ label: 'Sold' });
		await expect(seedList(page)).toContainText('No plants match the filter.');
	});

	test('the last filter is remembered on other pages', async ({ page }) => {
		await logIn(page, alice.email, alice.password);
		await open(page, '/?genus=1&name=Pollen&status=0');
		await open(page, '/account');
		await open(page, '/crosses');
		await expect(seedRows(page)).toHaveCount(1);
		await expect(filter(page).getByLabel('Name starts with')).toHaveValue('Pollen');
	});
});

test.describe('plants', () => {
	test('creating, editing and deleting a plant', async ({ page }) => {
		await logIn(page, cleo.email, cleo.password);
		await addPlant(page, 'Cleo Ruby', { Origin: 'Ashwood strain', Notes: 'Dark red' });

		const fields = page.getByTestId('plant-fields');
		await expect(fields).toContainText('Ashwood strain');
		await expect(fields).toContainText('Dark red');
		await expect(seedList(page).getByRole('link', { name: 'Cleo Ruby' })).toBeVisible();

		// The name must be unique.
		await open(page, '/plants/new');
		await page.getByLabel('Plant name').fill('Cleo Ruby');
		await page.getByRole('button', { name: 'Add plant' }).click();
		await expect(page.getByRole('alert')).toHaveText('This plant name is already used.');
		await expect(page.getByLabel('Plant name')).toHaveValue('Cleo Ruby');

		// Edit.
		await open(page, '/');
		await seedList(page).getByRole('link', { name: 'Cleo Ruby' }).click();
		await page.getByRole('link', { name: 'Edit plant' }).click();
		await page.getByLabel('Plant name').fill('Cleo Garnet');
		await plantForm(page).getByLabel('Status').selectOption({ label: 'Sold' });
		await page.getByLabel('Plant form').selectOption({ label: 'Double' });
		await page.getByRole('button', { name: 'Save' }).click();
		await expect(page.getByRole('heading', { level: 1, name: 'Cleo Garnet' })).toBeVisible();
		await expect(fields).toContainText('Double');
		await expect(fields).toContainText('Sold');

		// Delete, after confirming.
		const url = page.url();
		page.once('dialog', (dialog) => dialog.accept());
		await page.getByRole('button', { name: 'Delete plant' }).click();
		await expect(page).toHaveURL(/\/$/);
		const response = await open(page, url);
		expect(response?.status()).toBe(404);
	});

	test('cancelling the delete confirmation keeps the plant', async ({ page }) => {
		await logIn(page, cleo.email, cleo.password);
		const url = await addPlant(page, 'Cleo Keeper');
		page.once('dialog', (dialog) => dialog.dismiss());
		await page.getByRole('button', { name: 'Delete plant' }).click();
		await expect(page).toHaveURL(url);
		expect((await open(page, url))?.status()).toBe(200);
	});
});

test.describe('crosses', () => {
	test('creating and editing a cross', async ({ page }) => {
		await logIn(page, cleo.email, cleo.password);
		const pollenUrl = await addPlant(page, 'Cleo Pollen');
		const seedUrl = await addPlant(page, 'Cleo Seed');

		await page.getByRole('article').getByRole('link', { name: 'Add cross' }).click();
		await expect(page.getByLabel('Cross year')).toHaveValue(String(year));
		await expect(page.getByLabel('Cross number')).toHaveValue('1');
		await page.getByLabel('Pollen plant').selectOption({ label: 'Cleo Pollen' });
		await page.getByLabel('Cross date').fill(`${year}-02-14`);
		await page.getByLabel('Thread color').fill('blue');
		await page.getByRole('button', { name: 'Add cross' }).click();

		const seedCrosses = page.getByTestId('seed-crosses');
		await expect(seedCrosses).toContainText('Cleo Pollen');
		await expect(seedCrosses).toContainText(`${year}-1`);
		await expect(seedCrosses).toContainText(`2/14/${year}`);
		await expect(seedCrosses).toContainText('blue');

		// The next cross for the year gets the next number; a taken number is refused.
		await page.getByRole('article').getByRole('link', { name: 'Add cross' }).click();
		await expect(page.getByLabel('Cross number')).toHaveValue('2');
		await page.getByLabel('Pollen plant').selectOption({ label: 'Cleo Pollen' });
		await page.getByLabel('Cross number').fill('1');
		await page.getByRole('button', { name: 'Add cross' }).click();
		await expect(page.getByRole('alert')).toHaveText(`Cross ${year}-1 already exists.`);

		// Edit the first cross.
		await open(page, seedUrl);
		await seedCrosses.getByRole('link', { name: 'Edit' }).click();
		await expect(page.getByRole('heading', { name: `Edit cross ${year}-1` })).toBeVisible();
		await page.getByLabel('Thread color').fill('green');
		await page.getByLabel('Outcome notes').fill('12 seeds');
		await page.getByLabel('Failed', { exact: true }).check();
		await page.getByRole('button', { name: 'Save' }).click();
		await expect(seedCrosses).toContainText('green');
		await expect(seedCrosses.getByRole('link', { name: 'Cleo Pollen' })).toBeVisible();

		// It shows on the pollen parent's page too.
		await open(page, pollenUrl);
		await expect(page.getByTestId('pollen-crosses')).toContainText('Cleo Seed');
		await expect(page.getByTestId('pollen-crosses')).toContainText(`${year}-1`);

		// And in the year's list by number.
		await open(page, `/crosses?year=${year}`);
		await expect(page.getByRole('main')).toContainText('Cleo Seed');
	});

	test('deleting a cross', async ({ page }) => {
		await logIn(page, cleo.email, cleo.password);
		await addPlant(page, 'Cleo Del Pollen');
		const seedUrl = await addPlant(page, 'Cleo Del Seed');
		await page.getByRole('article').getByRole('link', { name: 'Add cross' }).click();
		await page.getByLabel('Cross year').selectOption({ label: 'No year' });
		await page.getByLabel('Pollen plant').selectOption({ label: 'Cleo Del Pollen' });
		await page.getByRole('button', { name: 'Add cross' }).click();
		await expect(page).toHaveURL(seedUrl);

		await page.getByTestId('seed-crosses').getByRole('link', { name: 'Edit' }).click();
		page.once('dialog', (dialog) => dialog.accept());
		await page.getByRole('button', { name: 'Delete cross' }).click();
		await expect(page).toHaveURL(seedUrl);
		await expect(page.getByRole('article')).toContainText('Crosses as seed parent (0)');
	});
});

test.describe("another user's records", () => {
	/** Alice's plant and cross URLs, read from her list. */
	async function aliceUrls(page: Page) {
		await logIn(page, alice.email, alice.password);
		await open(page, '/?genus=1&status=0');
		const row = seedRows(page).filter({ has: page.getByRole('link', { name: 'Seed Plant' }) });
		const plant = await row.getByRole('link', { name: 'Seed Plant' }).getAttribute('href');
		const cross = await row
			.getByTestId('cross-row')
			.getByRole('link', { name: 'Edit' })
			.getAttribute('href');
		return { plant: plant!, cross: cross! };
	}

	test('cannot be listed, read or changed by URL', async ({ browser }) => {
		const alicePage = await browser.newPage();
		const urls = await aliceUrls(alicePage);
		const plantId = urls.plant.split('/').pop();

		const page = await browser.newPage();
		await logIn(page, mal.email, mal.password);
		await open(page, '/?genus=1&status=0');
		await expect(seedList(page)).toContainText('No plants match the filter.');

		for (const url of [
			urls.plant,
			`${urls.plant}/edit`,
			urls.cross,
			`/crosses/new?seed=${plantId}`
		]) {
			expect((await open(page, url))?.status(), url).toBe(404);
		}
		await open(page, `/crosses?year=2024`);
		await expect(page.getByRole('main')).not.toContainText('Seed Plant');

		// Posting form actions directly is refused too.
		const origin = { origin: new URL(page.url()).origin };
		const posts: { url: string; form: Record<string, string> }[] = [
			{ url: `${urls.plant}?/delete`, form: {} },
			{
				url: `${urls.plant}/edit`,
				form: { plantName: 'Hijacked', genusId: '1', formId: '0', plantStatusId: '1' }
			},
			{ url: `${urls.cross}?/delete`, form: {} },
			{
				url: `${urls.cross}?/save`,
				form: { pollenPlantId: '1', crossNumberYear: '2024', crossNumber: '9' }
			},
			{ url: `/crosses/new?seed=${plantId}&/save`, form: { pollenPlantId: '1' } }
		];
		for (const { url, form } of posts) {
			const response = await page.request.post(url, {
				form,
				headers: origin,
				maxRedirects: 0
			});
			expect(response.status(), url).toBe(404);
		}

		// Alice's records are unchanged.
		await open(alicePage, urls.plant);
		await expect(alicePage.getByRole('heading', { level: 1, name: 'Seed Plant' })).toBeVisible();
		await expect(alicePage.getByTestId('seed-crosses')).toContainText('2024-1');
		await alicePage.close();
		await page.close();
	});
});
