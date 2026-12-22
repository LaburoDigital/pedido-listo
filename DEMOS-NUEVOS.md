# Muestras nuevas (21/12/2026)

Rama `demos-comercios-2`, sale de `sitios-comercios`. **Nunca va a main**: lleva nombres reales de negocios.
Cada muestra es un solo `index.html` (sin archivos aparte), con noindex. Colores, letras, productos y horarios salen de sus Instagram; precios y el menú diario de República son de ejemplo, y lo dice arriba de todo.
No se contactó a ningún comercio: los mensajes de abajo esperan el sí de Juan.

## Qué se sabe de cada uno

Revisado el 21/12/2026 en sus Instagram y Google, solo mirando (sin escribir ni seguir a nadie). Colores sacados del logo con cuentagotas; letra parecida a la de su marca; productos los que muestran en sus posteos. Precios siguen siendo de ejemplo.

### Amour du Chocolat
- Instagram @amour_du_chocolat06 (5.394 seguidores, 496 posteos), Facebook amourduchocolat. Pocitos, Montevideo.
- Bio: "El chocolate es mi pasión. Regalate y regalá dulzura." Hace chocolate para diabéticos, veganos e intolerantes a la lactosa.
- Logo: círculo turquesa (#8CEEED), letra cursiva marrón (#62370A) y una corona.
- Productos: bombones pintados (rojos con vetas doradas, verdes, dorados), árboles de Navidad de chocolate, tabletas calendario de Adviento, mendiants, tortas piñata, cajas y chocolatines "Felices fiestas" para empresas, masterclass.
- No publica horario ni WhatsApp en el perfil: a confirmar con ella. Ya le contestó a Juan que charla en unos días.
- **Cambios en la muestra:** sello turquesa con corona y letra cursiva (Lobster Two), paleta turquesa y marrón. Elegís versión de la caja (clásico, sin azúcar, vegano). Sabores arrancan con sus bombones pintados. "Tabletas" pasó a "Navidad y algo más" con árbol, calendario de Adviento, mendiants, torta piñata y tableta 70% sin azúcar. Empresas: caja o chocolatines con el nombre de la empresa.
- **Firma (igual):** la caja de bombones se arma casillero por casillero (4, 9 o 16), cuenta regresiva para Navidad, presupuesto para empresas.

### Camomila Pastelería
- Instagram @camomilapasteleria (36 mil seguidores), de Camila Gancio. "Pastelería desde 2011". Brito del Pino 1057 esq. Libertad.
- Horario: martes a sábado de 11 a 20; domingo y lunes cerrado.
- **Toma pedidos por WhatsApp** (099 474 077, link en la bio) y teléfono 2709 1718. Google: 4,8 (253 reseñas).
- Logo: círculo verde (#28AD78) con una margarita blanca; destacados en verde y rosa (#F88EA4). El local tiene marcos verdes.
- Productos: carrot cake (la que más nombran), tarteletas de frutas, choux, árbol de pistacho, indis (cajas de 6 para las fiestas), rosca de Navidad, tortas personalizadas, cena de Navidad para 5.
- **Cambios en la muestra:** logo verde con margarita, letra redonda (Nunito), verde y rosa. Horario real en el aviso de abierto, en la reserva y en los encargos (no deja domingo ni lunes). Vitrina y tortas con sus productos; la caja de 6 indis se dibuja como caja.
- **Firma (igual):** vitrina de hoy con barrita de cuántas quedan, reserva a una hora; tortas por encargo cortadas en porciones con 2 días de anticipación.

### República Rotisería & Café
- Instagram @republica_rotiseria (31,1 mil seguidores). Acevedo Díaz 1269, Cordón. Google: 4,6 (819 reseñas).
- Horario: martes a sábado de 9 a 20, domingo de 12 a 16, lunes cerrado. "Sin reservas".
- **Ya toma pedidos:** para levantar, por teléfono al 2401 7547; y el link de su bio es su local en **PedidosYa** (envíos). No encontré web propia (Google da el Instagram y guías). No toman pedidos por WhatsApp.
- Logo: círculo amarillo (#F5BC15). Destacados: círculos rojos (#DB2524) con letras amarillas, gordas y redondeadas, contorno negro ("r e p u").
- Productos que muestran: empanadas (hongos, carne y aceitunas, camarones, queso y verdeo), medialunas, bowl de frutas con granola, torta de merengue y frutillas, soft de sambayón, bizcochuelo de oliva; en reseñas jesuita y lemon pie.
- **Cambios en la muestra:** cabecera roja con círculo amarillo y "repu", letra gorda redondeada (Fraunces), amarillo/rojo/negro. Días Mar a Dom con el horario real (domingo turnos de 12 a 16). Empanadas y dulces reales. Aclara "sin reservas" y que los envíos siguen por PedidosYa.
- **Lo que les sumaría:** hoy el pedido para levantar es por teléfono. La muestra lo cambia por una comanda que llega escrita por WhatsApp con hora de retiro, sin atender llamadas. Envíos no compite: ya tienen PedidosYa.
- **Firma (igual):** menú por día, comanda impresa, hora de retiro cada 30 minutos, no mezcla días, cierra Navidad y Año Nuevo, café con leche a elección.

## Rediseño (22/12/2026, pedido de Juan)
Lo común a las tres, tomado de lo que repiten las buenas webs y apps de comida (PedidosYa, Rappi, temas de pastelería de Shopify, guías de Baymard sobre pedidos de comida):
- **Perfil arriba:** portada con luces de sus colores, logo en círculo, nombre, aviso de abierto o cerrado y datos en pastillas.
- **Pestañas fijas** arriba que siguen al scroll (saltan a cada sección).
- **Todo redondeado:** tarjetas grandes con sombra suave, botón **+** redondo que suma con un toque y se vuelve − 1 + cuando ya hay.
- **Opciones en una hoja que sube desde abajo**, que muestra solo lo que ese producto necesita.
- **Barra del pedido flotante** con cantidad y total; abre el pedido en otra hoja. Días y horas se eligen tocando círculos, sin calendario.
- **Margen de abajo:** el pie tenía el margen pisado por `.wrap` y quedaba tapado por la barra en iPhone. Ahora se respetan la zona segura y 120 px libres.

Opciones sin sentido que se sacaron:
- **Camomila:** la caja de indis mostraba porciones porque el CSS le ganaba a `hidden`. Ahora la caja pide cuántas cajas y el día, y nada más. La rosca no tiene cartel; la personalizada pide la idea en vez del cartel; el carrot cake pide porciones y cartel. Feriados 25/12 y 1/1 sin encargos (a confirmar con ellos).
- **República:** el café de filtro ya no pregunta leche. Cortado y flat white la eligen en la hoja. Las horas pasadas no se muestran y los días van en orden de fecha.
- **Amour:** en vegano no se pueden elegir sabores con leche (dulce de leche, café con leche, chocolate blanco, caramelo); en sin azúcar, dulce de leche ni caramelo. Si cambiás de versión con la caja armada, saca esos bombones y avisa.

## Cómo se probó
Vista de celular a 390 y 320 px (iPhone), tocando todo, también después del rediseño: nada se corre de costado y no hay errores. Revisado a distintas horas (antes de abrir, de noche, domingo y sábado de noche): los avisos de abierto o cerrado y las horas de retiro cambian bien. El mensaje de WhatsApp sale completo en las tres.

## Mensajes propuestos (esperan el sí de Juan)

**Amour du Chocolat** (por el chat donde ya contestaron):
> Hola! Soy Juan, de Pedido Listo. Mientras tanto te armé una muestra de cómo podría ser tu web de pedidos: [link]. El cliente arma su caja eligiendo cada bombón y te llega el pedido completo por WhatsApp. Los sabores y precios son de ejemplo, se ajustan a los tuyos. Cuando puedas lo charlamos!

**Camomila Pastelería:**
> Hola! Soy Juan, hago webs de pedidos para pastelerías de Montevideo. Me copó lo de Camomila y les armé una muestra: [link]. La gente ve lo que queda hoy en la vitrina, lo reserva para retirar a una hora y las tortas se encargan con fecha. Los precios son de ejemplo. Si les interesa lo charlamos, sin compromiso.

**República Rotisería & Café:**
> Hola! Soy Juan, de Pedido Listo. Les armé una muestra de pedidos para levantar pensada para República: [link]. En vez de atender el teléfono, el cliente ve el menú del día, elige la hora de retiro y les llega la comanda armada por WhatsApp. Los envíos siguen por PedidosYa. Menú y precios de ejemplo. Si les sirve lo vemos, sin compromiso.

`[link]` = donde se publique cada muestra (falta definirlo: a definir; GitHub Pages solo con el OK de Juan).

## Reservas a futuro y Mi tienda de muestra (pedido de Juan)

Cada muestra trae su propia Mi tienda, sin cuenta: `<web>/mi-tienda/?demo` (para borrar todo y empezar de cero: `?demo&reiniciar`).
Lo que se cambia y se publica ahí (precios, productos, ocultar, horario por día, días que no abre, aviso, promo) se ve en la web
**del mismo celular**, y los pedidos que se mandan desde la web entran a Pedidos agrupados por día (hoy, mañana, el jueves 24…).

- **Camomila**: la vitrina se reserva para hoy o para cualquier día que abra; encargos con día y hora.
- **República**: el día se elige arriba (y en la comanda); los platos del menú de otro día se sacan con aviso.
- **Amour du Chocolat**: día desde mañana y hora (retiro) o mañana/tarde (envío). Horario de ejemplo.
- **In Her Oven / Dulce María**: pasadas al modo nuevo (perfil, pestañas, + redondo, pedido como hoja, barra flotante)
  con la capa `_comun/muestra-plantilla.*`. Día y hora dentro del pedido. En la muestra los pedidos **no** van a su Mi tienda de verdad.
- **Feriados**: no se inventan. 25/12, 1/1 (y 6/1 en In Her Oven) quedan abiertos, **a confirmar con cada comercio**; se marcan en "Días que no abrís".

Fuente compartida: `_panel/` (Mi tienda) y `_comun/` (puente y capa). Después de tocarlas: `./armar-muestras.sh` (copia a cada carpeta,
así cada una se sube sola a Netlify Drop).

Casa Merengue (la de muestra en main, `demos/panel-prueba`) quedó en el modo nuevo en la rama `claude/funny-keller-3j7w3f`, **sin merge**.

## Que no se vea genérico (22/12/2026, pedido de Juan tras probar en su iPhone)
Reemplaza lo de "todo redondeado" y "datos en pastillas" del rediseño anterior.
- **Tipografía propia de cada comercio, incrustada** (`tipos.css`, licencia libre OFL): antes se pedían a Google y donde no hay internet (el visor de Claude) las cinco caían en la misma letra. Camomila: Overlock + Karla. República: Fraunces + Archivo + IBM Plex Mono. Amour: Lobster Two + Jost. In Her Oven: Sansita + Cabin. Dulce María: DM Serif Display + Work Sans + Caveat.
- **Cada una lista distinto** (`marca.css`): vitrina en fichas y encargos en renglones / pizarra con precio de comanda / carta de bombonería / recetario / tarjetas con doble filete dorado.
- **El + o "Elegir" va en la fila del precio**, nunca encima del texto; 44 px mínimo para tocar.
- **Sin rótulos de plantilla:** fuera "-13%", "Te ahorrás", "Paso 1", "Catálogo de fiestas". Una oferta se lee "$140 antes $160".
- **Sin dibujos de productos.** Si el producto no tiene foto en Mi tienda, se muestra solo texto; cuando se carga una y se publica, aparece.
- **Fotos:** las 52 son generadas (no son fotos de cada comercio) y la web lo avisa arriba: "fotos de ejemplo". Originales en `fotos/<comercio>/<producto>.png`; `cargar-fotos.py` las pasa livianas a `mi-tienda/fotos-demo.js`.

## Acomodar la foto (Mi tienda)
Antes la foto se subía entera y cada web la recortaba al medio, sin poder corregirla. Ahora, al elegir una foto, se abre "Acomodá la foto": mover con un dedo, acercar con dos o con la barra, y girar. Se guarda cuadrada y las webs la muestran cuadrada, así sale lo mismo que se vio. Con "Acomodar" se corrige después: mientras la ficha sigue abierta parte de la foto entera; una vez guardada, solo se puede acercar más sobre la ya recortada (la original no se guarda).
Si se toca Guardar mientras sube, avisa y espera.
