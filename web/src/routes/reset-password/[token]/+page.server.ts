import { fail, redirect } from '@sveltejs/kit';
import { formText } from '#lib/server/forms.ts';
import { consumePasswordReset, findValidReset } from '#lib/server/auth/resets.ts';
import { passwordProblem } from '#lib/server/auth/password.ts';
import { clearAttempts } from '#lib/server/auth/throttle.ts';
import { getDb } from '#lib/server/db/index.ts';
import { getUser, setPassword } from '#lib/server/users.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	return { valid: findValidReset(getDb(), params.token) !== null };
};

export const actions: Actions = {
	default: async ({ request, params }) => {
		const form = await request.formData();
		const password = formText(form, 'password');
		const confirm = formText(form, 'confirm');

		const problem =
			passwordProblem(password) ?? (password !== confirm ? "The passwords don't match." : null);
		if (problem) return fail(400, { message: problem });

		const db = getDb();
		const userId = consumePasswordReset(db, params.token);
		if (userId === null) {
			return fail(400, { message: 'This link has expired or was already used.' });
		}

		// Logs the user out everywhere; they log in again with the new password.
		const result = await setPassword(db, userId, password);
		if (!result.ok) return fail(400, { message: result.message });

		const user = getUser(db, userId);
		if (user) clearAttempts(db, 'login', user.email);
		redirect(303, '/login?reset=1');
	}
};
