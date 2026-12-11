import { error, fail, redirect } from '@sveltejs/kit';
import { getDb } from '#lib/server/db/index.ts';
import {
	createPlant,
	newPlantFormValues,
	readPlantForm,
	validatePlantForm
} from '#lib/server/plant-edit.ts';
import { GENERA, isGenusId } from '#lib/lookups.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => {
	const genusId = Number(url.searchParams.get('genus'));
	return { values: newPlantFormValues(isGenusId(genusId) ? genusId : GENERA[0].id) };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const user = locals.user ?? error(401);
		const db = getDb();
		const result = validatePlantForm(db, user.id, readPlantForm(await request.formData()));
		if (!result.ok) return fail(400, { errors: result.errors, values: result.values });

		const id = createPlant(db, user.id, result.input);
		redirect(303, `/plants/${id}`);
	}
};
