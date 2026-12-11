import { redirect } from '@sveltejs/kit';
import { deleteSessionCookie } from '#lib/server/auth/cookies.ts';
import { invalidateSession } from '#lib/server/auth/sessions.ts';
import { getDb } from '#lib/server/db/index.ts';
import type { Actions, PageServerLoad } from './$types';

// Logging out is a POST (the form in the header); visiting /logout just goes home.
export const load: PageServerLoad = () => redirect(303, '/');

export const actions: Actions = {
	default: ({ locals, cookies }) => {
		if (locals.sessionToken) invalidateSession(getDb(), locals.sessionToken);
		deleteSessionCookie(cookies);
		redirect(303, '/login');
	}
};
