import { beforeEach, describe, expect, it } from 'vitest';
import { createSession, validateSessionToken } from './auth/sessions.ts';
import type { Db } from './db/open.ts';
import { createTestDb } from './testing/fixtures.ts';
import { createUser, listUsers, setDisabled, updateProfile } from './users.ts';

let db: Db;

async function addUser(email: string, displayName = email.split('@')[0]) {
	const result = await createUser(db, { email, displayName, password: 'password-123' });
	if (!result.ok) throw new Error(result.message);
	return result.value;
}

beforeEach(() => {
	db = createTestDb();
});

describe('createUser', () => {
	it('rejects a duplicate email regardless of case', async () => {
		await addUser('ann@example.test');
		const result = await createUser(db, {
			email: 'ANN@example.test',
			displayName: 'Ann 2',
			password: 'password-123'
		});
		expect(result).toEqual({ ok: false, message: 'Another user already has that email address.' });
	});

	it('validates email, name and password', async () => {
		const attempt = (email: string, displayName: string, password: string) =>
			createUser(db, { email, displayName, password });
		expect((await attempt('not-an-email', 'A', 'password-123')).ok).toBe(false);
		expect((await attempt('a@example.test', ' ', 'password-123')).ok).toBe(false);
		expect((await attempt('a@example.test', 'A', 'short')).ok).toBe(false);
	});
});

describe('updateProfile', () => {
	it("won't take another user's email", async () => {
		await addUser('ann@example.test');
		const bo = await addUser('bo@example.test');
		expect(updateProfile(db, bo, { email: 'Ann@example.test', displayName: 'Bo' }).ok).toBe(false);
		expect(updateProfile(db, bo, { email: 'bo@example.test', displayName: 'Bo B' }).ok).toBe(true);
	});
});

describe('setDisabled', () => {
	it("won't let users disable themselves", async () => {
		const ann = await addUser('ann@example.test');
		await addUser('bo@example.test');
		expect(setDisabled(db, ann, ann, true)).toEqual({
			ok: false,
			message: "You can't disable your own account."
		});
	});

	it("won't disable the last active user", async () => {
		const ann = await addUser('ann@example.test');
		const bo = await addUser('bo@example.test');
		// actorId 0 = the command-line script, not a logged-in user
		expect(setDisabled(db, 0, ann, true).ok).toBe(true);
		expect(setDisabled(db, 0, bo, true)).toEqual({
			ok: false,
			message: "You can't disable the last active user."
		});
	});

	it('logs a disabled user out and can re-enable them', async () => {
		const ann = await addUser('ann@example.test');
		const bo = await addUser('bo@example.test');
		const { token } = createSession(db, bo);

		setDisabled(db, ann, bo, true);
		expect(validateSessionToken(db, token)).toBeNull();
		expect(listUsers(db).find((u) => u.id === bo)?.isDisabled).toBe(true);

		setDisabled(db, ann, bo, false);
		expect(listUsers(db).find((u) => u.id === bo)?.isDisabled).toBe(false);
	});
});
