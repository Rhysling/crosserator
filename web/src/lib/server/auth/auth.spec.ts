import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../db/open.ts';
import { sessions } from '../db/schema.ts';
import { createTestDb } from '../testing/fixtures.ts';
import { createUser, setDisabled, setPassword } from '../users.ts';
import { LOGIN_FAILED, LOGIN_LOCKED, login } from './login.ts';
import { hashPassword, passwordProblem, verifyPassword } from './password.ts';
import { consumePasswordReset, createPasswordReset, findValidReset, RESET_TTL } from './resets.ts';
import {
	createSession,
	invalidateSession,
	invalidateUserSessions,
	SESSION_RENEW_WITHIN,
	SESSION_TTL,
	validateSessionToken
} from './sessions.ts';
import { isLimited, LIMITS, recordAttempt } from './throttle.ts';
import { hashToken } from './tokens.ts';

let db: Db;
let userId: number;
const NOW = Date.UTC(2026, 0, 1);

beforeEach(async () => {
	db = createTestDb();
	const result = await createUser(db, {
		email: 'Ann@Example.test',
		displayName: 'Ann',
		password: 'correct horse'
	});
	if (!result.ok) throw new Error(result.message);
	userId = result.value;
});

describe('passwords', () => {
	it('hashes with argon2id and verifies', async () => {
		const hash = await hashPassword('secret-123');
		expect(hash.startsWith('$argon2id$')).toBe(true);
		expect(await verifyPassword(hash, 'secret-123')).toBe(true);
		expect(await verifyPassword(hash, 'wrong')).toBe(false);
	});

	it('rejects a missing or malformed hash without throwing', async () => {
		expect(await verifyPassword(null, 'anything')).toBe(false);
		expect(await verifyPassword('not-a-hash', 'anything')).toBe(false);
	});

	it('requires at least 8 characters', () => {
		expect(passwordProblem('short')).toMatch(/at least 8/);
		expect(passwordProblem('long enough')).toBeNull();
	});
});

describe('sessions', () => {
	it('stores only a hash of the token', () => {
		const { token } = createSession(db, userId, NOW);
		const stored = db.select().from(sessions).all();
		expect(stored).toHaveLength(1);
		expect(stored[0].id).toBe(hashToken(token));
		expect(stored[0].id).not.toBe(token);
	});

	it('validates a fresh session without renewing it', () => {
		const { token } = createSession(db, userId, NOW);
		const session = validateSessionToken(db, token, NOW + 1000);
		expect(session?.user).toEqual({ id: userId, email: 'Ann@Example.test', displayName: 'Ann' });
		expect(session?.renewed).toBe(false);
	});

	it('extends a session that is close to expiring', () => {
		const { token, expiresAt } = createSession(db, userId, NOW);
		const later = expiresAt - SESSION_RENEW_WITHIN + 1000;
		const session = validateSessionToken(db, token, later);
		expect(session?.renewed).toBe(true);
		expect(session?.expiresAt).toBe(later + SESSION_TTL);
	});

	it('rejects and deletes an expired session', () => {
		const { token, expiresAt } = createSession(db, userId, NOW);
		expect(validateSessionToken(db, token, expiresAt)).toBeNull();
		expect(db.select().from(sessions).all()).toHaveLength(0);
	});

	it('rejects unknown tokens and logged-out sessions', () => {
		const { token } = createSession(db, userId, NOW);
		expect(validateSessionToken(db, 'not-a-token', NOW)).toBeNull();
		invalidateSession(db, token);
		expect(validateSessionToken(db, token, NOW)).toBeNull();
	});

	it('can log a user out everywhere except one session', () => {
		const keep = createSession(db, userId, NOW).token;
		const other = createSession(db, userId, NOW).token;
		invalidateUserSessions(db, userId, keep);
		expect(validateSessionToken(db, keep, NOW)).not.toBeNull();
		expect(validateSessionToken(db, other, NOW)).toBeNull();
	});
});

describe('login', () => {
	it('accepts the right password, matching email case-insensitively', async () => {
		expect(await login(db, 'ann@example.test', 'correct horse', NOW)).toEqual({
			ok: true,
			userId
		});
	});

	it('gives the same message for a wrong password and an unknown email', async () => {
		expect(await login(db, 'ann@example.test', 'wrong', NOW)).toEqual({
			ok: false,
			message: LOGIN_FAILED
		});
		expect(await login(db, 'nobody@example.test', 'wrong', NOW)).toEqual({
			ok: false,
			message: LOGIN_FAILED
		});
	});

	it('locks an email after 5 failures, until the window passes', async () => {
		for (let i = 0; i < LIMITS.login.max; i++) await login(db, 'ann@example.test', 'wrong', NOW);
		expect(await login(db, 'ann@example.test', 'correct horse', NOW)).toEqual({
			ok: false,
			message: LOGIN_LOCKED
		});
		const afterWindow = NOW + LIMITS.login.windowMs + 1;
		expect((await login(db, 'ann@example.test', 'correct horse', afterWindow)).ok).toBe(true);
	});

	it('rejects disabled users', async () => {
		const other = await createUser(db, {
			email: 'bo@example.test',
			displayName: 'Bo',
			password: 'bo-password'
		});
		if (!other.ok) throw new Error(other.message);
		setDisabled(db, userId, other.value, true);
		expect((await login(db, 'bo@example.test', 'bo-password', NOW)).ok).toBe(false);
	});
});

describe('throttle', () => {
	it('counts attempts per kind and email within the window', () => {
		for (let i = 0; i < LIMITS.reset.max; i++) recordAttempt(db, 'reset', 'X@example.test', NOW);
		expect(isLimited(db, 'reset', 'x@example.test', NOW)).toBe(true);
		expect(isLimited(db, 'login', 'x@example.test', NOW)).toBe(false);
		expect(isLimited(db, 'reset', 'x@example.test', NOW + LIMITS.reset.windowMs + 1)).toBe(false);
	});
});

describe('password resets', () => {
	it('works once, then not again', () => {
		const token = createPasswordReset(db, userId, NOW);
		expect(findValidReset(db, token, NOW)).toBe(userId);
		expect(consumePasswordReset(db, token, NOW)).toBe(userId);
		expect(consumePasswordReset(db, token, NOW)).toBeNull();
	});

	it('expires after an hour', () => {
		const token = createPasswordReset(db, userId, NOW);
		expect(findValidReset(db, token, NOW + RESET_TTL)).toBeNull();
	});

	it('cancels the other outstanding links when one is used', () => {
		const first = createPasswordReset(db, userId, NOW);
		const second = createPasswordReset(db, userId, NOW);
		consumePasswordReset(db, second, NOW);
		expect(findValidReset(db, first, NOW)).toBeNull();
	});

	it('does not work for a disabled user', async () => {
		const other = await createUser(db, {
			email: 'bo@example.test',
			displayName: 'Bo',
			password: 'bo-password'
		});
		if (!other.ok) throw new Error(other.message);
		const token = createPasswordReset(db, other.value, NOW);
		setDisabled(db, userId, other.value, true);
		expect(findValidReset(db, token, NOW)).toBeNull();
	});
});

describe('setPassword', () => {
	it('logs the user out of other sessions', async () => {
		const keep = createSession(db, userId).token;
		const other = createSession(db, userId).token;
		await setPassword(db, userId, 'a new password', keep);
		expect(validateSessionToken(db, keep)).not.toBeNull();
		expect(validateSessionToken(db, other)).toBeNull();
		expect((await login(db, 'ann@example.test', 'a new password')).ok).toBe(true);
	});
});
