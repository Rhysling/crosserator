/** A text field from submitted form data ('' if missing or if it's a file). */
export function formText(form: FormData, name: string): string {
	const value = form.get(name);
	return typeof value === 'string' ? value : '';
}

/** A positive integer id from a route parameter or query string, or null. */
export function parseId(value: string | null | undefined): number | null {
	if (!value || !/^\d{1,9}$/.test(value)) return null;
	const id = Number(value);
	return id > 0 ? id : null;
}
