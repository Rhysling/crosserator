# Crosserator backups and restore

How Crosserator's data is backed up, and how to get it back. The app runs on one Fly.io machine. The database and photos live on its volume, mounted at `/data`.

> **Status:** written in Phase 5. Every procedure below is tried on the test site (`crosserator.fly.dev`) in Phase 6, before cutover. Steps marked *(check in Phase 6)* haven't been run yet.

## What is backed up

| What | Where it lives | Backup | How current |
|---|---|---|---|
| Database | `/data/crosserator.db` | Litestream copies it continuously to the Tigris bucket under `db/` | About 1 second behind. On a clean stop, Litestream syncs the last changes first. |
| Photos | `/data/photos/pics`, `thumbs`, `display` | The app copies each photo to the bucket under `photos/` right after upload | Immediate. A failed copy is retried after the next upload and when the app starts. |
| Whole volume | `/data` | Fly volume snapshots | Daily, kept 5 days |

The bucket uses the same file names as the volume, e.g. `photos/pics/123.jpg` and `photos/thumbs/thm_123.jpg`.

The bucket's name and keys are Fly secrets set by `fly storage create`: `BUCKET_NAME`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3` and `AWS_REGION`. Run `fly secrets list` to see the names.

## Checking that backups are working

- **Photos:** open **Photo audit** in the app. *Not backed up* should be 0. The *Not backed up* view lists any photo that hasn't been copied yet. If the count stays above 0, look in `fly logs` for `Photo backup` errors.
- **Database:** `fly logs` shows Litestream's replication messages. To confirm a backup can actually be restored, run a dry run on the machine *(check in Phase 6)*:
  ```
  fly ssh console -C "litestream restore -dry-run -o /tmp/check.db /data/crosserator.db"
  ```
- **Snapshots:** `fly volumes list`, then `fly volumes snapshots list <volume-id>`.

## Restore the database (keeping the current photos)

Use this when records were lost or damaged, for example after a bad edit or a bug. You can restore the latest backup or the database as it was at a given time.

1. Choose the time, in UTC, e.g. `2027-03-01T18:30:00Z`. Leave it out to get the latest backup. A timestamp restores to just before that moment.
2. Leave the restore instruction on the volume:
   ```
   fly ssh console -C "sh -c 'echo 2027-03-01T18:30:00Z > /data/RESTORE'"
   ```
   For the latest backup, write an empty file instead: `sh -c ': > /data/RESTORE'`.
3. Restart the machine: `fly machine restart <machine-id>` (run `fly machine list` for the id). Litestream syncs the latest changes as the app stops. On start, `deploy/start.sh` then:
   - moves the current database files to `/data/pre-restore-<time>/`,
   - restores the backup,
   - deletes `/data/RESTORE`,
   - starts the app.
4. Check the app. `fly logs` shows `Restored /data/crosserator.db ...`.
5. When you're satisfied, delete the old copy: `fly ssh console -C "rm -r /data/pre-restore-<time>"`.

**If the restore fails,** the machine keeps restarting, because `/data/RESTORE` is still there. Nothing has been lost: the previous database is in `/data/pre-restore-<time>/`. To go back to it:
1. Run `fly machine stop <machine-id>`.
2. Start a temporary machine with the volume attached and a shell *(check in Phase 6)*.
3. Move the files back and delete `/data/RESTORE`.
4. Start the app machine again.

Photo rows that were added after the restore point are lost with the restored database. Their files remain on the volume and in the bucket, and Photo audit lists them as orphaned files.

## Rebuild after losing the volume

Use this if the volume is gone or unusable, or the app is moving to a new machine or region.

1. Create a new 1 GB volume named `data` in `sjc` and deploy *(check in Phase 6)*:
   ```
   fly volumes create data --region sjc --size 1
   fly deploy --ha=false
   ```
   On first start, `deploy/start.sh` finds no database and restores the latest backup automatically. This uses `restore -if-db-not-exists`.
2. Copy the photos back from the bucket:
   ```
   fly ssh console -C "node scripts/sync-photos.ts --db /data/crosserator.db --restore"
   ```
   The script downloads every photo file that's missing on the volume and reports how many it restored.
3. Check **Photo audit**: *Missing original* and *Missing thumbnail* should be as they were before. Imported photos that never had a file stay missing.

## Restore from a volume snapshot

Use this as a fallback when the bucket itself is damaged, or to get back the exact state of a recent day *(check in Phase 6)*.

1. `fly volumes list`, then `fly volumes snapshots list <volume-id>`. Pick a snapshot.
2. Create a volume from it: `fly volumes create data --snapshot-id <snapshot-id> --region sjc --size 1`.
3. Stop the machine, then move the app onto the new volume:
   ```
   fly machine clone <machine-id> --attach-volume <new-volume-id>:/data
   ```
   Destroy the old machine afterwards: `fly machine destroy <old-machine-id>`. There must be exactly one machine.
4. Once the app is running, run `node scripts/sync-photos.ts --db /data/crosserator.db` to push any photos that the bucket lacks.

The restored database starts a new Litestream backup history from the snapshot's state.

## Full photo reconcile

`scripts/sync-photos.ts` compares the volume with the bucket:

```
fly ssh console -C "node scripts/sync-photos.ts --db /data/crosserator.db --dry-run"
fly ssh console -C "node scripts/sync-photos.ts --db /data/crosserator.db"
```

It copies every photo file the bucket lacks and marks those photos as backed up. It also reports files that are only in the bucket. Run it once at cutover, after uploading the imported photos, and any time Photo audit shows photos that aren't backed up.

Locally, the script reads the same variables from `web/.env`. With `BACKUP_DIR` instead of `BUCKET_NAME`, it uses a folder in place of the bucket.
