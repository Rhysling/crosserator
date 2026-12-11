import { DATA_DIR } from '$app/env/private';
import path from 'node:path';

/** The app's photo folder, <DATA_DIR>/photos. */
export function photoRoot(): string {
	return path.join(DATA_DIR, 'photos');
}
