import { createHash, randomBytes } from 'node:crypto';

/** A random, URL-safe token (256 bits) for session cookies and reset links. */
export function newToken(): string {
	return randomBytes(32).toString('base64url');
}

/** Tokens are stored only as SHA-256 hashes, so a leaked database can't be used to log in. */
export function hashToken(token: string): string {
	return createHash('sha256').update(token).digest('hex');
}

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
