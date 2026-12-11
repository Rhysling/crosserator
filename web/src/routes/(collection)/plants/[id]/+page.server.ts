import { error, redirect } from '@sveltejs/kit';
import { getDb } from '#lib/server/db/index.ts';
import { parseId } from '#lib/server/forms.ts';
import { deletePlant } from '#lib/server/plant-edit.ts';
import { getCrossesForPollenPlant, getCrossesForSeedPlant } from '#lib/server/queries/crosses.ts';
import { getPlantDetail } from '#lib/server/queries/plants.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, params }) => {
	const user = locals.user ?? error(401);
	const plantId = parseId(params.id) ?? error(404, 'Plant not found.');
	const db = getDb();

	const plant = getPlantDetail(db, user.id, plantId);
	if (!plant || plant.isDeleted) error(404, 'Plant not found.');

	return {
		plant,
		seedCrosses: getCrossesForSeedPlant(db, user.id, plantId),
		pollenCrosses: getCrossesForPollenPlant(db, user.id, plantId)
	};
};

export const actions: Actions = {
	delete: ({ locals, params }) => {
		const user = locals.user ?? error(401);
		const plantId = parseId(params.id) ?? error(404, 'Plant not found.');
		if (!deletePlant(getDb(), user.id, plantId)) error(404, 'Plant not found.');
		redirect(303, '/');
	}
};
