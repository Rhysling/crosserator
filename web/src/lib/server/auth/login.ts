import type { Db } from '../db/open.ts';
import { findUserByEmail } from '../users.ts';
import { verifyPassword } from './password.ts';
import { clearAttempts, isLimited, pruneAttempts, recordAttempt } from './throttle.ts';

export type LoginResult = { ok: true; userId: number } | { ok: false; message: string };

export const LOGIN_FAILED = 'Email or password is incorrect.';
export const LOGIN_LOCKED = 'Too many failed attempts. Try again in 15 minutes.';

/**
 * Checks an email and password. The same message is returned whether the email is unknown,
 * the password is wrong, no password is set, or the account is disabled.
 */
export async function login(
	db: Db,
	email: string,
	password: string,
	now = Date.now()
): Promise<LoginResult> {
	pruneAttempts(db, now);
	if (isLimited(db, 'login', email, now)) return { ok: false, message: LOGIN_LOCKED };

	const user = findUserByEmail(db, email);
	const valid = await verifyPassword(user?.passwordHash, password);

	if (!user || !valid || user.isDisabled) {
		recordAttempt(db, 'login', email, now);
		return { ok: false, message: LOGIN_FAILED };
	}

	clearAttempts(db, 'login', email);
	return { ok: true, userId: user.id };
}
