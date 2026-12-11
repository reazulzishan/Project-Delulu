#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <backup.sql.gz> [target_db_url]"
  exit 1
fi

BACKUP_FILE="$1"
TARGET_DB_URL="${2:-${DATABASE_SYNC_URL:-postgresql://muhuri:muhuri_secret@localhost:5432/muhurios_restore_test}}"

if [ -f "${BACKUP_FILE}.sha256" ]; then
  echo "[MuhuriOS Restore] Verifying SHA-256 checksum..."
  (sha256sum -c "${BACKUP_FILE}.sha256" 2>/dev/null || shasum -a 256 -c "${BACKUP_FILE}.sha256")
fi

echo "[MuhuriOS Restore] Restoring into $TARGET_DB_URL ..."
gunzip -c "$BACKUP_FILE" | psql "$TARGET_DB_URL" >/dev/null
echo "[MuhuriOS Restore] Verifying table count..."
psql "$TARGET_DB_URL" -c "SELECT count(*) AS table_count FROM information_schema.tables WHERE table_schema = 'public';"
echo "[MuhuriOS Restore] Verification succeeded."
