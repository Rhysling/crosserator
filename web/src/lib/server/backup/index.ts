import { AWS_ENDPOINT_URL_S3, AWS_REGION, BACKUP_DIR, BUCKET_NAME } from '$app/env/private';
import { getDb } from '../db/index.ts';
import { photoRoot } from '../photos/index.ts';
import { backupPhotos, type BackupSummary } from './photos.ts';
import { backupTargetFrom, type BackupTarget } from './target.ts';

// Photo backups for the running app. Each upload is copied straight away; anything that
// failed earlier is retried after the next upload and when the app starts.

let target: BackupTarget | null | undefined;

function getTarget(): BackupTarget | null {
	if (target === undefined) {
		target = backupTargetFrom({ BUCKET_NAME, AWS_ENDPOINT_URL_S3, AWS_REGION, BACKUP_DIR });
		if (!target) console.warn('Photo backups are off: BUCKET_NAME is not set.');
	}
	return target;
}

function log(what: string, summary: BackupSummary) {
	if (summary.failed) {
		console.error(`Photo backup (${what}): ${summary.failed} failed; first: ${summary.firstError}`);
	} else if (summary.backedUp) {
		console.log(`Photo backup (${what}): ${summary.backedUp} copied.`);
	}
}

/** Backs up new photos. Never throws: a failure leaves them to be retried later. */
export async function backupNewPhotos(pictureIds: number[]): Promise<void> {
	const t = getTarget();
	if (!t || pictureIds.length === 0) return;
	log('upload', await backupPhotos(getDb(), photoRoot(), t, pictureIds));
}

let sweep: Promise<void> | null = null;

/** Starts backing up every photo not yet backed up, unless that is already running. */
export function backupPendingInBackground(): Promise<void> {
	const t = getTarget();
	if (!t) return Promise.resolve();
	sweep ??= backupPhotos(getDb(), photoRoot(), t)
		.then((summary) => log('retry', summary))
		.catch((e) => console.error('Photo backup (retry) failed:', e))
		.finally(() => (sweep = null));
	return sweep;
}
