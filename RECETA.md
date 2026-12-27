# Receta

## A. Comercio nuevo: del Instagram al mensaje listo

Todas las webs usan el mismo motor (`motor/`) y la misma Mi tienda (`mi-tienda/`). Un comercio nuevo es **una carpeta con sus datos y colores**: no se copia ni se toca el motor. Si tiene nombre real, va en la rama de muestras, nunca en `main`.

1. **Mirar, sin escribir ni seguir a nadie:** Instagram, Google y su web. Anotar productos, horario, cómo toma pedidos hoy, colores del logo y qué tiene de distinto. Si ya vende bien por otro lado (PedidosYa, web propia), decirlo antes de hacer nada.
2. **Copiar la carpeta** de la muestra que más se le parezca. Nombre: minúsculas y guiones (`panaderia-sur`); ese nombre es su `slug`.

   | Si vende | Copiar |
   |---|---|
   | Productos con sabores, tamaños o cajas (lo más común) | `demos/panel-prueba` |
   | Lo que queda hoy en la vitrina y tortas por encargo | la de vitrina (rama de muestras) |
   | Un menú distinto cada día | la de comanda (rama de muestras) |
   | Una caja que se arma pieza por pieza | la de bombones (rama de muestras) |

3. **Cambiar estos archivos:**

   | Archivo | Qué lleva |
   |---|---|
   | `config.js` | `slug`, nombre, bajada, WhatsApp vacío, pestañas, `semana` (domingo a sábado, `null` = cerrado), `cerrado_fechas`, `anticipacion`, textos de retiro y datos que se piden. Con `vitrina: { foto, frase, boton, comprar, sumar }`, portada con foto, ofertas y tarjetas grandes (ejemplo: Casa Merengue; los colores van en `marca.css`). **Sin `base`** mientras sea muestra. |
   | `marca.css` | Colores, letra y formas: las variables de arriba de todo. |
   | `datos-demo.js` | Productos y pedidos de ejemplo. Los usan la web y su Mi tienda. Al cambiarlos, subir `version`. |
   | `fotos-demo.js` | Fotos de ejemplo. Puede quedar vacío si los productos usan links. |
   | `index.html` | Logo, portada y el orden de las secciones. Revisar título, `noindex` y las rutas a `motor/`. |

   En las muestras con forma propia de pedir, lo suyo está en `pedido.js`.
4. **Una pieza propia, solo si le sirve:** en Casa Merengue es la torta a medida (`torta.js`). Se engancha con `window.FIRMA`, sin tocar el motor. Si no la necesita, borrar el archivo, su `<script>`, su sección y su pestaña.
5. **Avisos de muestra:** "precios y fotos de ejemplo" arriba y WhatsApp vacío o de prueba.
6. **Mirarla:** `python3 -m http.server 8806` y abrir la web con `?demo` y `/mi-tienda/?demo=<slug>`. Si su carpeta no está al lado de `mi-tienda/`, sumarla en `webs` de `mi-tienda/config.js`. **Probar** como dice `CLAUDE.md`: pedir, ver el total, día cerrado, pedido en Mi tienda, confirmar, cambiar un precio, publicar y verlo en la web.
7. **Video:** `videos/LEEME.md` en la rama de muestras. Cambiar nombre, colores y pasos.
8. **Mensaje de WhatsApp** (se le muestra a Juan y espera su sí):
   > Hola! Soy Juan, de Pedido Listo. Vi [algo concreto de ellos] y les armé una muestra de cómo podrían tomar pedidos: [link]. El cliente elige, y les llega el pedido escrito por WhatsApp con el total y la hora. Los precios son de ejemplo. Si les interesa lo charlamos, sin compromiso.
9. **Si dice que sí:** confirmar productos, precios, horario, feriados y WhatsApp con el comercio; fotos suyas; crear las cuentas (parte C) y recién ahí publicar. Para pasarla de muestra a real:
   1. Sumar `base: { url, key }` en su `config.js` y su WhatsApp.
   2. En Mi tienda, con la cuenta de administrador: **+ Nuevo comercio** (el `slug` sale del nombre) con el mail de quien lo maneja. Sale la contraseña de la primera vez, lista para pasarla por WhatsApp. Después, cargar sus productos y tocar Publicar.
   3. Guardar esa publicación como `catalogo.js` (mirar el de `demos/panel-prueba`): es lo que se ve si la base no contesta.
   4. `sh scripts/armar.sh <carpeta> <salida>` deja una carpeta que funciona sola, con el motor y Mi tienda adentro. Es lo que se sube, con el sí de Juan.

