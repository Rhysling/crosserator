#!/bin/sh
# Entry point for the Fly machine (see the Dockerfile). Restores the database when needed,
# then runs the app under Litestream, which replicates the database while the app runs and
# makes a final sync when the machine stops. See docs/restore.md.
set -eu

DB=/data/crosserator.db

# A deliberate restore: `echo [timestamp] > /data/RESTORE`, then restart the machine.
# The current database is moved aside, not deleted.
if [ -f /data/RESTORE ]; then
	timestamp=$(tr -d '[:space:]' < /data/RESTORE)
	aside=/data/pre-restore-$(date -u +%Y%m%dT%H%M%SZ)
	mkdir -p "$aside"
	for f in "$DB" "$DB-wal" "$DB-shm" /data/.crosserator.db-litestream; do
		if [ -e "$f" ]; then mv "$f" "$aside/"; fi
	done
	if [ -n "$timestamp" ]; then
		litestream restore -timestamp "$timestamp" "$DB"
	else
		litestream restore "$DB"
	fi
	rm /data/RESTORE
	echo "Restored $DB from the backup${timestamp:+ as of $timestamp}. Previous files: $aside"
fi

# A new or empty volume gets the latest backup. Does nothing if the database exists, or if
# there is no backup yet (the first deploy).
litestream restore -if-db-not-exists -if-replica-exists "$DB"

exec litestream replicate -exec "node build"
