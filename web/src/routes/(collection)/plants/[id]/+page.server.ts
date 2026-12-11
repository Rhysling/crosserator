import { error, fail, redirect } from '@sveltejs/kit';
import { backupNewPhotos, backupPendingInBackground } from '#lib/server/backup/index.ts';
import { getDb } from '#lib/server/db/index.ts';
import { formText, parseId } from '#lib/server/forms.ts';
import { photoRoot } from '#lib/server/photos/index.ts';
import { addPhotos, deletePhoto } from '#lib/server/photos/pictures.ts';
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
	},

	upload: async ({ request, locals, params }) => {
		const user = locals.user ?? error(401);
		const plantId = parseId(params.id) ?? error(404, 'Plant not found.');

		const files = (await request.formData())
			.getAll('photos')
			.filter((f): f is File => f instanceof File && f.size > 0);
		if (files.length === 0) {
			return fail(400, { upload: { added: 0, errors: ['Choose one or more photos.'] } });
		}

		const uploads = await Promise.all(
			files.map(async (f) => ({
				name: f.name || 'A file',
				bytes: Buffer.from(await f.arrayBuffer())
			}))
		);
		const result = await addPhotos(getDb(), photoRoot(), user.id, plantId, uploads);
		if (!result) error(404, 'Plant not found.');

		// Copy the new photos to the backup bucket now, then retry any earlier failures.
		await backupNewPhotos(result.added);
		void backupPendingInBackground();

		const upload = { added: result.added.length, errors: result.errors };
		return result.errors.length ? fail(400, { upload }) : { upload };
	},

	deletePhoto: async ({ request, locals, params }) => {
		const user = locals.user ?? error(401);
		const plantId = parseId(params.id) ?? error(404, 'Plant not found.');
		const pictureId = parseId(formText(await request.formData(), 'pictureId'));
		if (!pictureId || !deletePhoto(getDb(), user.id, pictureId, plantId)) {
			error(404, 'Photo not found.');
		}
		return { photoDeleted: true };
	}
};
