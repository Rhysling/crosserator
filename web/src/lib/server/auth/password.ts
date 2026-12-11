import { hash, verify } from '@node-rs/argon2';

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 256;

/** Returns a message describing what's wrong with a new password, or null if it's acceptable. */
export function passwordProblem(password: string): string | null {
	if (password.length < MIN_PASSWORD_LENGTH)
		return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
	if (password.length > MAX_PASSWORD_LENGTH)
		return `Password must be at most ${MAX_PASSWORD_LENGTH} characters.`;
	return null;
}

/** Argon2id with the library defaults (m=19 MiB, t=2, p=1), which match OWASP's recommendation. */
export function hashPassword(password: string): Promise<string> {
	return hash(password);
}

let dummyHash: Promise<string> | undefined;

/**
 * Checks a password. A missing hash (unknown user, or no password set yet) still costs one
 * hash verification, so response time doesn't reveal which email addresses exist.
 */
export async function verifyPassword(
	passwordHash: string | null | undefined,
	password: string
): Promise<boolean> {
	if (!passwordHash) {
		dummyHash ??= hash('dummy password for timing');
		await verify(await dummyHash, password).catch(() => false);
		return false;
	}
	try {
		return await verify(passwordHash, password);
	} catch {
		return false;
	}
}
