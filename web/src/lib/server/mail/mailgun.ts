import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

export interface Email {
	to: string;
	subject: string;
	text: string;
}

export interface MailConfig {
	/** Mailgun API key. Without it (and without outboxDir), emails are only logged. */
	apiKey?: string;
	/** Sending domain, e.g. mg.crosserator.com. */
	domain: string;
	from: string;
	/** Tests: write each email as a JSON file here instead of sending it. */
	outboxDir?: string;
}

/** Mailgun US region API. */
const MAILGUN_API = 'https://api.mailgun.net/v3';

export async function sendEmail(
	config: MailConfig,
	email: Email,
	fetchFn: typeof fetch = fetch
): Promise<void> {
	if (config.outboxDir) {
		fs.mkdirSync(config.outboxDir, { recursive: true });
		const file = `${Date.now()}-${randomBytes(4).toString('hex')}.json`;
		fs.writeFileSync(path.join(config.outboxDir, file), JSON.stringify({ ...email }, null, 2));
		return;
	}

	if (!config.apiKey) {
		console.warn(`[mail] MAILGUN_API_KEY is not set; not sending:\n${JSON.stringify(email)}`);
		return;
	}

	const response = await fetchFn(`${MAILGUN_API}/${config.domain}/messages`, {
		method: 'POST',
		headers: {
			authorization: 'Basic ' + Buffer.from(`api:${config.apiKey}`).toString('base64')
		},
		body: new URLSearchParams({
			from: config.from,
			to: email.to,
			subject: email.subject,
			text: email.text
		})
	});

	if (!response.ok) {
		throw new Error(`Mailgun returned ${response.status}: ${await response.text()}`);
	}
}

export function passwordResetEmail(to: string, displayName: string, link: string): Email {
	return {
		to,
		subject: 'Reset your Crosserator password',
		text: [
			`Hi ${displayName},`,
			'',
			'Someone (hopefully you) asked to reset the password for your Crosserator account.',
			'Open this link within 1 hour to choose a new password:',
			'',
			link,
			'',
			"If you didn't ask for this, you can ignore this email; your password won't change."
		].join('\n')
	};
}
