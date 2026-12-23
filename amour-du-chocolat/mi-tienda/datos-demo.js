// Datos de arranque de la Mi tienda de muestra de Amour du Chocolat (los productos tienen el mismo id que en la web).
window.DEMO_DATOS = {
  version: 7,
  slug: "amour-du-chocolat",
  nombre: "Amour du Chocolat",
  ocultar: ["opciones", "hero_foto", "hero_titulo", "hero_texto", "horario", "promo_hasta"],
  tema: { accent: "#62370a", "accent-soft": "#f3e8da", bg: "#fbf7f1" },
  borrador: {
    nombre: "Amour du Chocolat", subtitulo: "Chocolatería · bombones pintados a mano", whatsapp: "", instagram: "https://instagram.com/amour_du_chocolat06",
    aviso: "", promo_texto: "", promo_hasta: "",
    horario: "Lunes a viernes de 10 a 19, sábado de 10 a 14",
    semana: [null, ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "14:00"]],
    cerrado_fechas: [],
    retiro_texto: "Retiro en Pocitos o envío en Montevideo.",
    retiro_lineas: ["Pedidos con un día de anticipación."]
  },
  productos: [
    { id: "caja4", nombre: "Caja de 4 bombones", categoria: "Cajas", precio: 690, descripcion_corta: "elegís los sabores" },
    { id: "caja9", nombre: "Caja de 9 bombones", categoria: "Cajas", precio: 1390, descripcion_corta: "elegís los sabores", destacado: true, etiqueta: "La más pedida" },
    { id: "caja16", nombre: "Caja de 16 bombones", categoria: "Cajas", precio: 2290, descripcion_corta: "elegís los sabores" },
    { id: "arbol", nombre: "Árbol de Navidad de chocolate", categoria: "Navidad", precio: 790, descripcion_corta: "para armar, con estrella dorada", encargo_hasta: "2026-12-22" },
    { id: "adv", nombre: "Calendario de Adviento", categoria: "Navidad", precio: 890, descripcion_corta: "tableta con 24 casilleros" },
    { id: "mend", nombre: "Mendiants", categoria: "Navidad", precio: 520, descripcion_corta: "discos con frutos secos, caja de 12" },
    { id: "pinata", nombre: "Torta piñata", categoria: "Navidad", precio: 1490, descripcion_corta: "se rompe y trae bombones adentro" },
    { id: "t70", nombre: "Tableta 70% sin azúcar", categoria: "Navidad", precio: 420, descripcion_corta: "apta diabéticos, 100 g" }
  ],
  // [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
  pedidos: [
    ["Valentina Suárez", "099777888", 1, "11:00", [["1", "Caja de 9 bombones", "Rojo pintado x3, Ganache 70% x3, Praliné de nuez x3 · Tarjeta: \"Feliz Navidad, ma\""]], 1390, "", "nuevo", 2],
    ["Estudio Contable Ríos", "26001234", 2, "De mañana", [["1", "Presupuesto: 40 regalos para empresa", "cajas de 9 con el nombre de la empresa"]], 0, "Envío a Ciudad Vieja", "confirmado", 20],
    ["Gonzalo Pérez", "098123456", 3, "16:00", [["2", "Árbol de Navidad de chocolate", ""], ["1", "Mendiants", ""]], 2100, "", "listo", 30],
    ["Valentina Suárez", "099777888", -10, "", [["1", "Caja de 4 bombones", ""]], 690, "", "entregado", 245]
  ]
};
