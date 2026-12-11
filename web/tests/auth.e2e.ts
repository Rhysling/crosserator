import { expect, test } from '@playwright/test';
import { E2E_USERS } from './e2e-users.ts';
import { expectLoggedInAs, lastEmailTo, logIn, open } from './helpers.ts';

const { alice, dana, lee } = E2E_USERS;

test('health check works without logging in', async ({ request }) => {
	const res = await request.get('/healthz');
	expect(res.ok()).toBe(true);
	expect(await res.json()).toEqual({ status: 'ok' });
});

test('pages redirect to login, then back after logging in', async ({ page }) => {
	await open(page, '/account');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2Faccount$/);

	await page.getByLabel('Email').fill(alice.email);
	await page.getByLabel('Password').fill(alice.password);
	await page.getByRole('button', { name: 'Log in' }).click();

	await expect(page).toHaveURL(/\/account$/);
	await expectLoggedInAs(page, alice.displayName);
});

test('form posts without a session are refused', async ({ request }) => {
	const res = await request.post('/admin/users?/create', {
		form: { email: 'x@example.test', displayName: 'X', password: 'password-1' },
		headers: { origin: 'http://localhost:4173' },
		maxRedirects: 0
	});
	expect(res.status()).toBe(401);
});

test('a wrong password shows an error', async ({ page }) => {
	await logIn(page, alice.email, 'not-the-password');
	await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect.');
	await expect(page.getByLabel('Email')).toHaveValue(alice.email);
});

test('logging out ends the session', async ({ page }) => {
	await logIn(page, alice.email, alice.password);
	await expectLoggedInAs(page, alice.displayName);

	await page.getByRole('button', { name: 'Log out' }).click();
	await expect(page).toHaveURL(/\/login$/);
	await open(page, '/');
	await expect(page).toHaveURL(/\/login$/);
});

test('session cookie is HttpOnly and SameSite=Lax', async ({ page, context }) => {
	await logIn(page, alice.email, alice.password);
	await expectLoggedInAs(page, alice.displayName);
	const cookie = (await context.cookies()).find((c) => c.name === 'session');
	expect(cookie?.httpOnly).toBe(true);
	expect(cookie?.sameSite).toBe('Lax');
});

test('five failed attempts lock the account for a while', async ({ page }) => {
	for (let i = 0; i < 5; i++) await logIn(page, lee.email, 'wrong-password');
	await logIn(page, lee.email, lee.password);
	await expect(page.getByRole('alert')).toHaveText(
		'Too many failed attempts. Try again in 15 minutes.'
	);
});

test('forgot password: email link sets a new password once', async ({ page }) => {
	await open(page, '/login');
	await page.getByRole('link', { name: 'Forgot your password?' }).click();
	await expect(page.getByRole('heading', { name: 'Forgot your password?' })).toBeVisible();
	await page.getByLabel('Email').fill(dana.email);
	await page.getByRole('button', { name: 'Send reset link' }).click();
	await expect(page.getByText('sent it a link to reset', { exact: false })).toBeVisible();

	const email = lastEmailTo(dana.email);
	expect(email?.subject).toBe('Reset your Crosserator password');
	const link = /https?:\/\/\S+\/reset-password\/\S+/.exec(email?.text ?? '')?.[0];
	expect(link).toBeTruthy();

	await open(page, link!);
	await page.getByLabel('New password', { exact: true }).fill('dana-new-pass');
	await page.getByLabel('Confirm new password').fill('dana-new-pass');
	await page.getByRole('button', { name: 'Save password' }).click();
	await expect(page.getByText('Your password was changed.')).toBeVisible();

	await logIn(page, dana.email, dana.password);
	await expect(page.getByRole('alert')).toBeVisible();
	await logIn(page, dana.email, 'dana-new-pass');
	await expectLoggedInAs(page, dana.displayName);

	await open(page, link!);
	await expect(page.getByText('This link has expired or was already used.')).toBeVisible();
});

test('forgot password gives the same answer for unknown addresses', async ({ page }) => {
	await open(page, '/forgot-password');
	await page.getByLabel('Email').fill('nobody@example.test');
	await page.getByRole('button', { name: 'Send reset link' }).click();
	await expect(page.getByText('sent it a link to reset', { exact: false })).toBeVisible();
	expect(lastEmailTo('nobody@example.test')).toBeNull();
});
