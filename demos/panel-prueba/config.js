const APP_CONFIG = {
  slug: "panel-prueba",
  businessName: "Casa Merengue",
  businessSub: "Pastelería",
  initials: "CM",
  topbar: "Demo de prueba · Productos cargados desde Mi tienda",
  offer: { mark: "−{pct}%", save: "Ahorrás {monto}", promoKicker: "Promo de la casa" },
  promo: { texto: "", hasta: "" },
  whatsapp: "59899000000",
  instagram: "",
  currency: "$",

  theme: {
    primary: "#b5536b",
    dark: "#2b1419",
    soft: "#fbeef1"
  },

  seo: {
    title: "Casa Merengue · Hacé tu pedido",
    description: "Paletas, cake pops y boxes dulces. Elegí y mandá tu pedido por WhatsApp."
  },

  hero: {
    eyebrow: "Boxes y dulces para regalar",
    title: "Armá tu box y pedilo por WhatsApp.",
    text: "Elegí paletas, cake pops y boxes, definí sabores y día de retiro, y mandá el pedido completo.",
    image: "https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Dulces de pastelería",
    badgeTitle: "Retiro de martes a sábado",
    badgeText: "Pedidos por WhatsApp."
  },

  catalog: {
    kicker: "Catálogo",
    title: "Para regalar o compartir",
    text: "Tocá un producto para elegir sabores y cantidades."
  },

  trust: [
    "Hecho a pedido",
    "Retiro en el local",
    "Pedido por WhatsApp"
  ],

  infoCards: [
    {
      kicker: "Retiro",
      title: "Retirás en el local",
      text: "Elegís el día de retiro y te confirmamos por WhatsApp.",
      items: [
        "Retiro de martes a sábado.",
        "Se confirma disponibilidad antes de reservar.",
        "Pedidos grandes con más anticipación."
      ]
    },
    {
      kicker: "Cómo se coordina",
      title: "Tu pedido llega completo",
      text: "Sabores, cantidades y día de retiro en un solo mensaje.",
      items: [
        "Elegís sabores en cada producto.",
        "Completás nombre y fecha.",
        "Enviás todo junto por WhatsApp."
      ]
    }
  ],

  cta: {
    title: "¿Armamos tu pedido?",
    text: "Agregá productos y enviá todo junto por WhatsApp."
  },

  orderFields: [
    { id: "nombre", label: "Nombre", type: "text", placeholder: "Tu nombre", required: true },
    { id: "telefono", label: "Tu celular", type: "tel", placeholder: "09…, para avisarte cuando esté", required: true },
    { id: "fecha", label: "Día de retiro", type: "date", required: true },
    { id: "detalles", label: "Detalles", type: "textarea", placeholder: "Mensaje para regalo, alergias o cualquier dato importante." }
  ],

  whatsappMessage: {
    title: "Hola, quiero hacer un pedido con esto:",
    dataTitle: "Datos del pedido:",
    close: "¿Me confirman disponibilidad y el total para ese día?"
  },

  cartNote: "Demo de prueba: precios de ejemplo, el total real lo confirma el comercio.",
  footerText: "Demo de prueba armada con Pedido Listo. Fotos y precios de ejemplo."
};
