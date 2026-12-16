const PRODUCTS = [
  {
    id: "paletas-trufa", name: "Paletas de trufa", category: "Paletas",
    short: "La clásica de la casa, bañada y decorada.",
    description: "Paleta de trufa bañada en chocolate y decorada a mano. Elegí el sabor.",
    price: 140, oldPrice: 160, image: "", tags: ["Por unidad"], featured: true, order: 1, available: true,
    optionGroups: [{ id: "sabor", label: "Sabor", options: ["Chocolate con dulce de leche", "Carrot cake", "Limón", "Ferrero con Nutella"] }]
  },
  {
    id: "minipaletas-caja", name: "Minipaletas en caja", category: "Paletas",
    short: "Caja de 4 o de 10 para regalar.",
    description: "Minipaletas en caja, ideales para regalar o para la mesa dulce.",
    pricePrefix: "Desde", price: 450, image: "", tags: ["Para regalar"], order: 2, available: true,
    optionGroups: [
      { id: "caja", label: "Caja", options: ["4 unidades", "10 unidades"] },
      { id: "sabor", label: "Sabor", options: ["Chocolate", "Oreo", "Ferrero", "Dulce de leche", "Surtidas"] }
    ]
  },
  {
    id: "caja-papa-noel", name: "Caja Papá Noel", category: "Navidad",
    short: "Paleta, galletita, cake pop, alfajorcitos y bombones.",
    description: "La caja de fiestas: paleta, galletita decorada, cake pop de Papá Noel, alfajorcitos y bombones.",
    price: 890, image: "", tags: ["Fiestas"], order: 3, available: true, encargoHasta: "2026-12-21",
    optionGroups: [{ id: "tarjeta", label: "Con tarjetita", options: ["Sí", "No"] }]
  },
  {
    id: "cookies-sable", name: "Cookies y alfajorcitos", category: "Galletitas",
    short: "De masa sablé, decorados de Navidad.",
    description: "Cookies y alfajorcitos de masa sablé, decorados con motivos navideños.",
    pricePrefix: "Desde", price: 420, image: "", tags: ["Decorados a mano"], order: 4, available: true,
    optionGroups: [
      { id: "tipo", label: "Qué querés", options: ["Cookies", "Alfajorcitos", "Mitad y mitad"] },
      { id: "cantidad", label: "Cantidad", options: ["Caja x6", "Caja x12"] }
    ]
  },
  {
    id: "torta-salchichon", name: "Torta salchichón", category: "Tortas",
    short: "Un clásico de la casa, entera o en porciones.",
    description: "Torta salchichón de chocolate y galletitas, entera o en porciones.",
    pricePrefix: "Desde", price: 380, image: "", tags: ["Clásico"], order: 5, available: true,
    optionGroups: [{ id: "tamano", label: "Tamaño", options: ["Porción", "Entera"] }]
  }
];
