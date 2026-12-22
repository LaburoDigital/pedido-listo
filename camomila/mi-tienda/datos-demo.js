// Datos de arranque de la Mi tienda de muestra de Camomila (los productos tienen el mismo id que en la web).
window.DEMO_DATOS = {
  slug: "camomila",
  nombre: "Camomila",
  // datos que esta web no usa: no se muestran en Mi tienda
  ocultar: ["hero_foto", "hero_titulo", "hero_texto", "horario", "promo_hasta"],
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
    ["Martín Díaz", "098333444", 2, "12:00", [["1", "Carrot cake", "para 12 · cartel: \"Feliz cumple Pili\""]], 1958, "", "nuevo", 5],
    ["Laura Gómez", "094555666", 3, "18:00", [["2", "Caja de 6 indis", ""]], 2900, "Es para regalar", "listo", 26],
    ["Sofía Rodríguez", "099111222", -6, "", [["4", "Choux de frutilla", ""]], 960, "", "entregado", 170]
  ]
};

// Fotos de ejemplo (dibujos embebidos, sin pedir nada a internet): van cargadas en Mi tienda como si el comercio las hubiera subido.
// Desde Mi tienda se cambian por otra foto y, al Publicar, la web muestra la nueva.
(function () {
  const h = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const foto = (p) => {
    const n = h(p.id), t1 = n % 360, t2 = (t1 + 40) % 360, forma = n % 3;
    const nombre = String(p.nombre).replace(/[&<>"]/g, "").slice(0, 26);
    const dulce = [
      `<ellipse cx="300" cy="300" rx="150" ry="34" fill="#fff" opacity=".9"/><path d="M190 290c0-70 50-110 110-110s110 40 110 110Z" fill="hsl(${t2},55%,42%)"/><path d="M200 240c30 18 170 18 200 0" stroke="#fff" stroke-width="10" fill="none" opacity=".7"/><circle cx="300" cy="170" r="16" fill="hsl(${t1},75%,55%)"/>`,
      `<ellipse cx="300" cy="300" rx="160" ry="34" fill="#fff" opacity=".9"/><rect x="180" y="180" width="240" height="110" rx="18" fill="hsl(${t2},50%,40%)"/><rect x="180" y="180" width="240" height="34" rx="14" fill="#fff" opacity=".85"/><circle cx="240" cy="176" r="12" fill="hsl(${t1},75%,55%)"/><circle cx="300" cy="172" r="12" fill="hsl(${t1},75%,55%)"/><circle cx="360" cy="176" r="12" fill="hsl(${t1},75%,55%)"/>`,
      `<ellipse cx="300" cy="300" rx="160" ry="34" fill="#fff" opacity=".9"/>${[0, 1, 2].map((i) => `<circle cx="${220 + i * 80}" cy="250" r="42" fill="hsl(${(t2 + i * 25) % 360},55%,${38 + i * 8}%)"/><circle cx="${208 + i * 80}" cy="236" r="9" fill="#fff" opacity=".5"/>`).join("")}`
    ][forma];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${t1},70%,90%)"/><stop offset="1" stop-color="hsl(${t2},60%,78%)"/></linearGradient></defs><rect width="600" height="450" fill="url(#g)"/><circle cx="90" cy="70" r="70" fill="#fff" opacity=".25"/><circle cx="540" cy="400" r="90" fill="#fff" opacity=".2"/>${dulce}<text x="300" y="380" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="hsl(${t2},45%,25%)">${nombre}</text><text x="300" y="418" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="hsl(${t2},35%,30%)" opacity=".8">foto de ejemplo</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
  window.DEMO_DATOS.productos.forEach((p) => { if (!p.imagen_url) p.imagen_url = foto(p); });
})();