### Si se cambia el motor o Mi tienda

El cambio les llega a todos: probar Casa Merengue **y** las cinco muestras. Después `sh scripts/version.sh <número siguiente>` y, en la rama de muestras, `sh traer-motor.sh`. Una mejora que sirve para un solo comercio va en su carpeta, no en el motor.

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

El comercio guarda las contraseñas y los códigos de recuperación. Juan no las guarda en el repo ni en un chat.

### Límites que importan

- **Supabase gratis:** 2 proyectos activos por persona, contando todas las organizaciones donde es Owner o Administrator. Por eso el dueño es el comercio y **Juan entra como Developer**: así no le consume cupo. 500 MB de base, 1 GB de archivos, 5 GB de tráfico por mes, 50.000 usuarios.
- **Se pausa con poca actividad en 7 días.** Unos pocos pedidos a la base por día alcanzan para evitarlo. Una vez pausada, hay plazo para reactivarla: la documentación dice 1 año y un aviso viejo dice 90 días. Contar con 90.
- **Se entra con mail y contraseña, sin mandar mails.** El mail propio de Supabase solo le llega a los miembros del equipo del proyecto. Si alguien olvida la contraseña, se le hace otra desde Mi tienda > Quién entra.
- **Cloudflare:** visitas a archivos estáticos gratis y sin límite. Para proyectos nuevos recomienda **Workers con archivos estáticos** en vez de Pages (Pages sigue andando). Si un proyecto de Pages se crea arrastrando la carpeta, después no se puede conectar a GitHub.
- **Netlify gratis:** 300 créditos por mes; cada publicación gasta 15 y cada GB 20. Al llegar a cero **se apagan todas las webs de la cuenta** hasta el mes siguiente. Sirve para muestras, no para la entrega.

### Para que la base no se pause

Una tarea programada en el Cloudflare del comercio (gratis, hasta 5 por cuenta) que lee la web unas veces por día. No usar GitHub Actions: en repos públicos GitHub la apaga tras 60 días sin actividad, justo cuando nadie mantiene nada.

### Falta construir antes de la primera entrega

1. **Un SQL único** que arme la base de un comercio desde cero (hoy está repartido).
2. **La tarea que despierta la base.**
3. **Las fotos servidas por Cloudflare.** Desde Supabase gastan los 5 GB: con 1 MB de fotos por visita son unas 5.000 visitas por mes.
4. **Que `catalogo.js` se renueve solo.** Hoy se guarda a mano en cada entrega; si la base falla, la web muestra esa copia y avisa que puede haber precios sin actualizar.

Ya está hecho: la copia del catálogo dentro de la web, la librería de Supabase fija dentro del proyecto y el WhatsApp de ayuda en `mi-tienda/config.js`.

### El costo de esta forma

Una mejora de la base hay que aplicarla en cada comercio, no una vez. Con 3 a 5 comercios se maneja; con 20, no. La alternativa es una sola base para todos (así está hecha hoy, y entra en el plan gratis mientras no pase los límites), pero ese día habría que mudar a cada uno.

### El día que Juan se baja

1. Avisar con un mes. Confirmar que el comercio entra solo a todas sus cuentas.
2. Ver que el dominio esté a su nombre, con su tarjeta y renovación automática. **Si vence, se cae la web.**
3. Pasarle una copia de los productos, los pedidos y las fotos, y el código de su web.
4. Cambiar el WhatsApp de ayuda y sacar a Juan de Supabase, de Cloudflare y de los administradores de Mi tienda, y dejar a alguien del comercio como administrador: si no, nadie puede hacer cuentas de dueño.
5. Probar juntos: entrar a Mi tienda, cambiar un precio, mirar la vista previa, publicar y hacer un pedido.
6. Dejarle una hoja: qué pagar y cuándo, cómo reactivar la base si se pausa, y a quién llamar.

Decirlo claro al vender: la web es suya y sigue andando, pero los planes gratis los decide cada empresa y pueden cambiar.
