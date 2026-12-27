// Datos de arranque de la muestra de Camomila (los productos tienen el mismo id que en la web).
window.DEMO_DATOS = {
  version: 12,
  slug: "camomila",
  nombre: "Camomila",
  ocultar: ["opciones"],
  tema: { accent: "#1f8f62", "accent-soft": "#e2f4ec", bg: "#fbfaf6" },
  borrador: {
    nombre: "Camomila", subtitulo: "Pastelería desde 2011", whatsapp: "", instagram: "https://instagram.com/camomilapasteleria",
    aviso: "", promo_texto: "", promo_hasta: "",
    semana: [null, null, ["11:00", "20:00"], ["11:00", "20:00"], ["11:00", "20:00"], ["11:00", "20:00"], ["11:00", "20:00"]],
    cerrado_fechas: ["2026-12-25", "2027-01-01"],
    retiro_texto: "Se retira en Brito del Pino 1057 esquina Libertad.",
    retiro_lineas: ["Encargos con dos días de anticipación."]
  },
  productos: [
    { id: "carrot", nombre: "Carrot cake", categoria: "Vitrina de hoy", precio: 290, stock: 8, descripcion_corta: "Porción", descripcion_larga: "Zanahoria, nueces y frosting de queso, en una porción generosa." },
    { id: "tarta", nombre: "Tarteleta de frutas", categoria: "Vitrina de hoy", precio: 260, precio_anterior: 290, stock: 6, descripcion_corta: "Individual", descripcion_larga: "Masa crocante, crema pastelera y fruta fresca arriba de todo." },
    { id: "choux", nombre: "Choux de frutilla", categoria: "Vitrina de hoy", precio: 240, stock: 5, descripcion_corta: "Individual", descripcion_larga: "Masa choux dorada, rellena de crema y frutillas." },
    { id: "arbol", nombre: "Árbol de pistacho", categoria: "Vitrina de hoy", precio: 320, stock: 3, descripcion_corta: "De Navidad", etiqueta: "Navidad", encargo_hasta: "2026-12-24", descripcion_larga: "Un arbolito de pistacho para comer de a cucharadas." },
    { id: "indi", nombre: "Indi de chocolate", categoria: "Vitrina de hoy", precio: 250, stock: 10, descripcion_corta: "Individual", descripcion_larga: "Baño espejo por fuera, mousse de chocolate por dentro." },
    { id: "lemon", nombre: "Lemon pie", categoria: "Vitrina de hoy", precio: 250, stock: 4, descripcion_corta: "Porción", descripcion_larga: "Crema de limón bien ácida y merengue dorado arriba." },
    { id: "tcarrot", nombre: "Carrot cake entera", categoria: "Por encargo", precio: 1350, descripcion_corta: "frosting de queso y nueces", destacado: true, etiqueta: "La más pedida", descripcion_larga: "La misma de la vitrina, entera: dos capas húmedas, frosting de queso y nueces arriba. Le podés sumar un cartelito." },
    { id: "trosca", nombre: "Rosca de Navidad", categoria: "Por encargo", precio: 1200, descripcion_corta: "con crema y frutos rojos", encargo_hasta: "2026-12-23", descripcion_larga: "Con crema y frutos rojos, para el centro de la mesa." },
    { id: "tpers", nombre: "Torta personalizada", categoria: "Por encargo", precio: 1600, descripcion_corta: "para cumpleaños, con tu idea", descripcion_larga: "Contanos el cumple, los colores y el nombre. Va con flores comestibles o como la imagines." },
    { id: "tindis", nombre: "Caja de 6 indis", categoria: "Por encargo", precio: 1450, precio_anterior: 1600, descripcion_corta: "surtidos, para regalar", descripcion_larga: "Seis individuales distintos en una caja, para regalar o para no tener que elegir." }
  ],
  // [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
  pedidos: [
    ["Sofía Rodríguez", "099111222", 0, "17:30", [["2", "Carrot cake", ""], ["1", "Lemon pie", ""]], 830, "", "nuevo", 1],
    ["Martín Díaz", "098333444", 2, "12:00", [["1", "Carrot cake entera", "para 12 · cartel: \"Feliz cumple Pili\""]], 1960, "", "confirmado", 5],
    ["Valentina Rocha", "099555444", 1, "12:30", [["1", "Carrot cake entera", "para 12"], ["12", "Choux de frutilla", ""], ["6", "Lemon pie", ""]], 6340, "", "confirmado", 21],
    ["Diego Sosa", "094777888", 1, "17:00", [["1", "Carrot cake entera", "para 20 · cartel: \"¡Felices 40, Ana!\""], ["12", "Choux de frutilla", ""], ["2", "Caja de 6 indis", ""]], 8890, "Ana es alérgica al maní", "confirmado", 9],
    ["Laura Gómez", "094555666", 3, "18:00", [["2", "Caja de 6 indis", ""]], 2900, "Es para regalar", "listo", 26],
    ["Sofía Rodríguez", "099111222", -6, "", [["4", "Choux de frutilla", ""]], 960, "", "entregado", 170]
  ]
};
