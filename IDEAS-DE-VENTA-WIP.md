# Ideas de venta (a medio hacer, 16/12/2026)

Juan eligió tres ideas. Quedaron a medias cuando el trabajo pasó a la sesión de Claude Code. Nada de esto está publicado en Netlify.

Hecho (sin probar en navegador):
- Supabase: tabla `pedidos`, RPC `registrar_pedido`, columna `productos.encargo_hasta` (ya aplicado, ver `supabase/`).
- Mi tienda: pestaña Pedidos (por entregar / todos / clientes con botón Escribirle), campo "Se encarga hasta" en el producto. Datos de ejemplo en el modo `?demo`.
- Casa Merengue (`demos/panel-prueba`): guarda cada pedido al tocar Enviar (sin esperar, WhatsApp abre igual), campo "Tu celular", línea "Encargos hasta el …, quedan N días" y cierre automático, extras del cumple en el carrito (velas con número, cartelito con nombre).
- Rama `ideas-de-venta-wip-comercios` (sobre `sitios-comercios`): In Her Oven y Dulce María con el mismo registro de pedidos y el hueco `#cartExtra` en el carrito.

Falta:
- In Her Oven: fechas de fiesta en la tira de días (Nochebuena hasta el 21, Fin de año hasta el 28) y "¿Es para regalar?" en el carrito (caja con moño y tarjetita).
- Dulce María: varias cajas iguales para regalar (fin de año) con descuento por cantidad y nombres para las tarjetas, y sugerencia de un producto que complemente en el carrito.
- Casa Merengue: poner `encargo_hasta` a un producto de prueba y publicar.
- Probar todo a 390 px (ver REGLAS-DISENO en la carpeta del proyecto), subir a Netlify Drop y avisarle a Juan.
- Regla 10: cada web hace cosas distintas, no versiones de lo mismo.
