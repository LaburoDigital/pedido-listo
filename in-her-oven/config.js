const APP_CONFIG = {
  slug: "in-her-oven-demo",
  businessName: "In Her Oven",
  businessSub: "Pastelería en Pocitos",
  initials: "IO",
  topbar: "Demo de prueba · Precios y dibujos de ejemplo",
  offer: { mark: "−{pct}%", save: "Te ahorrás {monto}", promoKicker: "Promo del horno" },
  encargo: { formato: { weekday: "long", day: "numeric" }, abierto: "Se encarga hasta el {fecha}", cerrado: "Cerraron los encargos de fiestas" },
  promo: { texto: "Encargando la Caja Papá Noel antes del 20, la tarjetita va de regalo.", hasta: "2026-12-20" },
  whatsapp: "59899000000",
  instagram: "",
  currency: "$",

  theme: { primary: "#b03a5b", dark: "#3a1c1d", soft: "#fdeef0" },

  seo: {
    title: "In Her Oven | Paletas, cookies y boxes en Pocitos",
    description: "Paletas de trufa, minipaletas en caja, cookies decoradas y torta salchichón. Armá tu pedido y mandalo por WhatsApp."
  },

  hero: {
    eyebrow: "Recién salido del horno",
    title: "Paletas, cookies y cajas para regalar",
    text: "Elegí sabores y cantidades, poné el día de retiro y mandá el pedido completo por WhatsApp.",
    image: "",
    imageAlt: "Dibujo de un horno con paletas adentro",
    badgeTitle: "Retiro en Pocitos",
    badgeText: "De martes a sábado, a encargo."
  },

  catalog: {
    kicker: "Paso 2",
    title: "Armá tu pedido",
    text: "Tocá un producto para elegir sabores y cantidades."
  },

  trust: ["Hecho a encargo", "Retiro en el local", "Pedido por WhatsApp"],

  infoCards: [
    {
      kicker: "Retiro",
      title: "Pasás a buscarlo por Pocitos",
      text: "Elegís el día y te confirmamos por WhatsApp.",
      items: [
        "Retiro de martes a sábado.",
        "Para fiestas, pedí con anticipación.",
        "Pedidos grandes y mesas dulces: escribinos."
      ]
    },
    {
      kicker: "Cómo pedir",
      title: "Tu pedido llega completo",
      text: "Sabores, cantidades y día de retiro en un solo mensaje.",
      items: [
        "Elegís el día de retiro.",
        "Elegís sabores y cantidades.",
        "Mandás todo junto por WhatsApp."
      ]
    }
  ],

  cta: { title: "¿Armamos tu caja?", text: "Agregá productos y mandá todo junto por WhatsApp." },

  orderFields: [
    { id: "nombre", label: "Nombre", type: "text", placeholder: "Tu nombre", required: true },
    { id: "fecha", label: "Día de retiro", type: "text", required: true },
    { id: "detalles", label: "Detalles", type: "textarea", placeholder: "Tarjetita para regalo, alergias o lo que tengamos que saber." }
  ],

  whatsappMessage: {
    title: "Hola! Quiero hacer este pedido:",
    dataTitle: "Mis datos:",
    close: "¿Me confirman si está disponible para ese día y el total?"
  },

  cartNote: "Demo de prueba: los precios son de ejemplo y el total lo confirma In Her Oven.",
  footerText: "Demo de prueba armada con Pedido Listo. Precios y dibujos de ejemplo."
};
