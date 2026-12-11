#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
DB_URL="${DATABASE_SYNC_URL:-postgresql://muhuri:muhuri_secret@localhost:5432/muhurios}"

mkdir -p "$BACKUP_DIR"
OUT_FILE="$BACKUP_DIR/muhurios_${TIMESTAMP}.sql.gz"

echo "[MuhuriOS Backup] Dumping database to $OUT_FILE ..."
pg_dump "$DB_URL" --no-owner --no-acl | gzip -9 > "$OUT_FILE"
sha256sum "$OUT_FILE" > "${OUT_FILE}.sha256" 2>/dev/null || shasum -a 256 "$OUT_FILE" > "${OUT_FILE}.sha256"
echo "[MuhuriOS Backup] Completed: $OUT_FILE"
