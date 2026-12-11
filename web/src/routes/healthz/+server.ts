import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

// Used by the Fly health check. Must not require login.
export const GET: RequestHandler = () => {
	return json({ status: 'ok' }, { headers: { 'cache-control': 'no-store' } });
};
