import { error, fail, redirect } from '@sveltejs/kit';
import { nextCrossNumber } from '#lib/cross-years.ts';
import {
	createCross,
	newCrossFormValues,
	readCrossForm,
	validateCrossForm
} from '#lib/server/cross-edit.ts';
import { getDb } from '#lib/server/db/index.ts';
import { parseId } from '#lib/server/forms.ts';
import { getNextCrossNumbers } from '#lib/server/queries/crosses.ts';
import { getPlantDetail, listPlantNamesForGenus } from '#lib/server/queries/plants.ts';
import type { Actions, PageServerLoad } from './$types';

function loadSeedPlant(userId: number, url: URL) {
	const seedId = parseId(url.searchParams.get('seed')) ?? error(404, 'Seed plant not found.');
	const seed = getPlantDetail(getDb(), userId, seedId);
	if (!seed || seed.isDeleted) error(404, 'Seed plant not found.');
	return seed;
}

export const load: PageServerLoad = ({ locals, url }) => {
	const user = locals.user ?? error(401);
	const db = getDb();
	const seed = loadSeedPlant(user.id, url);
	const currentYear = new Date().getFullYear();
	const nextNumbers = getNextCrossNumbers(db, user.id);

	return {
		seed: { id: seed.id, plantName: seed.plantName },
		values: newCrossFormValues(currentYear, nextCrossNumber(nextNumbers, currentYear)),
		pollenPlants: listPlantNamesForGenus(db, user.id, seed.genusId),
		nextNumbers,
		currentYear
	};
};

export const actions: Actions = {
	save: async ({ request, locals, url }) => {
		const user = locals.user ?? error(401);
		const db = getDb();
		const seed = loadSeedPlant(user.id, url);

		const result = validateCrossForm(db, user.id, readCrossForm(await request.formData()));
		if (!result.ok) return fail(400, { errors: result.errors, values: result.values });

		if (createCross(db, user.id, seed.id, result.input) === null)
			error(404, 'Seed plant not found.');
		redirect(303, `/plants/${seed.id}`);
	}
};
