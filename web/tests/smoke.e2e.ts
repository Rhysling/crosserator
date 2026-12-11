import { expect, test } from '@playwright/test';

test('home page renders the app shell', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('link', { name: 'Crosserator' })).toBeVisible();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Crosserator');
});

test('health check responds', async ({ request }) => {
	const res = await request.get('/healthz');
	expect(res.ok()).toBe(true);
	expect(await res.json()).toEqual({ status: 'ok' });
});
