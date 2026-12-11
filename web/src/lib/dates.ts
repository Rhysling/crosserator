// Date helpers shared by server and browser.
// Calendar dates are stored as 'YYYY-MM-DD'. The old database had no nulls for dates, so
// "no date" was stored as 1900-01-01; anything before 1910 is treated as empty, as before.

export const EMPTY_DATE = '1900-01-01';
const EARLIEST_REAL_DATE = '1910-01-01';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isEmptyDate(value: string | null | undefined): boolean {
	return !value || value < EARLIEST_REAL_DATE;
}

/** The value for an `<input type="date">`: '' for empty dates. */
export function dateInputValue(value: string | null | undefined): string {
	return isEmptyDate(value) ? '' : value!.slice(0, 10);
}

/** Formats 'YYYY-MM-DD' (or a timestamp) as M/D/YYYY, the format the old app used. */
export function formatDate(value: string | null | undefined): string {
	if (isEmptyDate(value)) return '';
	const match = ISO_DATE.exec(value!.slice(0, 10));
	if (!match) return value!;
	const [, y, m, d] = match;
	return `${Number(m)}/${Number(d)}/${y}`;
}

/**
 * Checks a date from an `<input type="date">`. Returns the stored value
 * (EMPTY_DATE when blank) or null if it isn't a real date.
 */
export function parseDateInput(value: string): string | null {
	const text = value.trim();
	if (!text) return EMPTY_DATE;
	const match = ISO_DATE.exec(text);
	if (!match) return null;
	const [y, m, d] = match.slice(1).map(Number);
	const date = new Date(Date.UTC(y, m - 1, d));
	if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
		return null;
	}
	if (text < EARLIEST_REAL_DATE || y > 2200) return null;
	return text;
}
