let currentCategory = "todos";
let cart = [];
let detailProduct = null;
let detailQty = 1;
let selectedOptions = {};
let activeImage = "";
let catalogProducts = [];

const money = (value) => {
  if (value === null || value === undefined || value === "") return "";
  return `${APP_CONFIG.currency || "$"}${Number(value).toLocaleString("es-UY")}`;
};

const cartKey = () => `pedido:${APP_CONFIG.slug || APP_CONFIG.businessName || "catalogo"}`;

// Oculta la página hasta tener los datos del panel, para que no se vea el texto de ejemplo.
document.documentElement.style.visibility = "hidden";
const revealTimer = setTimeout(() => { document.documentElement.style.visibility = ""; }, 6000);

document.addEventListener("DOMContentLoaded", async () => {
  await loadPanelData();
  applyConfig();
  clearTimeout(revealTimer);
  document.documentElement.style.visibility = "";
  loadCart();
  await loadProducts();
  revisarCarrito();
  renderFilters();
  renderProducts();
  renderInfo();
  renderOrderFields();
  renderCart();
});

function applyConfig() {
  document.documentElement.style.setProperty("--primary", APP_CONFIG.theme.primary);
  document.documentElement.style.setProperty("--primary-dark", APP_CONFIG.theme.dark);
  document.documentElement.style.setProperty("--primary-soft", APP_CONFIG.theme.soft);

  document.title = APP_CONFIG.seo.title;
  setMeta("pageDescription", "content", APP_CONFIG.seo.description);
  setMeta("themeColor", "content", APP_CONFIG.theme.dark);
  setMeta("ogTitle", "content", APP_CONFIG.seo.title);
  setMeta("ogDescription", "content", APP_CONFIG.seo.description);

  text("topbar", APP_CONFIG.topbar);
  renderPromo();
  text("brandMark", APP_CONFIG.initials);
  text("brandName", APP_CONFIG.businessName);
  text("brandSub", APP_CONFIG.businessSub);
  text("heroEyebrow", APP_CONFIG.hero.eyebrow);
  text("heroTitle", APP_CONFIG.hero.title);
  text("heroText", APP_CONFIG.hero.text);
  text("heroBadgeTitle", APP_CONFIG.hero.badgeTitle);
  text("heroBadgeText", APP_CONFIG.hero.badgeText);
  text("catalogKicker", APP_CONFIG.catalog.kicker);
  text("catalogTitle", APP_CONFIG.catalog.title);
  text("catalogText", APP_CONFIG.catalog.text);
  text("ctaTitle", APP_CONFIG.cta.title);
  text("ctaText", APP_CONFIG.cta.text);
  text("footerName", APP_CONFIG.businessName);
  text("footerText", APP_CONFIG.footerText);

  const heroImage = document.getElementById("heroImage");
  heroImage.src = APP_CONFIG.hero.image;
  heroImage.alt = APP_CONFIG.hero.imageAlt || APP_CONFIG.businessName;

  const trustRow = document.getElementById("trustRow");
  trustRow.innerHTML = (APP_CONFIG.trust || []).map(item => `<span>${escapeHtml(item)}</span>`).join("");

  const links = [];
  const instagram = instagramUrl(APP_CONFIG.instagram);
  if (instagram) links.push(`<a href="${escapeAttr(instagram)}" target="_blank" rel="noreferrer">Instagram</a>`);
  if (APP_CONFIG.whatsapp) links.push(`<a href="${whatsAppBaseUrl()}" target="_blank" rel="noreferrer">WhatsApp</a>`);
  document.getElementById("footerLinks").innerHTML = links.join("");
}

function setMeta(id, attr, value) {
  const el = document.getElementById(id);
  if (el) el.setAttribute(attr, value);
}

function text(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value || "";
}


// Vista previa: Mi tienda abre la web dentro de un recuadro con ?vista-previa y le pasa lo que todavía no se publicó.
// No se guarda nada ni se manda ningún pedido.
const VISTA_PREVIA = new URLSearchParams(location.search).has("vista-previa") && window.parent !== window;
function pedirVistaPrevia() {
  return new Promise((resolve) => {
    const fin = setTimeout(() => resolve(null), 5000);
    window.addEventListener("message", (e) => {
      if (e.source !== window.parent || !e.data || e.data.tipo !== "pedidolisto-vista-previa") return;
      clearTimeout(fin);
      resolve(e.data.datos || null);
    });
    window.parent.postMessage({ tipo: "pedidolisto-pido-vista-previa" }, "*");
  });
}

