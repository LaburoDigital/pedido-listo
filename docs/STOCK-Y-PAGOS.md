# Stock y pagos (24/12/2026)

El arreglo del stock está **publicado en `main` desde el 24/12/2026 (v27)**, con su SQL ya aplicado en la base real. Los cambios de la v31 (más abajo) esperan en `claude/siempre-conectadas-3j7w3f`. De pagos no hay nada construido.

## Stock: qué pasaba antes de la v27

Reproducido en la web publicada (dos celulares simulados) y en una base local con las mismas funciones.

| Caso | Hoy |
|---|---|
| Queda 1 y dos clientes lo piden a la vez | Entran los dos. Nadie se entera |
| El dueño confirma un pedido | El stock no baja: hay que tocar − a mano |
| Se cancela un pedido | No devuelve nada (nunca se descontó) |
| Se agota con la página del cliente abierta | El pedido sale igual. Solo avisa si recarga |
| Stock en 0 | Bien: "Agotado por ahora" y no deja sumarlo |
| Dos personas tocan − en Mi tienda a la vez | Se puede perder una resta: guarda el número que veía cada celular. Pasa lo mismo al guardar la ficha o deshacer un cambio viejo |
| "Quedan 3" con opciones "Unidad" y "Caja x12" | Deja pedir 3 cajas: cuenta productos, no unidades |
| Tope de pedidos por día | No existe |

## Stock: el arreglo (publicado, v27)

1. Al enviar, el pedido **aparta** lo suyo 12 horas y recién ahí se abre WhatsApp. Si no alcanza, el cliente lo ve antes y su pedido se corrige solo.
2. **Confirmar** descuenta. "No puedo" (o cancelar) devuelve. A las 12 horas sin confirmar se libera solo; el dueño igual puede confirmarlo si todavía queda.
3. **Máximo de pedidos por día** (Mi tienda > Datos, opcional). El día completo deja de ofrecerse.
4. − y + suman o restan sobre lo que hay de verdad. Guardar la ficha o deshacer un cambio viejo ya no pisa el stock.
5. Si el cliente vuelve a corregir su pedido, la web pregunta si es en lugar del anterior, así no se bloquea con su propia reserva.
6. Si la base no contesta en 6 segundos, el pedido sale igual por WhatsApp con el aviso "La web no pudo revisar si queda".
7. Lo que no tiene cantidad limitada ni tope sigue abriendo WhatsApp al instante, como antes.

### Para ponerlo en marcha, en este orden
1. Hecho: `supabase/2026-12-24-stock-y-cupo.sql` aplicado en la base real. Las webs de hoy siguen andando igual.
2. Hecho: publicado en `main` el 24/12/2026. Para volver atrás alcanza con revertir ese merge: la base sirve para las dos versiones.
3. Después: el dueño carga "¿Cuántos te quedan?" en lo que tenga límite. Hoy ningún producto real lo tiene, así que nada cambia hasta que lo cargue.

### v31: más fácil de manejar y siempre al día (rama, falta un SQL)
- Cada producto tiene en la lista "¿Cuántos quedan?": se agotó, un número o "siempre hay", sin abrir la ficha.
- La web abierta se pone al día sola: al volver a ella, al abrir el pedido y cada minuto. Corrige precio y cantidades del pedido armado y avisa.
- Mi tienda abierta se pone al día sola cada 30 segundos y avisa "Entró un pedido de…". Con Mi tienda cerrada no hay aviso: ahí avisa el WhatsApp.
- Precios, fotos, textos y horarios: se guardan, "Ver y publicar" muestra la web como va a quedar y recién ahí se publica (lo decidió Juan el 24/12). El stock no pasa por ahí: se ve al instante.
- El stock se cuenta de a uno: "Caja x12" aparta y descuenta 12; también entiende "Caja de 24", "Media docena" y "12 unidades". Medidas como "24 cm", "500 g" o "8 porciones" no cuentan. **Necesita `supabase/2026-12-24-cajas-por-unidad.PROPUESTA.sql` en la base real antes de publicar** (probado en una base local; cambia una función y agrega otra).
- Si se corta internet justo al pedir, el pedido sale por WhatsApp y se anota solo en Mi tienda cuando vuelve.

