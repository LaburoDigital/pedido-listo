// Datos de arranque de la muestra de In Her Oven: los usan su web y su Mi tienda (?demo). Al cambiarlos, subir "version".
// pedidos: [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
window.DEMO_DATOS = {
  "version": 10, "slug": "in-her-oven", "nombre": "In Her Oven",
  "tema": {"accent":"#b03a5b","accent-soft":"#fdeef0","bg":"#fffaf6"},
  "borrador": {
    "nombre": "In Her Oven",
    "subtitulo": "Pastelería · Pocitos · a encargo",
    "whatsapp": "",
    "instagram": "",
    "aviso": "",
    "promo_texto": "",
    "promo_hasta": "",
    "semana": [null,null,["10:00","18:00"],["10:00","18:00"],["10:00","18:00"],["10:00","18:00"],["10:00","18:00"]],
    "cerrado_fechas": [],
    "retiro_texto": "Elegís el día y te confirmamos por WhatsApp.",
    "retiro_lineas": ["Retiro de martes a sábado, en Pocitos.","Para fiestas, pedí con anticipación.","Pedidos grandes y mesas dulces: escribinos."],
    "anticipacion": 2
  },
  "productos": [
    {"id":"paletas-trufa","nombre":"Paletas de trufa","categoria":"Paletas","precio":140,"descripcion_corta":"La clásica de la casa, bañada y decorada.","descripcion_larga":"Paleta de trufa bañada en chocolate y decorada a mano. Elegí el sabor.","precio_anterior":160,"destacado":true,"opciones":[{"nombre":"Sabor","valores":["Chocolate con dulce de leche","Carrot cake","Limón","Ferrero con Nutella"]}]},
    {"id":"minipaletas-caja","nombre":"Minipaletas en caja","categoria":"Paletas","precio":450,"descripcion_corta":"Caja de 4 o de 10 para regalar.","descripcion_larga":"Minipaletas en caja, ideales para regalar o para la mesa dulce.","opciones":[{"nombre":"Caja","valores":["4 unidades","10 unidades"],"precios":[null,1000]},{"nombre":"Sabor","valores":["Chocolate","Oreo","Ferrero","Dulce de leche","Surtidas"]}]},
    {"id":"caja-papa-noel","nombre":"Caja Papá Noel","categoria":"Navidad","precio":890,"descripcion_corta":"Paleta, galletita, cake pop, alfajorcitos y bombones.","descripcion_larga":"La caja de fiestas: paleta, galletita decorada, cake pop de Papá Noel, alfajorcitos y bombones.","encargo_hasta":"2026-12-21","opciones":[{"nombre":"Con tarjetita","valores":["Sí","No"]}]},
    {"id":"cookies-sable","nombre":"Cookies y alfajorcitos","categoria":"Galletitas","precio":420,"descripcion_corta":"De masa sablé, decorados de Navidad.","descripcion_larga":"Cookies y alfajorcitos de masa sablé, decorados con motivos navideños.","opciones":[{"nombre":"Qué querés","valores":["Cookies","Alfajorcitos","Mitad y mitad"]},{"nombre":"Cantidad","valores":["Caja x6","Caja x12"],"precios":[null,780]}]},
    {"id":"torta-salchichon","nombre":"Torta salchichón","categoria":"Tortas","precio":380,"descripcion_corta":"Un clásico de la casa, entera o en porciones.","descripcion_larga":"Torta salchichón de chocolate y galletitas, entera o en porciones.","opciones":[{"nombre":"Tamaño","valores":["Porción","Entera"],"precios":[null,1250]}]}
  ],
  "pedidos": [
    ["Lucía Martínez","099123987",2,"11:00",[["12","Paletas de trufa","Chocolate con dulce de leche"]],1680,"Para un cumple","nuevo",3],
    ["Fernanda Silva","098765111",3,"16:00",[["2","Caja Papá Noel","Con tarjetita: Sí"]],1780,"","confirmado",20],
    ["Andrés Bello","091222333",4,"10:00",[["1","Torta salchichón","Entera"]],1250,"","listo",28],
    ["Lucía Martínez","099123987",-8,"",[["1","Minipaletas en caja","10 unidades · Surtidas"]],1000,"","entregado",200]
  ]
};
