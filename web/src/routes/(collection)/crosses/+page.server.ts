import { error } from '@sveltejs/kit';
import { crossYearOptions } from '#lib/cross-years.ts';
import { getDb } from '#lib/server/db/index.ts';
import { getCrossBriefsForYear } from '#lib/server/queries/crosses.ts';
import type { PageServerLoad } from './$types';

// All of one year's crosses by number (the old "Show all crosses by number" list).
export const load: PageServerLoad = ({ locals, url }) => {
	const user = locals.user ?? error(401);
	const currentYear = new Date().getFullYear();
	const param = url.searchParams.get('year');
	const year = param && /^\d{4}$/.test(param) ? Number(param) : currentYear;

	return {
		year,
		years: crossYearOptions(currentYear, year).filter((y) => y.id !== 0),
		crosses: getCrossBriefsForYear(getDb(), user.id, year)
	};
};
