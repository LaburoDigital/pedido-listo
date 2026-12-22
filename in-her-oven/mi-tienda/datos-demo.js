// Datos de arranque de la Mi tienda de muestra de In Her Oven (generado desde products.js; mismos id que la web).
// pedidos: [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
window.DEMO_DATOS = {
 "slug": "in-her-oven",
 "nombre": "In Her Oven",
 "ocultar": [
  "hero_foto",
  "hero_titulo",
  "hero_texto",
  "horario"
 ],
 "tema": {
  "accent": "#b03a5b",
  "accent-soft": "#fdeef0",
  "bg": "#fffaf6"
 },
 "borrador": {
  "nombre": "In Her Oven",
  "subtitulo": "Pastelería en Pocitos",
  "whatsapp": "",
  "instagram": "",
  "aviso": "",
  "promo_texto": "",
  "promo_hasta": "",
  "horario": "",
  "semana": [
   null,
   null,
   [
    "10:00",
    "18:00"
   ],
   [
    "10:00",
    "18:00"
   ],
   [
    "10:00",
    "18:00"
   ],
   [
    "10:00",
    "18:00"
   ],
   [
    "10:00",
    "18:00"
   ]
  ],
  "cerrado_fechas": [],
  "retiro_texto": "Retiro en Pocitos, a encargo.",
  "retiro_lineas": []
 },
 "productos": [
  {
   "id": "paletas-trufa",
   "nombre": "Paletas de trufa",
   "categoria": "Paletas",
   "precio": 140,
   "descripcion_corta": "La clásica de la casa, bañada y decorada.",
   "precio_anterior": 160,
   "destacado": true
  },
  {
   "id": "minipaletas-caja",
   "nombre": "Minipaletas en caja",
   "categoria": "Paletas",
   "precio": 450,
   "descripcion_corta": "Caja de 4 o de 10 para regalar."
  },
  {
   "id": "caja-papa-noel",
   "nombre": "Caja Papá Noel",
   "categoria": "Navidad",
   "precio": 890,
   "descripcion_corta": "Paleta, galletita, cake pop, alfajorcitos y bombones.",
   "encargo_hasta": "2026-12-21"
  },
  {
   "id": "cookies-sable",
   "nombre": "Cookies y alfajorcitos",
   "categoria": "Galletitas",
   "precio": 420,
   "descripcion_corta": "De masa sablé, decorados de Navidad."
  },
  {
   "id": "torta-salchichon",
   "nombre": "Torta salchichón",
   "categoria": "Tortas",
   "precio": 380,
   "descripcion_corta": "Un clásico de la casa, entera o en porciones."
  }
 ],
 "pedidos": [
  [
   "Lucía Martínez",
   "099123987",
   2,
   "11:00",
   [
    [
     "12",
     "Paletas de trufa",
     "Chocolate con dulce de leche"
    ]
   ],
   1680,
   "Para un cumple",
   "nuevo",
   3
  ],
  [
   "Fernanda Silva",
   "098765111",
   3,
   "16:00",
   [
    [
     "2",
     "Caja Papá Noel",
     "Con tarjetita: Sí"
    ]
   ],
   1780,
   "",
   "nuevo",
   20
  ],
  [
   "Andrés Bello",
   "091222333",
   4,
   "10:00",
   [
    [
     "1",
     "Torta salchichón",
     "Entera"
    ]
   ],
   1250,
   "",
   "listo",
   28
  ],
  [
   "Lucía Martínez",
   "099123987",
   -8,
   "",
   [
    [
     "1",
     "Minipaletas en caja",
     "10 unidades · Surtidas"
    ]
   ],
   1000,
   "",
   "entregado",
   200
  ]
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
