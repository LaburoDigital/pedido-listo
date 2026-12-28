# Dónde quedé (27/12/2026)

Actualizar al cerrar cada tarea. Repo público: acá no van nombres de comercios reales, precios acordados ni contactos.

## Espera a Juan
1. **Probar en su iPhone** el look nuevo de Mi tienda, publicado en `main` el 24/12 (v27, merge `a73e008`), y anotar lo que falle. Para volver atrás: revertir ese merge (lo anterior era `882890b`).
   También la v31, publicada el mismo día: web y Mi tienda se ponen al día solas, stock desde la lista, vista previa antes de publicar y cajas que descuentan sus unidades.
   Decidir si "Ver web" y la vista previa de Casa Merengue apuntan a GitHub Pages: hoy `web_url` es la copia vieja de Netlify. Y sí o no a la propuesta de pagos (`docs/STOCK-Y-PAGOS.md`).
2. **Entrar a Mi tienda con contraseña** (v36, publicada el 27/12): Juan se pone la suya desde Supabase > Authentication > Users > su mail > Send password recovery, y apaga el registro. Después, el paso 2 del SQL. Detalle: `docs/CUENTAS-Y-PERMISOS.md`.
3. Cargar en Mi tienda los precios de las cajas de Casa Merengue (x6 y x12).
4. Las copias de Netlify (Casa Merengue y Mi tienda) siguen con la versión vieja hasta que diga de actualizarlas.

5. **Página de venta** (`venta/`): sigue solo en `claude/diseno-3j7w3f`, sin publicar. Falta el sí de Juan. Pagos desde la app: para después.
6. **Cargar el horario en Mi tienda** en cada comercio (Días y horarios) y publicarlo: la reserva según horario usa el que está en la base; sin eso guarda 12 horas.
7. **Que el cliente no escriba sus datos cada vez**: propuesto guardar nombre, celular y últimos pedidos en su mismo teléfono. No se construye hasta que Juan elija.

8. **Publicar la v39** (28/12, en `claude/diseno-3j7w3f`): después de "Sí, ya lo mandé" se ve el resumen del pedido, y al volver a la web queda "Tu último pedido" (solo en ese celular, hasta dos días después de la fecha; se puede borrar). `terminar`, `abrirRecibo` y `renderUltimo` en `motor/tienda.js`. No pide SQL. Falta el sí de Juan. Las webs con forma propia de pedir siguen con el cartel de antes.

## Hecho
- **Publicado el 27/12, v38** (sí de Juan): reserva según horario (`supabase/2026-12-27-reserva-segun-horario.sql`, aplicado) y arreglos de la prueba a fondo (`pruebas/2026-12-27-informe.md`). Para volver atrás: revertir ese merge (lo anterior era `1d62959`) y correr el `.VOLVER-ATRAS.sql`.
- **Publicado el 27/12, v36** (Juan: "publicamos las cosas del vídeo"): cuentas y permisos, diseño nuevo, movimiento, Para hacer con alergias. Para volver atrás: revertir ese merge (lo anterior era `de6ab99`).
- v35 (27/12): **Para hacer**, en Pedidos: suma lo confirmado de mañana (o del próximo día con pedidos) por producto, con las notas aparte. `sumarRenglones` y `paraHacer` en `panel.js`. No pide SQL. Los pedidos de ejemplo se rearman cada día para que nunca queden viejos (`demo.js`).
- v34 (27/12): `motor/movimiento.css` es la única hoja de movimiento, se carga última en cada web; `PL.volar`, `PL.arrastrable`, `PL.contar`, `PL.preguntar` y `PL.cerrarPedido` en `base.js`. Al sumar algo ya no se abre el pedido solo. Las webs con forma propia de pedir ahora preguntan "¿Mandaste el mensaje?" y vacían el pedido. `venta/` es la página de venta; el número y los precios van aparte, en `venta/config.js`, y nunca al repo.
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
   v28, rama `claude/web-linda-3j7w3f` (sale de la del look), sin SQL: web de Casa Merengue con portada de foto, historia de quien lo hace, ofertas aparte, variedades con precio y botón de comprar nuevo. Se prende con `vitrina` en `config.js`; sin eso, la web queda como antes. La historia y su foto se cargan en Mi tienda > Datos > Tu historia. Falta el OK de Juan al diseño.
1. Lo que falta construir para entregar (`RECETA.md`, parte C).
2. Las muestras con forma propia de pedir comparten datos, fechas y avisos, pero cada una dibuja su carrito. Unificarlo solo si aparece otro comercio parecido.

## Decisiones abiertas
- **Mi tienda ya no pide "portada", "frase de portada" ni "horario escrito":** ninguna web los muestra. Lo cargado no se borró.
- **Precios viejos y `IDEAS-DE-VENTA-WIP.md`:** sacar un archivo no lo borra del historial de un repo público. Ese archivo sigue en `main` y nombra comercios. Lo único que lo tapa es pasar el repo a privado, y GitHub Pages gratis no publica repos privados: habría que mover el hosting antes.
- Muestras con nombres reales: pasarlas a un repo privado.
- Mi tienda en una dirección propia: hoy comparte `laburodigital.github.io` con otras páginas de Juan.
- Mi tienda avisa si un mail no tiene comercio: ayuda al que se equivoca, pero deja averiguar quién es cliente.
