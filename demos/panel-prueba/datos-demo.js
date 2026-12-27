// Datos de arranque de la muestra: la web con ?demo y Mi tienda con ?demo salen de acá. Al cambiarlos, subir "version".
// pedidos: [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
// las fotos están al lado de este archivo, se abra desde la web o desde Mi tienda
const FOTOS = new URL(".", document.currentScript.src).href;
window.DEMO_DATOS = {
  version: 16, slug: "panel-prueba", nombre: "Casa Merengue",
  borrador: {
    nombre: "Casa Merengue", subtitulo: "Pastelería · boxes y tortas a medida", whatsapp: "", instagram: "",
    aviso: "Pedidos con 48 h de anticipación", promo_texto: "10% menos pagando en efectivo", promo_hasta: "2026-12-31",
    semana: [null, null, ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"]],
    cerrado_fechas: ["2026-12-25", "2027-01-01"], anticipacion: 2,
    direccion: "Plaza Independencia, Montevideo", entrega: "ambos",
    zonas: [{ nombre: "Centro", precio: 120 }, { nombre: "Pocitos", precio: 150 }, { nombre: "Carrasco", precio: 250 }, { nombre: "Otro barrio", precio: null }],
    pagos: ["efectivo", "transferencia", "mercadopago"], sena: 50,
    historia_nombre: "Elena", historia_frase: "El merengue se dora el mismo día que lo venís a buscar.",
    historia_texto: "Mi abuela batía el merengue con un tenedor.\nEn casa no había batidora. Había un bol de lata, seis claras y Nelly, mi abuela, que batía mirando la novela y nunca se equivocaba el punto.\nMe dejó el cuaderno, con manchas de limón en casi todas las hojas. Hoy tengo batidora, pero las recetas son esas. Las hago yo, de a una, y si no me la comería no sale.",
    historia_foto: `${FOTOS}foto-historia.jpg`,
    retiro_texto: "Elegís el día de retiro y te confirmamos por WhatsApp.",
    retiro_lineas: ["Retiro de martes a sábado.", "Pedidos grandes con más anticipación."]
  },
  productos: [
    { id: "box", nombre: "Box de regalo", categoria: "Para regalar", precio: 990, destacado: true, etiqueta: "La más regalada", encargo_hasta: new Date(Date.now() + 6 * 864e5).toLocaleDateString("sv-SE"),
      descripcion_corta: "Seis mini tortas, todas distintas, en su caja.",
      descripcion_larga: "Nació porque nadie se decidía por una sola. Van chocolate, limón, frutos rojos, pistacho, zanahoria y dulce de leche. La cierro con cinta y, si me decís para quién es, le escribo la tarjetita a mano.",
      opciones: [{ nombre: "Tamaño", valores: ["Caja de 6", "Caja de 12"], precios: [990, 1790] }] },
    { id: "lemon", nombre: "Lemon pie", categoria: "Tortas y tartas", precio: 220,
      descripcion_corta: "Limón bien ácido y merengue dorado a soplete.",
      descripcion_larga: "Es la receta de la tapa del cuaderno, la que tiene más manchas. La crema lleva limón de verdad y mucho, para que el merengue tenga contra qué pelear. Lo doro el mismo día, así llega con los picos crocantes.",
      opciones: [{ nombre: "Tamaño", valores: ["Porción", "Entero, 8 porciones"], precios: [220, 1450] }] },
    { id: "choux", nombre: "Choux de frutilla", categoria: "Tortas y tartas", precio: 240, precio_anterior: 290,
      descripcion_corta: "Masa crocante, crema batida y frutillas frescas.",
      descripcion_larga: "Se arma a último momento, porque si espera se ablanda. Por eso te pregunto la hora: quiero que cruja cuando lo muerdas. Un consejo: servilleta a mano." },
    { id: "tarta", nombre: "Tarta de frutas", categoria: "Tortas y tartas", precio: 230,
      descripcion_corta: "Masa de manteca, crema pastelera y fruta del día.",
      descripcion_larga: "La fruta la elijo a la mañana, en la feria. Si las frutillas no están dulces, no van, y te aviso qué puse en su lugar.",
      opciones: [{ nombre: "Fruta", valores: ["Surtida", "Solo frutilla", "Solo arándanos"] }] },
    { id: "carrot", nombre: "Carrot cake", categoria: "Tortas y tartas", precio: 230,
      descripcion_corta: "Zanahoria, nuez y crema de queso.",
      descripcion_larga: "La hice para una amiga que decía que las tortas con verdura no eran tortas. Se llevó la mitad. Es húmeda, con canela y mucha nuez arriba.",
      opciones: [{ nombre: "Tamaño", valores: ["Porción", "Entera, 10 porciones"], precios: [230, 1700] }] },
    { id: "cakepops", nombre: "Cake pops", categoria: "Paletas", precio: 110, precio_anterior: 140,
      descripcion_corta: "Bocados de torta bañados en chocolate.",
      descripcion_larga: "Los inventé para los cumples de mis sobrinos: se comen con una mano y no hace falta plato. Adentro son torta de chocolate, húmeda. Van surtidos.",
      opciones: [{ nombre: "Presentación", valores: ["Unidad", "Caja x6", "Caja x12"], precios: [null, 600, 1150] }] },
    { id: "paletas", nombre: "Mini paletas", categoria: "Paletas", precio: 120, stock: 10,
      descripcion_corta: "Chiquitas, para la mesa dulce o para el café.",
      descripcion_larga: "Las decoro de a una, con pinza y paciencia. No hay dos iguales. Si es para un cumple, contame los colores.",
      opciones: [{ nombre: "Sabor", valores: ["Chocolate", "Oreo", "Dulce de leche"] }] },
    { id: "sable", nombre: "Galletas sablé", categoria: "Para regalar", precio: 450,
      descripcion_corta: "De manteca, decoradas a mano. Plato de 16.",
      descripcion_larga: "Mucha manteca y nada de apuro. Las pinto a la noche, con la radio prendida. En lata aguantan una semana, aunque en casa nunca llegaron al martes." }
  ].map((p) => ({ imagen_url: `${FOTOS}foto-${p.id}.jpg`, ...p })),
  pedidos: [
    ["Lucía Pérez", "099123456", 3, "11:00", [["2", "Box de regalo", "Tamaño: Grande"], ["6", "Mini paletas", "Sabor: Oreo"]], 2700, "Es para regalar, ¿le ponen moño?", "nuevo", 2],
    ["Carla Núñez", "091222333", 2, "16:00", [["1", "Cake pops", "Presentación: Caja x12"]], 1150, "", "confirmado", 6],
    ["Valentina Rocha", "099555444", 1, "11:00", [["2", "Lemon pie", "Tamaño: Entero, 8 porciones"], ["12", "Choux de frutilla", ""]], 5780, "", "confirmado", 21],
    ["Diego Sosa", "094777888", 1, "15:30", [["1", "Lemon pie", "Tamaño: Entero, 8 porciones"], ["12", "Choux de frutilla", ""], ["1", "Cake pops", "Presentación: Caja x12"]], 5480, "Una de las chicas es alérgica al maní", "confirmado", 9],
    ["Martín Silva", "098765432", 1, "12:00", [["12", "Cake pops", ""]], 1320, "", "listo", 20],
    ["Lucía Pérez", "099123456", -12, "", [["1", "Galletas sablé", ""]], 450, "", "entregado", 260]
  ]
};
