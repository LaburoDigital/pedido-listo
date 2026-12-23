#!/bin/sh
# Trae a esta rama el motor, Mi tienda y los scripts de la rama donde se trabajan. Acá no se editan.
#   sh traer-motor.sh [rama]     (por defecto claude/motor-unico-3j7w3f; cuando esté mergeada: main)
set -e
cd "$(dirname "$0")"
rama="${1:-claude/motor-unico-3j7w3f}"
git fetch -q origin "$rama"
git archive FETCH_HEAD motor mi-tienda scripts | tar -x --exclude=netlify.toml
echo "Motor al día con $rama. Mirar los cambios con git diff y probar las cinco muestras."
