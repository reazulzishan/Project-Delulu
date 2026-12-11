# Nothighor — Backup, Versioning & Disaster Recovery Policy

- **PostgreSQL Backups:** Automated daily encrypted `pg_dump` via `scripts/backup_db.sh` with SHA-256 checksums and weekly restore drills via `scripts/verify_restore.sh`.
- **Object Storage:** MinIO/S3 bucket versioning enabled in `docker-compose.yml` (`mc version enable`), private-only bucket policy (`mc anonymous set none`), immutable original uploads.
- **Health Checks:** `/health` (liveness) and `/health/ready` (database + storage readiness).
