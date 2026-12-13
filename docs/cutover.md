# Cutover checklist: Azure to Fly.io

This moves crosserator.com from the old .NET app on Azure to the new app on Fly. Production on Fly is the app that serves the test site today (`crosserator`), with the production data imported over the test data.

Each step says who does it: **you** (things that need your Azure, Cloudflare or Mailgun access, or your passwords) or **Claude**. Run the commands from `web/`. In Git Bash, run `export MSYS_NO_PATHCONV=1` first. Without it, Git Bash rewrites `/data/...` paths into Windows paths.

The backup and restore procedures are in [restore.md](restore.md).

## A. Before cutover day

These can happen any time and change nothing for users of the old site.

1. **Certificates in advance (you)** *(done 2026-12-11; both certificates issued)*. In Cloudflare, add these two records, set to *DNS only* (grey cloud). Fly can then issue the HTTPS certificates before any traffic moves, so there is no window of certificate errors at cutover.

   | Type | Name | Target |
   |---|---|---|
   | CNAME | `_acme-challenge` | `crosserator.com.ldng992.flydns.net` |
   | CNAME | `_acme-challenge.www` | `www.crosserator.com.ldng992.flydns.net` |

   Keep these records after cutover: Fly uses them to renew the certificates.

   Then check until both say the certificate is issued *(Claude can do this)*:
   ```
   fly certs check crosserator.com
   fly certs check www.crosserator.com
   ```
2. **Mailgun key (you)** *(done 2026-12-11)*. Run `fly secrets set MAILGUN_API_KEY=<key>`. The key is for the Mailgun account that owns `polson.com`. Emails are sent from `Crosserator <noreply@polson.com>`, set in `fly.toml`.
3. **Try the test site (you).** *(Password set and reset email received 2026-12-11.)*
   1. Set your password:
      ```
      fly ssh console -C "node scripts/set-password.ts --db /data/crosserator.db --email <you>"
      ```
   2. Log in at https://crosserator.fly.dev and use the site as you normally would: list, plants, crosses, photo upload, Photo audit.
   3. Try **Forgot password** to check the email arrives.
4. **Dry run with real data.** This repeats cutover steps C.1–C.5 on the test site with a fresh Azure export, so cutover day holds no surprises:
   - **You:** do the export (step B.3).
   - **Claude:** does steps C.1–C.5. Use a new `DB_REPLICA_PATH`, e.g. `dryrun-YYYYMMDD`.
   - **Both:** check the counts, the photos and Photo audit.

   The restore runbook was already tested on the test site on 2026-12-11: the latest backup and a point-in-time restore.

   *(2026-12-12: the old site was made read-only before this export, so the dry run became the real import. Sections B and C.1–C.5 are done; the database is replicating to `DB_REPLICA_PATH=dryrun-20261212`. The 2 active pictures with no original on Azure, 980 and 983, show as missing files in Photo audit and are the only ones not backed up; `7015.jpg` shows as an orphan. The machine runs always on for now (`auto_stop_machines = "off"` in `fly.toml`).)*

   The bucket still holds 144 test-site photo files (70 pics, 74 thumbs) with no production counterpart. **Do not run `sync-photos.ts --restore`** until they are deleted (step F.2): it would download them into the production photo folder.

   Lessons from the run, for any later import:
   - **Keep the machine awake** during uploads: SSH and SFTP do not count as traffic, so it stops when idle and the upload breaks. Load the site every 30 seconds while uploading.
   - **Set `DB_REPLICA_PATH` straight after uploading `IMPORT.db`.** If the machine restarts while `IMPORT.db` waits with the old path, the app refuses to start until the path is set.
   - **Uploads run at about 0.36 MB/s** (home upload speed): about 75 minutes for the 1.6 GB of photos. Upload them as a handful of tar files, unpacked on the server, so a dropped connection costs one file. Run `fly` from `web/` or pass `-a crosserator`.
   - The volume was extended to 5 GB for the photos.

## B. Cutover day: freeze and export

