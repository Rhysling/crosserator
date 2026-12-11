import { expect, test, type Page } from '@playwright/test';
import { E2E_USERS } from './e2e-users.ts';
import { expectLoggedInAs, logIn, open } from './helpers.ts';

const { ada } = E2E_USERS;
const erin = { email: 'erin@example.test', displayName: 'Erin New', password: 'erin-pass-1' };

const userRow = (page: Page, email: string) =>
	page.locator(`[data-testid="user-row"][data-email="${email}"]`);

test.describe.configure({ mode: 'serial' });

test('add a user, who can then log in', async ({ page }) => {
	await logIn(page, ada.email, ada.password);
	await open(page, '/admin/users');

	const form = page.locator('form', { hasText: 'Add a user' });
	await form.getByLabel('Name').fill(erin.displayName);
	await form.getByLabel('Email').fill(erin.email);
	await form.getByLabel('Password').fill(erin.password);
	await form.getByRole('button', { name: 'Add user' }).click();
	await expect(form.getByText(`Added ${erin.displayName}.`)).toBeVisible();
	await expect(userRow(page, erin.email)).toBeVisible();

	await form.getByLabel('Name').fill('Duplicate');
	await form.getByLabel('Email').fill(erin.email.toUpperCase());
	await form.getByLabel('Password').fill('password-123');
	await form.getByRole('button', { name: 'Add user' }).click();
	await expect(form.getByRole('alert')).toHaveText('Another user already has that email address.');

	await page.getByRole('button', { name: 'Log out' }).click();
	await logIn(page, erin.email, erin.password);
	await expectLoggedInAs(page, erin.displayName);
});

test("set another user's password", async ({ page }) => {
	await logIn(page, ada.email, ada.password);
	await open(page, '/admin/users');
	const row = userRow(page, erin.email);
	await row.getByLabel('New password').fill('erin-pass-2');
	await row.getByRole('button', { name: 'Set password' }).click();
	await expect(row.getByText('Password set.')).toBeVisible();

	await page.getByRole('button', { name: 'Log out' }).click();
	await logIn(page, erin.email, 'erin-pass-2');
	await expectLoggedInAs(page, erin.displayName);
});

test('disable a user, who can no longer log in, then enable them', async ({ page, browser }) => {
	const erinPage = await browser.newPage();
	await logIn(erinPage, erin.email, 'erin-pass-2');
	await expectLoggedInAs(erinPage, erin.displayName);

	await logIn(page, ada.email, ada.password);
	await open(page, '/admin/users');
	const row = userRow(page, erin.email);
	await row.getByRole('button', { name: 'Disable' }).click();
	await expect(row.getByText('Disabled', { exact: true })).toBeVisible();

	// Erin's open session ends, and logging in again fails.
	await erinPage.goto('/account');
	await expect(erinPage).toHaveURL(/\/login/);
	await logIn(erinPage, erin.email, 'erin-pass-2');
	await expect(erinPage.getByRole('alert')).toHaveText('Email or password is incorrect.');

	await row.getByRole('button', { name: 'Enable' }).click();
	await expect(row.getByText('Disabled', { exact: true })).toBeHidden();
	await logIn(erinPage, erin.email, 'erin-pass-2');
	await expectLoggedInAs(erinPage, erin.displayName);
	await erinPage.close();
});

test('you cannot disable yourself', async ({ page }) => {
	await logIn(page, ada.email, ada.password);
	await open(page, '/admin/users');
	const self = userRow(page, ada.email);
	await expect(self.getByText('You', { exact: true })).toBeVisible();
	await expect(self.getByRole('button', { name: 'Disable' })).toHaveCount(0);
});
