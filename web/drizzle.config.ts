import { defineConfig } from 'drizzle-kit';

// `npm run db:generate` writes a new SQL migration to ./drizzle after a schema change.
// Migrations are applied automatically when the app (or a script) opens the database.
export default defineConfig({
	dialect: 'sqlite',
	schema: './src/lib/server/db/schema.ts',
	out: './drizzle'
});
