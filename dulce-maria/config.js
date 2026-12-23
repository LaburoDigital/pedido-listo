// Todo lo propio de Dulce María. Es una muestra: sin "base", usa datos-demo.js y guarda todo en este celular.
// Lo que se carga en Mi tienda (nombre, horario, aviso, retiro) le gana a lo de acá.
window.TIENDA = {
  slug: "dulce-maria",
  nombre: "Dulce María",
  bajada: "Chocolatería artesanal · cajas de regalo",
  muestra: `Muestra con precios y fotos de ejemplo · <a href="../mi-tienda/?demo=dulce-maria">ver su Mi tienda</a>`,
  whatsapp: "", // sin número: deja elegir a quién mandarlo
  pestanas: [["catalogo", "Catálogo"], ["caja", "Caja de regalo"], ["maria", "María"], ["informacion", "Retiro"]],
  chips: ["Retiro o envío"],
  catalogo: { titulo: "Elegí qué va en tu caja", texto: "Tocá un producto para ver rellenos y sabores." },
  semana: [null, ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "19:00"], ["10:00", "14:00"]],
  anticipacion: 1,
  cuando: { titulo: "¿Para cuándo lo querés?", falta: "Elegí para qué día lo querés.", nombre: "Fecha de retiro o envío" },
  info: [
    { titulo: "Stock de temporada", texto: "Lo de fin de año se hace en tandas chicas y se vende hasta agotar.",
      lineas: ["Te confirmamos disponibilidad por WhatsApp.", "Retiro o envío, se coordina con el pedido.", "Regalos empresariales: escribinos con la cantidad."] },
    { titulo: "Tu pedido llega completo", texto: "Productos, rellenos, cantidades y fecha en un solo mensaje.",
      lineas: ["Elegís rellenos y sabores en cada producto.", "Ponés tu nombre, la fecha y el texto de la tarjeta.", "Mandás todo junto por WhatsApp."] }
  ],
  campos: [
    { id: "nombre", nombre: "Nombre", ejemplo: "Tu nombre", obligatorio: true },
    { id: "entrega", nombre: "Retiro o envío", opciones: ["A coordinar", "Retiro", "Envío"] },
    { id: "tarjeta", nombre: "Texto para la tarjeta", tipo: "largo", ejemplo: "Para quién es y qué querés que diga (opcional)." }
  ],
  mensaje: { titulo: "Hola María! Quiero hacer este pedido:", cierre: "¿Me confirmás disponibilidad y el total?" },
  nota: "Demo de prueba: los precios son de ejemplo y el total lo confirma Dulce María.",
  pie: "Demo de prueba armada con Pedido Listo. Precios y fotos de ejemplo."
};
