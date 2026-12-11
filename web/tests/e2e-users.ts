// Test accounts seeded by scripts/seed-e2e.ts. Each test file uses its own users.

export const E2E_DATA_DIR = 'data-e2e';
export const E2E_OUTBOX_DIR = `${E2E_DATA_DIR}/outbox`;
export const E2E_BACKUP_DIR = `${E2E_DATA_DIR}/backup`;

export const E2E_USERS = {
	/** Logs in and out, checks redirects and pages. Never modified. */
	alice: { email: 'alice@example.test', displayName: 'Alice Tester', password: 'alice-pass-1' },
	/** Account page: changes their own name and password. */
	bob: { email: 'bob@example.test', displayName: 'Bob Tester', password: 'bob-pass-1' },
	/** Forgot-password flow. */
	dana: { email: 'dana@example.test', displayName: 'Dana Tester', password: 'dana-pass-1' },
	/** Lockout after repeated failures. */
	lee: { email: 'lee@example.test', displayName: 'Lee Tester', password: 'lee-pass-1' },
	/** Users admin page: the acting admin. */
	ada: { email: 'ada@example.test', displayName: 'Ada Admin', password: 'ada-pass-1' },
	/** Plants and crosses: creates, edits and deletes their own records. */
	cleo: { email: 'cleo@example.test', displayName: 'Cleo Grower', password: 'cleo-pass-1' },
	/** Photos: uploads, views and deletes photos. */
	pat: { email: 'pat@example.test', displayName: 'Pat Photographer', password: 'pat-pass-1' },
	/** Tries to read and change other users' records (Alice's plants, Pat's photos). */
	mal: { email: 'mal@example.test', displayName: 'Mal Snoop', password: 'mal-pass-1' }
} as const;
