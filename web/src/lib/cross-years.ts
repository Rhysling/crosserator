// Cross numbers are "year-number" pairs. Year 0 ("No year") holds the old crosses that were
// never numbered; all of those were imported with number 0, so numbers are only kept unique
// within real years.

export const FIRST_CROSS_YEAR = 2010;
export const NO_YEAR = 0;

/** Years for the pick-list, newest first, then "No year". Includes `extra` if it's outside the range. */
export function crossYearOptions(
	currentYear: number,
	extra?: number
): { id: number; name: string }[] {
	const years = new Set<number>();
	for (let y = currentYear; y >= FIRST_CROSS_YEAR; y--) years.add(y);
	if (extra && extra !== NO_YEAR) years.add(extra);
	return [
		...[...years].sort((a, b) => b - a).map((y) => ({ id: y, name: String(y) })),
		{ id: NO_YEAR, name: 'No year' }
	];
}

export function crossLabel(year: number, crossNumber: number): string {
	if (year !== NO_YEAR) return `${year}-${crossNumber}`;
	return crossNumber ? `#${crossNumber}` : '—';
}

/** The next number for a year, from getNextCrossNumbers' result. "No year" crosses use 0. */
export function nextCrossNumber(nextNumbers: Record<number, number>, year: number): number {
	if (year === NO_YEAR) return 0;
	return nextNumbers[year] ?? 1;
}
