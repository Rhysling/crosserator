import { PLANT_STATUS } from './lookups.ts';

/** Text color for a plant name by status, like the old app's text-sold / text-failed / text-planted. */
export function plantStatusClass(statusId: number): string {
	switch (statusId) {
		case PLANT_STATUS.Sold:
			return 'text-amber-700';
		case PLANT_STATUS.Dead:
			return 'text-red-700 line-through decoration-red-300';
		case PLANT_STATUS.Planted:
			return 'text-indigo-700';
		default:
			return '';
	}
}
