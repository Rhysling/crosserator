import { expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { E2E_OUTBOX_DIR } from './e2e-users.ts';

/** Opens a page and waits until it is hydrated, so typing into its forms isn't lost. */
export async function open(page: Page, url: string) {
	const response = await page.goto(url);
	await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
	return response;
}

export async function logIn(page: Page, email: string, password: string) {
	await open(page, '/login');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill(password);
	await page.getByRole('button', { name: 'Log in' }).click();
	// Wait for the result (logged-in header or an error) before the test moves on.
	await expect(page.getByTestId('current-user').or(page.getByRole('alert'))).toBeVisible();
}

export async function expectLoggedInAs(page: Page, displayName: string) {
	await expect(page.getByTestId('current-user')).toHaveText(displayName);
}

/** The most recent email sent to an address, from the test outbox folder. */
export function lastEmailTo(to: string): { to: string; subject: string; text: string } | null {
	if (!fs.existsSync(E2E_OUTBOX_DIR)) return null;
	const emails = fs
		.readdirSync(E2E_OUTBOX_DIR)
		.sort()
		.map(
			(file) =>
				JSON.parse(fs.readFileSync(path.join(E2E_OUTBOX_DIR, file), 'utf8')) as {
					to: string;
					subject: string;
					text: string;
				}
		)
		.filter((email) => email.to === to);
	return emails.at(-1) ?? null;
}
