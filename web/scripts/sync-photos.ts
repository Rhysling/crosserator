/**
 * Photo backup reconcile against the Tigris bucket (or a folder, with BACKUP_DIR).
 *
 *   npm run photos:sync                  copy every photo file the bucket lacks, mark photos
 *                                        as backed up (also the first push of imported photos)
 *   npm run photos:sync -- --restore     download every photo file missing on disk
 *   npm run photos:sync -- --dry-run     report only
 *
 * Options: --db data/crosserator.db (the photo folder is "photos" beside it).
 * Reads BUCKET_NAME, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3 and
 * AWS_REGION (as set by `fly storage create`) from the environment or .env.
 * On Fly: fly ssh console -C "node scripts/sync-photos.ts --db /data/crosserator.db"
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { restorePhotoFiles, syncPhotos } from '../src/lib/server/backup/photos.ts';
import { backupTargetFrom } from '../src/lib/server/backup/target.ts';
import { openDb } from '../src/lib/server/db/open.ts';

if (fs.existsSync('.env')) process.loadEnvFile('.env');

const { values: args } = parseArgs({
	options: {
		db: { type: 'string', default: 'data/crosserator.db' },
		restore: { type: 'boolean', default: false },
		'dry-run': { type: 'boolean', default: false }
	}
});

const target = backupTargetFrom(process.env);
if (!target) {
	console.error('Set BUCKET_NAME (and the AWS_* variables) or BACKUP_DIR.');
	process.exit(1);
}

const dryRun = args['dry-run'];
const root = path.join(path.dirname(args.db), 'photos');
const note = dryRun ? ' (dry run: nothing changed)' : '';

if (args.restore) {
	const restored = await restorePhotoFiles(root, target, { dryRun });
	console.log(`Restored ${restored} photo files from ${target.name} to ${root}${note}.`);
} else {
	const db = openDb(args.db);
	const report = await syncPhotos(db, root, target, { dryRun });
	db.$client.close();
	console.log(`Synced ${root} to ${target.name}${note}:`);
	console.log(`  files copied:              ${report.uploaded}`);
	console.log(`  photos marked backed up:   ${report.marked}`);
	console.log(`  files only in the backup:  ${report.remoteOnly.length}`);
	if (report.remoteOnly.length) console.log('  (fetch them with --restore)');
}
