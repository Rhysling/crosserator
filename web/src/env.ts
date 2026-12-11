import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

// Server-side configuration, read through `$app/env/private` and validated at startup.
// Tigris variables are added in Phase 5 (see docs/migration-plan.md).
export const variables = defineEnvVars({
	DATA_DIR: {
		description: 'Directory holding the SQLite database and photo folders. /data on Fly.',
		schema: (value) => value || './data'
	},
	MAILGUN_API_KEY: {
		description: 'Mailgun sending API key. When unset, emails are logged instead of sent.',
		schema: optional
	},
	MAILGUN_DOMAIN: {
		description: 'Mailgun sending domain (US region).',
		schema: (value) => value || 'mg.crosserator.com'
	},
	MAILGUN_FROM: {
		description: 'From address for app emails.',
		schema: (value) => value || 'Crosserator <noreply@mg.crosserator.com>'
	},
	MAIL_OUTBOX_DIR: {
		description: 'Tests only: write emails as JSON files to this folder instead of sending.',
		schema: optional
	}
});
