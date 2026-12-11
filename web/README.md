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
