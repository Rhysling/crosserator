import { error, fail } from '@sveltejs/kit';
import { formText } from '#lib/server/forms.ts';
import { verifyPassword } from '#lib/server/auth/password.ts';
import { getDb } from '#lib/server/db/index.ts';
import { getCrossStats, getSeedPlantStats } from '#lib/server/queries/stats.ts';
import { getUser, setPassword, updateProfile } from '#lib/server/users.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	const user = locals.user ?? error(401);
	const db = getDb();
	return {
		profile: { email: user.email, displayName: user.displayName },
		seedPlantStats: getSeedPlantStats(db, user.id),
		crossStats: getCrossStats(db, user.id)
	};
};

export const actions: Actions = {
	profile: async ({ request, locals }) => {
		const user = locals.user ?? error(401);
		const form = await request.formData();
		const email = formText(form, 'email');
		const displayName = formText(form, 'displayName');

		const result = updateProfile(getDb(), user.id, { email, displayName });
		if (!result.ok) return fail(400, { action: 'profile', message: result.message });
		return { action: 'profile', success: 'Your details were saved.' };
	},

	password: async ({ request, locals }) => {
		const user = locals.user ?? error(401);
		const form = await request.formData();
		const current = formText(form, 'current');
		const password = formText(form, 'password');
		const confirm = formText(form, 'confirm');

		const db = getDb();
		const existing = getUser(db, user.id);
		if (!(await verifyPassword(existing?.passwordHash, current))) {
			return fail(400, { action: 'password', message: 'Your current password is incorrect.' });
		}
		if (password !== confirm) {
			return fail(400, { action: 'password', message: "The new passwords don't match." });
		}

		// Other devices are logged out; this session stays logged in.
		const result = await setPassword(db, user.id, password, locals.sessionToken ?? undefined);
		if (!result.ok) return fail(400, { action: 'password', message: result.message });
		return { action: 'password', success: 'Your password was changed.' };
	}
};
