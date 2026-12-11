# Crosserator backups and restore

How Crosserator's data is backed up, and how to get it back. The app runs on one Fly.io machine. The database and photos live on its volume, mounted at `/data`.

> **Status:** tried on the test site (`crosserator.fly.dev`) on 2026-12-11. These worked:
> - the import
> - restoring the latest backup
> - a point-in-time restore
> - the restore dry run
> - the photo sync
>
> Steps marked *(not yet tried)* haven't been run.

**From Git Bash on Windows,** run `export MSYS_NO_PATHCONV=1` first. Otherwise Git Bash rewrites remote paths such as `/data/IMPORT.db` into Windows paths (`C:/Program Files/Git/data/...`). PowerShell and cmd don't have this problem.

## What is backed up

| What | Where it lives | Backup | How current |
|---|---|---|---|
| Database | `/data/crosserator.db` | Litestream copies it continuously to the Tigris bucket, under the folder named by the `DB_REPLICA_PATH` secret (default `db`) | About 1 second behind. On a clean stop, Litestream syncs the last changes first. |
| Photos | `/data/photos/pics`, `thumbs`, `display` | The app copies each photo to the bucket under `photos/` right after upload | Immediate. A failed copy is retried after the next upload and when the app starts. |
| Whole volume | `/data` | Fly volume snapshots | Daily, kept 5 days |

The bucket uses the same file names as the volume, e.g. `photos/pics/123.jpg` and `photos/thumbs/thm_123.jpg`.

The bucket's name and keys are Fly secrets set by `fly storage create`: `BUCKET_NAME`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3` and `AWS_REGION`. Run `fly secrets list` to see the names.

## Checking that backups are working

- **Photos:** open **Photo audit** in the app. *Not backed up* should be 0. The *Not backed up* view lists any photo that hasn't been copied yet. If the count stays above 0, look in `fly logs` for `Photo backup` errors.
- **Database:** `fly logs` shows Litestream's replication messages. To confirm a backup can actually be restored, run a dry run on the machine. It lists the backup files a restore would fetch:
  ```
  fly ssh console -C "litestream restore -dry-run -o /tmp/check.db /data/crosserator.db"
  ```
- **Snapshots:** `fly volumes list`, then `fly volumes snapshots list <volume-id>`.

## Restore the database (keeping the current photos)

Use this when records were lost or damaged, for example after a bad edit or a bug. You can restore the latest backup or the database as it was at a given time.

The restored database starts a new backup history in a new folder of the bucket, set by the `DB_REPLICA_PATH` secret, e.g. `db-20270301`. This keeps it from being written over the old history. The old history stays in the bucket, so you can still restore from it later.

1. Choose the time, in UTC, e.g. `2027-03-01T18:30:00Z`. Leave it out to get the latest backup. The restore includes changes up to that moment. Judge times by the server's clock, `fly ssh console -C date`, not your computer's: the two can differ by a second or more.
2. Leave the restore instruction on the volume:
   ```
   fly ssh console -C "sh -c 'echo 2027-03-01T18:30:00Z > /data/RESTORE'"
   ```
   For the latest backup, write an empty file instead: `sh -c ': > /data/RESTORE'`.
3. Set a new backup path. This restarts the machine:
   ```
   fly secrets set DB_REPLICA_PATH=db-20270301
   ```
   Litestream syncs the latest changes as the app stops. On start, `deploy/start.sh`:
   - moves the current database files to `/data/pre-restore-<time>/`,
   - restores from the backup path the database was last replicating to (recorded in `/data/.replica-path`),
   - deletes `/data/RESTORE`,
   - starts the app, replicating to the new path.
4. Check the app. `fly logs` shows `Restored /data/crosserator.db from ...`.
5. When you're satisfied, delete the old copy: `fly ssh console -C "rm -r /data/pre-restore-<time>"`.

If you skip step 3, the machine won't start and `fly logs` asks for a new `DB_REPLICA_PATH`. Set one and the restore goes ahead.

