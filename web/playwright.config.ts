import { defineConfig } from '@playwright/test';
import { E2E_BACKUP_DIR, E2E_DATA_DIR, E2E_OUTBOX_DIR } from './tests/e2e-users.ts';

export default defineConfig({
	testDir: 'tests',
	testMatch: '**/*.e2e.{ts,js}',
	// The tests share one database, so run them one at a time.
	workers: 1,
	forbidOnly: !!process.env.CI,
	// One retry on CI; a test that only passes on retry is reported as flaky.
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
	use: { baseURL: 'http://localhost:4173' },
	webServer: {
		// A fresh database with test users each run (see scripts/seed-e2e.ts).
		command: 'node scripts/seed-e2e.ts && npm run build && npm run preview',
		port: 4173,
		reuseExistingServer: false,
		env: { DATA_DIR: E2E_DATA_DIR, MAIL_OUTBOX_DIR: E2E_OUTBOX_DIR, BACKUP_DIR: E2E_BACKUP_DIR }
	}
});
