import { error } from '@sveltejs/kit';
import { getDb } from '#lib/server/db/index.ts';
import { getSeedList } from '#lib/server/queries/crosses.ts';
import { LIST_FILTER_COOKIE, listFilterParams, parseListFilter } from '#lib/list-filter.ts';
import type { LayoutServerLoad } from './$types';

const YEAR = 365 * 24 * 60 * 60;

// The plant list sits beside every page in this group. Its filter comes from the query string
// on `/`, and is remembered in a cookie so it survives moving to other pages.
export const load: LayoutServerLoad = ({ locals, url, cookies }) => {
	const user = locals.user ?? error(401);

	let filter;
	if (url.pathname === '/' && url.search) {
		filter = parseListFilter(url.searchParams);
		cookies.set(LIST_FILTER_COOKIE, listFilterParams(filter).toString(), {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: YEAR
		});
	} else {
		filter = parseListFilter(new URLSearchParams(cookies.get(LIST_FILTER_COOKIE) ?? ''));
	}

	const list = getSeedList(getDb(), user.id, {
		genusId: filter.genusId,
		plantNameLike: filter.name,
		status: filter.status,
		includeFailed: filter.includeFailed
	});

	return { filter, ...list };
};
