// Datos de arranque de la Mi tienda de muestra de Dulce María (generado desde products.js; mismos id que la web).
// pedidos: [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
window.DEMO_DATOS = {
 "version": 7,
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
  "retiro_lineas": [],
  "anticipacion": 1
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
   "encargo_hasta": null,
   "destacado": true,
   "opciones": [
    {
     "nombre": "Relleno",
     "valores": [
      "Mazapán de pistacho",
      "Gianduia",
      "Praliné de avellanas",
      "Pasta de naranja"
     ]
    },
    {
     "nombre": "Chocolate",
     "valores": [
      "Semiamargo",
      "Con leche"
     ]
    }
   ]
  },
  {
   "id": "gomitas",
   "nombre": "Gomitas de pasta de fruta",
   "categoria": "Frutales",
   "precio": 450,
   "descripcion_corta": "Hechas con fruta, en cuatro sabores.",
   "opciones": [
    {
     "nombre": "Sabor",
     "valores": [
      "Surtidas",
      "Yuzu",
      "Frambuesa",
      "Naranja",
      "Maracuyá"
     ]
    },
    {
     "nombre": "Caja",
     "valores": [
      "Chica",
      "Grande"
     ],
     "precios": [
      null,
      780
     ]
    }
   ]
  },
  {
   "id": "nougat",
   "nombre": "Nougat",
   "categoria": "Turrones",
   "precio": 480,
   "descripcion_corta": "Turrón blando con miel y frutos secos.",
   "stock": 0,
   "opciones": [
    {
     "nombre": "Versión",
     "valores": [
      "Blanco clásico",
      "Rosado con frambuesa y nibs"
     ]
    }
   ]
  },
  {
   "id": "caja-gomitas-bombones",
   "nombre": "Caja gomitas y bombones",
   "categoria": "Cajas",
   "precio": 790,
   "descripcion_corta": "Gomitas de fruta y bombones de praliné.",
   "stock": 3,
   "opciones": [
    {
     "nombre": "Bombones",
     "valores": [
      "Semiamargo",
      "Con leche",
      "Mitad y mitad"
     ]
    }
   ]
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
   "confirmado",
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
   900,
   "",
   "entregado",
   290
  ]
 ]
};
