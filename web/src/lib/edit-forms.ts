// Form field definitions shared by the edit pages and the server-side validation.

export const MAX_TEXT = 255;
export const MAX_NOTES = 2000;
export const MIN_NAME = 2;
export const MAX_NAME = 200;

/** The plant's free-text fields, in the order they appear on the page. */
export const PLANT_TEXT_FIELDS = [
	{ name: 'origin', label: 'Origin' },
	{ name: 'photo', label: 'Photo' },
	{ name: 'sepals', label: 'Sepals' },
	{ name: 'reverse', label: 'Reverse' },
	{ name: 'nectaries', label: 'Nectaries' },
	{ name: 'other', label: 'Other' },
	{ name: 'formNote', label: 'Form note' },
	{ name: 'foliage', label: 'Foliage' },
	{ name: 'notes', label: 'Notes' },
	{ name: 'acquiredFrom', label: 'Acquired from' }
] as const;

export type PlantTextField = (typeof PLANT_TEXT_FIELDS)[number]['name'];

export const maxLengthOf = (field: PlantTextField) => (field === 'notes' ? MAX_NOTES : MAX_TEXT);

/** The plant form's values as typed (also used to refill the form after an error). */
export type PlantFormValues = Record<'plantName' | 'acquiredDate' | PlantTextField, string> & {
	genusId: number;
	formId: number;
	plantStatusId: number;
};

/** The cross form's values as typed. */
export interface CrossFormValues {
	pollenPlantId: number;
	crossNumberYear: number;
	crossNumber: string;
	crossDate: string;
	threadColor: string;
	crossNotes: string;
	outcomeNotes: string;
	isFailed: boolean;
}
