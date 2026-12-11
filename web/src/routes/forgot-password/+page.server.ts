import { fail } from '@sveltejs/kit';
import { formText } from '#lib/server/forms.ts';
import { createPasswordReset } from '#lib/server/auth/resets.ts';
import { isLimited, recordAttempt } from '#lib/server/auth/throttle.ts';
import { getDb } from '#lib/server/db/index.ts';
import { passwordResetEmail, sendEmail } from '#lib/server/mail/index.ts';
import { emailProblem, findUserByEmail } from '#lib/server/users.ts';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, url }) => {
		const form = await request.formData();
		const email = formText(form, 'email').trim();

		const problem = emailProblem(email);
		if (problem) return fail(400, { email, message: problem });

		// The response is the same whether or not the address belongs to a user.
		const db = getDb();
		if (!isLimited(db, 'reset', email)) {
			recordAttempt(db, 'reset', email);
			const user = findUserByEmail(db, email);
			if (user && !user.isDisabled) {
				const token = createPasswordReset(db, user.id);
				const link = new URL(`/reset-password/${token}`, url.origin).href;
				try {
					await sendEmail(passwordResetEmail(user.email, user.displayName, link));
				} catch (err) {
					console.error('[forgot-password] sending failed', err);
					return fail(500, { email, message: "The email couldn't be sent. Try again later." });
				}
			}
		}

		return { sent: true, email };
	}
};
