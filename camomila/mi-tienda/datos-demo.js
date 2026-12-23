// Datos de arranque de la Mi tienda de muestra de Camomila (los productos tienen el mismo id que en la web).
window.DEMO_DATOS = {
  version: 7,
  slug: "camomila",
  nombre: "Camomila",
  // datos que esta web no usa: no se muestran en Mi tienda
  ocultar: ["opciones", "hero_foto", "hero_titulo", "hero_texto", "horario", "promo_hasta"],
  tema: { accent: "#1f8f62", "accent-soft": "#e2f4ec", bg: "#fbfaf6" },
  borrador: {
    nombre: "Camomila", subtitulo: "Pastelería desde 2011", whatsapp: "", instagram: "https://instagram.com/camomilapasteleria",
    aviso: "", promo_texto: "", promo_hasta: "",
    horario: "Martes a sábado de 11 a 20",
    semana: [null, null, ["11:00", "20:00"], ["11:00", "20:00"], ["11:00", "20:00"], ["11:00", "20:00"], ["11:00", "20:00"]],
    cerrado_fechas: [],
    retiro_texto: "Se retira en Brito del Pino 1057 esquina Libertad.",
    retiro_lineas: ["Encargos con dos días de anticipación."]
  },
  productos: [
    { id: "carrot", nombre: "Carrot cake", categoria: "Vitrina de hoy", precio: 290, stock: 8, descripcion_corta: "Porción" },
    { id: "tarta", nombre: "Tarteleta de frutas", categoria: "Vitrina de hoy", precio: 260, stock: 6, descripcion_corta: "Individual" },
    { id: "choux", nombre: "Choux de frutilla", categoria: "Vitrina de hoy", precio: 240, stock: 5, descripcion_corta: "Individual" },
    { id: "arbol", nombre: "Árbol de pistacho", categoria: "Vitrina de hoy", precio: 320, stock: 3, descripcion_corta: "De Navidad", etiqueta: "Navidad" },
    { id: "indi", nombre: "Indi de chocolate", categoria: "Vitrina de hoy", precio: 250, stock: 10, descripcion_corta: "Individual" },
    { id: "lemon", nombre: "Lemon pie", categoria: "Vitrina de hoy", precio: 250, stock: 4, descripcion_corta: "Porción" },
    { id: "tcarrot", nombre: "Carrot cake entera", categoria: "Por encargo", precio: 1350, descripcion_corta: "frosting de queso y nueces", destacado: true, etiqueta: "La más pedida" },
    { id: "trosca", nombre: "Rosca de Navidad", categoria: "Por encargo", precio: 1200, descripcion_corta: "con crema y frutos rojos", encargo_hasta: "2026-12-23" },
    { id: "tpers", nombre: "Torta personalizada", categoria: "Por encargo", precio: 1600, descripcion_corta: "para cumpleaños, con tu idea" },
    { id: "tindis", nombre: "Caja de 6 indis", categoria: "Por encargo", precio: 1450, descripcion_corta: "surtidos, para regalar" }
  ],
  // [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
  pedidos: [
    ["Sofía Rodríguez", "099111222", 0, "17:30", [["2", "Carrot cake", ""], ["1", "Lemon pie", ""]], 830, "", "nuevo", 1],
    ["Martín Díaz", "098333444", 2, "12:00", [["1", "Carrot cake", "para 12 · cartel: \"Feliz cumple Pili\""]], 1958, "", "confirmado", 5],
    ["Laura Gómez", "094555666", 3, "18:00", [["2", "Caja de 6 indis", ""]], 2900, "Es para regalar", "listo", 26],
    ["Sofía Rodríguez", "099111222", -6, "", [["4", "Choux de frutilla", ""]], 960, "", "entregado", 170]
  ]
};
