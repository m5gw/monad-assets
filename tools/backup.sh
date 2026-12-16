#!/usr/bin/env bash
# نسخ احتياطي مؤرخ لملفات موناد مع بصمات تحقق.
# الاستعمال: backup.sh [مجلد-الهدف]
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
DST="${1:-$SRC/backups}/$(date +%F-%H%M)"
mkdir -p "$DST"
cp -R "$SRC/css" "$SRC/js" "$SRC/img" "$DST/" 2>/dev/null || true
cp "$SRC/songs.json" "$SRC/CHANGELOG.md" "$DST/" 2>/dev/null || true
(cd "$DST" && find . -type f -exec sha256sum {} + > MANIFEST.sha256)
echo "backup: $DST"
