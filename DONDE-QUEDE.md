# Dónde quedé (24/12/2026)

Actualizar al cerrar cada tarea. Repo público: acá no van nombres de comercios reales, precios acordados ni contactos.

## Espera a Juan
1. **Probar en su iPhone** el look nuevo de Mi tienda, publicado en `main` el 24/12 (v27, merge `a73e008`), y anotar lo que falle. Para volver atrás: revertir ese merge (lo anterior era `882890b`).
   También la v31, publicada el mismo día: web y Mi tienda se ponen al día solas, stock desde la lista, vista previa antes de publicar y cajas que descuentan sus unidades.
   Decidir si "Ver web" y la vista previa de Casa Merengue apuntan a GitHub Pages: hoy `web_url` es la copia vieja de Netlify. Y sí o no a la propuesta de pagos (`docs/STOCK-Y-PAGOS.md`).
2. **EN PAUSA desde el 24/12, hasta que Juan avise: cuentas y permisos (v32)**, `claude/cuentas-y-permisos-3j7w3f`. Mail y contraseña, cuentas que crea Pedido Listo y tres permisos.
   - Hecho: pantallas, SQL, función `clave` y muestra. Probado en una base local (permisos por rol y recorrido completo). Nada en la base real, nada publicado.
   - Falta, pedido por Juan ("que sea seguro"): revisión como atacante contra el Supabase real, cerrar el registro público, y revisar el mínimo de contraseña y el límite de intentos en Supabase. En local ya se probó leer y escribir en otro comercio, cambiarse el rol y crear cuentas sin permiso: la base lo rechazó.
   - Para retomar: `docs/CUENTAS-Y-PERMISOS.md` tiene el orden. No aplicar nada sin el sí de Juan.
3. Cargar en Mi tienda los precios de las cajas de Casa Merengue (x6 y x12).
4. Las copias de Netlify (Casa Merengue y Mi tienda) siguen con la versión vieja hasta que diga de actualizarlas.

## Hecho
- Base real: `supabase/2026-12-23-pedidos-sin-confirmar.sql` aplicado. Prueba de punta a punta contra la base real (pedido, Confirmar, editar, publicar) que se deshizo sola: pasó y no dejó datos.
- Motor único: Casa Merengue y las cinco muestras usan `motor/`; Mi tienda es una sola (`?demo=<comercio>` abre la de cada muestra).
- Fuera: modo Google Sheets, `template/`, las tres demos viejas y los documentos que hablaban de eso, `docs/PRECIOS.md` incluido.
- Historial en Mi tienda: volver a la web anterior, recuperar productos borrados y deshacer cambios, en una sola pantalla.
- Si la base no contesta, la web muestra una copia del catálogo y avisa.

## Ramas
- `main`: lo publicado en GitHub Pages.
- `claude/motor-unico-3j7w3f`: motor único. Ya está en `main`.
- `claude/motor-demos-3j7w3f`: las cinco muestras con nombre real, sobre el motor. **Nunca a main.**
- `claude/funny-keller-3j7w3f` y `claude/arreglos-demos-3j7w3f`: la tanda anterior, incluidas en las dos de arriba.
- Ya incluidas del todo en `main`, se podrían borrar: `dev`, `ideas-de-venta-wip`, `mi-tienda-a-prueba`.
- Tienen commits que no están en `main`; revisar antes: `fase-1-estabilizacion`, `fase-2-arquitectura`, `fase-3-administracion`, `fase-3-supabase-datos-auth`, `fix/enter-pedido`, `ideas-de-venta-wip-comercios`, `piloto/fotos-celular`, `preparacion-primera-entrega`, `respaldo/2026-10-17-trabajo-local`, `sitios-comercios`.

## Sigue, en este orden
0. Publicado el 24/12: stock que se aparta al pedir y baja al confirmar, look nuevo de Mi tienda, Confirmar y "No puedo" con el WhatsApp escrito (en la muestra va sin número). Las muestras con nombre real lo toman al traer el motor; su color propio en el panel (`tema`) ya no se usa.
   v27, publicado, sin SQL: dirección con mapa, envíos por zona, formas de pago y seña (se cargan en Mi tienda > Datos; sin cargarlas la web queda igual) y "¿Mandaste el mensaje?" para no repetir pedidos. El envío y el pago viajan al principio de la nota del pedido (`partesNota` en Mi tienda). La cuenta para transferir se guarda solo en el celular del dueño: `web_comercio` publica todo `info`, así que ahí nunca va. Las muestras con carrito propio todavía no lo usan.
1. Lo que falta construir para entregar (`RECETA.md`, parte C).
2. Las muestras con forma propia de pedir comparten datos, fechas y avisos, pero cada una dibuja su carrito. Unificarlo solo si aparece otro comercio parecido.

## Decisiones abiertas
- **Mi tienda ya no pide "portada", "frase de portada" ni "horario escrito":** ninguna web los muestra. Lo cargado no se borró.
- **Precios viejos y `IDEAS-DE-VENTA-WIP.md`:** sacar un archivo no lo borra del historial de un repo público. Ese archivo sigue en `main` y nombra comercios. Lo único que lo tapa es pasar el repo a privado, y GitHub Pages gratis no publica repos privados: habría que mover el hosting antes.
- Muestras con nombres reales: pasarlas a un repo privado.
- Mi tienda en una dirección propia: hoy comparte `laburodigital.github.io` con otras páginas de Juan.
- Mi tienda avisa si un mail no tiene comercio: ayuda al que se equivoca, pero deja averiguar quién es cliente.
