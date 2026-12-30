#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="$HOME/adopta-backups"
mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +"%Y%m%d-%H%M%S")
OUT_FILE="$BACKUP_DIR/adopta-db-$TIMESTAMP.sql.gz"

docker exec adopta-postgres pg_dump -U adopta adopta | gzip > "$OUT_FILE"

# Conserva los últimos 14 días de backups
find "$BACKUP_DIR" -name "adopta-db-*.sql.gz" -mtime +14 -delete

echo "Backup guardado: $OUT_FILE"
