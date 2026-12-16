# Ideas de venta (16/12/2026)

Juan eligió tres ideas: registro de pedidos, encargos de fiestas con fecha límite y sumar algo en el carrito. El código está terminado y probado en Chromium a 390 px. **Nada está publicado en Netlify todavía** (ver "Falta").

## Qué hace cada web (distinto según cómo trabaja cada comercio)

| | Encargos con fecha límite | Sumar algo antes de enviar | Registro de pedidos |
|---|---|---|---|
| Casa Merengue (`demos/panel-prueba`, esta rama) | Línea "Encargos hasta el …, quedan N días"; pasada la fecha, el producto no se puede agregar ni enviar | "¿Es para un cumple?": velas con número y cartelito con nombre (piden el dato antes de sumarse) | Sí: cada pedido se guarda en Mi tienda (campo "Tu celular") |
| In Her Oven (rama `ideas-de-venta-wip-comercios`) | Nochebuena y Fin de año aparecen en la tira de días con su último día para encargar (21 y 28); Caja Papá Noel hasta el 21 | "¿Es para regalar?": caja con moño y tarjetita escrita a mano, con el texto | No: la web es local, no está conectada a Mi tienda |
| Dulce María (rama `ideas-de-venta-wip-comercios`) | Cascanueces "Pedidos para Navidad hasta el 22"; cajas de fin de año hasta el 28 | Varias cajas iguales con descuento por cantidad (5+ 10 %, 10+ 15 %) y un nombre por tarjeta; en el carrito, "Para acompañar" sugiere un producto que falte y tenga stock | No: igual que In Her Oven |
| Mi tienda (`mi-tienda`, esta rama) | Campo "Se encarga hasta" en el producto y etiqueta en la lista | — | Pestaña Pedidos: por entregar / todos / clientes, "Está listo", "Entregado", "Escribirle" por WhatsApp |

## Supabase (proyecto fjowekoomfgugxygsdfz)
- Tabla `pedidos`, RPC `registrar_pedido`, columna `productos.encargo_hasta` y `publicar()` con `encargo_hasta`: aplicados (ver `supabase/`).
- Verificado 16/12: un visitante (anon) puede registrar un pedido pero no leer ninguno (prueba en transacción revertida, tabla vacía).
- Casa Merengue: "Box de regalo" con `encargo_hasta = 2026-12-22`, puesto en el producto y en lo publicado (solo ese dato; no se publicó el borrador). Al tocar el producto, Mi tienda puede mostrar "cambios sin publicar".

## Pruebas (Chromium, 390 × 844)
- Sin scroll horizontal ni errores de JavaScript en las cuatro webs. Se arregló un desborde viejo de Casa Merengue (input de la foto de referencia, 402 px).
- Fechas simuladas 20, 23 y 29/12: avisos, días de fiesta y cierres correctos.
- WhatsApp: el mensaje incluye los extras con su texto (tarjetita, velas, nombres de las cajas).
- Casa Merengue con datos de Supabase simulados (el navegador de la sesión no llega a supabase.co): `registrar_pedido` recibe nombre, celular, día en palabras, ítems y total.
- Mi tienda en `?demo`: Pedidos, Clientes, Entregado y el campo de fecha.
- No probado: un celular real, y el registro de punta a punta desde el navegador contra Supabase.

## Falta
1. Publicar en Netlify (Netlify Drop, a mano): `mi-tienda/` → mitienda-pedidolisto, `demos/panel-prueba/` → casamerengue-pedidolisto (esta rama); `in-her-oven/` → inheroven-pedidolisto y `dulce-maria/` → dulcemaria-pedidolisto (rama `ideas-de-venta-wip-comercios`). Desde la sesión de Claude Code no hay acceso a Netlify.
2. In Her Oven y Dulce María no guardan pedidos: para eso hay que darlas de alta como comercios en Mi tienda (decisión de Juan: son nombres de comercios reales).
3. Probar en un celular real después de publicar: hacer un pedido en Casa Merengue y verlo en Mi tienda.