// Lee lo publicado desde el panel y pisa los datos de config.js.
let panelProducts = null;
let panelInfo = null; // lo usa muestra-plantilla.js: días, horas y anticipación
async function loadPanelData() {
  const source = typeof DATA_SOURCE !== "undefined" ? DATA_SOURCE : null;
  if (!source || source.mode !== "panel") return;
  if (VISTA_PREVIA) {
    const datos = await pedirVistaPrevia();
    if (datos) {
      applyPanelInfo(datos.info || {});
      APP_CONFIG.topbar = "Vista previa: así va a quedar tu web cuando publiques";
      panelProducts = (datos.productos || []).map(panelToProduct);
      return;
    }
  }
  try {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 8000);
    const response = await fetch(`${source.url}/rest/v1/rpc/web_comercio`, {
      method: "POST",
      cache: "no-store",
      signal: controller.signal,
      headers: { apikey: source.key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_slug: source.slug })
    });
    if (!response.ok) throw new Error(`No se pudo leer el panel (${response.status})`);
    const data = await response.json();
    if (!data) throw new Error("El comercio todavía no publicó nada");
    applyPanelInfo(data.info || {});
    panelProducts = (data.productos || []).map(panelToProduct);
  } catch (error) {
    console.warn("No se pudo cargar lo publicado en el panel.", error);
  }
}

function applyPanelInfo(info) {
  panelInfo = info;
  const c = APP_CONFIG;
  const has = (v) => typeof v === "string" && v.trim() !== "";
  if (has(info.nombre)) {
    c.businessName = info.nombre;
    c.initials = info.nombre.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
    c.seo.title = `${info.nombre} · Hacé tu pedido`;
  }
  if (has(info.subtitulo)) c.businessSub = info.subtitulo;
  if (has(info.aviso)) c.topbar = info.aviso;
  if (typeof info.whatsapp === "string") c.whatsapp = info.whatsapp.replace(/\D/g, "");
  if (typeof info.instagram === "string") c.instagram = info.instagram.trim();
  if (has(info.hero_titulo)) c.hero.title = info.hero_titulo;
  if (has(info.hero_texto)) { c.hero.text = info.hero_texto; c.seo.description = info.hero_texto; }
  if (has(info.hero_foto)) c.hero.image = info.hero_foto;
  if (has(info.horario)) c.hero.badgeTitle = info.horario;
  c.promo = { texto: has(info.promo_texto) ? info.promo_texto : "", hasta: has(info.promo_hasta) ? info.promo_hasta : "" };
  if (c.infoCards && c.infoCards[0]) {
    if (has(info.retiro_texto)) c.infoCards[0].text = info.retiro_texto;
    if (Array.isArray(info.retiro_lineas)) c.infoCards[0].items = info.retiro_lineas.filter(has);
  }
}

function panelToProduct(p, index) {
  const groups = (Array.isArray(p.opciones) ? p.opciones : [])
    .filter(g => g && g.nombre && Array.isArray(g.valores) && g.valores.length)
    .map(g => ({ id: slugify(g.nombre), label: g.nombre, options: g.valores, prices: preciosDeOpcion(g) }));
  return {
    id: p.id || slugify(`${p.nombre}-${index + 1}`),
    name: p.nombre,
    category: p.categoria || "Productos",
    short: p.descripcion_corta || "",
    description: p.descripcion_larga || p.descripcion_corta || "",
    price: p.precio === null || p.precio === undefined ? null : Number(p.precio),
    oldPrice: p.precio_anterior === null || p.precio_anterior === undefined ? null : Number(p.precio_anterior),
    stock: p.stock === null || p.stock === undefined ? null : Number(p.stock),
    encargoHasta: p.encargo_hasta || "",
    image: p.imagen_url || "",
    gallery: [],
    featured: !!p.destacado,
    offer: !!p.oferta,
    badge: p.etiqueta || "",
    tags: [],
    layout: p.destacado ? "featured" : "",
    order: p.orden || index + 1,
    available: true,
    optionGroups: groups
  };
}

async function loadProducts() {
  if (panelProducts) { catalogProducts = panelProducts; return; }
  const fallbackProducts = typeof PRODUCTS !== "undefined" ? PRODUCTS : [];
  catalogProducts = Array.isArray(fallbackProducts) ? fallbackProducts : [];

  const source = typeof DATA_SOURCE !== "undefined" ? DATA_SOURCE : null;
  if (!source || source.mode !== "sheet" || !source.csvUrl) return;

  try {
    const response = await fetch(source.csvUrl, { cache: "no-store" });
    if (!response.ok) throw new Error(`No se pudo cargar la planilla (${response.status})`);

    const csv = await response.text();
    const rows = csvToObjects(csv);
    const productsFromSheet = rows
      .map(rowToProduct)
      .filter(product => product && product.available !== false);

    if (productsFromSheet.length) {
      catalogProducts = productsFromSheet;
      console.info(`Productos cargados desde Google Sheets: ${productsFromSheet.length}`);
    } else {
      console.warn("La planilla no devolvió productos válidos. Se usa products.js como respaldo.");
    }
  } catch (error) {
    console.warn("No se pudo cargar Google Sheets. Se usa products.js como respaldo.", error);
  }
}

