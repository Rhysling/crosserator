// See https://svelte.dev/docs/kit/types#app.d.ts
import type { SessionUser } from '#lib/server/auth/sessions.ts';

declare global {
	namespace App {
		interface Locals {
			/** The logged-in user, or null on public pages. */
			user: SessionUser | null;
			/** The raw session cookie token, used to keep this session when changing a password. */
			sessionToken: string | null;
		}
		// interface Error {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
