import { expect, test } from '@playwright/test';
import { E2E_USERS } from './e2e-users.ts';
import { expectLoggedInAs, logIn, open } from './helpers.ts';

const { alice, bob } = E2E_USERS;

test('account page shows plant and cross stats', async ({ page }) => {
	await logIn(page, alice.email, alice.password);
	await open(page, '/account');
	const plants = page.locator('section', { hasText: 'Plants' });
	await expect(plants.getByRole('row', { name: /Hellebore/ })).toContainText('2');
	const crosses = page.locator('section', { hasText: 'Crosses by year' });
	await expect(crosses.getByRole('columnheader', { name: '2024' })).toBeVisible();
	await expect(crosses.getByRole('row', { name: /Hellebore/ })).toContainText('1 / 0');
});

test('changing your name updates the header', async ({ page }) => {
	await logIn(page, bob.email, bob.password);
	await open(page, '/account');
	await page.getByLabel('Name').fill('Robert Tester');
	await page.getByRole('button', { name: 'Save details' }).click();
	await expect(page.getByText('Your details were saved.')).toBeVisible();
	await expectLoggedInAs(page, 'Robert Tester');
});

test('changing your password needs the current one and keeps you logged in', async ({
	page,
	browser
}) => {
	// A second device, which should be logged out by the change.
	const other = await browser.newPage();
	await logIn(other, bob.email, bob.password);
	await expect(other.getByTestId('current-user')).toBeVisible();

	await logIn(page, bob.email, bob.password);
	await open(page, '/account');
	const form = page.locator('form', { hasText: 'Change password' });

	await form.getByLabel('Current password').fill('wrong-password');
	await form.getByLabel('New password', { exact: true }).fill('bob-new-pass');
	await form.getByLabel('Confirm new password').fill('bob-new-pass');
	await form.getByRole('button', { name: 'Change password' }).click();
	await expect(form.getByRole('alert')).toHaveText('Your current password is incorrect.');

	await form.getByLabel('Current password').fill(bob.password);
	await form.getByLabel('New password', { exact: true }).fill('bob-new-pass');
	await form.getByLabel('Confirm new password').fill('bob-new-pass');
	await form.getByRole('button', { name: 'Change password' }).click();
	await expect(form.getByText('Your password was changed.')).toBeVisible();

	await page.reload();
	await expect(page.getByTestId('current-user')).toBeVisible();

	await other.goto('/account');
	await expect(other).toHaveURL(/\/login/);
	await other.close();
});
