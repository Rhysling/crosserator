import { error, fail } from '@sveltejs/kit';
import { formText } from '#lib/server/forms.ts';
import { getDb } from '#lib/server/db/index.ts';
import { createUser, listUsers, setDisabled, setPassword } from '#lib/server/users.ts';
import type { Actions, PageServerLoad } from './$types';

// Every user is an admin, so any logged-in user can use this page.

export const load: PageServerLoad = ({ locals }) => {
	const user = locals.user ?? error(401);
	return { users: listUsers(getDb()), currentUserId: user.id };
};

const userIdFrom = (form: FormData) => Number(formText(form, 'userId'));

export const actions: Actions = {
	create: async ({ request }) => {
		const form = await request.formData();
		const email = formText(form, 'email');
		const displayName = formText(form, 'displayName');
		const password = formText(form, 'password');

		const result = await createUser(getDb(), { email, displayName, password });
		if (!result.ok) {
			return fail(400, { action: 'create', message: result.message, email, displayName });
		}
		return { action: 'create', success: `Added ${displayName.trim()}.` };
	},

	setPassword: async ({ request, locals }) => {
		const form = await request.formData();
		const userId = userIdFrom(form);
		const password = formText(form, 'password');

		// Setting your own password here keeps you logged in, like the account page does.
		const keep = userId === locals.user?.id ? (locals.sessionToken ?? undefined) : undefined;
		const result = await setPassword(getDb(), userId, password, keep);
		if (!result.ok) return fail(400, { action: 'setPassword', userId, message: result.message });
		return { action: 'setPassword', userId, success: 'Password set.' };
	},

	disable: async ({ request, locals }) => {
		const actor = locals.user ?? error(401);
		const userId = userIdFrom(await request.formData());
		const result = setDisabled(getDb(), actor.id, userId, true);
		if (!result.ok) return fail(400, { action: 'disable', userId, message: result.message });
		return { action: 'disable', userId, success: 'User disabled.' };
	},

	enable: async ({ request, locals }) => {
		const actor = locals.user ?? error(401);
		const userId = userIdFrom(await request.formData());
		const result = setDisabled(getDb(), actor.id, userId, false);
		if (!result.ok) return fail(400, { action: 'enable', userId, message: result.message });
		return { action: 'enable', userId, success: 'User enabled.' };
	}
};
