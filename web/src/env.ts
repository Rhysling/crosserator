import { defineEnvVars } from '@sveltejs/kit/env';

// Server-side configuration, read through `$app/env/private` and validated at startup.
// Mailgun and Tigris variables are added in the phases that use them (see docs/migration-plan.md).
export const variables = defineEnvVars({
	DATA_DIR: {
		description: 'Directory holding the SQLite database and photo folders. /data on Fly.',
		schema: (value) => value || './data'
	}
});
