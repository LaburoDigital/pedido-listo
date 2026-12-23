#!/bin/sh
# Arma una carpeta que funciona sola, lista para subir a un hosting (la web, el motor y Mi tienda adentro).
#   sh scripts/armar.sh demos/panel-prueba /tmp/casa     web en /, Mi tienda en /mi-tienda/
#   sh scripts/armar.sh mi-tienda /tmp/mi-tienda         Mi tienda en /, con la muestra adentro
# No publica nada. La carpeta de salida tiene que estar vacía o no existir.
set -e
if [ -z "$1" ] || [ -z "$2" ]; then echo "Uso: sh scripts/armar.sh <carpeta> <salida>"; exit 1; fi
mkdir -p "$2"; salida="$(cd "$2" && pwd)"
cd "$(dirname "$0")/.."
web="${1%/}"
[ -f "$web/index.html" ] || { echo "No existe $web/index.html"; exit 1; }
[ -z "$(ls -A "$salida")" ] || { echo "$salida no está vacía"; exit 1; }
cambiar() { sed "$1" "$2" > "$2.nuevo" && mv "$2.nuevo" "$2"; }

for f in "$web"/* "$web"/_headers; do
  case "$(basename "$f")" in salida|netlify.toml) ;; *) cp -R "$f" "$salida/";; esac
done
cp -R motor "$salida/motor"
if [ "$web" = "mi-tienda" ]; then
  mkdir -p "$salida/demos/panel-prueba"; cp demos/panel-prueba/*.* "$salida/demos/panel-prueba/"
  cambiar 's#"\.\./demos/#"demos/#' "$salida/config.js"
else
  slug="$(basename "$web")"
  mkdir "$salida/mi-tienda"; cp mi-tienda/*.* mi-tienda/_headers "$salida/mi-tienda/"
  cambiar 's#\(\.\./\)*\.\./motor/#motor/#g; s#\(\.\./\)*\.\./mi-tienda/#mi-tienda/#g' "$salida/index.html"
  cambiar "s#^    \"[a-z0-9-]*\": \"\.\./.*#    \"$slug\": \"../\"#; s#demo: \"[a-z0-9-]*\"#demo: \"$slug\"#" "$salida/mi-tienda/config.js"
fi
rm -f "$salida/mi-tienda/netlify.toml" "$salida/demos/panel-prueba/netlify.toml"
echo "Listo: $salida"
