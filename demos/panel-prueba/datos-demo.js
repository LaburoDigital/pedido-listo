// Datos de arranque de la muestra: la web con ?demo y Mi tienda con ?demo salen de acá. Al cambiarlos, subir "version".
// pedidos: [cliente, teléfono, días hasta el retiro, hora, [[cantidad, producto, detalle]], total, nota, estado, horas desde que llegó]
window.DEMO_DATOS = {
  version: 12, slug: "panel-prueba", nombre: "Casa Merengue",
  borrador: {
    nombre: "Casa Merengue", subtitulo: "Pastelería · boxes y tortas a medida", whatsapp: "", instagram: "",
    aviso: "Pedidos con 48 h de anticipación", promo_texto: "10% menos pagando en efectivo", promo_hasta: "2026-12-31",
    semana: [null, null, ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"]],
    cerrado_fechas: ["2026-12-25", "2027-01-01"], anticipacion: 2,
    direccion: "Plaza Independencia, Montevideo", entrega: "ambos",
    zonas: [{ nombre: "Centro", precio: 120 }, { nombre: "Pocitos", precio: 150 }, { nombre: "Carrasco", precio: 250 }, { nombre: "Otro barrio", precio: null }],
    pagos: ["efectivo", "transferencia", "mercadopago"], sena: 50,
    retiro_texto: "Elegís el día de retiro y te confirmamos por WhatsApp.",
    retiro_lineas: ["Retiro de martes a sábado.", "Pedidos grandes con más anticipación."]
  },
  productos: [
    { id: "box", nombre: "Box de regalo", categoria: "Boxes", precio: 990, destacado: true, etiqueta: "Más pedido", encargo_hasta: new Date(Date.now() + 6 * 864e5).toLocaleDateString("sv-SE"),
      opciones: [{ nombre: "Tamaño", valores: ["Chico", "Grande"] }], foto: "photo-1486427944299-d1955d23e34d" },
    { id: "paletas", nombre: "Mini paletas", categoria: "Paletas", precio: 120, stock: 10,
      opciones: [{ nombre: "Sabor", valores: ["Chocolate", "Oreo", "Dulce de leche"] }], foto: "photo-1614707267537-b85aaf00c4b7" },
    { id: "cakepops", nombre: "Cake pops", categoria: "Paletas", precio: 110, precio_anterior: 140,
      opciones: [{ nombre: "Presentación", valores: ["Unidad", "Caja x6", "Caja x12"], precios: [null, 600, 1150] }], foto: "photo-1464349095431-e9a21285b5f3" },
    { id: "sable", nombre: "Galletas sablé", categoria: "Galletas", precio: 450, foto: "photo-1606313564200-e75d5e30476c" }
  ].map(({ foto, ...p }) => ({ descripcion_corta: "Hecho a pedido.", imagen_url: `https://images.unsplash.com/${foto}?auto=format&fit=crop&w=600&q=70`, ...p })),
  pedidos: [
    ["Lucía Pérez", "099123456", 3, "11:00", [["2", "Box de regalo", "Tamaño: Grande"], ["6", "Mini paletas", "Sabor: Oreo"]], 2700, "Es para regalar, ¿le ponen moño?", "nuevo", 2],
    ["Carla Núñez", "091222333", 2, "16:00", [["1", "Cake pops", "Presentación: Caja x12"]], 1150, "", "confirmado", 6],
    ["Martín Silva", "098765432", 1, "12:00", [["12", "Cake pops", ""]], 1320, "", "listo", 20],
    ["Lucía Pérez", "099123456", -12, "", [["1", "Galletas sablé", ""]], 450, "", "entregado", 260]
  ]
};