**If the restore fails,** the machine keeps restarting, because `/data/RESTORE` is still there. Nothing has been lost: the previous database is in `/data/pre-restore-<time>/`. To go back to it:
1. Run `fly machine stop <machine-id>`.
2. Start a temporary machine with the volume attached and a shell *(not yet tried)*.
3. Move the files back and delete `/data/RESTORE`.
4. Start the app machine again.

Photo rows that were added after the restore point are lost with the restored database. Their files remain on the volume and in the bucket, and Photo audit lists them as orphaned files.

## Import a database

Use this to load the dev data onto the test site, or the production data at cutover. The steps:
- upload the database and photos
- set a new backup path, which restarts the machine; on start, `deploy/start.sh` puts the uploaded database in place and moves the old one aside
- push the photos to the bucket

1. Make a consistent copy of the database. Don't copy the file while something is writing to it:
   ```
   node -e "require('better-sqlite3')('data/crosserator.db').backup('import.db')"
   ```
2. Upload it, and the photo folder if the volume has none yet:
   ```
   fly ssh sftp put import.db /data/IMPORT.db
   fly ssh sftp put data/photos /data/photos --recursive
   ```
   `put` never overwrites. If `/data/photos` already exists, upload into a new folder and move the files over with `fly ssh console`.
3. Set a new backup path, which restarts the machine and imports:
   ```
   fly secrets set DB_REPLICA_PATH=db-20270301
   ```
4. Push the photos to the bucket and mark them backed up:
   ```
   fly ssh console -C "node scripts/sync-photos.ts --db /data/crosserator.db"
   ```
5. Imported users have no password. Set one for each user, typing it at the prompt:
   ```
   fly ssh console -C "node scripts/set-password.ts --db /data/crosserator.db --email someone@example.com"
   ```

## Rebuild after losing the volume

Use this if the volume is gone or unusable, or the app is moving to a new machine or region.

1. Create a new 1 GB volume named `data` in `sjc` and deploy *(not yet tried; restoring at start from the current path is the same step the restore test used)*:
   ```
   fly volumes create data --region sjc --size 1
   fly deploy --ha=false
   ```
   On first start, `deploy/start.sh` finds no database. It restores the latest backup from the current `DB_REPLICA_PATH` automatically, using `restore -if-db-not-exists`. Secrets belong to the app, not the volume, so the path is still set.
2. Copy the photos back from the bucket:
   ```
   fly ssh console -C "node scripts/sync-photos.ts --db /data/crosserator.db --restore"
   ```
   The script downloads every photo file that's missing on the volume and reports how many it restored.
3. Check **Photo audit**: *Missing original* and *Missing thumbnail* should be as they were before. Imported photos that never had a file stay missing.

## Restore from a volume snapshot

Use this as a fallback when the bucket itself is damaged, or to get back the exact state of a recent day *(not yet tried)*.

1. `fly volumes list`, then `fly volumes snapshots list <volume-id>`. Pick a snapshot.
2. Create a volume from it: `fly volumes create data --snapshot-id <snapshot-id> --region sjc --size 1`.
3. Stop the machine, then move the app onto the new volume:
   ```
   fly machine clone <machine-id> --attach-volume <new-volume-id>:/data
   ```
   Destroy the old machine afterwards: `fly machine destroy <old-machine-id>`. There must be exactly one machine.
4. Once the app is running, run `node scripts/sync-photos.ts --db /data/crosserator.db` to push any photos that the bucket lacks.

Before starting the app on the snapshot's database, set a new backup path: `fly secrets set DB_REPLICA_PATH=db-<date>`. The snapshot's database then starts a new backup history instead of continuing an old one.

## Full photo reconcile

`scripts/sync-photos.ts` compares the volume with the bucket:

```
fly ssh console -C "node scripts/sync-photos.ts --db /data/crosserator.db --dry-run"
fly ssh console -C "node scripts/sync-photos.ts --db /data/crosserator.db"
```

It copies every photo file the bucket lacks and marks those photos as backed up. It also reports files that are only in the bucket. Run it once at cutover, after uploading the imported photos, and any time Photo audit shows photos that aren't backed up.

Locally, the script reads the same variables from `web/.env`. With `BACKUP_DIR` instead of `BUCKET_NAME`, it uses a folder in place of the bucket.
