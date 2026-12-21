#!/bin/sh
# Copia lo compartido a cada muestra, así cada carpeta se puede subir sola (Netlify Drop).
#   _comun/puente-demo.js -> <muestra>/puente-demo.js
#   _panel/*              -> <muestra>/mi-tienda/   (más su propio datos-demo.js, que no se toca)
# Correr desde esta carpeta después de cambiar _comun o _panel.
set -e
cd "$(dirname "$0")"
for m in amour-du-chocolat camomila republica in-her-oven dulce-maria; do
  [ -d "$m" ] || continue
  cp _comun/puente-demo.js "$m/"
  # las de plantilla (app.js) usan además la capa del modo nuevo
  [ -f "$m/app.js" ] && cp _comun/muestra-plantilla.js _comun/muestra-plantilla.css "$m/"
  mkdir -p "$m/mi-tienda"
  cp _panel/index.html _panel/panel.css _panel/panel.js _panel/config.js _panel/demo-local.js "$m/mi-tienda/"
done
echo "Listo."
