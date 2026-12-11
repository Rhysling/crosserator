import { and, eq, gt, isNull } from 'drizzle-orm';
import type { Db } from '../db/open.ts';
import { passwordResets, users } from '../db/schema.ts';
import { HOUR, hashToken, newToken } from './tokens.ts';

export const RESET_TTL = HOUR;

/** Creates a single-use reset token for the emailed link. */
export function createPasswordReset(db: Db, userId: number, now = Date.now()): string {
	const token = newToken();
	db.insert(passwordResets)
		.values({ tokenHash: hashToken(token), userId, expiresAt: now + RESET_TTL })
		.run();
	return token;
}

/** Returns the user id for an unused, unexpired token whose user is still enabled. */
export function findValidReset(db: Db, token: string, now = Date.now()): number | null {
	const row = db
		.select({ userId: passwordResets.userId })
		.from(passwordResets)
		.innerJoin(users, eq(users.id, passwordResets.userId))
		.where(
			and(
				eq(passwordResets.tokenHash, hashToken(token)),
				isNull(passwordResets.usedAt),
				gt(passwordResets.expiresAt, now),
				eq(users.isDisabled, false)
			)
		)
		.get();
	return row?.userId ?? null;
}

/**
 * Uses up a token, returning its user id (or null if it isn't valid).
 * Every other outstanding token for the same user is cancelled too.
 */
export function consumePasswordReset(db: Db, token: string, now = Date.now()): number | null {
	// better-sqlite3 is synchronous on one connection, so `db` calls here run inside the transaction.
	return db.transaction(() => {
		const userId = findValidReset(db, token, now);
		if (userId === null) return null;
		db.update(passwordResets)
			.set({ usedAt: now })
			.where(and(eq(passwordResets.userId, userId), isNull(passwordResets.usedAt)))
			.run();
		return userId;
	});
}
