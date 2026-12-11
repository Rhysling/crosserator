import { fail, redirect } from '@sveltejs/kit';
import { formText } from '#lib/server/forms.ts';
import { safeRedirectPath, setSessionCookie } from '#lib/server/auth/cookies.ts';
import { login } from '#lib/server/auth/login.ts';
import { createSession, deleteExpiredSessions } from '#lib/server/auth/sessions.ts';
import { getDb } from '#lib/server/db/index.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) redirect(303, safeRedirectPath(url.searchParams.get('redirectTo')));
	return { passwordReset: url.searchParams.has('reset') };
};

export const actions: Actions = {
	default: async ({ request, cookies, url }) => {
		const form = await request.formData();
		const email = formText(form, 'email').trim();
		const password = formText(form, 'password');

		if (!email || !password) {
			return fail(400, { email, message: 'Enter your email and password.' });
		}

		const db = getDb();
		const result = await login(db, email, password);
		if (!result.ok) return fail(400, { email, message: result.message });

		deleteExpiredSessions(db);
		const session = createSession(db, result.userId);
		setSessionCookie(cookies, session.token, session.expiresAt);
		redirect(303, safeRedirectPath(url.searchParams.get('redirectTo')));
	}
};
