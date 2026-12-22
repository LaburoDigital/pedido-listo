// Datos de arranque de la Mi tienda de muestra de Dulce María (generado desde products.js; mismos id que la web).
// pedidos: [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
window.DEMO_DATOS = {
 "slug": "dulce-maria",
 "nombre": "Dulce María",
 "ocultar": [
  "hero_foto",
  "hero_titulo",
  "hero_texto",
  "horario"
 ],
 "tema": {
  "accent": "#b8395f",
  "accent-soft": "#f6e6de",
  "bg": "#fffaf5"
 },
 "borrador": {
  "nombre": "Dulce María",
  "subtitulo": "Chocolatería artesanal",
  "whatsapp": "",
  "instagram": "",
  "aviso": "",
  "promo_texto": "",
  "promo_hasta": "",
  "horario": "",
  "semana": [
   null,
   [
    "10:00",
    "19:00"
   ],
   [
    "10:00",
    "19:00"
   ],
   [
    "10:00",
    "19:00"
   ],
   [
    "10:00",
    "19:00"
   ],
   [
    "10:00",
    "19:00"
   ],
   [
    "10:00",
    "14:00"
   ]
  ],
  "cerrado_fechas": [],
  "retiro_texto": "Retiro o envío, se coordina con el pedido.",
  "retiro_lineas": []
 },
 "productos": [
  {
   "id": "cascanueces",
   "nombre": "Cascanueces de chocolate",
   "categoria": "Chocolates",
   "precio": 350,
   "descripcion_corta": "Rellenos, el clásico de las fiestas.",
   "precio_anterior": 390,
   "stock": 6,
   "encargo_hasta": "2026-12-22",
   "destacado": true
  },
  {
   "id": "gomitas",
   "nombre": "Gomitas de pasta de fruta",
   "categoria": "Frutales",
   "precio": 450,
   "descripcion_corta": "Hechas con fruta, en cuatro sabores."
  },
  {
   "id": "nougat",
   "nombre": "Nougat",
   "categoria": "Turrones",
   "precio": 480,
   "descripcion_corta": "Turrón blando con miel y frutos secos.",
   "stock": 0
  },
  {
   "id": "caja-gomitas-bombones",
   "nombre": "Caja gomitas y bombones",
   "categoria": "Cajas",
   "precio": 790,
   "descripcion_corta": "Gomitas de fruta y bombones de praliné.",
   "stock": 3
  }
 ],
 "pedidos": [
  [
   "Mariana López",
   "099456789",
   1,
   "12:00",
   [
    [
     "1",
     "Caja de regalo de 16",
     "Praliné x4, Gianduia x4, Pistacho x4, Gomitas x4 · Tarjeta: Feliz Navidad"
    ]
   ],
   1150,
   "",
   "nuevo",
   2
  ],
  [
   "Ricardo Núñez",
   "098111999",
   2,
   "17:00",
   [
    [
     "10",
     "Caja de regalo de 9",
     "surtidas, con 15% por cantidad"
    ]
   ],
   5865,
   "Regalos para la oficina",
   "nuevo",
   22
  ],
  [
   "Mariana López",
   "099456789",
   -12,
   "",
   [
    [
     "2",
     "Gomitas",
     "Surtidas · Chica"
    ]
   ],
   380,
   "",
   "entregado",
   290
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
