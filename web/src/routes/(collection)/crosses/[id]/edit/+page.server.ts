import { error, fail, redirect } from '@sveltejs/kit';
import {
	crossFormValues,
	deleteCross,
	readCrossForm,
	updateCross,
	validateCrossForm
} from '#lib/server/cross-edit.ts';
import { getDb } from '#lib/server/db/index.ts';
import { parseId } from '#lib/server/forms.ts';
import { getCrossForEdit, getNextCrossNumbers } from '#lib/server/queries/crosses.ts';
import { listPlantNamesForGenus } from '#lib/server/queries/plants.ts';
import type { Actions, PageServerLoad } from './$types';

function loadCross(userId: number, id: string) {
	const crossId = parseId(id) ?? error(404, 'Cross not found.');
	return getCrossForEdit(getDb(), userId, crossId) ?? error(404, 'Cross not found.');
}

export const load: PageServerLoad = ({ locals, params }) => {
	const user = locals.user ?? error(401);
	const db = getDb();
	const cross = loadCross(user.id, params.id);

	const pollenPlants = listPlantNamesForGenus(db, user.id, cross.genusId);
	if (!pollenPlants.some((p) => p.id === cross.pollenPlantId)) {
		// The current pollen parent was deleted or is in another genus; keep it choosable.
		const note = cross.pollenPlantIsDeleted ? ' (deleted)' : '';
		pollenPlants.unshift({ id: cross.pollenPlantId, name: cross.pollenPlantName + note });
	}

	return {
		cross,
		values: crossFormValues(cross),
		pollenPlants,
		nextNumbers: getNextCrossNumbers(db, user.id),
		currentYear: new Date().getFullYear()
	};
};

export const actions: Actions = {
	save: async ({ request, locals, params }) => {
		const user = locals.user ?? error(401);
		const db = getDb();
		const cross = loadCross(user.id, params.id);

		const result = validateCrossForm(
			db,
			user.id,
			readCrossForm(await request.formData()),
			cross.id,
			cross.pollenPlantId
		);
		if (!result.ok) return fail(400, { errors: result.errors, values: result.values });

		if (!updateCross(db, user.id, cross.id, result.input)) error(404, 'Cross not found.');
		redirect(303, `/plants/${cross.seedPlantId}`);
	},

	delete: ({ locals, params }) => {
		const user = locals.user ?? error(401);
		const cross = loadCross(user.id, params.id);
		if (!deleteCross(getDb(), user.id, cross.id)) error(404, 'Cross not found.');
		redirect(303, `/plants/${cross.seedPlantId}`);
	}
};
