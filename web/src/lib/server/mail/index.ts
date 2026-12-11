import { MAIL_OUTBOX_DIR, MAILGUN_API_KEY, MAILGUN_DOMAIN, MAILGUN_FROM } from '$app/env/private';
import { sendEmail as send, type Email } from './mailgun.ts';

export { passwordResetEmail } from './mailgun.ts';

export function sendEmail(email: Email): Promise<void> {
	return send(
		{
			apiKey: MAILGUN_API_KEY,
			domain: MAILGUN_DOMAIN,
			from: MAILGUN_FROM,
			outboxDir: MAIL_OUTBOX_DIR
		},
		email
	);
}
