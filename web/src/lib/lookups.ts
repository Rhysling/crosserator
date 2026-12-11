// Fixed lookup lists. These replace the GeneraEnum, PlantFormEnum and PlantStatusEnum tables;
// ids match the old database so imported rows need no conversion.

export interface LookupItem {
	id: number;
	name: string;
}

export const GENERA = [
	{ id: 1, name: 'Hellebore' },
	{ id: 2, name: 'Cyclamen' },
	{ id: 3, name: 'Lilium' },
	{ id: 4, name: 'Primula' },
	{ id: 5, name: 'misc' },
	{ id: 6, name: 'Trillium' },
	{ id: 7, name: 'Hepatica' },
	{ id: 8, name: 'Iris' }
] as const satisfies readonly LookupItem[];

export const PLANT_FORMS = [
	{ id: 0, name: 'Undetermined' },
	{ id: 1, name: 'Double' },
	{ id: 2, name: 'Semi-double' },
	{ id: 3, name: 'Single' },
	{ id: 99, name: 'Other' }
] as const satisfies readonly LookupItem[];

export const PLANT_STATUSES = [
	{ id: 1, name: 'Live' },
	{ id: 2, name: 'Sold' },
	{ id: 3, name: 'Dead' },
	{ id: 4, name: 'Planted' }
] as const satisfies readonly LookupItem[];

export const PLANT_STATUS = { Live: 1, Sold: 2, Dead: 3, Planted: 4 } as const;

function nameOf(list: readonly LookupItem[], id: number): string {
	return list.find((item) => item.id === id)?.name ?? `Unknown (${id})`;
}

export const genusName = (id: number) => nameOf(GENERA, id);
export const plantFormName = (id: number) => nameOf(PLANT_FORMS, id);
export const plantStatusName = (id: number) => nameOf(PLANT_STATUSES, id);

export const isGenusId = (id: number) => GENERA.some((g) => g.id === id);
export const isPlantFormId = (id: number) => PLANT_FORMS.some((f) => f.id === id);
export const isPlantStatusId = (id: number) => PLANT_STATUSES.some((s) => s.id === id);
