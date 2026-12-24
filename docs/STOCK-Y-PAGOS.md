# Stock y pagos (24/12/2026)

Evaluación. **Nada de esto está construido ni aplicado.**

## Stock: qué pasa hoy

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

## Stock: cómo arreglarlo

`supabase/2026-12-24-stock.PROPUESTA.sql`, probado con pedidos simultáneos en una base local: con 1 unidad y 20 pedidos a la vez entra 1; con 5 unidades y 10 pedidos de 2 entran 2; con tope de 3 por día y 10 a la vez entran 3; cancelar dos veces devuelve una sola.

1. Al enviar, el pedido **aparta** lo pedido por 12 horas. Si no alcanza, el cliente lo ve antes de abrir WhatsApp.
2. **Confirmar** descuenta. "No llegó" o cancelar devuelve. A las 12 horas sin confirmar se libera solo.
3. − y + suman o restan sobre lo que hay en la base.
4. Tope opcional de pedidos por día.

Falta para usarlo: sumar `apartar` a `registrar_pedido` (guardando el id de cada producto y la fecha de retiro), que la web espere la respuesta antes de abrir WhatsApp, y Mi tienda (tope por día, que guardar la ficha o deshacer no pise el stock). Si la base no contesta, el pedido tiene que salir igual por WhatsApp, sin apartar.

Riesgo: alguien podría apartar todo con pedidos falsos. Lo limitan el tope que ya existe (40 pedidos cada 10 minutos), las 12 horas y el botón "No llegó".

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
1. **Arreglar el stock.** Cobrar algo que no hay es peor que no cobrar.
2. **Cobrar después de Confirmar, sin integrar nada:** el dueño manda su cuenta o su link, y marca "Pagado" cuando ve la plata en su banco o en Mercado Pago, no con el comprobante.
3. **Integrar Mercado Pago solo si un comercio real lo pide** y el paso 2 le queda corto.

### Si se integra, obligatorio
- El total lo calcula el servidor con los precios de la base. Hoy lo manda el celular del cliente: para WhatsApp alcanza, para cobrar no.
- "Pagado" sale solo de consultar a Mercado Pago, con la firma del aviso verificada. Nunca porque el cliente volvió a la página.
- Las claves del comercio viven en el servidor, nunca en la web ni en el repo.
- Un pago no se cuenta dos veces, y cancelar un pedido pagado tiene su devolución.

### Sin confirmar
- Si Mercado Pago deja vender solo con cédula o pide RUT, y qué retenciones aplica: preguntar a Mercado Pago y a un contador.
- Si su protección ante contracargos cubre el retiro en el local en Uruguay.
