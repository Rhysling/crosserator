import { error } from '@sveltejs/kit';
import { servePhoto } from '#lib/server/photos/serve.ts';
import type { RequestHandler } from './$types';

/** The display-size copy; imported photos have none, and their original is small enough. */
export const GET: RequestHandler = ({ locals, params }) => {
	const user = locals.user ?? error(401);
	return servePhoto(user.id, params.id, ['display', 'original']);
};
