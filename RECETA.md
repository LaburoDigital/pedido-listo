# Receta

Con la plantilla única todavía sin hacer, un comercio nuevo se copia de la muestra que más se le parezca. Cuando esté, esta receta se achica a llenar una ficha.

## A. Comercio nuevo: del Instagram al mensaje listo

1. **Mirar, sin escribir ni seguir a nadie:** Instagram, Google y su web. Anotar productos, horario, cómo toma pedidos hoy, colores del logo y qué tiene de distinto. Si ya vende bien por otro lado (PedidosYa, web propia), decirlo antes de hacer nada.
2. **Elegir la base** en la rama de muestras: pocas opciones y reservas por día (vitrina), menú por día, caja para armar, o catálogo con opciones. Copiar la carpeta.
3. **Adaptar:** `marca.css` y `tipos.css` (colores y letra), productos, `semana` (horario por día), `cerrado_fechas`, `anticipacion`, dirección y su `mi-tienda/datos-demo.js`. Mismo `id` de producto en la web y en Mi tienda.
4. **Avisos de muestra:** "precios y fotos de ejemplo" arriba, `noindex`, WhatsApp vacío o de prueba.
5. Correr `./armar-muestras.sh` (sumar la carpeta nueva a la lista).
6. **Probar** como dice `CLAUDE.md`: pedir, ver el total, día cerrado, pedido en Mi tienda, confirmar, cambiar un precio y verlo en la web.
7. **Video:** `videos/LEEME.md` en la rama de muestras. Cambiar nombre, colores y pasos.
8. **Mensaje de WhatsApp** (se le muestra a Juan y espera su sí):
   > Hola! Soy Juan, de Pedido Listo. Vi [algo concreto de ellos] y les armé una muestra de cómo podrían tomar pedidos: [link]. El cliente elige, y les llega el pedido escrito por WhatsApp con el total y la hora. Los precios son de ejemplo. Si les interesa lo charlamos, sin compromiso.
9. **Si dice que sí:** confirmar productos, precios, horario, feriados y WhatsApp con el comercio; fotos suyas; crear las cuentas (parte C) y recién ahí publicar.

## B. Cambio de temporada

1. Preguntar solo: qué productos, precio, desde y hasta cuándo, último día para encargar.
2. **Lo que el dueño ya puede hacer solo en Mi tienda:** productos nuevos, fotos, precio por opción, "se encarga hasta", promo con fecha, aviso y días cerrados. Si alcanza con eso, no tocar código.
3. **Con código:** portada, color de acento o una forma de pedir especial. Todo con fecha de fin, para que se apague solo.
4. Probar con el reloj en tres momentos: antes, durante y al día siguiente de terminar.
5. Mostrarle a Juan, y publicar con su sí. Anotar en `DONDE-QUEDE.md` qué hay que sacar y cuándo.

Fechas: Día de la Madre (mayo), Día del Niño (agosto), Halloween (31/10), Navidad y Fin de año, San Valentín (14/2), Pascua. Empezar un mes antes.

## C. Entrega y traspaso

**Idea:** cada comercio es dueño de sus cuentas desde el primer día. Si Juan deja de mantenerla, la web sigue. Lo único que se paga sí o sí es el dominio.

Verificado el 23/12/2026 con búsquedas limitadas a los sitios oficiales; las páginas no se pudieron abrir enteras. **Volver a mirar los números antes de armar el primero.**

### Qué cuenta se crea, con el mail del comercio

| Cuenta | Para qué | Costo | Quién paga |
|---|---|---|---|
| Gmail del comercio | Dueño de todo lo demás | $0 | - |
| Dominio | La dirección de la web | .com cerca de US$10,50 al año en Cloudflare, sin recargo (precio visto en sitios de terceros). .com.uy: sin tarifa oficial confirmada, los revendedores van de $485 a $1.800 al año | Primer año en la instalación; después el comercio, con su tarjeta y renovación automática |
| Cloudflare | Publicar la web y despertar la base | $0 | - |
| Supabase | Productos, pedidos y entrada a Mi tienda | $0 | - |
| Resend | Mail para entrar a Mi tienda | $0 | - |

