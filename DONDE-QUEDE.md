# Dónde quedé (23/12/2026)

Actualizar al cerrar cada tarea. Repo público: acá no van nombres de comercios reales, precios acordados ni contactos.

## Espera a Juan
1. **Probar en su iPhone** lo publicado en `main` el 23/12 y anotar lo que falle. Para volver atrás: revertir el merge "Publicar motor único" (lo anterior era `cad0031`).
2. Cargar en Mi tienda los precios de las cajas de Casa Merengue (x6 y x12).
3. Las copias de Netlify (Casa Merengue y Mi tienda) siguen con la versión vieja hasta que diga de actualizarlas.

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
0. Stock: en lo publicado, dos clientes pueden llevarse la última unidad. El arreglo está armado y probado en la rama `claude/inventario-y-pagos-3j7w3f`. El SQL ya está aplicado en la base real; falta el sí de Juan para publicar: `docs/STOCK-Y-PAGOS.md`
   Look nuevo de Mi tienda: armado y probado en `claude/mi-tienda-look-3j7w3f`, que sale de la rama del stock (publicarla publica las dos cosas). Ya pasó la prueba de "dueña que no sabe de tecnología". Desde la v25, Confirmar guarda y abre el WhatsApp del cliente con el aviso escrito; en la muestra va sin número. Desde la v26, "No puedo" cancela, libera lo apartado y abre WhatsApp con el motivo escrito. Falta que Juan lo apruebe. Las muestras con nombre real lo toman al traer el motor; su color propio en el panel (`tema`) ya no se usa. (también la evaluación de pagos).
   v27, misma rama, sin SQL: dirección con mapa, envíos por zona, formas de pago y seña (se cargan en Mi tienda > Datos; sin cargarlas la web queda igual) y "¿Mandaste el mensaje?" para no repetir pedidos. El envío y el pago viajan al principio de la nota del pedido (`partesNota` en Mi tienda). La cuenta para transferir se guarda solo en el celular del dueño: `web_comercio` publica todo `info`, así que ahí nunca va. Las muestras con carrito propio todavía no lo usan.
   v28, rama `claude/web-linda-3j7w3f` (sale de la del look), sin SQL: web de Casa Merengue con portada de foto, historia de quien lo hace, ofertas aparte, variedades con precio y botón de comprar nuevo. Se prende con `vitrina` en `config.js`; sin eso, la web queda como antes. La historia y su foto se cargan en Mi tienda > Datos > Tu historia. Falta el OK de Juan al diseño.
1. Lo que falta construir para entregar (`RECETA.md`, parte C).
2. Las muestras con forma propia de pedir comparten datos, fechas y avisos, pero cada una dibuja su carrito. Unificarlo solo si aparece otro comercio parecido.

## Decisiones abiertas
- **Mi tienda ya no pide "portada", "frase de portada" ni "horario escrito":** ninguna web los muestra. Lo cargado no se borró.
- **Precios viejos y `IDEAS-DE-VENTA-WIP.md`:** sacar un archivo no lo borra del historial de un repo público. Ese archivo sigue en `main` y nombra comercios. Lo único que lo tapa es pasar el repo a privado, y GitHub Pages gratis no publica repos privados: habría que mover el hosting antes.
- Muestras con nombres reales: pasarlas a un repo privado.
- Mi tienda en una dirección propia: hoy comparte `laburodigital.github.io` con otras páginas de Juan.
- Mi tienda avisa si un mail no tiene comercio: ayuda al que se equivoca, pero deja averiguar quién es cliente.