1. **Freeze (you).** Both users stop editing on the old site.
2. **Start the Fly machine (Claude).** It stops when idle, and uploads need it running: `fly machine start <id>` (see `fly machine list`).
3. **Export from Azure (you):**
   - **Database:** in the Azure portal, export the database as a `.bacpac`. Restore it into local SQL Server: in SSMS, right-click *Databases*, choose *Import Data-tier Application*, and name it e.g. `CrosseratorProd`.
   - **Photos:** download the `PlantPics` folder from the App Service (Kudu's file browser or FTP). It contains `Pics/` and `Thumbs/`.

## C. Cutover day: import

1. **Export to JSON, build SQLite, verify (Claude):**
   ```
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/export-mssql.ps1 -Database CrosseratorProd -OutDir data-prod/export
   node scripts/import-export.ts --from data-prod/export --db data-prod/crosserator.db --photos <path-to>/PlantPics
   node scripts/verify-import.ts --from data-prod/export --db data-prod/crosserator.db
   ```
   The import reports row counts and photos without files. The verify step compares the new queries with the old views and must report no differences.
2. **Upload (Claude).** Make a consistent copy of the database, then upload it with the photos. The photos go to a new folder, because `put` never overwrites:
   ```
   node -e "require('better-sqlite3')('data-prod/crosserator.db').backup('import.db')"
   fly ssh sftp put import.db /data/IMPORT.db
   fly ssh sftp put data-prod/photos /data/photos-prod --recursive
   ```
3. **Swap in the production photos (Claude).** The test photos are kept in a dated folder:
   ```
   fly ssh console -C "sh -c 'mv /data/photos /data/photos-test-$(date +%Y%m%d) && mv /data/photos-prod /data/photos'"
   ```
4. **Import the database (Claude).** Setting a new backup path restarts the machine. On start, it puts `IMPORT.db` in place and moves the test database aside:
   ```
   fly secrets set DB_REPLICA_PATH=prod-YYYYMMDD
   fly logs   # "Imported /data/crosserator.db", then "replicating to ... path=prod-YYYYMMDD"
   ```
5. **Back up the photos (Claude).** This pushes every photo to the bucket and marks them backed up. Any file in the bucket that has a different size from the one on disk (a test photo with the same id) is replaced:
   ```
   fly ssh console -C "node scripts/sync-photos.ts --db /data/crosserator.db"
   ```
6. **Passwords (you)**, for both users, typed at the prompt:
   ```
   fly ssh console -C "node scripts/set-password.ts --db /data/crosserator.db --email <user>"
   ```

## D. Cutover day: switch the domain

1. **DNS (you).** In Cloudflare, replace the `crosserator.com` and `www` records with these, set to *DNS only* (grey cloud):

   | Type | Name | Target |
   |---|---|---|
   | A | `crosserator.com` | `66.241.124.246` |
   | AAAA | `crosserator.com` | `2a09:8280:1::24d:519:0` |
   | A | `www` | `66.241.124.246` |
   | AAAA | `www` | `2a09:8280:1::24d:519:0` |

   Leave the MX and TXT records alone. The new app sends email from `polson.com`, so the `mg` records are only for the old app. They can go once Azure is shut down.
2. **Make crosserator.com the address (Claude).** In `fly.toml`, under `[env]`:
   ```toml
   ORIGIN = "https://crosserator.com"
   CANONICAL_HOST = "crosserator.com"
   ```
   Then run `fly deploy`. From then on, `www.crosserator.com` and `crosserator.fly.dev` redirect to `https://crosserator.com`, keeping the path.

## E. Verify

**Both:**
- Log in as each user.
- Compare counts with the old site, on the Account page's stats and the plant list.
- Open some plants with photos, and upload one photo.
- **You:** check that the seed and pollen relationships show correctly in the UI. On some crosses and plants, compare the seed and pollen parents with the old site.
- Run a password reset.
- Check that www and fly.dev redirect.
- Check that Photo audit shows *Not backed up 0*.

## F. Afterwards

1. **Azure (you):** keep it running, unused, for about 2 weeks as a fallback, then shut it down.
2. **Clean up the volume (Claude), once you're happy:** delete `/data/photos-test-*` and `/data/pre-import-*`, and the 144 test-site files in the bucket's `photos/` that `sync-photos.ts --dry-run` reports as only in the backup. Decide whether to switch auto-stop back on.
3. **Clean up the repo (Claude, when you say so):**
   - Tag the last .NET commit `dotnet-final`.
   - Delete the .NET projects.
   - Rewrite `CLAUDE.md` for the new stack.
   - Upgrade the GitHub Actions in `.github/workflows/web.yml` that target Node.js 20, which GitHub has deprecated: `actions/checkout@v4`, `actions/setup-node@v4` and `actions/upload-artifact@v4`, each to its current major version. Check that CI still passes.
   - Open the pull request into `master`. **You** merge it.