El comercio guarda las contraseñas y los códigos de recuperación. Juan no las guarda en el repo ni en un chat.

### Límites que importan

- **Supabase gratis:** 2 proyectos activos por persona, contando todas las organizaciones donde es Owner o Administrator. Por eso el dueño es el comercio y **Juan entra como Developer**: así no le consume cupo. 500 MB de base, 1 GB de archivos, 5 GB de tráfico por mes, 50.000 usuarios.
- **Se pausa con poca actividad en 7 días.** Unos pocos pedidos a la base por día alcanzan para evitarlo. Una vez pausada, hay plazo para reactivarla: la documentación dice 1 año y un aviso viejo dice 90 días. Contar con 90.
- **Mail propio de Supabase: no sirve.** 2 por hora y solo a miembros del equipo. Hace falta Resend (3.000 por mes, 100 por día), y Resend exige verificar un dominio propio. **Sin dominio no hay mails de entrada.**
- **Cloudflare:** visitas a archivos estáticos gratis y sin límite. Para proyectos nuevos recomienda **Workers con archivos estáticos** en vez de Pages (Pages sigue andando). Si un proyecto de Pages se crea arrastrando la carpeta, después no se puede conectar a GitHub.
- **Netlify gratis:** 300 créditos por mes; cada publicación gasta 15 y cada GB 20. Al llegar a cero **se apagan todas las webs de la cuenta** hasta el mes siguiente. Sirve para muestras, no para la entrega.

### Para que la base no se pause

Una tarea programada en el Cloudflare del comercio (gratis, hasta 5 por cuenta) que lee la web unas veces por día. No usar GitHub Actions: en repos públicos GitHub la apaga tras 60 días sin actividad, justo cuando nadie mantiene nada.

### Falta construir antes de la primera entrega

1. **Copia del catálogo dentro de la web.** Hoy, si la base se pausa o falla, la web real no tiene productos que mostrar (`products.js` está vacío). Con una copia, el cliente igual puede pedir por WhatsApp. Es lo que más protege.
2. **Un SQL único** que arme la base de un comercio desde cero (hoy está repartido).
3. **La tarea que despierta la base.**
4. **Las fotos servidas por Cloudflare.** Desde Supabase gastan los 5 GB: con 1 MB de fotos por visita son unas 5.000 visitas por mes.
5. **Librería de Supabase fija y dentro del proyecto**, no la última versión desde otro sitio.
6. **Botón de ayuda de Mi tienda** configurable: hoy apunta al WhatsApp de Juan.

### El costo de esta forma

Una mejora de la base hay que aplicarla en cada comercio, no una vez. Con 3 a 5 comercios se maneja; con 20, no. La alternativa es una sola base para todos (así está hecha hoy, y entra en el plan gratis mientras no pase los límites), pero ese día habría que mudar a cada uno.

### El día que Juan se baja

1. Avisar con un mes. Confirmar que el comercio entra solo a las cinco cuentas.
2. Ver que el dominio esté a su nombre, con su tarjeta y renovación automática. **Si vence, se cae la web y no llegan los mails para entrar.**
3. Pasarle una copia de los productos, los pedidos y las fotos, y el código de su web.
4. Cambiar el WhatsApp de ayuda y sacar a Juan de Supabase, Cloudflare y Resend.
5. Probar juntos: entrar a Mi tienda, cambiar un precio, publicar y hacer un pedido.
6. Dejarle una hoja: qué pagar y cuándo, cómo reactivar la base si se pausa, y a quién llamar.

Decirlo claro al vender: la web es suya y sigue andando, pero los planes gratis los decide cada empresa y pueden cambiar.
