# Crosserator web app

SvelteKit 3 + SQLite replacement for the ASP.NET Crosserator app. See [../docs/migration-plan.md](../docs/migration-plan.md) for the full plan.

## Requirements

- Node 22.17 or later (24 recommended)

## Setup

```sh
npm install
npm run test:e2e:install   # one-time: downloads the Playwright browser
cp .env.example .env       # then edit as needed
```

## Commands

| Command                             | What it does                                         |
| ----------------------------------- | ---------------------------------------------------- |
| `npm run dev`                       | Dev server at http://localhost:5173                  |
| `npm run build` / `npm run preview` | Production build and local preview (port 4173)       |
| `npm run check`                     | Svelte and TypeScript type check                     |
| `npm run lint` / `npm run format`   | Prettier + ESLint check / auto-format                |
| `npm run test:unit`                 | Vitest (watch mode; add `-- --run` for a single run) |
| `npm run test:e2e`                  | Playwright against a production build                |
| `npm test`                          | Unit tests once, then end-to-end tests               |

## SvelteKit 3 notes

- Configuration lives in `vite.config.ts`; there is no `svelte.config.js`.
- Import from `src/lib` with `#lib/...` (`$lib` is deprecated).
- Environment variables are declared in `src/env.ts` with `defineEnvVars` and read from `$app/env/private` (`$env/*` modules are deprecated). They are validated when the app starts.
- adapter-node still reads `ORIGIN`, `PORT` and `BODY_SIZE_LIMIT` (default 512K) from the environment.

## Database

SQLite at `DATA_DIR/crosserator.db`, accessed with Drizzle ORM over better-sqlite3. The schema is in `src/lib/server/db/schema.ts`; after changing it, run `npm run db:generate` to write a migration to `drizzle/`. Migrations are applied automatically when the database is opened.

Read queries (ports of the old SQL Server views) are in `src/lib/server/queries/`. Every query takes the logged-in user's id and returns only that user's rows.

## Importing data from SQL Server

Run on Windows, against a SQL Server you can reach with Windows authentication. For production, first restore the Azure `.bacpac` into local SQL Server.

```sh
npm run db:export -- -Database CrosseratorDb      # 1. SQL Server -> data/export/*.json
npm run db:import -- --photos ../Crosserator/PlantPics --force
                                                  # 2. JSON -> data/crosserator.db + data/photos/
npm run db:verify                                 # 3. compare new queries with the old views
```

The import keeps all ids (including soft-deleted rows) and leaves passwords empty; they are set with a script in Phase 2.

## Logins

Email + password (Argon2id). Sessions are 30-day cookies whose tokens are stored only as SHA-256 hashes; every page except `/login`, `/forgot-password`, `/reset-password/*` and `/healthz` requires a session (`src/hooks.server.ts`). All users are admins and can add, disable and set passwords for any user at `/admin/users`.

Set a password (or create a user) from the command line:

```sh
npm run user:set-password -- --email someone@example.com             # prompts for the password
npm run user:set-password -- --email new@example.com --create --name "New Person"
```

Without `MAILGUN_API_KEY`, password reset emails are printed to the server log instead of sent.
