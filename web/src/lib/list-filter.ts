// The plant list filter. It lives in the URL query string of `/` so filtered views can be
// bookmarked, and the last one used is remembered in a cookie.

import { GENERA, PLANT_STATUS, isGenusId, isPlantStatusId } from './lookups.ts';

export interface ListFilter {
	genusId: number;
	/** Plant name prefix. */
	name: string;
	/** 0 = all statuses. */
	status: number;
	includeFailed: boolean;
}

export const DEFAULT_FILTER: ListFilter = {
	genusId: GENERA[0].id,
	name: '',
	status: PLANT_STATUS.Live,
	includeFailed: true
};

/** Reads a filter from query parameters, falling back to the defaults for anything invalid. */
export function parseListFilter(params: URLSearchParams): ListFilter {
	const genusId = Number(params.get('genus'));
	const status = params.has('status') ? Number(params.get('status')) : DEFAULT_FILTER.status;
	return {
		genusId: isGenusId(genusId) ? genusId : DEFAULT_FILTER.genusId,
		name: (params.get('name') ?? '').trim().slice(0, 200),
		status: status === 0 || isPlantStatusId(status) ? status : DEFAULT_FILTER.status,
		includeFailed: params.get('failed') !== '0'
	};
}

export function listFilterParams(filter: ListFilter): URLSearchParams {
	const params = new URLSearchParams({ genus: String(filter.genusId) });
	if (filter.name) params.set('name', filter.name);
	params.set('status', String(filter.status));
	if (!filter.includeFailed) params.set('failed', '0');
	return params;
}

/** Name of the cookie that remembers the last filter (its query string). */
export const LIST_FILTER_COOKIE = 'list_filter';
