// Datos de arranque de la Mi tienda de muestra de Amour du Chocolat (los productos tienen el mismo id que en la web).
window.DEMO_DATOS = {
  slug: "amour-du-chocolat",
  nombre: "Amour du Chocolat",
  ocultar: ["hero_foto", "hero_titulo", "hero_texto", "horario", "promo_hasta"],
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
    ["Estudio Contable Ríos", "26001234", 2, "De mañana", [["1", "Presupuesto: 40 regalos para empresa", "cajas de 9 con el nombre de la empresa"]], 0, "Envío a Ciudad Vieja", "nuevo", 20],
    ["Gonzalo Pérez", "098123456", 3, "16:00", [["2", "Árbol de Navidad de chocolate", ""], ["1", "Mendiants", ""]], 2100, "", "listo", 30],
    ["Valentina Suárez", "099777888", -10, "", [["1", "Caja de 4 bombones", ""]], 690, "", "entregado", 245]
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
