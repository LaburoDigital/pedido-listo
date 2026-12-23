# Muestras con nombres reales: esta rama nunca va a main

Las reglas, la receta y el estado están en la rama `claude/motor-unico-3j7w3f` (o en `main`, cuando Juan la mergee). Leelas antes de tocar algo:
`git fetch origin claude/motor-unico-3j7w3f && git show FETCH_HEAD:CLAUDE.md` (también `RECETA.md`, `DONDE-QUEDE.md`, `REGLAS-DISENO.md`).

- Cada muestra es una carpeta: `config.js`, `marca.css`, `datos-demo.js`, `fotos-demo.js` y lo suyo (`pedido.js`, `encargo.js` o `regalo.js`).
- `motor/`, `mi-tienda/` y `scripts/` son copias: no se editan acá. Se traen con `sh traer-motor.sh`.
- Mi tienda de cada una: `/mi-tienda/?demo=<carpeta>`. Para subir una sola: `sh scripts/armar.sh <carpeta> <salida>`.
- Lo que se sabe de cada comercio: `DEMOS-NUEVOS.md`. Videos: `videos/LEEME.md`.
