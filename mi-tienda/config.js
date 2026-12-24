// Mi tienda de Pedido Listo: la misma para todos los comercios.
// La clave publicable es pública a propósito; los permisos los controla la base (cada dueño ve solo lo suyo).
const PANEL_CONFIG = {
  url: "https://fjowekoomfgugxygsdfz.supabase.co",
  key: "sb_publishable_EX74q2005jYwJUK2jsdadA_gAEMKJkC",
  // "Necesito ayuda": WhatsApp de soporte de Pedido Listo (099 860 006).
  ayudaWhatsapp: "59899860006",
  // Solo para la muestra (?demo=…): dónde está la web de cada comercio. Si no está acá, se busca en ../<comercio>/.
  // La de verdad usa la dirección guardada en la base (web_url).
  webs: {
    "panel-prueba": "../demos/panel-prueba/"
  },
  demo: "panel-prueba" // la muestra que se abre con ?demo solo
};
