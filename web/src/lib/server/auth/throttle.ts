import { and, count, eq, gte, lt } from 'drizzle-orm';
import type { Db } from '../db/open.ts';
import { authAttempts } from '../db/schema.ts';
import { DAY, HOUR, MINUTE } from './tokens.ts';

type Kind = 'login' | 'reset';

export const LIMITS: Record<Kind, { max: number; windowMs: number }> = {
	/** 5 failed logins for an email within 15 minutes locks that email for the rest of the window. */
	login: { max: 5, windowMs: 15 * MINUTE },
	/** At most 3 reset emails per address per hour. */
	reset: { max: 3, windowMs: HOUR }
};

const key = (email: string) => email.trim().toLowerCase();

export function recordAttempt(db: Db, kind: Kind, email: string, now = Date.now()): void {
	db.insert(authAttempts)
		.values({ kind, email: key(email), attemptedAt: now })
		.run();
}

/** True if the email has reached the limit for this kind of attempt. */
export function isLimited(db: Db, kind: Kind, email: string, now = Date.now()): boolean {
	const { max, windowMs } = LIMITS[kind];
	const row = db
		.select({ n: count() })
		.from(authAttempts)
		.where(
			and(
				eq(authAttempts.kind, kind),
				eq(authAttempts.email, key(email)),
				gte(authAttempts.attemptedAt, now - windowMs)
			)
		)
		.get();
	return (row?.n ?? 0) >= max;
}

export function clearAttempts(db: Db, kind: Kind, email: string): void {
	db.delete(authAttempts)
		.where(and(eq(authAttempts.kind, kind), eq(authAttempts.email, key(email))))
		.run();
}

/** Removes records older than any limit window. */
export function pruneAttempts(db: Db, now = Date.now()): void {
	db.delete(authAttempts)
		.where(lt(authAttempts.attemptedAt, now - DAY))
		.run();
}
