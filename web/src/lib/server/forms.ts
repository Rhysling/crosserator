/** A text field from submitted form data ('' if missing or if it's a file). */
export function formText(form: FormData, name: string): string {
	const value = form.get(name);
	return typeof value === 'string' ? value : '';
}
