import { and, eq, lt, ne } from 'drizzle-orm';
import type { Db } from '../db/open.ts';
import { sessions, users } from '../db/schema.ts';
import { DAY, hashToken, newToken } from './tokens.ts';

export const SESSION_TTL = 30 * DAY;
/** A session used when it has less than this left is extended back to the full SESSION_TTL. */
export const SESSION_RENEW_WITHIN = 15 * DAY;

export interface SessionUser {
	id: number;
	email: string;
	displayName: string;
}

export interface ValidSession {
	user: SessionUser;
	expiresAt: number;
	/** True when the expiry was just extended, so the cookie should be re-sent. */
	renewed: boolean;
}

export function createSession(db: Db, userId: number, now = Date.now()) {
	const token = newToken();
	const expiresAt = now + SESSION_TTL;
	db.insert(sessions)
		.values({ id: hashToken(token), userId, expiresAt })
		.run();
	return { token, expiresAt };
}

/** Looks up a session cookie token. Expired sessions and disabled users are rejected. */
export function validateSessionToken(db: Db, token: string, now = Date.now()): ValidSession | null {
	const id = hashToken(token);
	const row = db
		.select({
			expiresAt: sessions.expiresAt,
			id: users.id,
			email: users.email,
			displayName: users.displayName,
			isDisabled: users.isDisabled
		})
		.from(sessions)
		.innerJoin(users, eq(users.id, sessions.userId))
		.where(eq(sessions.id, id))
		.get();

	if (!row) return null;
	if (row.expiresAt <= now || row.isDisabled) {
		db.delete(sessions).where(eq(sessions.id, id)).run();
		return null;
	}

	let expiresAt = row.expiresAt;
	let renewed = false;
	if (expiresAt - now < SESSION_RENEW_WITHIN) {
		expiresAt = now + SESSION_TTL;
		renewed = true;
		db.update(sessions).set({ expiresAt }).where(eq(sessions.id, id)).run();
	}

	return {
		user: { id: row.id, email: row.email, displayName: row.displayName },
		expiresAt,
		renewed
	};
}

export function invalidateSession(db: Db, token: string): void {
	db.delete(sessions)
		.where(eq(sessions.id, hashToken(token)))
		.run();
}

/** Logs a user out everywhere, optionally keeping the session the request came from. */
export function invalidateUserSessions(db: Db, userId: number, exceptToken?: string): void {
	const condition = exceptToken
		? and(eq(sessions.userId, userId), ne(sessions.id, hashToken(exceptToken)))
		: eq(sessions.userId, userId);
	db.delete(sessions).where(condition).run();
}

export function deleteExpiredSessions(db: Db, now = Date.now()): void {
	db.delete(sessions).where(lt(sessions.expiresAt, now)).run();
}
