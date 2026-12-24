// Todo lo propio de Casa Merengue. Lo que el dueño carga en Mi tienda (nombre, WhatsApp, horario, aviso, retiro) le gana a lo de acá.
window.TIENDA = {
  slug: "panel-prueba",
  // Base de datos de Mi tienda. Sin "base" la web es una muestra: usa datos-demo.js y guarda todo en el celular.
  base: { url: "https://fjowekoomfgugxygsdfz.supabase.co", key: "sb_publishable_EX74q2005jYwJUK2jsdadA_gAEMKJkC" },
  nombre: "Casa Merengue",
  bajada: "Pastelería · boxes y tortas a medida",
  muestra: "Demo de prueba · Precios de ejemplo",
  whatsapp: "59899000000", // de relleno: deja elegir a quién mandarlo

  vitrina: { foto: "foto-lemon.jpg", frase: "El merengue se dora el mismo día que lo venís a buscar.", boton: "Elegir algo rico", comprar: "Lo quiero", sumar: "Sumar a mi pedido" },

  // Pestañas de arriba: [id de la sección, texto]
  pestanas: [["historia", "Quién lo hace"], ["ofertas", "Ofertas"], ["catalogo", "Pedir"], ["torta", "Torta a medida"], ["informacion", "Entrega y pago"]],
  chips: ["Retiro en el local"],
  catalogo: { titulo: "¿Qué te tienta?", texto: "Todo se hace por encargo, para el día que elijas." },

  // Horario de ejemplo, por si todavía no lo cargó en Mi tienda: domingo a sábado, null = cerrado.
  semana: [null, null, ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"]],
  cerrado_fechas: ["2026-12-25", "2027-01-01"],
  anticipacion: 2,
  horasCompletas: true, // "48 h de anticipación" cuenta las horas, no solo los días

  // La primera es la del retiro: el texto y los renglones los cambia el dueño en Mi tienda.
  info: [
    { titulo: "Retirás en el local", texto: "Elegís el día de retiro y te confirmamos por WhatsApp.",
      lineas: ["Retiro de martes a sábado.", "Se confirma disponibilidad antes de reservar.", "Pedidos grandes con más anticipación."] },
    { titulo: "Tu pedido llega completo", texto: "Sabores, cantidades y día de retiro en un solo mensaje.",
      lineas: ["Elegís sabores en cada producto.", "Completás nombre y fecha.", "Enviás todo junto por WhatsApp."] }
  ],

  // Datos que se le piden al cliente (el día y la hora ya los pide el motor).
  campos: [
    { id: "nombre", nombre: "Nombre", ejemplo: "Tu nombre", obligatorio: true },
    { id: "telefono", nombre: "Tu celular", tipo: "tel", ejemplo: "09…, para avisarte cuando esté", obligatorio: true },
    { id: "detalles", nombre: "Detalles", tipo: "largo", ejemplo: "Mensaje para regalo, alergias o cualquier dato importante." }
  ],
  mensaje: { titulo: "Hola, quiero hacer un pedido con esto:", datos: "Datos del pedido:", cierre: "¿Me confirman disponibilidad y el total para ese día?" },
  nota: "Demo de prueba: precios de ejemplo, el total real lo confirma el comercio.",
  pie: "Demo de prueba armada con Pedido Listo. Fotos y precios de ejemplo."
};
