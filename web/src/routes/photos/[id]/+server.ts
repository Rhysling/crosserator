import { error } from '@sveltejs/kit';
import { servePhoto } from '#lib/server/photos/serve.ts';
import type { RequestHandler } from './$types';

/** The original file. `?download` saves it instead of showing it. */
export const GET: RequestHandler = ({ locals, params, url }) => {
	const user = locals.user ?? error(401);
	return servePhoto(user.id, params.id, ['original'], url.searchParams.has('download'));
};
