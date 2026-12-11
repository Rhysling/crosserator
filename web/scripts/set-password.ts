/**
 * Sets a user's password from the command line, or creates a user.
 * Used at cutover (imported users have no password) and to recover if everyone is locked out.
 *
 *   npm run user:set-password -- --email someone@example.com [--db data/crosserator.db]
 *   npm run user:set-password -- --email new@example.com --create --name "New Person"
 *
 * The password is read from a hidden prompt, or from the CROSSERATOR_PASSWORD environment
 * variable for non-interactive use. Re-enables a disabled user and clears login lockouts.
 */
import path from 'node:path';
import readline from 'node:readline';
import { parseArgs } from 'node:util';
import { clearAttempts } from '../src/lib/server/auth/throttle.ts';
import { openDb } from '../src/lib/server/db/open.ts';
import { createUser, findUserByEmail, setDisabled, setPassword } from '../src/lib/server/users.ts';

const { values: args } = parseArgs({
	options: {
		email: { type: 'string' },
		db: { type: 'string', default: 'data/crosserator.db' },
		create: { type: 'boolean', default: false },
		name: { type: 'string' }
	}
});

/** Asks for the new password twice, without echoing what's typed. */
async function promptPassword(): Promise<string> {
	type Muteable = { _writeToOutput: (s: string) => void };
	const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
	// Hide typed characters; prompts are written directly to stdout instead.
	(rl as unknown as Muteable)._writeToOutput = () => {};
	// The line iterator buffers input, so piped input (two lines) works too.
	const lines = rl[Symbol.asyncIterator]();
	const ask = async (question: string) => {
		process.stdout.write(question);
		const { value, done } = await lines.next();
		process.stdout.write('\n');
		if (done) throw new Error('No password entered.');
		return value;
	};

	try {
		const first = await ask('New password: ');
		const second = await ask('Repeat password: ');
		if (first !== second) throw new Error("The passwords don't match.");
		return first;
	} finally {
		rl.close();
	}
}

async function readPassword(): Promise<string> {
	return process.env.CROSSERATOR_PASSWORD || promptPassword();
}

async function main() {
	if (!args.email) throw new Error('--email is required.');
	const db = openDb(path.resolve(args.db));
	try {
		const existing = findUserByEmail(db, args.email);

		if (args.create) {
			if (existing) throw new Error(`A user with email ${args.email} already exists.`);
			if (!args.name) throw new Error('--name is required with --create.');
			const result = await createUser(db, {
				email: args.email,
				displayName: args.name,
				password: await readPassword()
			});
			if (!result.ok) throw new Error(result.message);
			console.log(`Created user ${result.value} (${args.email}).`);
			return;
		}

		if (!existing) throw new Error(`No user has email ${args.email}.`);
		const result = await setPassword(db, existing.id, await readPassword());
		if (!result.ok) throw new Error(result.message);
		if (existing.isDisabled) setDisabled(db, 0, existing.id, false);
		clearAttempts(db, 'login', existing.email);
		console.log(`Password set for ${existing.displayName} (${existing.email}).`);
	} finally {
		db.$client.close();
	}
}

main().catch((err: unknown) => {
	console.error(err instanceof Error ? err.message : err);
	process.exit(1);
});