### Lo que no resuelve
- Los formularios de pedido propios de cada comercio (rama de muestras) todavía no apartan: hay que pasarlos.
- Alguien podría apartar todo con pedidos falsos. Lo limitan el tope de 40 pedidos cada 10 minutos, las 12 horas y "No puedo" (o cancelar).

## Pagos

Regla para cualquier opción: **la plata va directo a la cuenta del comercio**. Ni Juan ni Pedido Listo la tocan, y nunca se piden ni guardan datos de tarjeta.

Precios buscados el 24/12/2026 en resúmenes de búsqueda; las páginas no se abrieron enteras. Volver a mirarlos antes de ofrecerlos.

| Opción | Costo sobre $1.000 | Qué necesita | Contra |
|---|---|---|---|
| Transferencia al comercio | $0 para el comercio. Al cliente le puede cobrar su banco | Cuenta bancaria | El dueño tiene que mirar su banco. Un comprobante se falsifica |
| Link de pago de Mercado Pago, que manda el dueño | $73 al instante (5,99 % + IVA) o $61 a 21 días (4,99 % + IVA) | Cuenta de Mercado Pago del comercio | Lo manda a mano. Puede haber contracargos |
| Mercado Pago integrado en la web | Lo mismo | Lo anterior, más un servidor nuestro y permiso del comercio que se renueva cada 180 días | Más trabajo y más para mantener cuando Juan no esté |
| dLocal Go | $61 (4,99 % + IVA, lista de 2024), más US$ 1 por devolución y US$ 5 por contracargo | Cuenta del comercio; requisitos sin confirmar | Menos conocido para el cliente |
| Toke (QR del banco) | La pacta cada comercio con su proveedor | Acuerdo con un proveedor habilitado | Pensado para cobrar en el mostrador |

### Orden recomendado
1. **Poner en marcha el arreglo del stock.** Cobrar algo que no hay es peor que no cobrar.
2. **Cobrar después de Confirmar, sin integrar nada:** el dueño manda su cuenta o su link, y marca "Pagado" cuando ve la plata en su banco o en Mercado Pago, no con el comprobante.
3. **Integrar Mercado Pago solo si un comercio real lo pide** y el paso 2 le queda corto.

### Propuesta concreta para "pagar ahí" (sin construir, espera el sí de Juan)
Dos cosas chicas, sin costo fijo ni servidor:
1. **Que el mensaje de Confirmar lleve cómo pagar:** el monto y la cuenta (hoy ya va la cuenta si eligió transferencia) o el link de Mercado Pago del comercio, según lo que eligió el cliente.
2. **Botón "Pagado" en el pedido:** el dueño lo toca cuando ve la plata. Lleva una columna nueva en `pedidos`: el SQL se muestra antes.

Pagar *antes* de confirmar no conviene en encargos: si el comercio no puede hacerlo, hay que devolver.

### Si se integra, obligatorio
- El total lo calcula el servidor con los precios de la base. Hoy lo manda el celular del cliente: para WhatsApp alcanza, para cobrar no.
- "Pagado" sale solo de consultar a Mercado Pago, con la firma del aviso verificada. Nunca porque el cliente volvió a la página.
- Las claves del comercio viven en el servidor, nunca en la web ni en el repo.
- Un pago no se cuenta dos veces, y cancelar un pedido pagado tiene su devolución.

### Sin confirmar
- Si Mercado Pago deja vender solo con cédula o pide RUT, y qué retenciones aplica: preguntar a Mercado Pago y a un contador.
- Si su protección ante contracargos cubre el retiro en el local en Uruguay.
