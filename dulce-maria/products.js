const PRODUCTS = [
  {
    id: "cascanueces", name: "Cascanueces de chocolate", category: "Chocolates",
    short: "Rellenos, el clásico de las fiestas.",
    description: "Cascanueces de chocolate rellenos. Elegí el relleno y el chocolate.",
    price: 350, oldPrice: 390, image: "", tags: ["Fiestas"], featured: true, order: 1, available: true,
    optionGroups: [
      { id: "relleno", label: "Relleno", options: ["Mazapán de pistacho", "Gianduia", "Praliné de avellanas", "Pasta de naranja"] },
      { id: "chocolate", label: "Chocolate", options: ["Semiamargo", "Con leche"] }
    ]
  },
  {
    id: "gomitas", name: "Gomitas de pasta de fruta", category: "Frutales",
    short: "Hechas con fruta, en cuatro sabores.",
    description: "Gomitas artesanales de pasta de fruta, pasadas por azúcar.",
    pricePrefix: "Desde", price: 450, image: "", tags: ["Frutal"], order: 2, available: true,
    optionGroups: [
      { id: "sabor", label: "Sabor", options: ["Surtidas", "Yuzu", "Frambuesa", "Naranja", "Maracuyá"] },
      { id: "caja", label: "Caja", options: ["Chica", "Grande"] }
    ]
  },
  {
    id: "nougat", name: "Nougat", category: "Turrones",
    short: "Turrón blando con miel y frutos secos.",
    description: "Nougat de claras, miel y frutos secos. Blanco clásico o rosado con frambuesa y nibs de cacao.",
    price: 480, image: "", tags: ["Para la mesa"], order: 3, available: true,
    optionGroups: [{ id: "version", label: "Versión", options: ["Blanco clásico", "Rosado con frambuesa y nibs"] }]
  },
  {
    id: "caja-gomitas-bombones", name: "Caja gomitas y bombones", category: "Cajas",
    short: "Gomitas de fruta y bombones de praliné.",
    description: "Caja combinada con gomitas de pasta de fruta y bombones de praliné de avellanas.",
    price: 790, image: "", tags: ["Para regalar"], order: 4, available: true,
    optionGroups: [{ id: "chocolate", label: "Bombones", options: ["Semiamargo", "Con leche", "Mitad y mitad"] }]
  },
  {
    id: "caja-medida", name: "Caja a medida", category: "Cajas",
    short: "La armamos con lo que elijas.",
    description: "Caja de regalo armada a medida, con lo que elijas de la chocolatería. Contanos en la tarjeta qué querés que lleve.",
    pricePrefix: "Desde", price: 690, image: "", tags: ["Regalo personalizado"], order: 5, available: true,
    optionGroups: [{ id: "tamano", label: "Tamaño", options: ["9 piezas", "16 piezas", "25 piezas"] }]
  }
];
