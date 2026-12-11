import { and, asc, count, eq, ne, sql } from 'drizzle-orm';
import { hashPassword, passwordProblem } from './auth/password.ts';
import { invalidateUserSessions } from './auth/sessions.ts';
import type { Db } from './db/open.ts';
import { users } from './db/schema.ts';

export type Result = { ok: true } | { ok: false; message: string };
export type ResultWith<T> = { ok: true; value: T } | { ok: false; message: string };

const fail = (message: string) => ({ ok: false, message }) as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function emailProblem(email: string): string | null {
	if (!email) return 'Email is required.';
	if (email.length > 254 || !EMAIL_PATTERN.test(email)) return 'Enter a valid email address.';
	return null;
}

export function displayNameProblem(name: string): string | null {
	if (!name) return 'Name is required.';
	if (name.length > 100) return 'Name must be at most 100 characters.';
	return null;
}

const sameEmail = (email: string) => sql`lower(${users.email}) = lower(${email})`;

export function findUserByEmail(db: Db, email: string) {
	return db.select().from(users).where(sameEmail(email.trim())).get() ?? null;
}

export function getUser(db: Db, id: number) {
	return db.select().from(users).where(eq(users.id, id)).get() ?? null;
}

export interface UserListItem {
	id: number;
	email: string;
	displayName: string;
	isDisabled: boolean;
	hasPassword: boolean;
	createdAt: string;
}

export function listUsers(db: Db): UserListItem[] {
	return db
		.select()
		.from(users)
		.orderBy(asc(users.displayName))
		.all()
		.map((u) => ({
			id: u.id,
			email: u.email,
			displayName: u.displayName,
			isDisabled: u.isDisabled,
			hasPassword: u.passwordHash !== null,
			createdAt: u.createdAt
		}));
}

function emailTaken(db: Db, email: string, exceptUserId = 0): boolean {
	const row = db
		.select({ n: count() })
		.from(users)
		.where(and(sameEmail(email), ne(users.id, exceptUserId)))
		.get();
	return (row?.n ?? 0) > 0;
}

export async function createUser(
	db: Db,
	input: { email: string; displayName: string; password: string }
): Promise<ResultWith<number>> {
	const email = input.email.trim();
	const displayName = input.displayName.trim();
	const problem =
		emailProblem(email) ?? displayNameProblem(displayName) ?? passwordProblem(input.password);
	if (problem) return fail(problem);
	if (emailTaken(db, email)) return fail('Another user already has that email address.');

	const passwordHash = await hashPassword(input.password);
	const row = db
		.insert(users)
		.values({ email, displayName, passwordHash, createdAt: new Date().toISOString() })
		.returning({ id: users.id })
		.get();
	return { ok: true, value: row.id };
}

export function updateProfile(
	db: Db,
	userId: number,
	input: { email: string; displayName: string }
): Result {
	const email = input.email.trim();
	const displayName = input.displayName.trim();
	const problem = emailProblem(email) ?? displayNameProblem(displayName);
	if (problem) return fail(problem);
	if (emailTaken(db, email, userId)) return fail('Another user already has that email address.');

	db.update(users).set({ email, displayName }).where(eq(users.id, userId)).run();
	return { ok: true };
}

/**
 * Sets a user's password and logs them out everywhere, except the session given in
 * keepSessionToken (used when people change their own password).
 */
export async function setPassword(
	db: Db,
	userId: number,
	password: string,
	keepSessionToken?: string
): Promise<Result> {
	const problem = passwordProblem(password);
	if (problem) return fail(problem);
	if (!getUser(db, userId)) return fail('User not found.');

	const passwordHash = await hashPassword(password);
	db.update(users).set({ passwordHash }).where(eq(users.id, userId)).run();
	invalidateUserSessions(db, userId, keepSessionToken);
	return { ok: true };
}

/** Disables or re-enables a user. Users can't disable themselves or the last active user. */
export function setDisabled(db: Db, actorId: number, targetId: number, disabled: boolean): Result {
	const target = getUser(db, targetId);
	if (!target) return fail('User not found.');

	if (disabled) {
		if (actorId === targetId) return fail("You can't disable your own account.");
		const active = db
			.select({ n: count() })
			.from(users)
			.where(and(eq(users.isDisabled, false), ne(users.id, targetId)))
			.get();
		if ((active?.n ?? 0) === 0) return fail("You can't disable the last active user.");
	}

	db.update(users).set({ isDisabled: disabled }).where(eq(users.id, targetId)).run();
	if (disabled) invalidateUserSessions(db, targetId);
	return { ok: true };
}
