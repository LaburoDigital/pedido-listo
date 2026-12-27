# Stock y pagos (24/12/2026)

El arreglo del stock está **publicado en `main` desde el 24/12/2026**, con su SQL ya aplicado en la base real (v27 y v31). Los pagos están armados en la rama `claude/pagos-3j7w3f` (v33), sin aplicar ni publicar.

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

### v31: más fácil de manejar y siempre al día (publicado)
- Cada producto tiene en la lista "¿Cuántos quedan?": se agotó, un número o "siempre hay", sin abrir la ficha.
- La web abierta se pone al día sola: al volver a ella, al abrir el pedido y cada minuto. Corrige precio y cantidades del pedido armado y avisa.
- Mi tienda abierta se pone al día sola cada 30 segundos y avisa "Entró un pedido de…". Con Mi tienda cerrada no hay aviso: ahí avisa el WhatsApp.
- Precios, fotos, textos y horarios: se guardan, "Ver y publicar" muestra la web como va a quedar y recién ahí se publica (lo decidió Juan el 24/12). El stock no pasa por ahí: se ve al instante.
- El stock se cuenta de a uno: "Caja x12" aparta y descuenta 12; también entiende "Caja de 24", "Media docena" y "12 unidades". Medidas como "24 cm", "500 g" o "8 porciones" no cuentan. SQL: `supabase/2026-12-24-cajas-por-unidad.sql`, aplicado.
- Si se corta internet justo al pedir, el pedido sale por WhatsApp y se anota solo en Mi tienda cuando vuelve.

### Lo que no resuelve
- Los formularios de pedido propios de cada comercio (rama de muestras) todavía no apartan: hay que pasarlos.
- Alguien podría apartar todo con pedidos falsos. Lo limitan el tope de 40 pedidos cada 10 minutos, las 12 horas y "No puedo" (o cancelar).

## Pagos

Regla para cualquier opción: **la plata va directo a la cuenta del comercio**. Ni Juan ni Pedido Listo la tocan, y nunca se piden ni guardan datos de tarjeta.

Precios de Mercado Pago confirmados el 27/12/2026 en su ayuda oficial de Uruguay (5,99 % al instante o 4,99 % a 21 días, más IVA, sin costo fijo; no incluye retenciones de impuestos). dLocal Go no publica una tarifa vigente para Uruguay: la de acá es de 2024. Handy, según una nota sin fecha: de 2 % (débito) a 5 % (crédito). Volver a mirarlos antes de ofrecerlos.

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

### Lo que está armado (v33, rama `claude/pagos-3j7w3f`)
En cada pedido confirmado hay un botón **Cobrar**:
1. **Ya me pagó con:** efectivo, transferencia o tarjeta. Anota cuánto y muestra lo que falta. No necesita Mercado Pago ni cuesta nada.
2. **Mandarle el link de Mercado Pago:** arma el link por la seña o el total y abre WhatsApp con el mensaje. Cuando el cliente paga, el pedido pasa solo a pagado. Aparece solo si el comercio tiene su cuenta conectada. Con link lo cobran el dueño y el encargado; el mostrador solo anota.

Se elige Mercado Pago porque es la única con precio oficial claro para Uruguay, sin costo fijo, y la que el cliente ya conoce [Probable]. Se cobra después de Confirmar, nunca antes.

**Modo prueba:** la función rechaza cuentas de Mercado Pago que no sean de prueba. Para cobrar de verdad hay que prender `COBROS_REALES`.

Probado en local con un Mercado Pago falso: 82 pruebas (avisos truchos, monto cambiado, pagar dos veces, devoluciones, otro comercio, pantallas en 320, 390, 412 y compu). La firma de los avisos se comparó con la librería oficial. **Falta** probarlo con una cuenta de prueba de Mercado Pago de verdad.

### Para ponerlo en marcha, en este orden
1. Cuentas y permisos (`docs/CUENTAS-Y-PERMISOS.md`).
2. `supabase/2026-12-27-pagos.PROPUESTA.sql`. Para volver: `…VOLVER-ATRAS.sql`. Hasta acá ya sirve "Ya me pagó".
3. Subir la función `cobrar` sin verificación de JWT, y cargar en `cobros_cuentas` una cuenta de prueba con su clave de avisos.
4. Antes de cobrar de verdad: que cada comercio conecte su cuenta desde Mi tienda (OAuth de Mercado Pago, sin construir), guardar esa clave cifrada (Vault) y consultar a un contador por retenciones y facturación.

### Si se integra, obligatorio
- El total lo calcula el servidor con los precios de la base. Hoy lo manda el celular del cliente: para WhatsApp alcanza, para cobrar no.
- "Pagado" sale solo de consultar a Mercado Pago, con la firma del aviso verificada. Nunca porque el cliente volvió a la página.
- Las claves del comercio viven en el servidor, nunca en la web ni en el repo.
- Un pago no se cuenta dos veces, y cancelar un pedido pagado tiene su devolución.

### Sin confirmar
- Si Mercado Pago deja vender solo con cédula o pide RUT, y qué retenciones aplica: preguntar a Mercado Pago y a un contador.
- Si su protección ante contracargos cubre el retiro en el local en Uruguay.
