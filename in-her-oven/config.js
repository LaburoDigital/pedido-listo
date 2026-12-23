// Todo lo propio de In Her Oven. Es una muestra: sin "base", usa datos-demo.js y guarda todo en este celular.
// Lo que se carga en Mi tienda (nombre, horario, aviso, retiro) le gana a lo de acá.
window.TIENDA = {
  slug: "in-her-oven",
  nombre: "In Her Oven",
  bajada: "Pastelería · Pocitos · a encargo",
  muestra: `Muestra con precios y fotos de ejemplo · <a href="../mi-tienda/?demo=in-her-oven">ver su Mi tienda</a>`,
  whatsapp: "", // sin número: deja elegir a quién mandarlo
  pestanas: [["dia", "El día"], ["catalogo", "Pedir"], ["talleres", "Talleres"], ["informacion", "Retiro"]],
  chips: ["Retiro en Pocitos", "Talleres y cumples"],
  catalogo: { titulo: "Armá tu pedido", texto: "Tocá un producto para elegir sabores y cantidades." },
  semana: [null, null, ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"], ["10:00", "18:00"]],
  anticipacion: 2,
  info: [
    { titulo: "Pasás a buscarlo por Pocitos", texto: "Elegís el día y te confirmamos por WhatsApp.",
      lineas: ["Retiro de martes a sábado.", "Para fiestas, pedí con anticipación.", "Pedidos grandes y mesas dulces: escribinos."] },
    { titulo: "Tu pedido llega completo", texto: "Sabores, cantidades y día de retiro en un solo mensaje.",
      lineas: ["Elegís el día de retiro.", "Elegís sabores y cantidades.", "Mandás todo junto por WhatsApp."] }
  ],
  campos: [
    { id: "nombre", nombre: "Nombre", ejemplo: "Tu nombre", obligatorio: true },
    { id: "detalles", nombre: "Detalles", tipo: "largo", ejemplo: "Tarjetita para regalo, alergias o lo que tengamos que saber." }
  ],
  mensaje: { titulo: "Hola! Quiero hacer este pedido:", cierre: "¿Me confirman si está disponible para ese día y el total?" },
  nota: "Demo de prueba: los precios son de ejemplo y el total lo confirma In Her Oven.",
  pie: "Demo de prueba armada con Pedido Listo. Precios y fotos de ejemplo."
};
