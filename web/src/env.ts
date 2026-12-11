import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

// Server-side configuration, read through `$app/env/private` and validated at startup.
export const variables = defineEnvVars({
	DATA_DIR: {
		description: 'Directory holding the SQLite database and photo folders. /data on Fly.',
		schema: (value) => value || './data'
	},
	CANONICAL_HOST: {
		description:
			"The site's one hostname (crosserator.com after cutover). Requests for any other host are redirected to it. Unset: no redirects.",
		schema: optional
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
	BUCKET_NAME: {
		description:
			'Tigris bucket for photo backups (set by `fly storage create`, with AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY). When unset, photos are not backed up.',
		schema: optional
	},
	AWS_ENDPOINT_URL_S3: {
		description: 'S3 endpoint for the backup bucket.',
		schema: (value) => value || 'https://fly.storage.tigris.dev'
	},
	AWS_REGION: {
		description: 'Region for the backup bucket; Tigris uses "auto".',
		schema: (value) => value || 'auto'
	},
	BACKUP_DIR: {
		description: 'Tests and local runs: back photos up to this folder instead of a bucket.',
		schema: optional
	},
	MAIL_OUTBOX_DIR: {
		description: 'Tests only: write emails as JSON files to this folder instead of sending.',
		schema: optional
	}
});
