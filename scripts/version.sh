#!/bin/sh
# Sube el número de versión (?v=) de todos los archivos, para que los celulares no usen los viejos.
#   sh scripts/version.sh 21
set -e
case "$1" in ''|*[!0-9]*) echo "Uso: sh scripts/version.sh <número>"; exit 1;; esac
cd "$(dirname "$0")/.."
grep -rlE '\?v=[0-9]+' --include='*.html' --include='*.js' --exclude-dir=.git --exclude=supabase.js . | while read -r f; do
  # la de supabase.js es la versión de la librería (2.121.0): no se toca
  sed -E "s/\?v=[0-9]+([^0-9.]|\$)/?v=$1\1/g" "$f" > "$f.nuevo" && cat "$f.nuevo" > "$f" && rm "$f.nuevo"
done
echo "Versión $1."
