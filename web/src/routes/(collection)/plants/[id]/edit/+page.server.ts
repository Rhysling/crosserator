import { error, fail, redirect } from '@sveltejs/kit';
import { getDb } from '#lib/server/db/index.ts';
import { parseId } from '#lib/server/forms.ts';
import {
	plantFormValues,
	readPlantForm,
	updatePlant,
	validatePlantForm
} from '#lib/server/plant-edit.ts';
import { getPlantDetail } from '#lib/server/queries/plants.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, params }) => {
	const user = locals.user ?? error(401);
	const plantId = parseId(params.id) ?? error(404, 'Plant not found.');
	const plant = getPlantDetail(getDb(), user.id, plantId);
	if (!plant || plant.isDeleted) error(404, 'Plant not found.');

	return {
		plantId,
		plantName: plant.plantName,
		values: plantFormValues(plant),
		stamps: { createdAt: plant.createdAt, modifiedAt: plant.modifiedAt }
	};
};

export const actions: Actions = {
	default: async ({ request, locals, params }) => {
		const user = locals.user ?? error(401);
		const plantId = parseId(params.id) ?? error(404, 'Plant not found.');
		const db = getDb();

		const result = validatePlantForm(db, user.id, readPlantForm(await request.formData()), plantId);
		if (!result.ok) return fail(400, { errors: result.errors, values: result.values });

		if (!updatePlant(db, user.id, plantId, result.input)) error(404, 'Plant not found.');
		redirect(303, `/plants/${plantId}`);
	}
};
