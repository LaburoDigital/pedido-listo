// Datos de arranque de la muestra de Amour du Chocolat (los productos tienen el mismo id que en la web).
window.DEMO_DATOS = {
  version: 12,
  slug: "amour-du-chocolat",
  nombre: "Amour du Chocolat",
  ocultar: ["opciones"],
  tema: { accent: "#62370a", "accent-soft": "#f3e8da", bg: "#fbf7f1" },
  borrador: {
    nombre: "Amour du Chocolat", subtitulo: "Chocolatería · bombones pintados a mano", whatsapp: "", instagram: "https://instagram.com/amour_du_chocolat06",
    aviso: "", promo_texto: "", promo_hasta: "",
    semana: [null, ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "14:00"]],
    cerrado_fechas: ["2026-12-25", "2027-01-01"],
    retiro_texto: "Retiro en Pocitos o envío en Montevideo.",
    retiro_lineas: ["Pedidos con un día de anticipación."]
  },
  productos: [
    { id: "caja4", nombre: "Caja de 4 bombones", categoria: "Cajas", precio: 690, descripcion_corta: "elegís los sabores" },
    { id: "caja9", nombre: "Caja de 9 bombones", categoria: "Cajas", precio: 1390, descripcion_corta: "elegís los sabores", destacado: true, etiqueta: "La más pedida" },
    { id: "caja16", nombre: "Caja de 16 bombones", categoria: "Cajas", precio: 2290, descripcion_corta: "elegís los sabores" },
    { id: "arbol", nombre: "Árbol de Navidad de chocolate", categoria: "Navidad", precio: 790, descripcion_corta: "para armar, con estrella dorada", encargo_hasta: "2026-12-22", descripcion_larga: "Pisos de chocolate que se apilan hasta la estrella dorada." },
    { id: "adv", nombre: "Calendario de Adviento", categoria: "Navidad", precio: 890, encargo_hasta: "2026-12-20", descripcion_corta: "tableta con 24 casilleros", descripcion_larga: "Veinticuatro casilleros, un bocado por día." },
    { id: "mend", nombre: "Mendiants", categoria: "Para regalar", precio: 520, precio_anterior: 590, descripcion_corta: "discos con frutos secos, caja de 12", descripcion_larga: "Discos finitos de chocolate con almendras, avellanas, pistachos y arándanos. Doce por caja." },
    { id: "pinata", nombre: "Torta piñata", categoria: "Para regalar", precio: 1490, descripcion_corta: "se rompe y trae bombones adentro", descripcion_larga: "La torta que se rompe con un martillito. Adentro caen los bombones y todos se tiran de cabeza." },
    { id: "t70", nombre: "Tableta 70% sin azúcar", categoria: "Para regalar", precio: 420, descripcion_corta: "apta diabéticos, 100 g", descripcion_larga: "Cacao 70%, sin azúcar agregada. Para partir un cuadradito después de cenar." }
  ],
  // [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
  pedidos: [
    ["Valentina Suárez", "099777888", 1, "11:00", [["1", "Caja de 9 bombones", "Rojo pintado x3, Ganache 70% x3, Praliné de nuez x3 · Tarjeta: \"Feliz Navidad, ma\""]], 1390, "", "nuevo", 2],
    ["Camila Techera", "099888222", 1, "12:00", [["2", "Caja de 9 bombones", "Dorado x5, Maracuyá x4"], ["3", "Mendiants", ""]], 4340, "", "confirmado", 24],
    ["Rodrigo Sena", "091777333", 1, "17:30", [["1", "Caja de 9 bombones", "Rojo pintado x9"], ["1", "Torta piñata", ""], ["2", "Mendiants", ""]], 3920, "Sin frutos secos en la piñata", "confirmado", 6],
    ["Estudio Contable Ríos", "26001234", 2, "De mañana", [["1", "Presupuesto: 40 regalos para empresa", "cajas de 9 con el nombre de la empresa"]], 0, "Envío a Ciudad Vieja", "confirmado", 20],
    ["Gonzalo Pérez", "098123456", 3, "16:00", [["2", "Árbol de Navidad de chocolate", ""], ["1", "Mendiants", ""]], 2100, "", "listo", 30],
    ["Valentina Suárez", "099777888", -10, "", [["1", "Caja de 4 bombones", ""]], 690, "", "entregado", 245]
  ]
};
