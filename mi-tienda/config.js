// Mi tienda (antes "panel") de Pedido Listo: el mismo para todos los comercios.
// La clave publicable es pública a propósito; los permisos los controla la base (cada dueño ve solo lo suyo).
const PANEL_CONFIG = {
  url: "https://fjowekoomfgugxygsdfz.supabase.co",
  key: "sb_publishable_EX74q2005jYwJUK2jsdadA_gAEMKJkC",
  // "Necesito ayuda": WhatsApp de soporte de Pedido Listo (099 860 006).
  ayudaWhatsapp: "59899860006",
  // Dónde está la web de cada comercio para la vista previa (si no está acá, se usa la dirección guardada del comercio).
  vistaPrevia: {
    "panel-prueba": "../demos/panel-prueba/",
    "demo": "../demos/panel-prueba/"
  }
};