function rowToProduct(row, index) {
  const name = clean(row.nombre || row.producto || row.Producto);
  if (!name) return null;

  const active = toBool(row.activo, true);
  const available = toBool(row.disponible, true);
  if (!active || !available) return null;

  const optionGroups = [];
  const option1Name = clean(row.opciones_1_nombre);
  const option1Values = splitValues(row.opciones_1_valores);
  if (option1Name && option1Values.length) {
    optionGroups.push({ id: slugify(option1Name), label: option1Name, options: option1Values });
  }

  const option2Name = clean(row.opciones_2_nombre);
  const option2Values = splitValues(row.opciones_2_valores);
  if (option2Name && option2Values.length) {
    optionGroups.push({ id: slugify(option2Name), label: option2Name, options: option2Values });
  }

  const featured = toBool(row.destacado, false);
  const offer = toBool(row.oferta, false);
  const price = toNumber(row.precio);
  const oldPrice = toNumber(row.precio_anterior);

  return {
    id: slugify(`${name}-${index + 1}`),
    name,
    category: clean(row.categoria) || "Productos",
    short: clean(row.descripcion_corta),
    description: clean(row.descripcion_larga) || clean(row.descripcion_corta),
    price,
    oldPrice,
    image: clean(row.imagen_1),
    gallery: [clean(row.imagen_2), clean(row.imagen_3)].filter(Boolean),
    featured,
    offer,
    badge: clean(row.etiqueta),
    tags: splitValues(row.nota),
    layout: featured ? "featured" : "",
    order: toNumber(row.orden) || index + 1,
    available: true,
    optionGroups
  };
}

function csvToObjects(csv) {
  const rows = parseCSV(csv).filter(row => row.some(cell => String(cell).trim() !== ""));
  if (rows.length < 2) return [];

  const headers = rows[0].map(header => normalizeHeader(header));
  return rows.slice(1).map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      if (header) obj[header] = row[index] ?? "";
    });
    return obj;
  });
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      cell += '"';
      i++;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell);
  rows.push(row);
  return rows;
}

