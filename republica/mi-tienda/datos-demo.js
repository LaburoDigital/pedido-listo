// Datos de arranque de la Mi tienda de muestra de República (los productos tienen el mismo id que en la web).
// Para sumar un plato a un día: categoría "Menú del martes", "Menú del miércoles", etc.
window.DEMO_DATOS = {
  version: 7,
  slug: "republica",
  nombre: "República",
  ocultar: ["opciones", "hero_foto", "hero_titulo", "hero_texto", "horario", "promo_hasta"],
  tema: { accent: "#db2524", "accent-soft": "#fde7e6", bg: "#fbf6ec" },
  borrador: {
    nombre: "República", subtitulo: "Rotisería & café", whatsapp: "", instagram: "https://instagram.com/republica_rotiseria",
    aviso: "", promo_texto: "", promo_hasta: "",
    horario: "Martes a sábado de 9 a 20, domingo de 12 a 16",
    semana: [["12:00", "16:00"], null, ["09:00", "20:00"], ["09:00", "20:00"], ["09:00", "20:00"], ["09:00", "20:00"], ["09:00", "20:00"]],
    cerrado_fechas: [],
    retiro_texto: "Para llevar, en Acevedo Díaz 1269. Envíos por PedidosYa.",
    retiro_lineas: ["Sin reservas."]
  },
  productos: [
    ...[
      [2, "a", "Pastel de carne", "con puré de calabaza", 420], [2, "b", "Milanesa al pan", "con lechuga y tomate", 380],
      [3, "a", "Lasaña de verdura", "salsa blanca y parmesano", 410], [3, "b", "Pollo al limón", "con papas al romero", 440],
      [4, "a", "Bondiola braseada", "con boniato asado", 480], [4, "b", "Tarta de zapallitos", "porción grande", 310],
      [5, "a", "Albóndigas en salsa", "con arroz", 410], [5, "b", "Ensalada tibia de lentejas", "con huevo y verdes", 340],
      [6, "a", "Matambre a la leche", "con ensalada rusa", 490], [6, "b", "Ñoquis caseros", "con tuco", 390],
      [0, "a", "Bowl de frutas y granola", "con yogur, para el mediodía", 330], [0, "b", "Tortilla de papa", "jugosa, porción", 320]
    ].map(([d, l, nombre, desc, precio]) => ({ id: `${d}:${l}`, nombre, categoria: "Menú del " + ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][d], precio, descripcion_corta: desc })),
    { id: "emh", nombre: "Empanada de hongos", categoria: "Empanadas", precio: 120, descripcion_corta: "de la vitrina" },
    { id: "emc", nombre: "Empanada de carne y aceitunas", categoria: "Empanadas", precio: 120, descripcion_corta: "de la vitrina" },
    { id: "ems", nombre: "Empanada de camarones", categoria: "Empanadas", precio: 150, descripcion_corta: "de la vitrina" },
    { id: "emq", nombre: "Empanada de queso y verdeo", categoria: "Empanadas", precio: 120, descripcion_corta: "de la vitrina" },
    { id: "jes", nombre: "Jesuita", categoria: "Pastelería", precio: 170, descripcion_corta: "hojaldre, jamón y queso" },
    { id: "med", nombre: "Medialunas", categoria: "Pastelería", precio: 140, descripcion_corta: "de manteca, x 2" },
    { id: "lem", nombre: "Lemon pie", categoria: "Pastelería", precio: 260, descripcion_corta: "porción" },
    { id: "fru", nombre: "Torta de merengue y frutillas", categoria: "Pastelería", precio: 290, descripcion_corta: "porción" },
    { id: "oli", nombre: "Bizcochuelo de oliva", categoria: "Pastelería", precio: 180, descripcion_corta: "porción" },
    { id: "sam", nombre: "Soft de sambayón", categoria: "Pastelería", precio: 210, descripcion_corta: "para llevar" },
    { id: "cor", nombre: "Cortado", categoria: "Café", precio: 120, descripcion_corta: "chico" },
    { id: "flat", nombre: "Flat white", categoria: "Café", precio: 160, descripcion_corta: "doble" },
    { id: "fil", nombre: "Café de filtro", categoria: "Café", precio: 140, descripcion_corta: "grande, negro" }
  ],
  // [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
  pedidos: [
    ["Pablo Fernández", "099222333", 0, "13:00", [["2", "Pastel de carne", ""], ["4", "Empanada de hongos", ""]], 1320, "Sin cebolla", "nuevo", 1],
    ["Carolina Méndez", "098444555", 0, "13:30", [["1", "Milanesa al pan", ""], ["1", "Cortado", "de almendras"]], 500, "", "listo", 2],
    ["Diego Castro", "091666777", 1, "12:30", [["12", "Empanada de carne y aceitunas", ""]], 1440, "Para una reunión", "confirmado", 3],
    ["Pablo Fernández", "099222333", -7, "", [["2", "Medialunas", ""]], 280, "", "entregado", 175]
  ]
};
