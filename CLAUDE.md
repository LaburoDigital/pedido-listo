# Pedido Listo: cómo trabajar acá

Webs de pedidos para comercios chicos: el cliente elige, manda el pedido por WhatsApp y al dueño le queda anotado en **Mi tienda**.
Antes de empezar leé `DONDE-QUEDE.md`. Comercio nuevo, cambio de temporada o entrega: `RECETA.md`. Diseño: `REGLAS-DISENO.md`.

## Cómo hablarle a Juan
- Rioplatense, corto, al grano. Si su idea tiene un fallo, va en la primera frase, con la razón y una alternativa. Sin elogios.
- Marcá la certeza: [Cierto], [Probable] o [Adivinando].
- Usa todo desde el iPhone. Si necesitás algo de él: link directo y qué cuenta usar, y antes fijate si ya la tiene creada.
- Compu solo si no hay otra forma. Juntá esas tareas y pedilas todas juntas, con el paso exacto; urgente aparte.
- Pocas preguntas: solo las que cambian lo que vas a hacer.
- Al terminar: qué cambió, qué probaste, qué falta y cuánto costó. Recordale probarlo en su celu y anotar lo que falle.

## Nunca sin su sí
- Publicar o mergear a `main` (GitHub Pages publica main) ni subir a Netlify u otro hosting. Primero GitHub Pages; el hosting final, al final.
- Escribirle a un comercio. Cada mensaje se le muestra antes.
- Cambiar la base real de Supabase: primero el SQL exacto, probado en una base local.
- Pagar algo, crear cuentas, borrar ramas, cambiar la visibilidad del repo.

## Siempre
- El repo es **público**. Nombres reales de comercios, notas de contacto y claves nunca van a `main`. Las muestras con nombre real viven en su rama aparte.
- Prohibido: `git reset --hard`, `git clean`, force push, `git add .`. No abras pull requests si no lo pide.
- Probá vos antes de avisar: iPhone (390 y 320 px), Android y escritorio; cliente y dueño, de punta a punta. Un iPhone de verdad solo lo puede probar Juan: decilo.
- Mirá la app desde todos los puntos y proponé qué sacar o unificar, no solo qué agregar.
- Textos que carga el dueño: escapados. Datos dentro de un `onclick`: con `jsArg()`. Links: validados.

## Cómo está armado
Un solo motor (`motor/`) y una sola Mi tienda (`mi-tienda/`). Cada comercio es una carpeta con `config.js`, `marca.css` y `datos-demo.js`. Lo de un comercio va en su carpeta; lo que sirve a todos, en el motor. Tras cambiar el motor: `sh scripts/version.sh <n>` y probar todas.

## Para gastar poco
Pruebas y revisión completa una sola vez, al final. Salidas recortadas. Subagentes solo para leer, en el modelo más chico. `/clear` entre tareas.

## Probar
`python3 -m http.server 8806` en la raíz: web en `/demos/panel-prueba/?demo`, Mi tienda sin cuenta en `/mi-tienda/?demo` (`?demo=<comercio>` en las muestras).