function normalizeHeader(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

function clean(value) {
  return String(value ?? "").trim();
}

function splitValues(value) {
  return clean(value)
    .split(/[;,]/)
    .map(item => item.trim())
    .filter(Boolean);
}

function toBool(value, defaultValue = false) {
  const val = clean(value).toLowerCase();
  if (!val) return defaultValue;
  return ["si", "sí", "yes", "true", "1", "activo", "disponible"].includes(val);
}

function toNumber(value) {
  const val = clean(value);
  if (!val) return null;
  const normalized = val.replace(/\./g, "").replace(",", ".").replace(/[^0-9.]/g, "");
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "producto";
}


function uniqueLabels(labels) {
  const seen = new Set();
  return (labels || [])
    .map(label => String(label || "").trim())
    .filter(label => {
      if (!label) return false;
      const key = label.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function renderFilters() {
  const categories = ["todos", ...new Set(catalogProducts.filter(p => p.available !== false).map(p => p.category))];
  document.getElementById("filters").innerHTML = categories.map(cat => `
    <button class="filter-btn ${cat === currentCategory ? "active" : ""}" type="button" onclick="setCategory(${jsArg(cat)})">
      ${cat === "todos" ? "Todo" : escapeHtml(cat)}
    </button>
  `).join("");
}

function setCategory(category) {
  currentCategory = category;
  renderFilters();
  renderProducts();
}

function renderProducts() {
  const products = catalogProducts
    .filter(p => p.available !== false)
    .filter(p => currentCategory === "todos" || p.category === currentCategory)
    .sort((a, b) => (a.order || 99) - (b.order || 99));

  const grid = document.getElementById("productGrid");
  if (!products.length) {
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1;">No hay productos disponibles en esta categoría.</div>`;
    return;
  }

  grid.innerHTML = products.map((p) => {
    const layout = p.layout || (p.featured ? "featured" : "");
    const image = primaryImage(p);

    return `
      <article class="product-card ${layout}${isAgotado(p) || encargoCerrado(p) ? " is-agotado" : ""}" onclick="openProductDetail(${jsArg(p.id)})">
        <div class="product-image">
          <img src="${escapeAttr(image)}" alt="${escapeAttr(p.name)}" loading="lazy" />
          ${isAgotado(p) ? `<span class="agotado-tag">Agotado</span>` : offerMark(p)}
        </div>
        <div class="product-body">
          ${p.badge ? `<span class="card-label">${escapeHtml(p.badge)}</span>` : ""}
          <h3>${escapeHtml(p.name)}</h3>
          <p>${escapeHtml(p.short || p.description || "")}</p>
          ${isAgotado(p) ? "" : stockLine(p)}${encargoLine(p)}
          <div class="card-meta">
            <div class="price-wrap">${priceBlock(p)}</div>
            ${isAgotado(p)
              ? `<button class="detail-link avisame" type="button" onclick="event.stopPropagation(); avisarVuelta(${jsArg(p.id)})">Avisame cuando vuelva</button>`
              : `<button class="detail-link" type="button" onclick="event.stopPropagation(); openProductDetail(${jsArg(p.id)})">Ver detalle</button>`}
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderInfo() {
  const info = document.getElementById("informacion");
  info.innerHTML = (APP_CONFIG.infoCards || []).map(card => `
    <article class="info-card">
      <span class="section-kicker">${escapeHtml(card.kicker || "")}</span>
      <h2>${escapeHtml(card.title)}</h2>
      <p>${escapeHtml(card.text || "")}</p>
      ${card.items ? `<ul>${card.items.map(i => `<li>${escapeHtml(i)}</li>`).join("")}</ul>` : ""}
    </article>
  `).join("");
}

function renderOrderFields() {
  const box = document.getElementById("orderFields");
  box.innerHTML = APP_CONFIG.orderFields.map(field => {
    const common = `id="field-${escapeAttr(field.id)}" name="${escapeAttr(field.id)}" ${field.required ? "required" : ""} placeholder="${escapeAttr(field.placeholder || "")}"`;
    if (field.type === "textarea") {
      return `<div class="field"><label for="field-${escapeAttr(field.id)}">${escapeHtml(field.label)}</label><textarea ${common}></textarea></div>`;
    }
    if (field.type === "select") {
      return `<div class="field"><label for="field-${escapeAttr(field.id)}">${escapeHtml(field.label)}</label><select id="field-${escapeAttr(field.id)}" name="${escapeAttr(field.id)}">${field.options.map(o => `<option value="${escapeAttr(o)}">${escapeHtml(o)}</option>`).join("")}</select></div>`;
    }
    return `<div class="field"><label for="field-${escapeAttr(field.id)}">${escapeHtml(field.label)}</label><input type="${escapeAttr(field.type || "text")}" ${common} /></div>`;
  }).join("");
  document.getElementById("cartNote").textContent = APP_CONFIG.cartNote || "";
}

function openProductDetail(productId) {
  const product = catalogProducts.find(p => p.id === productId);
  if (!product) return;

  detailProduct = product;
  detailQty = 1;
  selectedOptions = {};
  (product.optionGroups || []).forEach(group => {
    selectedOptions[group.id] = group.options?.[0] || "";
  });
  activeImage = primaryImage(product);

  updateDetailModal();

  document.body.classList.add("modal-open");
  document.getElementById("productBackdrop").classList.add("open");
  document.getElementById("productModal").classList.add("open");
  document.getElementById("productModal").setAttribute("aria-hidden", "false");
}

function closeProductDetail() {
  document.body.classList.remove("modal-open");
  document.getElementById("productBackdrop").classList.remove("open");
  document.getElementById("productModal").classList.remove("open");
  document.getElementById("productModal").setAttribute("aria-hidden", "true");
}

function updateDetailModal() {
  const p = detailProduct;
  if (!p) return;

  const image = document.getElementById("detailImage");
  image.src = activeImage;
  image.alt = p.name;

  text("detailCategory", p.category);
  text("detailName", p.name);
  text("detailDescription", p.description || p.short || "");
  text("detailQty", String(detailQty));

  document.getElementById("detailPrice").innerHTML = priceBlock(p, selectedOptions);
  updateDetailStock();

  const tags = uniqueLabels([
    p.badge || "",
    ...(p.tags || [])
  ]);

  document.getElementById("detailTags").innerHTML = tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join("");

  const images = [primaryImage(p), ...(p.gallery || [])].filter(Boolean);
  document.getElementById("detailThumbs").innerHTML = images.map(img => `
    <button class="${img === activeImage ? "active-thumb" : ""}" type="button" onclick="setDetailImage(${jsArg(img)})" aria-label="Cambiar imagen">
      <img src="${escapeAttr(img)}" alt="" />
    </button>
  `).join("");

  document.getElementById("detailOptions").innerHTML = (p.optionGroups || []).map(group => `
    <div class="option-group">
      <strong>${escapeHtml(group.label)}</strong>
      <div class="option-buttons">
        ${(group.options || []).map(opt => `
          <button type="button" class="${selectedOptions[group.id] === opt ? "active" : ""}" onclick="selectOption(${jsArg(group.id)}, ${jsArg(opt)})">
            ${escapeHtml(opt)}${Object.keys(group.prices || {}).length ? ` <small>${money(precioConOpciones(p, { ...selectedOptions, [group.id]: opt }))}</small>` : ""}
          </button>
        `).join("")}
      </div>
    </div>
  `).join("");
}

function setDetailImage(url) {
  activeImage = url;
  updateDetailModal();
}

function selectOption(groupId, value) {
  selectedOptions[groupId] = value;
  updateDetailModal();
}

function changeDetailQty(delta) {
  const left = stockLeft(detailProduct);
  detailQty = Math.max(1, Math.min(left === null ? Infinity : Math.max(1, left), detailQty + delta));
  text("detailQty", String(detailQty));
}

function addCurrentProductToCart() {
  if (!detailProduct) return;
  if (encargoCerrado(detailProduct)) return;
  if (isAgotado(detailProduct)) return avisarVuelta(detailProduct.id);
  const left = stockLeft(detailProduct);
  if (left === 0) return;
  if (left !== null) detailQty = Math.min(detailQty, left);

  const precio = precioConOpciones(detailProduct, selectedOptions);
  const optionText = optionSummary(selectedOptions);
  const key = `${detailProduct.id}|${optionText}`;
  const existing = cart.find(item => item.key === key);

  if (existing) {
    existing.qty += detailQty;
    existing.price = precio;
  } else {
    cart.push({
      key,
      id: detailProduct.id,
      name: detailProduct.name,
      price: precio,
      oldPrice: offerInfo(detailProduct) && precio === Number(detailProduct.price) ? detailProduct.oldPrice : null,
      image: primaryImage(detailProduct),
      qty: detailQty,
      options: { ...selectedOptions }
    });
  }

  saveCart();
  renderCart();
  closeProductDetail();
  window.setTimeout(openCart, 80);
}

function openCart() {
  document.body.classList.add("drawer-open");
  document.getElementById("drawerBackdrop").classList.add("open");
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.body.classList.remove("drawer-open");
  document.getElementById("drawerBackdrop").classList.remove("open");
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "true");
}

function renderCart() {
  const count = cart.reduce((acc, item) => acc + item.qty, 0);
  text("cartCount", String(count));
  renderTotal();

  const box = document.getElementById("cartItems");
  if (typeof renderExtras === "function") renderExtras();
  if (!cart.length) {
    box.innerHTML = `<div class="empty">Todavía no agregaste productos al pedido.</div>`;
    return;
  }

  // Los extras (regalo, velas…) se muestran y se sacan en su propio recuadro, debajo de la lista.
  box.innerHTML = cart.map((item, index) => String(item.id).startsWith("extra-") ? "" : `
    <div class="cart-item">
      ${item.image ? `<img src="${escapeAttr(item.image)}" alt="${escapeAttr(item.name)}" />` : `<span class="cart-ph" aria-hidden="true">+</span>`}
      <div>
        <h4>${escapeHtml(item.name)}</h4>
        <p>${escapeHtml(optionSummary(item.options, item.id)) || "Sin opciones adicionales"}</p>
        <p>${item.price ? `<strong>${money(item.price * item.qty)}</strong>${item.qty > 1 ? ` (${money(item.price)} c/u)` : ""}` : "Precio a confirmar"}</p>
        <div>
          <span class="qty-control">
            <button type="button" onclick="changeCartQty(${index}, -1)">−</button>
            <strong>${item.qty}</strong>
            <button type="button" onclick="changeCartQty(${index}, 1)">+</button>
          </span>
          <button class="remove-btn" type="button" onclick="removeCartItem(${index})">Quitar</button>
        </div>
      </div>
    </div>
  `).join("");
}

function changeCartQty(index, delta) {
  if (!cart[index]) return;
  if (delta > 0 && stockLeft(catalogProducts.find(p => p.id === cart[index].id)) === 0) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
  renderCart();
}

function removeCartItem(index) {
  cart.splice(index, 1);
  saveCart();
  renderCart();
}

function clearCart() {
  if (!cart.length) return;
  cart = [];
  saveCart();
  renderCart();
}

function sendWhatsApp() {
  if (!cart.length) {
    alert("Primero agregá algún producto al pedido.");
    return;
  }

  const cerrados = cart.filter(i => encargoCerrado(catalogProducts.find(p => p.id === i.id)));
  if (cerrados.length) {
    alert(`${cerrados.map(i => i.name).join(", ")}: ya cerraron los encargos. Sacalo del pedido para seguir.`);
    return;
  }

  const fields = {};
  APP_CONFIG.orderFields.forEach(field => {
    const el = document.getElementById(`field-${field.id}`);
    fields[field.label] = el ? el.value.trim() : "";
  });

  const missing = APP_CONFIG.orderFields
    .filter(field => field.required)
    .filter(field => !fields[field.label]);

  if (missing.length) {
    alert(`Falta completar: ${missing.map(f => f.label).join(", ")}`);
    return;
  }

  const lines = [];
  lines.push(APP_CONFIG.whatsappMessage.title);
  lines.push("");

  cart.forEach(item => {
    const options = optionSummary(item.options, item.id);
    lines.push(`- ${item.name}${options ? ` (${options})` : ""} x${item.qty}${item.price ? ` — ${money(item.price)} c/u${item.oldPrice ? ` (oferta, antes ${money(item.oldPrice)})` : ""}` : ""}`);
  });

  const { total, sinPrecio } = totalCarrito();
  if (total) {
    lines.push("");
    lines.push(`Total aproximado: ${money(total)}${sinPrecio ? " (falta sumar lo que no tiene precio)" : ""}`);
  }

  lines.push("");
  lines.push(APP_CONFIG.whatsappMessage.dataTitle);

  Object.entries(fields).forEach(([label, value]) => {
    if (value) lines.push(`- ${label}: ${value}`);
  });

  lines.push("");
  lines.push(APP_CONFIG.whatsappMessage.close);

  registrarPedido(fields);
  abrirWhatsApp(lines.join("\n"));
}

function whatsAppBaseUrl() {
  return `https://wa.me/${whatsAppNumero()}`;
}
/* WhatsApp: abre el chat del comercio con el pedido escrito. Con el número de relleno de la demo, abre WhatsApp para elegir a quién mandarlo. */
const WHATSAPP_RELLENO = "59899000000";
function whatsAppNumero() {
  const n = String(APP_CONFIG.whatsapp || "").replace(/\D/g, "");
  return n && n !== WHATSAPP_RELLENO ? n : "";
}
function abrirWhatsApp(texto) {
  if (VISTA_PREVIA) { alert("Es la vista previa: desde acá no se manda el pedido."); return; }
  const url = `${whatsAppBaseUrl()}?text=${encodeURIComponent(texto)}`;
  const celu = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  if (celu) { window.location.href = url; return; }
  window.open(url, "_blank", "noopener,noreferrer");
}


function optionSummary(options, productId = null) {
  if (!options) return "";
  const product = productId
    ? catalogProducts.find(p => p.id === productId)
    : detailProduct;

  return Object.entries(options)
    .filter(([, value]) => value)
    .map(([key, value]) => {
      const label = product?.optionGroups?.find(g => g.id === key)?.label || key;
      return `${label}: ${value}`;
    })
    .join(" · ");
}

// ---------- Precio según la opción elegida ----------
// En Mi tienda cada valor de una opción puede tener su precio (por ejemplo "Caja x12: $1.200"). Sin precio propio, vale el del producto.
// Si dos opciones cambian el precio, se suman las dos diferencias.
function precioConOpciones(p, elegidas) {
  const propios = (p.optionGroups || []).map(g => (g.prices || {})[(elegidas || {})[g.id]]).filter(n => n !== null && n !== undefined);
  const base = p.price === null || p.price === undefined || p.price === "" ? null : Number(p.price);
  if (!propios.length) return base;
  const desde = base === null ? propios[0] : base;
  return propios.reduce((total, n) => total + n - desde, desde);
}
function cambiaPrecio(p) { return (p.optionGroups || []).some(g => Object.keys(g.prices || {}).length); }
// El más barato que se puede armar, para mostrar "Desde $" en la tarjeta.
function precioMinimo(p) {
  const elegidas = {};
  (p.optionGroups || []).forEach(g => {
    const precio = o => precioConOpciones(p, { [g.id]: o });
    elegidas[g.id] = (g.options || []).filter(o => precio(o) !== null).sort((a, b) => precio(a) - precio(b))[0];
  });
  return precioConOpciones(p, elegidas);
}
// valores ["Unidad","Caja x12"] + precios [null, 1200] -> { "Caja x12": 1200 }
function preciosDeOpcion(g) {
  const out = {};
  (Array.isArray(g.precios) ? g.precios : []).forEach((n, i) => {
    if (n !== null && n !== "" && Number.isFinite(Number(n)) && Number(n) >= 0 && g.valores[i] !== undefined) out[g.valores[i]] = Number(n);
  });
  return out;
}

function priceLabel(product, elegidas) {
  if (elegidas) {
    const n = precioConOpciones(product, elegidas);
    return cambiaPrecio(product) || !product.pricePrefix ? money(n) : `${product.pricePrefix} ${money(n)}`;
  }
  if (cambiaPrecio(product)) return `Desde ${money(precioMinimo(product))}`;
  if (product.pricePrefix) return `${product.pricePrefix} ${money(product.price)}`;
  return money(product.price);
}

/* ---------- El carrito guardado se revisa contra los productos de hoy ----------
   Pudo quedar de otro día: precios que cambiaron, productos que ya no están o menos stock. */
const FUERA_DE_CATALOGO = /^(extra-|torta-medida$|caja-regalo$)/;
function revisarCarrito() {
  const source = typeof DATA_SOURCE !== "undefined" ? DATA_SOURCE : null;
  if (source && source.mode === "panel" && !(typeof panelProducts !== "undefined" && panelProducts)) return; // no se pudo leer la tienda: no se toca nada
  const sacados = [], cambiados = [], usados = {};
  cart = (Array.isArray(cart) ? cart : []).filter(item => {
    if (!item || !(item.qty > 0)) return false;
    if (FUERA_DE_CATALOGO.test(item.id)) return true;
    const p = catalogProducts.find(x => x.id === item.id && x.available !== false);
    // una opción que cambiaba el precio y ya no existe: no se puede cobrar como si fuera la común
    const opcionPerdida = p && (p.optionGroups || []).some(g => Object.keys(g.prices || {}).length && !(g.options || []).includes((item.options || {})[g.id]));
    if (!p || opcionPerdida || isAgotado(p)) { sacados.push(item.name); return false; }
    if (hasStock(p)) {
      const quedan = Number(p.stock) - (usados[p.id] || 0);
      if (quedan <= 0) { sacados.push(item.name); return false; }
      if (item.qty > quedan) { item.qty = quedan; cambiados.push(item.name); }
      usados[p.id] = (usados[p.id] || 0) + item.qty;
    }
    const precio = precioConOpciones(p, item.options);
    if (precio !== item.price) { item.price = precio; cambiados.push(p.name); }
    item.name = p.name;
    item.oldPrice = offerInfo(p) && precio === Number(p.price) ? p.oldPrice : null;
    return true;
  });
  if (!sacados.length && !cambiados.length) return;
  saveCart();
  const lista = l => [...new Set(l)].join(", ");
  alert([sacados.length && `Sacamos de tu pedido lo que ya no está: ${lista(sacados)}.`, cambiados.length && `Actualizamos tu pedido: ${lista(cambiados)}.`].filter(Boolean).join(" "));
}

function totalCarrito() {
  return {
    total: cart.reduce((a, i) => a + (Number(i.price) || 0) * i.qty, 0),
    sinPrecio: cart.some(i => i.price === null || i.price === undefined || i.price === "")
  };
}
function renderTotal() {
  const pie = document.querySelector(".drawer-footer");
  if (!pie) return;
  let el = document.getElementById("cartTotal");
  if (!el) { el = document.createElement("div"); el.id = "cartTotal"; el.className = "cart-total"; pie.prepend(el); }
  const { total, sinPrecio } = totalCarrito();
  el.hidden = !cart.length;
  el.innerHTML = `<span>Total aproximado${sinPrecio ? `<small>Falta sumar lo que no tiene precio</small>` : ""}</span><strong>${total ? money(total) : "A confirmar"}</strong>`;
}

function primaryImage(product) {
  return product.image || product.images?.[0] || "";
}

function loadCart() {
  try {
    cart = JSON.parse(localStorage.getItem(cartKey())) || [];
  } catch {
    cart = [];
  }
}

function saveCart() {
  try { localStorage.setItem(cartKey(), JSON.stringify(cart)); } catch (e) { /* sin almacenamiento */ }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(str) {
  return escapeHtml(str);
}

// Texto que va adentro de un onclick="f(…)": sale entre comillas y ningún carácter puede cortar el código.
function jsArg(v) {
  return escapeAttr(JSON.stringify(String(v ?? "")));
}

// Instagram: acepta @usuario, usuario o el link. Cualquier otra dirección no se muestra.
function instagramUrl(v) {
  const t = String(v || "").trim();
  const usuario = t.match(/^@?([a-z0-9._]{1,30})$/i);
  if (usuario && !/instagram\.com$/i.test(t)) return `https://www.instagram.com/${usuario[1]}/`;
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    if (/^(www\.|m\.)?instagram\.com$/i.test(u.hostname) && u.pathname.length > 1) return `https://www.instagram.com${u.pathname}`;
  } catch (e) { /* no es una dirección */ }
  return "";
}

// ---------- Ofertas y promo de la tienda ----------
// La oferta sale sola cuando el precio de antes es más alto que el precio.
function offerInfo(p) {
  const now = Number(p.price), before = Number(p.oldPrice);
  if (!p.oldPrice || !p.price || !(before > now)) return null;
  return { pct: Math.round((before - now) / before * 100), save: before - now };
}

function offerText(tpl, o) {
  return String(tpl).replace("{pct}", o.pct).replace("{monto}", money(o.save));
}

function offerMark(p) {
  const o = offerInfo(p);
  if (!o) return "";
  const cfg = APP_CONFIG.offer || {};
  return `<span class="sello" aria-label="${o.pct}% menos"><span>${escapeHtml(offerText(cfg.mark || "−{pct}%", o))}</span></span>`;
}

function priceBlock(p, elegidas) {
  // con una opción de otro precio, el "antes" ya no corresponde
  const o = !elegidas || precioConOpciones(p, elegidas) === Number(p.price) ? offerInfo(p) : null;
  const cfg = APP_CONFIG.offer || {};
  return `<span class="price-row${o ? " is-offer" : ""}"><span class="price">${priceLabel(p, elegidas)}</span>${o ? `<s class="old-price">${money(p.oldPrice)}</s>` : ""}</span>${o ? `<span class="save">${escapeHtml(offerText(cfg.save || "Ahorrás {monto}", o))}</span>` : ""}`;
}

function renderPromo() {
  const el = document.getElementById("promo");
  if (!el) return;
  const promo = APP_CONFIG.promo || {};
  const texto = String(promo.texto || "").trim();
  const hasta = /^\d{4}-\d{2}-\d{2}$/.test(promo.hasta || "") ? new Date(`${promo.hasta}T23:59:59`) : null;
  if (!texto || (hasta && hasta < new Date())) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  const fecha = hasta ? hasta.toLocaleDateString("es-UY", { day: "numeric", month: "long" }) : "";
  const kicker = (APP_CONFIG.offer || {}).promoKicker || "";
  el.hidden = false;
  el.innerHTML = `<div class="wrap promo-inner">${kicker ? `<span class="promo-kicker">${escapeHtml(kicker)}</span>` : ""}<p>${escapeHtml(texto)}${fecha ? ` <span class="promo-until">Hasta el ${escapeHtml(fecha)}.</span>` : ""}</p></div>`;
}

/* ===== Stock: cuántos quedan, agotado y "Avisame cuando vuelva" ===== */
function hasStock(p) { return p && p.stock !== null && p.stock !== undefined && p.stock !== ""; }
function isAgotado(p) { return hasStock(p) && Number(p.stock) <= 0; }
function stockLeft(p) {
  if (!hasStock(p)) return null;
  const enPedido = cart.filter(i => i.id === p.id).reduce((a, i) => a + i.qty, 0);
  return Math.max(0, Number(p.stock) - enPedido);
}
function stockLine(p) {
  if (!hasStock(p)) return "";
  const n = Number(p.stock);
  if (n <= 0) return `<span class="quedan agotado">Agotado</span>`;
  return `<span class="quedan${n <= 3 ? " pocas" : ""}">${n === 1 ? "Queda 1" : `Quedan ${n}`}</span>`;
}
function avisarVuelta(id) {
  const p = catalogProducts.find(x => x.id === id);
  if (!p) return;
  const msg = `Hola! Vi que ${p.name} está agotado. ¿Me avisan cuando vuelva?`;
  abrirWhatsApp(msg);
}
function updateDetailStock() {
  const p = detailProduct;
  const add = document.getElementById("detailAdd");
  const line = document.getElementById("detailStock");
  if (!p || !add || !line) return;
  const left = stockLeft(p);
  line.innerHTML = stockLine(p) + (left === 0 && !isAgotado(p) ? ` <span class="quedan">Ya están todos en tu pedido.</span>` : "");
  line.innerHTML += encargoLine(p);
  add.textContent = encargoCerrado(p) ? "Ya no se toman encargos" : isAgotado(p) ? "Avisame cuando vuelva" : "Agregar al pedido";
  add.disabled = encargoCerrado(p) || (!isAgotado(p) && left === 0);
}

/* Tocar "Enviar" dos veces (o volver de WhatsApp y reintentar) no anota dos pedidos iguales. */
const claveEnviado = () => `${cartKey()}:enviado`;
function pedidoRepetido(cuerpo) {
  try {
    const u = JSON.parse(localStorage.getItem(claveEnviado()) || "null");
    if (u && u.cuerpo === cuerpo && Date.now() - u.t < 30 * 60e3) return true;
    localStorage.setItem(claveEnviado(), JSON.stringify({ cuerpo, t: Date.now() }));
  } catch (e) { /* sin almacenamiento: se anota igual */ }
  return false;
}
function olvidarPedido() { try { localStorage.removeItem(claveEnviado()); } catch (e) { /* */ } }

/* Registro de pedidos: si la web está conectada a Mi tienda, el pedido también queda guardado para el dueño
   (solo él lo ve). Se manda sin esperar, así WhatsApp abre al instante. */
function registrarPedido(fields) {
  if (VISTA_PREVIA) return;
  const src = typeof DATA_SOURCE !== "undefined" ? DATA_SOURCE : null;
  if (!src || src.mode !== "panel" || !src.url) return;
  const por = (ids) => {
    const f = APP_CONFIG.orderFields.find(x => ids.includes(x.id));
    return f ? String(fields[f.label] || "") : "";
  };
  let retiro = por(["fecha", "dia", "retiro"]);
  if (/^\d{4}-\d{2}-\d{2}$/.test(retiro)) {
    const [y, m, d] = retiro.split("-").map(Number);
    retiro = new Date(y, m - 1, d).toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" });
  }
  const items = cart.map(i => ({ cantidad: String(i.qty), nombre: i.name, opciones: optionSummary(i.options, i.id) }));
  const total = cart.reduce((a, i) => a + (Number(i.price) || 0) * i.qty, 0);
  const cuerpo = JSON.stringify({
    p_slug: src.slug, p_cliente: por(["nombre"]), p_telefono: por(["telefono", "celular"]), p_retiro: retiro,
    p_items: items, p_total: total || null, p_nota: por(["detalles", "nota"])
  });
  if (pedidoRepetido(cuerpo)) return;
  try {
    fetch(`${src.url}/rest/v1/rpc/registrar_pedido`, {
      method: "POST", keepalive: true,
      headers: { apikey: src.key, "Content-Type": "application/json" },
      body: cuerpo
    }).then((r) => { if (!r.ok) olvidarPedido(); }).catch(olvidarPedido);
  } catch (e) { /* si falla, el pedido igual sale por WhatsApp */ }
}

/* Encargos de fiestas: el dueño pone en Mi tienda hasta qué día se encarga cada producto.
   La web muestra cuántos días quedan y, pasada la fecha, deja de tomar ese encargo sola. */
function encargoInfo(p) {
  if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(p.encargoHasta || "")) return null;
  const [y, m, d] = p.encargoHasta.split("-").map(Number);
  const fin = new Date(y, m - 1, d);
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const dias = Math.round((fin - hoy) / 864e5);
  return { cerrado: dias < 0, dias, fecha: fin.toLocaleDateString("es-UY", { day: "numeric", month: "long" }) };
}
function encargoCerrado(p) { const e = encargoInfo(p); return !!(e && e.cerrado); }
function encargoLine(p) {
  const e = encargoInfo(p);
  if (!e) return "";
  if (e.cerrado) return `<span class="encargo cerrado">Ya cerraron los encargos para esta fecha</span>`;
  const falta = e.dias === 0 ? "hoy es el último día" : e.dias === 1 ? "queda 1 día" : `quedan ${e.dias} días`;
  return `<span class="encargo${e.dias <= 3 ? " urgente" : ""}">Encargos hasta el ${e.fecha}, ${falta}</span>`;
}
