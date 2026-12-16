const APP_CONFIG = {
  slug: "dulce-maria-demo",
  businessName: "Dulce María",
  businessSub: "Chocolatería artesanal",
  initials: "DM",
  topbar: "Demo de prueba · Precios y dibujos de ejemplo",
  offer: { mark: "−{pct}%", save: "Ahorrás {monto}", promoKicker: "De temporada" },
  encargo: { abierto: "Pedidos para Navidad hasta el {fecha}", cerrado: "Cerraron los pedidos para Navidad" },
  promo: { texto: "Comprando dos cajas de la colección de fiestas, el envoltorio de regalo va por la casa.", hasta: "2026-12-23" },
  whatsapp: "59899000000",
  instagram: "",
  currency: "$",

  theme: { primary: "#b8395f", dark: "#3b1e17", soft: "#f6e6de" },

  seo: {
    title: "Dulce María | Chocolatería artesanal en Montevideo",
    description: "Cascanueces de chocolate rellenos, gomitas de pasta de fruta, nougat y cajas de regalo. Armá tu pedido y mandalo por WhatsApp."
  },

  hero: {
    eyebrow: "Regalos de fin de año",
    title: "Chocolates hechos a mano para regalar",
    text: "Cascanueces rellenos, gomitas de fruta y nougat. Elegí sabores, armá la caja y mandá el pedido por WhatsApp.",
    image: "",
    imageAlt: "Dibujo de una caja de bombones abierta",
    badgeTitle: "Hasta agotar stock",
    badgeText: "Tandas chicas de temporada."
  },

  catalog: {
    kicker: "Catálogo de fiestas",
    title: "Elegí qué va en tu caja",
    text: "Tocá un producto para ver rellenos y sabores."
  },

  trust: ["Hecho a mano", "Cajas a medida", "Pedido por WhatsApp"],

  infoCards: [
    {
      kicker: "Pedidos",
      title: "Stock de temporada",
      text: "Lo de fin de año se hace en tandas chicas y se vende hasta agotar.",
      items: [
        "Te confirmamos disponibilidad por WhatsApp.",
        "Retiro o envío, se coordina con el pedido.",
        "Regalos empresariales: escribinos con la cantidad."
      ]
    },
    {
      kicker: "Cómo pedir",
      title: "Tu pedido llega completo",
      text: "Productos, rellenos, cantidades y fecha en un solo mensaje.",
      items: [
        "Elegís rellenos y sabores en cada producto.",
        "Ponés tu nombre, la fecha y el texto de la tarjeta.",
        "Mandás todo junto por WhatsApp."
      ]
    }
  ],

  cta: { title: "¿Armamos tu regalo?", text: "Agregá productos y mandá el pedido por WhatsApp." },

  orderFields: [
    { id: "nombre", label: "Nombre", type: "text", placeholder: "Tu nombre", required: true },
    { id: "fecha", label: "Fecha de retiro o envío", type: "date", required: true },
    { id: "entrega", label: "Retiro o envío", type: "select", options: ["A coordinar", "Retiro", "Envío"] },
    { id: "tarjeta", label: "Texto para la tarjeta", type: "textarea", placeholder: "Para quién es y qué querés que diga (opcional)." }
  ],

  whatsappMessage: {
    title: "Hola María! Quiero hacer este pedido:",
    dataTitle: "Mis datos:",
    close: "¿Me confirmás disponibilidad y el total?"
  },

  cartNote: "Demo de prueba: los precios son de ejemplo y el total lo confirma Dulce María.",
  footerText: "Demo de prueba armada con Pedido Listo. Precios y dibujos de ejemplo."
};
