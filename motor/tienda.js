/* Motor de Pedido Listo, parte 2: web con catálogo, detalle de producto y pedido.
   Todo lo propio del comercio sale de config.js (window.TIENDA), de su marca.css y, si tiene, de su pieza propia (window.FIRMA).

   En index.html, <main> lleva las secciones en el orden que se quiera. El motor completa:
     <div data-motor="catalogo"></div>   productos con filtros
     <div data-motor="info"></div>       tarjetas de retiro y cómo pedir
     <div data-motor="historia"></div>   quién lo hace (lo escribe el dueño en Mi tienda; sin texto no aparece)
     <div data-motor="ofertas"></div>    promo del dueño y productos en oferta (sin ofertas no aparece)
     <template data-motor="logo">        dibujo del círculo de arriba (opcional)
     <template data-motor="portada">     adorno de la franja de arriba (opcional)

   T.vitrina en config.js: { foto, frase, boton, comprar } prende la portada con foto, las tarjetas grandes con variedades y precios,
   y la ficha que cuenta el producto. La forma de esa vista está en vidriera.css; los colores y el carácter, en el marca.css.

   window.FIRMA (todo opcional), para una forma de pedir propia (torta a medida, caja de regalo, elegir el día primero…):
     propios: ["torta-medida"]           ids que esa pieza suma al pedido y no están en Mi tienda. "extra-…" ya vale.
     anticipacion: { "torta-medida": { dias: 5, texto: "…" } }
     extras(caja)                        dibuja adentro del pedido, debajo de los productos
     antesDeSumar(), antesDeEnviar()     si devuelven false, no se sigue
     dia: { elegido(), cambiar(), sirve(fecha) }   el día se elige en una sección propia y no adentro del pedido
     alActualizar()                      después de cargar, y cada vez que se vuelve a la página */
const { T, $, esc, jsArg, money, mayus, slugify, iso, desdeIso, fechaLarga, corto, toast } = PL;

let cart = [];
let catalogProducts = [];
let categoria = "todos";
let detailProduct = null;
let detailQty = 1;
let selectedOptions = {};
let INFO = {};
let HORARIO = PL.horario({});
let cargado = false;  // se pudieron leer los productos de hoy
let copia = false;    // son los de la copia que viaja con la web
let dia = "", hora = "";
let modo = "", zona = "", pago = ""; // cómo lo recibe, a qué zona y con qué paga

const firma = () => window.FIRMA || {};
const CLAVE = `pedido:${T.slug}`, PENDIENTE = `${CLAVE}:sin-cerrar`, ULTIMO = `${CLAVE}:ultimo`;
const text = (id, v) => { const el = $(id); if (el) el.textContent = v || ""; };
const ver = (id, abierto) => { $(id).classList.toggle("open", abierto); $(id).setAttribute("aria-hidden", String(!abierto)); };

/* ---------- armado de la página ---------- */
(function montar() {
  const trozo = (n) => { const t = document.querySelector(`template[data-motor="${n}"]`); return t ? t.innerHTML : ""; };
  const poner = (n, html) => { const el = document.querySelector(`div[data-motor="${n}"]`); if (el) el.outerHTML = html; };
  const cat = T.catalogo || {};
  poner("catalogo", `
    <section class="wrap" id="catalogo">
      <h2>${esc(cat.titulo || "Elegí tus productos")}</h2>
      <p class="sub">${esc(cat.texto || "Tocá un producto para ver opciones.")}</p>
      <div class="filters" id="filters" role="group" aria-label="Categorías"></div>
      <div class="product-grid" id="productGrid"><div class="empty">Cargando…</div></div>
    </section>`);
  poner("info", `<section class="wrap info-grid" id="informacion"></section>`);
  poner("ofertas", `<section class="ofertas" id="ofertas" hidden></section>`);
  if (!document.querySelector(`div[data-motor="historia"]`)) $("informacion")?.insertAdjacentHTML("beforebegin", `<div data-motor="historia"></div>`);
  poner("historia", `<section class="historia" id="historia" hidden></section>`);
  const main = document.querySelector("main"), V = T.vitrina;
  document.body.classList.toggle("vitrina", !!V);
  main.insertAdjacentHTML("beforebegin", `
    ${T.muestra && !PL.vistaPrevia ? `<div class="topbar">${T.muestra}</div>` : ""}
    ${V ? `<header class="hero"><img src="${esc(V.foto)}" alt="" fetchpriority="high" /><div class="hero-txt"><h1 id="nombreTienda">${esc(T.nombre)}</h1><p class="frase" id="frase">${esc(V.frase)}</p>
      <button type="button" class="btn primary" onclick="PL.$('catalogo').scrollIntoView({ behavior: 'smooth' })">${esc(V.boton)}</button><button type="button" class="hero-quien" id="heroQuien" onclick="PL.$('historia').scrollIntoView({ behavior: 'smooth' })" hidden></button></div></header>` : `<div class="portada" aria-hidden="true"></div>${trozo("portada")}`}
    <${V ? "div" : "header"} class="wrap perfil">
      ${trozo("logo") ? `<div class="avatar" aria-hidden="true">${trozo("logo")}</div>` : ""}
      ${V ? "" : `<h1 id="nombreTienda">${esc(T.nombre)}</h1>`}
      <p class="bajada" id="bajadaTienda">${esc(T.bajada)}</p>
      <span class="estado" id="estado">Tomando pedidos</span>
      <div class="chips-info"><span id="chipHorario"></span><span id="chipProximo"></span><span id="chipEntrega">${esc((T.chips || [])[0] || "")}</span>${(T.chips || []).slice(1).map((c) => `<span>${esc(c)}</span>`).join("")}<a id="chipDireccion" target="_blank" rel="noopener" hidden></a></div>
      <div class="aviso-tienda" id="avisoTienda" hidden></div>
      <button type="button" class="mi-ultimo" id="miUltimo" onclick="abrirRecibo()" hidden></button>
    </${V ? "div" : "header"}>
    <nav class="tabs" aria-label="Secciones"><div class="fila">${T.pestanas.map(([id, t], i) => `<button type="button" class="tab ${i ? "" : "on"}" data-s="${id}">${esc(t)}</button>`).join("")}</div></nav>`);
  main.insertAdjacentHTML("afterend", `
    <footer class="footer"><div class="wrap"><div><strong>${esc(T.nombre)}</strong><p>${esc(T.pie || "Pedidos por WhatsApp.")}</p></div><div class="footer-links" id="footerLinks"></div></div></footer>
    <button class="barra" id="barra" type="button" aria-label="Ver tu pedido"><span class="cuenta" id="barraCant">0</span><span class="txt">Ver tu pedido</span><span class="tot" id="barraTotal"></span></button>
    <div class="fondo" id="drawerBackdrop" onclick="closeCart()"></div>
    <aside class="drawer" id="cartDrawer" aria-label="Tu pedido" aria-hidden="true"><span class="asa-motor"></span>
      <div class="drawer-header"><h2>Tu pedido</h2><button class="cerrar" type="button" onclick="closeCart()" aria-label="Cerrar pedido">✕</button></div>
      <div class="drawer-body">
        <div id="cartItems" class="cart-items"></div>
        <div id="cartExtra" class="cart-extra"></div>
        <form class="order-form" id="orderForm" onsubmit="event.preventDefault()"><div id="entrega" class="cuando" hidden>
          <h3>¿Cómo lo recibís?</h3><div class="horas" id="entregaModos"></div><p class="nota" id="entregaNota"></p>
          <div id="entregaDatos" hidden><div class="etq" id="zonasTitulo">¿A qué zona?</div><div class="horas" id="zonas"></div>
            <div class="field"><label for="envioDireccion">Dirección</label><input id="envioDireccion" autocomplete="street-address" placeholder="Calle, número y apartamento" /></div></div></div>
          <div id="cuando" class="cuando"></div><div id="orderFields"></div>
          <div id="pago" class="cuando" hidden><h3>¿Cómo vas a pagar?</h3><div class="horas" id="pagos"></div><p class="nota" id="pagoNota"></p></div></form>
        <p class="cart-note">${esc(T.nota || "El comercio te confirma disponibilidad y total por WhatsApp.")}</p>
      </div>
      <div class="drawer-footer">
        <div class="cart-total" id="cartTotal" hidden></div>
        <button class="btn primary full" id="enviar" type="button" onclick="sendWhatsApp()">Enviar pedido por WhatsApp</button>
        <button class="btn ghost full" type="button" onclick="clearCart()">Vaciar pedido</button>
      </div>
    </aside>
    <div class="fondo" id="reciboBackdrop" onclick="cerrarRecibo()"></div>
    <aside class="drawer recibo" id="recibo" role="dialog" aria-labelledby="reciboTitulo" aria-hidden="true" tabindex="-1"><span class="asa-motor"></span>
      <button class="cerrar" type="button" onclick="cerrarRecibo()" aria-label="Cerrar">✕</button>
      <div class="drawer-body" id="reciboCuerpo"></div>
      <div class="drawer-footer" id="reciboPie"></div>
    </aside>
    <div class="fondo" id="productBackdrop" onclick="closeProductDetail()"></div>
    <section class="product-modal" id="productModal" aria-label="Detalle del producto" aria-hidden="true"><span class="asa-motor"></span>
      <button class="cerrar" type="button" onclick="closeProductDetail()" aria-label="Cerrar detalle">✕</button>
      <div class="detail-media"><img id="detailImage" alt="" hidden /></div>
      <div class="detail-info">
        <h2 id="detailName"></h2>
        <p class="detail-quien" id="detailQuien"></p>
        <p id="detailDescription"></p>
        <div class="price-line" id="detailPrice"></div>
        <div id="detailStock"></div>
        <div id="detailOptions"></div>
        <div class="quantity-row"><span>Cantidad</span><div class="qty-control">
          <button type="button" onclick="changeDetailQty(-1)" aria-label="Menos">−</button><strong id="detailQty">1</strong><button type="button" onclick="changeDetailQty(1)" aria-label="Más">+</button></div></div>
        <button class="btn primary full" type="button" id="detailAdd" onclick="addCurrentProductToCart()">Agregar al pedido</button>
        <button class="btn ghost full" type="button" onclick="closeProductDetail()">Seguir viendo productos</button>
      </div>
    </section>`);
})();

document.addEventListener("DOMContentLoaded", async () => {
  cart = PL.leer(CLAVE, []);
  renderOrderFields();
  PL.pestanas(".tab");
  $("barra").onclick = openCart;
  PL.arrastrable($("productModal"), closeProductDetail);
  PL.arrastrable($("cartDrawer"), closeCart, (t) => t.closest(".drawer-body"));
  PL.arrastrable($("recibo"), cerrarRecibo, (t) => t.closest(".drawer-body"));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !document.querySelector(".dialogo")) cerrarRecibo(); });
  const datos = await PL.cargar();
  ultimosDatos = datos && !datos.copia ? JSON.stringify(datos) : "";
  usarDatos(datos || { info: {}, productos: [] });
  cargado = !!datos; copia = !!(datos && datos.copia);
  revisarCarrito();
  renderHistoria(); renderFilters(); renderProducts(); renderInfo(); renderCart(); actualizar(); renderUltimo();
  PL.alVolver(() => { actualizar(); refrescar(); renderUltimo(); });
  setInterval(refrescar, 60e3);
  addEventListener("online", refrescar);
  if (PL.demo) addEventListener("storage", refrescar);
  PL.anotarPendientes();
  // Mandó un pedido, no dijo si salió el mensaje y volvió a entrar: se le pregunta, así no lo manda dos veces.
  const sinCerrar = PL.leer(PENDIENTE, null);
  if (sinCerrar && cart.length && Date.now() < (sinCerrar.vence || sinCerrar.t + 12 * 3600e3)) preguntarSiMando(sinCerrar);
});

// Lo que el dueño cambia en Mi tienda (agotado, precio, horario) aparece con la página abierta: al volver a ella, al abrir el pedido y cada minuto.
let ultimosDatos = "";
async function refrescar() {
  if (PL.vistaPrevia || document.hidden || refrescar.ocupado || enviando) return;
  refrescar.ocupado = true;
  try {
    PL.anotarPendientes();
    const datos = await PL.cargar(true), nuevo = JSON.stringify(datos);
    if (!datos || datos.copia || enviando || nuevo === ultimosDatos) return;
    ultimosDatos = nuevo;
    usarDatos(datos); cargado = true; copia = false;
    if (!catalogProducts.some((p) => p.category === categoria)) categoria = "todos";
    revisarCarrito();
    renderHistoria(); renderFilters(); renderProducts(); renderInfo(); renderCart(); actualizar(); refrescarDetalle();
  } catch (e) { console.warn("No se pudo poner al día.", e); } finally { refrescar.ocupado = false; }
}
// La ficha que el cliente tiene abierta, con los datos nuevos y sin perder lo que ya eligió.
function refrescarDetalle() {
  if (!detailProduct || !$("productModal").classList.contains("open")) return;
  const p = catalogProducts.find((x) => x.id === detailProduct.id);
  if (!p) { closeProductDetail(); return toast(`${detailProduct.name} ya no está disponible.`); }
  const antes = selectedOptions;
  detailProduct = p; selectedOptions = {};
  p.optionGroups.forEach((g) => { selectedOptions[g.id] = g.options.includes(antes[g.id]) ? antes[g.id] : g.options[0] || ""; });
  changeDetailQty(0); updateDetailModal();
}

// Lo publicado en Mi tienda. Lo que el dueño no puso queda como en config.js.
function usarDatos({ info, productos }) {
  INFO = info || {};
  HORARIO = PL.horario(INFO);
  catalogProducts = (productos || []).map((p, i) => ({
    id: String(p.id), name: p.nombre, category: p.categoria || "Productos",
    short: p.descripcion_corta || "", description: p.descripcion_larga || p.descripcion_corta || "",
    price: numero(p.precio), oldPrice: numero(p.precio_anterior), stock: numero(p.stock), encargoHasta: p.encargo_hasta || "",
    image: p.imagen_url || "", featured: !!p.destacado, badge: p.etiqueta || "", order: p.orden || i + 1,
    optionGroups: (Array.isArray(p.opciones) ? p.opciones : []).filter((g) => g && g.nombre && Array.isArray(g.valores) && g.valores.length)
      .map((g) => ({ id: slugify(g.nombre), label: g.nombre, options: g.valores, prices: preciosDeOpcion(g) }))
  })).sort((a, b) => b.featured - a.featured || a.order - b.order);
}
const numero = (v) => v === null || v === undefined || v === "" ? null : Number(v);

// Lo que depende de la hora: se vuelve a dibujar al cargar y cada vez que se vuelve a la página.
function actualizar() {
  renderCuando();
  renderOfertas();
  PL.aviso($("ofertas") ? { ...INFO, promo_texto: "" } : INFO); // la promo ya va, más grande, en las ofertas
  const ahora = new Date(), h = HORARIO.horasDe(ahora), min = PL.minutos(ahora), f = firma();
  // el primer día que se puede elegir (respeta anticipación, días cerrados y cierres de fiestas)
  const prox = diasPosibles(30).find((d) => !f.dia || f.dia.sirve(d));
  text("estado", h && min >= h[0] && min < h[1] ? "Tomando pedidos hoy" : "Tomando pedidos");
  text("chipHorario", PL.textoHorario(HORARIO.semana));
  text("chipProximo", prox ? `${INFO.entrega === "envio" ? "Próxima entrega" : "Próximo retiro"}: ${prox.toLocaleDateString("es-UY", { weekday: "long", day: "numeric" })}` : "");
  if (f.alActualizar) f.alActualizar();
}

function renderInfo() {
  if (INFO.nombre) { text("nombreTienda", INFO.nombre); document.title = `${INFO.nombre} · Hacé tu pedido`; }
  if (INFO.subtitulo) text("bajadaTienda", INFO.subtitulo);
  const instagram = PL.instagramUrl(INFO.instagram);
  $("footerLinks").innerHTML = (instagram ? `<a href="${esc(instagram)}" target="_blank" rel="noreferrer">Instagram</a>` : "")
    + (INFO.whatsapp ? `<a href="${PL.whatsApp(INFO.whatsapp)}" target="_blank" rel="noreferrer">WhatsApp</a>` : "");
  if (INFO.entrega) text("chipEntrega", { retiro: "Retiro en el local, sin envíos", ambos: "Retiro en el local o envío", envio: "Solo con envío" }[INFO.entrega]);
  $("chipDireccion").hidden = !INFO.direccion;
  $("chipDireccion").textContent = INFO.direccion || ""; $("chipDireccion").href = PL.mapa(INFO.direccion || "");
  const box = $("informacion"); if (!box) return;
  // La primera tarjeta es la del retiro: la escribe el dueño en Mi tienda.
  const tarjetas = (T.info || []).map((c, i) => i ? c : { ...c, texto: INFO.retiro_texto || c.texto, lineas: Array.isArray(INFO.retiro_lineas) && INFO.retiro_lineas.length ? INFO.retiro_lineas : c.lineas });
  // Dirección, envíos y pagos: solo si el dueño los cargó en Mi tienda.
  if (tarjetas[0] && INFO.entrega === "envio") tarjetas[0].titulo = "Cómo te llega";
  if (tarjetas[0] && INFO.direccion) tarjetas[0].direccion = INFO.direccion;
  const sumar = [];
  if (hayEnvio()) sumar.push({ titulo: "Envíos", texto: zonasEnvio().length ? "El costo depende de la zona." : "El costo te lo confirman por WhatsApp.", lineas: zonasEnvio().map((z) => `${z.nombre}: ${precioZona(z)}`) });
  if (formasPago().length || INFO.sena) sumar.push({ titulo: "Cómo se paga", texto: formasPago().length ? `${mayus(enumerar(formasPago().map((k) => k === "mercadopago" ? PAGOS[k] : PAGOS[k].toLowerCase())))}.` : "", lineas: [textoSena()].filter(Boolean) });
  tarjetas.splice(1, 0, ...sumar);
  box.innerHTML = tarjetas.map((c) => `<article class="info-card"><h2>${esc(c.titulo)}</h2>${c.direccion ? `<p class="direccion">${esc(c.direccion)}</p><a class="btn ghost ver-mapa" href="${esc(PL.mapa(c.direccion))}" target="_blank" rel="noopener">Ver en el mapa</a>` : ""}<p>${esc(c.texto)}</p>${c.lineas && c.lineas.length ? `<ul>${c.lineas.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}</article>`).join("");
}

/* ---------- envío y pago (lo carga el dueño en Mi tienda; sin eso, no aparece nada) ---------- */
const PAGOS = { efectivo: "Efectivo", transferencia: "Transferencia", mercadopago: "Mercado Pago", tarjeta: "Tarjeta" };
const enumerar = (l) => l.length > 1 ? `${l.slice(0, -1).join(", ")} o ${l[l.length - 1]}` : l.join("");
const hayEnvio = () => ["ambos", "envio"].includes(INFO.entrega);
const esEnvio = () => INFO.entrega === "envio" || (INFO.entrega === "ambos" && modo === "envio");
const zonasEnvio = () => (Array.isArray(INFO.zonas) ? INFO.zonas : []).filter((z) => z && z.nombre);
const zonaElegida = () => zonasEnvio().find((z) => z.nombre === zona);
const precioZona = (z) => numero(z.precio) === null ? "a confirmar" : Number(z.precio) ? money(z.precio) : "gratis";
// null = todavía no se sabe cuánto sale
const costoEnvio = () => !esEnvio() ? 0 : zonaElegida() ? numero(zonaElegida().precio) : null;
const formasPago = () => (Array.isArray(INFO.pagos) ? INFO.pagos : []).filter((k) => PAGOS[k]);
const textoSena = () => { const n = Number(INFO.sena); return n >= 100 ? "Se paga todo por adelantado. Te pasan los datos por WhatsApp al confirmar." : n > 0 ? `Se pide una seña del ${n} %. Te pasan los datos por WhatsApp al confirmar.` : INFO.sena === 0 ? "No se pide seña." : ""; };
function botones(box, lista, elegido, alElegir) {
  box.innerHTML = lista.map(([v, t]) => `<button type="button" class="hora ${v === elegido ? "on" : ""}" aria-pressed="${v === elegido}" data-v="${esc(v)}">${esc(t)}</button>`).join("");
  box.querySelectorAll("button").forEach((b) => { b.onclick = () => alElegir(b.dataset.v); });
}
function renderEntrega() {
  $("entrega").hidden = !INFO.entrega;
  if (INFO.entrega) {
    const envio = esEnvio(), z = zonasEnvio();
    if (zona && !zonaElegida()) zona = "";
    $("entregaModos").hidden = INFO.entrega !== "ambos";
    botones($("entregaModos"), [["retiro", "Lo retiro"], ["envio", "Envío"]], envio ? "envio" : "retiro", (v) => { modo = v; renderCart(); });
    text("entregaNota", envio ? (z.length ? "" : "El costo del envío te lo confirman por WhatsApp.") : `${INFO.direccion ? `Se retira en ${INFO.direccion}.` : "Se retira en el local."}${INFO.entrega === "retiro" ? " No se hacen envíos." : ""}`);
    $("entregaDatos").hidden = !envio;
    $("zonasTitulo").hidden = !z.length;
    botones($("zonas"), z.map((x) => [x.nombre, `${x.nombre} · ${precioZona(x)}`]), zona, (v) => { zona = v; renderCart(); });
  }
  const f = formasPago();
  if (!f.includes(pago)) pago = f.length === 1 ? f[0] : "";
  $("pago").hidden = !f.length && !INFO.sena;
  botones($("pagos"), f.map((k) => [k, PAGOS[k]]), pago, (v) => { pago = v; renderCart(); });
  text("pagoNota", INFO.sena ? textoSena() : "");
}

/* ---------- catálogo ---------- */
function renderFilters() {
  const lista = ["todos", ...new Set(catalogProducts.filter((p) => !(T.vitrina && encargoCerrado(p))).map((p) => p.category))];
  $("filters").hidden = lista.length < 3; // con una sola categoría no hay nada que filtrar
  $("filters").innerHTML = lista.map((c) => `<button type="button" class="filter-btn ${c === categoria ? "active" : ""}" onclick="setCategory(${jsArg(c)})">${c === "todos" ? "Todo" : esc(c)}</button>`).join("");
}
function setCategory(c) { categoria = c; renderFilters(); renderProducts(); }

/* ---------- quién lo hace ---------- */
const renderHistoria = () => PL.historia(INFO);

/* ---------- ofertas y tipos de precio ---------- */
// "Caja x12", "Caja de 12" o "12 unidades": cuántos trae, para decir a cuánto sale cada uno.
const cuantosTrae = (o) => { const m = String(o).match(/(?:\bx\s?|\bde )(\d+)\b|^(\d+) unid/i), n = m ? Number(m[1] || m[2]) : 0; return n > 1 ? n : 0; };
const cadaUno = (o, precio) => cuantosTrae(o) && precio ? `${money(Math.round(precio / cuantosTrae(o)))} cada uno` : "";
const grupoConPrecio = (p) => p.optionGroups.find((g) => Object.keys(g.prices).length);
const renderOfertas = () => PL.ofertas(INFO, catalogProducts.filter((p) => enOferta(p) && !isAgotado(p) && !encargoCerrado(p))
  .map((p) => ({ id: p.id, nombre: p.name, foto: p.image, antes: p.oldPrice, ahora: p.price })), (id) => openProductDetail(id));
function tarjetaVitrina(p) {
  const agotado = isAgotado(p), cerrado = encargoCerrado(p), g = grupoConPrecio(p), oferta = enOferta(p);
  const tipos = p.optionGroups.filter((x) => x !== g).map((x) => `<p class="tipos"><b>${esc(x.label)}:</b> ${esc(x.options.join(", "))}</p>`).join("");
  return `<article class="product-card${oferta ? " en-oferta" : ""}${agotado || cerrado ? " is-agotado" : ""}" onclick="openProductDetail(${jsArg(p.id)})">
    ${p.image ? `<button type="button" class="product-image" aria-label="Ver ${esc(p.name)}"><img src="${esc(p.image)}" alt="" loading="lazy" /></button>` : ""}
    <div class="product-body">${p.badge ? `<span class="card-label">${esc(p.badge)}</span>` : ""}
      <h3>${esc(p.name)}</h3><p>${esc(p.short || p.description)}</p>${tipos}${stockLine(p)}${encargoLine(p)}
      ${g && !agotado && !cerrado ? `<div class="precios">${g.options.map((o) => { const n = precioConOpciones(p, { [g.id]: o }); return `<button type="button" onclick="event.stopPropagation(); openProductDetail(${jsArg(p.id)}, ${jsArg(g.id)}, ${jsArg(o)})"><span>${esc(o)}${cadaUno(o, n) ? `<small>${cadaUno(o, n)}</small>` : ""}</span><span class="precio-op">${oferta && n === p.price ? `<del>${money(p.oldPrice)}</del> ` : ""}<b>${n === null ? "A confirmar" : money(n)}</b></span></button>`; }).join("")}</div>` : ""}
      ${agotado ? `<button class="btn avisame full" type="button" onclick="event.stopPropagation(); avisarVuelta(${jsArg(p.id)})">Avisame cuando vuelva</button>`
        : cerrado ? "" : `<button class="btn primary full comprar" type="button"><span>${esc(T.vitrina.comprar)}</span><span class="pill">${oferta && !g ? `<del>${money(p.oldPrice)}</del> ` : ""}${g ? "Desde " : ""}${precioMinimo(p) === null ? "Ver" : money(precioMinimo(p))}</span></button>`}
    </div></article>`;
}

function renderProducts() {
  // con vitrina, lo que ya no se puede encargar (la rosca de Navidad en enero) no ocupa lugar
  const lista = catalogProducts.filter((p) => (categoria === "todos" || p.category === categoria) && !(T.vitrina && encargoCerrado(p)));
  $("productGrid").innerHTML = (copia ? `<div class="empty">Puede haber precios sin actualizar. Te los confirmamos por WhatsApp.</div>` : "") + (lista.map((p) => {
    if (T.vitrina) return tarjetaVitrina(p);
    const agotado = isAgotado(p), cerrado = encargoCerrado(p);
    return `<article class="product-card${p.featured ? " featured" : ""}${p.image ? " con-foto" : ""}${agotado || cerrado ? " is-agotado" : ""}" onclick="openProductDetail(${jsArg(p.id)})">
      ${p.image ? `<div class="product-image"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" /></div>` : ""}
      <div class="product-body">
        ${p.badge ? `<span class="card-label">${esc(p.badge)}</span>` : ""}
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.short || p.description)}</p>
        ${stockLine(p)}${encargoLine(p)}
        <div class="card-meta">${priceBlock(p)}${agotado
          ? `<button class="detail-link avisame" type="button" onclick="event.stopPropagation(); avisarVuelta(${jsArg(p.id)})">Avisame cuando vuelva</button>`
          : `<button class="detail-link" type="button" onclick="event.stopPropagation(); openProductDetail(${jsArg(p.id)})">${cerrado ? "Ver" : "Elegir"}</button>`}</div>
      </div>
    </article>`;
  }).join("") || `<div class="empty">${cargado ? "Por ahora no hay productos acá." : `No pudimos cargar los productos. <a href="${PL.whatsApp(INFO.whatsapp || T.whatsapp)}">Escribinos por WhatsApp</a>.`}</div>`);
}

/* ---------- detalle ---------- */
// grupo y valor: para abrirla con esa opción ya elegida
let sumadoEn = 0;
function openProductDetail(id, grupo, valor) {
  if (Date.now() - sumadoEn < 450) return; // el segundo toque de "Sumar" cae en la tarjeta de atrás
  const p = catalogProducts.find((x) => x.id === id);
  if (!p) return;
  detailProduct = p; detailQty = 1; selectedOptions = {};
  p.optionGroups.forEach((g) => { selectedOptions[g.id] = g.options[0] || ""; });
  if (grupo) selectedOptions[grupo] = valor;
  updateDetailModal();
  document.body.classList.add("modal-open");
  $("productModal").scrollTop = 0;
  ver("productBackdrop", true); ver("productModal", true); paraAtras();
  crecerFoto(p);
}
// La foto de la tarjeta crece hasta su lugar en la ficha: así se ve de dónde salió. En la compu la ficha se abre al medio, sin viaje.
let cortarFoto = () => {};
function crecerFoto(p) {
  cortarFoto();
  const de = [...document.querySelectorAll(".product-image img")].find((i) => i.getAttribute("src") === p.image), img = $("detailImage");
  if (innerWidth >= 640 || !p.image || !de) return;
  const r = de.getBoundingClientRect(), m = $("productModal"), w = img.offsetWidth, h = img.offsetHeight;
  if (r.bottom < 60 || r.top > innerHeight - 40 || !h) return;
  img.style.visibility = "hidden";
  cortarFoto = PL.volar(p.image, r, { left: img.offsetLeft, top: innerHeight - m.offsetHeight + img.offsetTop, width: w, height: h }, { radioDe: 18, radioA: parseFloat(getComputedStyle(m).borderTopLeftRadius) || 0, alLlegar: () => { img.style.visibility = ""; } });
}
function closeProductDetail() { cortarFoto(); document.body.classList.remove("modal-open"); ver("productBackdrop", false); ver("productModal", false); }

function updateDetailModal() {
  const p = detailProduct;
  if (!p) return;
  const img = $("detailImage");
  img.hidden = !p.image; img.alt = p.name;
  if (p.image) img.src = p.image; else img.removeAttribute("src");
  text("detailName", p.name); text("detailDescription", p.description); text("detailQty", String(detailQty));
  $("detailPrice").innerHTML = priceBlock(p, selectedOptions);
  const quedan = stockLeft(p), agotado = isAgotado(p), cerrado = encargoCerrado(p), entran = cuantosEntran(p, selectedOptions);
  $("detailStock").innerHTML = stockLine(p) + (entran === 0 && !agotado ? `<span class="quedan">${quedan === 0 ? "Ya están todos en tu pedido." : quedan < p.stock ? "Con lo que ya tenés en tu pedido, no alcanza para otra." : "No alcanza para esta opción."}</span>` : "") + encargoLine(p);
  const add = $("detailAdd");
  add.textContent = cerrado ? "Ya no se toman encargos" : agotado ? "Avisame cuando vuelva" : "Agregar al pedido";
  const unidad = precioConOpciones(p, selectedOptions), quien = INFO.historia_nombre || (T.historia || {}).nombre;
  if (T.vitrina && !cerrado && !agotado) add.innerHTML = `<span>${esc(T.vitrina.sumar || "Agregar")}${p.optionGroups.length ? `<small>${esc(Object.values(selectedOptions).join(", "))}</small>` : ""}</span><span class="pill">${unidad === null ? "A confirmar" : money(unidad * detailQty)}</span>`;
  add.classList.toggle("comprar", !!T.vitrina);
  text("detailQuien", T.vitrina && T.vitrina.cuenta !== false && quien && p.description ? `Te cuenta ${quien}` : "");
  add.disabled = cerrado || (!agotado && entran === 0);
  $("detailOptions").innerHTML = p.optionGroups.map((g) => `<div class="option-group"><strong>${esc(g.label)}</strong><div class="option-buttons">${g.options.map((o) => `
    <button type="button" class="${selectedOptions[g.id] === o ? "active" : ""}" onclick="selectOption(${jsArg(g.id)}, ${jsArg(o)})">${esc(o)}${Object.keys(g.prices).length ? ` <small>${money(precioConOpciones(p, { ...selectedOptions, [g.id]: o }))}${T.vitrina && cadaUno(o, g.prices[o]) ? ` · ${cadaUno(o, g.prices[o])}` : ""}</small>` : ""}</button>`).join("")}</div></div>`).join("");
}
function selectOption(grupo, valor) { selectedOptions[grupo] = valor; changeDetailQty(0); updateDetailModal(); }
function changeDetailQty(delta) {
  const quedan = cuantosEntran(detailProduct, selectedOptions);
  detailQty = Math.max(1, Math.min(quedan === null ? Infinity : Math.max(1, quedan), detailQty + delta));
  updateDetailModal();
}

function addCurrentProductToCart() {
  if (!$("productModal").classList.contains("open")) return; // segundo toque mientras la ficha se cierra
  const p = detailProduct, f = firma();
  if (!p || encargoCerrado(p)) return;
  if (isAgotado(p)) return avisarVuelta(p.id);
  const quedan = cuantosEntran(p, selectedOptions);
  if (quedan === 0 || (f.antesDeSumar && f.antesDeSumar() === false)) return;
  // La foto vuela al pedido y el total cuenta. El pedido no se abre solo: así se puede seguir eligiendo.
  const b = $("barra"), r = $("detailImage").getBoundingClientRect(), hay = p.image && r.height > 0, lado = Math.min(r.width, r.height, 180);
  b.style.setProperty("--espera", hay && innerWidth < 640 ? ".36s" : "0s");
  if (hay) PL.volar(p.image, { left: r.left + (r.width - lado) / 2, top: Math.max(8, r.top + (r.height - lado) / 2), width: lado, height: lado }, { left: b.offsetLeft - b.offsetWidth / 2 + 16, top: b.offsetTop + 8, width: 34, height: 34 }, { ms: 460, radioDe: 24, radioA: 17, apaga: true });
  sumarAlPedido(p, selectedOptions, quedan === null ? detailQty : Math.min(detailQty, quedan));
  closeProductDetail(); sumadoEn = Date.now();
}

/* ---------- el pedido ---------- */
// Suma un producto del catálogo; si ya estaba con las mismas opciones, suma la cantidad.
function sumarAlPedido(p, opciones, cantidad = 1) {
  const key = `${p.id}|${optionSummary(opciones, p.id)}`, precio = precioConOpciones(p, opciones), ya = cart.find((i) => i.key === key);
  if (ya) { ya.qty += cantidad; ya.price = precio; }
  else cart.push({ key, id: p.id, name: p.name, price: precio, oldPrice: enOferta(p) && precio === p.price ? p.oldPrice : null, image: p.image, qty: cantidad, options: { ...opciones } });
  saveCart(); renderCart();
}
function openCart() { renderCuando(); document.body.classList.add("drawer-open"); ver("drawerBackdrop", true); ver("cartDrawer", true); paraAtras(); refrescar(); }
// El botón Atrás del celular cierra la ficha o el pedido en vez de salir de la web.
function paraAtras() { if (window.top === window && !(history.state && history.state.hoja)) history.pushState({ hoja: 1 }, ""); }
window.addEventListener("popstate", () => {
  if (window.top !== window || (history.state && history.state.hoja)) return;
  const abierta = (id) => $(id).classList.contains("open");
  if (abierta("recibo")) cerrarRecibo();
  else if (abierta("productModal")) { closeProductDetail(); if (abierta("cartDrawer")) paraAtras(); }
  else if (abierta("cartDrawer")) closeCart();
  else history.back(); // ya estaba cerrada: Atrás sale, como siempre
});
function closeCart() { document.body.classList.remove("drawer-open"); ver("drawerBackdrop", false); ver("cartDrawer", false); }
function saveCart() { PL.escribir(CLAVE, cart); }
const esExtra = (i) => String(i.id).startsWith("extra-");

function renderCart() {
  // sin productos no tiene sentido dejar solo un extra (velas, tarjetita…)
  if (cart.length && cart.every(esExtra)) { cart.length = 0; saveCart(); }
  const { total, sinPrecio } = totalCarrito(), n = cart.reduce((a, i) => a + i.qty, 0);
  renderEntrega();
  const envio = costoEnvio(), z = zonaElegida();
  $("cartTotal").hidden = !cart.length;
  $("cartTotal").innerHTML = `<span>Total aproximado${esEnvio() ? `<small>${envio === null ? "Falta sumar el envío" : envio ? `Con envío a ${esc(z.nombre)}: ${money(envio)}` : "Envío gratis"}</small>` : ""}${sinPrecio ? `<small>Falta sumar lo que no tiene precio</small>` : ""}${INFO.promo_texto && !(INFO.promo_hasta && INFO.promo_hasta < iso(new Date())) ? `<small>La promo no está restada: se ve al confirmar</small>` : ""}</span><strong>${total ? money(total + (envio || 0)) : "A confirmar"}</strong>`;
  if (firma().extras) firma().extras($("cartExtra"));
  // Los extras se muestran y se sacan en su propio recuadro, debajo de la lista.
  $("cartItems").innerHTML = cart.map((i, k) => esExtra(i) ? "" : `
    <div class="cart-item">
      ${i.image ? `<img src="${esc(i.image)}" alt="" />` : ""}
      <div>
        <h4>${esc(i.name)}</h4>
        ${optionSummary(i.options, i.id) ? `<p>${esc(optionSummary(i.options, i.id))}</p>` : ""}
        <p>${i.price ? `<strong>${money(i.price * i.qty)}</strong>${i.qty > 1 ? ` (${money(i.price)} c/u)` : ""}` : "Precio a confirmar"}</p>
        <div><span class="qty-control"><button type="button" onclick="changeCartQty(${k}, -1)" aria-label="Uno menos">−</button><strong>${i.qty}</strong><button type="button" onclick="changeCartQty(${k}, 1)" aria-label="Uno más">+</button></span>
          <button class="remove-btn" type="button" onclick="removeCartItem(${k})">Quitar</button></div>
      </div>
    </div>`).join("") || `<div class="empty">Todavía no agregaste productos.</div>`;
  if ($("cartDrawer").classList.contains("open")) renderCuando(); // según lo que haya en el pedido cambia el primer día
  const b = $("barra"), antes = Number(b.dataset.n || 0);
  b.classList.toggle("on", n > 0);
  text("barraCant", String(n)); PL.contar($("barraTotal"), total);
  b.setAttribute("aria-label", `Ver tu pedido: ${n === 1 ? "1 producto" : `${n} productos`}${total ? `, ${money(total)}` : ""}`);
  if (n > antes) { PL.saltar(b); const c = $("barraCant"); c.classList.remove("late"); void c.offsetWidth; c.classList.add("late"); }
  b.dataset.n = n;
}
function changeCartQty(k, delta) {
  if (!cart[k]) return;
  if (delta > 0 && cuantosEntran(catalogProducts.find((p) => p.id === cart[k].id), cart[k].options) === 0) return toast("No alcanza para sumar otro.");
  cart[k].qty += delta;
  if (cart[k].qty <= 0) cart.splice(k, 1);
  saveCart(); renderCart();
}
function removeCartItem(k) { cart.splice(k, 1); saveCart(); renderCart(); }
function clearCart() { cart = []; saveCart(); renderCart(); }
function totalCarrito() { return { total: cart.reduce((a, i) => a + (Number(i.price) || 0) * i.qty, 0), sinPrecio: cart.some((i) => numero(i.price) === null) }; }
function optionSummary(options, id) {
  const p = catalogProducts.find((x) => x.id === id);
  return Object.entries(options || {}).filter(([, v]) => v).map(([k, v]) => `${((p && p.optionGroups.find((g) => g.id === k)) || {}).label || k}: ${v}`).join(" · ");
}

/* El pedido guardado pudo quedar de otro día: precios que cambiaron, productos que ya no están o menos stock. */
function revisarCarrito(callado) {
  if (!cargado || copia) return; // no se pudo leer la tienda: no se toca nada
  const sacados = [], cambiados = [], usados = {}, propios = firma().propios || [];
  cart = (Array.isArray(cart) ? cart : []).filter((i) => {
    if (!i || !(i.qty > 0)) return false;
    if (esExtra(i) || propios.includes(i.id)) return true;
    const p = catalogProducts.find((x) => x.id === i.id);
    // una opción que cambiaba el precio y ya no existe: no se puede cobrar como si fuera la común
    const opcionPerdida = p && p.optionGroups.some((g) => Object.keys(g.prices).length && !g.options.includes((i.options || {})[g.id]));
    if (!p || opcionPerdida || isAgotado(p) || encargoCerrado(p)) { sacados.push(i.name); return false; }
    if (p.stock !== null) {
      const cada = traeItem(i), quedan = Math.floor((p.stock - (usados[p.id] || 0)) / cada);
      if (quedan <= 0) { sacados.push(i.name); return false; }
      if (i.qty > quedan) { i.qty = quedan; cambiados.push(i.name); }
      usados[p.id] = (usados[p.id] || 0) + i.qty * cada;
    }
    const precio = precioConOpciones(p, i.options);
    if (precio !== i.price) { i.price = precio; cambiados.push(p.name); }
    i.name = p.name; i.oldPrice = enOferta(p) && precio === p.price ? p.oldPrice : null;
    return true;
  });
  if (!sacados.length && !cambiados.length) return;
  saveCart();
  if (callado) return;
  const lista = (l) => [...new Set(l)].join(", ");
  toast([sacados.length && `Sacamos de tu pedido lo que ya no está: ${lista(sacados)}.`, cambiados.length && `Actualizamos tu pedido: ${lista(cambiados)}.`].filter(Boolean).join(" "));
}

/* ---------- ¿cuándo?: día y hora, solo los que se pueden ---------- */
// Productos del pedido que llevan más días que el resto (por ejemplo una torta a medida).
const masLargos = () => cart.map((i) => (firma().anticipacion || {})[i.id]).filter((x, k, l) => x && l.indexOf(x) === k);
const anticipacion = () => Number.isInteger(INFO.anticipacion) && INFO.anticipacion >= 0 ? INFO.anticipacion : T.anticipacion || 0;
const primerDia = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + Math.max(anticipacion(), ...masLargos().map((x) => x.dias))); return d; };
function turnosDe(f) {
  const ahora = new Date(), t = PL.turnos(HORARIO, desdeIso(f), ahora, 60).filter((x) => x.endsWith(":00"));
  // "48 h" son 48 h: el primer día posible, solo desde la hora en que se está pidiendo.
  return T.horasCompletas && f === iso(primerDia()) ? t.filter((x) => parseInt(x, 10) * 60 >= PL.minutos(ahora)) : t;
}
const diasPosibles = (n) => PL.proximosDias(HORARIO, primerDia(), n + 1).filter((d) => turnosDe(iso(d)).length).slice(0, n);
const cuandoEnPalabras = () => dia ? `${fechaLarga(dia)}${hora ? `, a las ${hora}` : ""}` : "";

function renderCuando() {
  const box = $("cuando"), propio = firma().dia, c = T.cuando || {}, dias = diasPosibles(12), corrido = (box.querySelector(".dias") || {}).scrollLeft || 0;
  if (propio) dia = propio.elegido();
  else if (dia && !dias.some((d) => iso(d) === dia)) { toast(`Para el ${fechaLarga(dia)} ya no llegamos. Elegí otro día.`); dia = ""; }
  const horas = dia ? turnosDe(dia) : [];
  const llenos = (INFO.dias_completos || []).filter((f) => f >= iso(primerDia()) && (!dias.length || f <= iso(dias[dias.length - 1]))).sort();
  if (!horas.includes(hora)) hora = "";
  box.innerHTML = `<h3>${esc(esEnvio() ? "¿Para cuándo lo querés?" : c.titulo || "¿Cuándo lo retirás?")}</h3>
    ${propio
      ? `<p class="cuando-dia">${dia ? `<strong>${esc(mayus(fechaLarga(dia)))}</strong>` : "Todavía no elegiste el día."} <button type="button" class="cuando-cambiar" id="cuandoCambiar">${dia ? "Cambiar" : "Elegir día"}</button></p>`
      : `<div class="dias">${dias.map((d) => `<button type="button" class="dia-chip ${iso(d) === dia ? "on" : ""}" data-f="${iso(d)}"><small>${corto(d, "weekday")}</small><b>${d.getDate()}</b><small>${corto(d, "month")}</small></button>`).join("") || `<p class="nota">Por ahora no hay días para elegir. Escribinos por WhatsApp.</p>`}</div>`}
    ${masLargos().map((x) => `<p class="nota">${esc(x.texto)}</p>`).join("")}
    ${llenos.length ? `<p class="nota">Ya no quedan lugares para el ${esc(llenos.map((f) => desdeIso(f).toLocaleDateString("es-UY", { weekday: "long", day: "numeric" })).join(", el "))}.</p>` : ""}
    ${dia ? `<div class="etq">¿A qué hora?</div><div class="horas" id="horas"></div>` : ""}`;
  if (corrido) box.querySelector(".dias").scrollLeft = corrido;
  box.querySelectorAll("[data-f]").forEach((b) => { b.onclick = () => { dia = b.dataset.f; hora = ""; renderCuando(); }; });
  if (dia) PL.horas($("horas"), horas, hora, (h) => { hora = h; renderCuando(); });
  if (propio) $("cuandoCambiar").onclick = () => { closeCart(); propio.cambiar(); };
}

function renderOrderFields() {
  $("orderFields").innerHTML = T.campos.map((f) => {
    const id = `field-${f.id}`, comun = `id="${id}" name="${f.id}" placeholder="${esc(f.ejemplo || "")}"`;
    return `<div class="field"><label for="${id}">${esc(f.nombre)}</label>${f.tipo === "largo" ? `<textarea ${comun}></textarea>`
      : f.opciones ? `<select id="${id}" name="${f.id}">${f.opciones.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`
      : `<input type="${f.tipo || "text"}" ${f.id === "nombre" ? `autocomplete="name"` : f.tipo === "tel" ? `autocomplete="tel"` : ""} ${comun} />`}</div>`;
  }).join("");
}


let enviando = false;
function terminar(x) {
  PL.escribir(PENDIENTE, null);
  // El próximo pedido arranca limpio: solo se recuerda quién es. El envío, la dirección o una nota de este no pasan solos al siguiente.
  modo = zona = pago = dia = hora = ""; $("envioDireccion").value = "";
  T.campos.filter((x) => !["nombre", "telefono"].includes(x.id)).forEach((x) => { const el = $(`field-${x.id}`); if (el.tagName === "SELECT") el.selectedIndex = 0; else el.value = ""; });
  clearCart(); closeCart();
  // Un aviso que quedó guardado por una versión anterior no trae el resumen.
  if (!x.recibo) return PL.preguntar("¡Pedido enviado!", "Ahora te contestan por WhatsApp para confirmarlo.", [{ texto: "Listo", valor: true }], PL.TILDE);
  const u = { t: x.t || Date.now(), numero: x.numero, texto: x.texto, ...x.recibo };
  PL.escribir(ULTIMO, u);
  renderUltimo(); abrirRecibo(u); // se le pasa: si el celular no deja guardar, igual se ve
}

/* ---------- el último pedido, guardado solo en este celular ---------- */
// Se ve hasta dos días después de la fecha del pedido, y se puede borrar antes.
function ultimo() {
  const u = PL.vistaPrevia ? null : PL.leer(ULTIMO, null);
  if (!u || !Array.isArray(u.items) || !u.fecha) return null;
  const hasta = desdeIso(u.fecha); hasta.setDate(hasta.getDate() + 3);
  if (Date.now() < hasta) return u;
  PL.escribir(ULTIMO, null); return null;
}
function renderUltimo() {
  const u = ultimo(), b = $("miUltimo");
  b.hidden = !u;
  if (u) b.innerHTML = `<span><strong>Tu último pedido</strong><small>${esc(mayus(u.cuando).replace(", a las ", ", a\u00a0las\u00a0"))}</small></span><span class="mi-ultimo-ver">Ver</span>`;
}
function abrirRecibo(recien) {
  const u = recien || ultimo(); if (!u) return renderUltimo();
  const quien = esc(INFO.nombre || T.nombre), paso = u.fecha < iso(new Date()), d = new Date(u.t);
  const mandado = `${d.toLocaleDateString("es-UY", { weekday: "long", day: "numeric" }).replace(",", "")} a las ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  const lugar = u.envio ? `Te lo llevan a ${u.envio}` : u.direccion ? `Lo retirás en ${u.direccion}` : "";
  $("reciboCuerpo").innerHTML = `${recien ? PL.TILDE : ""}
    <h2 id="reciboTitulo">${recien ? "¡Pedido enviado!" : "Tu último pedido"}</h2>
    <p class="recibo-que">${recien ? `${quien} te confirma por WhatsApp.` : `Lo mandaste el ${mandado}.${paso ? "" : ` ${quien} te confirma por WhatsApp.`}`}</p>
    <div class="ticket">
      <div class="ticket-cuando"><strong>${esc(mayus(u.cuando).replace(", a las ", ", a\u00a0las\u00a0"))}</strong>${lugar ? `<span>${esc(lugar)}</span>` : ""}${u.pago ? `<span>Pago: ${esc(u.pago)}</span>` : ""}</div>
      <ul>${u.items.map((i) => `<li><b>${Number(i.n) || 1} ×</b><span>${esc(i.nombre)}${i.opciones ? `<small>${esc(i.opciones)}</small>` : ""}</span><i>${i.precio ? money(i.precio * i.n) : ""}</i></li>`).join("")}${u.costo !== null && u.costo !== undefined ? `<li class="ticket-envio"><span>Envío</span><i>${u.costo ? money(u.costo) : "Gratis"}</i></li>` : ""}</ul>
      <div class="ticket-total"><span>Total${u.falta ? `<small>Falta sumar ${esc(u.falta)}</small>` : ""}</span><strong>${u.total ? money(u.total) : "A confirmar"}</strong></div>
    </div>
    ${recien ? "" : `<p class="nota">Si después cambiaron algo por WhatsApp, vale lo que hablaron.</p><button class="remove-btn" type="button" onclick="borrarUltimo()">Borrar de este celular</button>`}`;
  $("reciboPie").innerHTML = `<button class="btn primary full" type="button" onclick="cerrarRecibo()">Listo</button>
    ${paso ? "" : `<a class="btn ghost full" href="${esc(PL.linkWhatsApp(u.numero, u.texto))}" target="_blank" rel="noopener">¿No se mandó? Abrir WhatsApp</a>`}`;
  $("reciboCuerpo").scrollTop = 0;
  document.body.classList.add("drawer-open"); ver("reciboBackdrop", true); ver("recibo", true); paraAtras();
  $("recibo").focus({ preventScroll: true });
}
function cerrarRecibo() {
  if (!$("recibo").classList.contains("open")) return;
  document.body.classList.remove("drawer-open"); ver("reciboBackdrop", false); ver("recibo", false);
}
function borrarUltimo() { PL.escribir(ULTIMO, null); renderUltimo(); cerrarRecibo(); toast("Listo, lo borramos de este celular."); }
const hastaCuando = (t) => { const d = new Date(t), hoy = PL.iso(new Date()) === PL.iso(d); return `${hoy ? "hoy" : `el ${d.toLocaleDateString("es-UY", { weekday: "long" })}`} a las ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; };
// Después de abrir WhatsApp. Si dice que lo mandó, el pedido se vacía: así nadie lo encuentra armado y lo manda de nuevo.
async function preguntarSiMando(x) {
  PL.escribir(PENDIENTE, { t: Date.now(), ...x });
  const v = await PL.preguntar("¿Mandaste el mensaje?", `${x.guardado ? `Te guardamos el pedido${x.vence ? ` hasta ${hastaCuando(x.vence)}` : ""}, mientras el comercio lo confirma. ` : ""}El pedido llega cuando tocás enviar en WhatsApp.`,
    [{ texto: "Sí, ya lo mandé", valor: "mandado" }, { texto: "Abrir WhatsApp de nuevo", link: PL.linkWhatsApp(x.numero, x.texto), sigue: true }, { texto: "Quiero cambiar algo", valor: "cambiar" }]);
  if (v === "mandado") return terminar(x);
  PL.escribir(PENDIENTE, null);
  if (v === "cambiar") { PL.noAnotar(); openCart(); }
}
// null si cerró sin elegir; false si no había otro o es uno más; si no, el pedido anterior.
async function enLugarDe(pedido) {
  const previo = PL.previo(pedido);
  if (!previo) return false;
  const v = await PL.preguntar("Ya mandaste un pedido", "¿Este es en lugar del anterior, o es otro más?", [{ texto: "En lugar del anterior", valor: "cambia" }, { texto: "Es otro más", valor: "otro" }]);
  return v === "cambia" ? previo : v ? false : null;
}
const AVISO_CAMBIO = "Este pedido es en lugar del que te mandé antes.";
// Hay cantidad limitada o tope de pedidos por día: primero se aparta en la base y después se abre WhatsApp.
async function apartarYMandar(pedido, numero, texto, recibo) {
  if (enviando) return;
  enviando = true;
  const b = $("enviar"), rotulo = b.textContent;
  try {
    const anterior = await enLugarDe(pedido);
    if (anterior === null) return;
    const reemplaza = anterior ? anterior.id || null : null;
    if (anterior) texto = `${AVISO_CAMBIO}\n\n${texto}`;
    b.disabled = true; b.textContent = "Revisando que quede…";
    const r = await PL.apartar(pedido, reemplaza);
    b.disabled = false; b.textContent = rotulo;
    if (r.diaCompleto) {
      const f = dia;
      INFO.dias_completos = [...(INFO.dias_completos || []), f]; HORARIO = PL.horario(INFO);
      actualizar();
      await PL.preguntar("Ese día se completó", `Para el ${fechaLarga(f)} ya no se toman más pedidos. Tu pedido sigue armado: elegí otro día.`, [{ texto: "Elegir otro día", valor: true }]);
      return firma().dia ? $("cuandoCambiar").click() : PL.llevarA($("cuando"));
    }
    if (r.faltan) {
      const enPack = new Set(cart.filter((i) => traeItem(i) > 1).map((i) => i.id));
      r.faltan.forEach((x) => { const p = catalogProducts.find((y) => y.id === x.id); if (p) p.stock = x.quedan; });
      revisarCarrito(true); renderProducts(); renderCart();
      const lista = r.faltan.map((x) => x.quedan && enPack.has(x.id) ? `${x.nombre}: ${x.quedan === 1 ? "queda 1 unidad" : `quedan ${x.quedan} unidades`}, no alcanza para lo que pediste.` : x.quedan ? `${x.nombre}: ${x.quedan === 1 ? "queda 1" : `quedan ${x.quedan}`}.` : `${x.nombre}: se agotó.`).join(" ");
      await PL.preguntar("Alguien se te adelantó", `${lista} ${cart.length ? "Ya lo corregimos en tu pedido. Miralo y volvé a enviarlo." : "Tu pedido quedó vacío: fijate si te sirve otra opción."}`, [{ texto: cart.length ? "Ver mi pedido" : "Ver otros productos", valor: true }]);
      if (!cart.length) closeCart();
      return;
    }
    const mensaje = r.ok ? texto : `${texto}\n\n(La web no pudo revisar si queda. ¿Me lo confirman?)`;
    PL.whatsApp(numero, mensaje);
    preguntarSiMando({ numero, texto: mensaje, guardado: !!r.ok, vence: r.vence, recibo });
  } finally { enviando = false; b.disabled = false; b.textContent = rotulo; }
}

function sendWhatsApp() {
  if (PL.vistaPrevia) return toast("Es la vista previa: desde acá no se manda.");
  if (!cart.length) return toast("Primero agregá algún producto al pedido.");
  const f = firma(), c = T.cuando || {};
  if (f.antesDeEnviar && f.antesDeEnviar() === false) return;
  const cerrados = cart.filter((i) => encargoCerrado(catalogProducts.find((p) => p.id === i.id)));
  if (cerrados.length) return toast(`${cerrados.map((i) => i.name).join(", ")}: ya cerraron los encargos. Sacalo del pedido para seguir.`);
  // Se vuelve a calcular con la hora de ahora: la página pudo quedar abierta desde ayer.
  const habia = dia;
  renderCuando();
  const falta = habia && !dia ? `Para el ${fechaLarga(habia)} ya no llegamos. Elegí otro día.` : !dia ? esEnvio() ? "Elegí para qué día lo querés." : c.falta || "Elegí qué día lo retirás." : !hora ? "Elegí a qué hora." : "";
  if (falta) { PL.llevarA($("cuando")); return toast(falta); }
  const envio = esEnvio(), direccion = $("envioDireccion").value.trim();
  if (envio && zonasEnvio().length && !zona) { PL.llevarA($("entrega")); return toast("Elegí a qué zona va el envío."); }
  if (envio && !direccion) { PL.llevarA($("envioDireccion")); $("envioDireccion").focus({ preventScroll: true }); return toast("Falta la dirección para el envío."); }
  const datos = {};
  for (const x of T.campos) {
    const el = $(`field-${x.id}`);
    datos[x.id] = el.value.trim();
    if (x.obligatorio && !datos[x.id]) { PL.llevarA(el); el.focus({ preventScroll: true }); return toast(`Falta completar: ${x.nombre}.`); }
    if (x.tipo === "tel" && datos[x.id] && datos[x.id].replace(/\D/g, "").length < 8) { PL.llevarA(el); el.focus({ preventScroll: true }); return toast("Revisá tu celular: tiene que ser un número completo, como 099 123 456."); }
  }
  const { total: productos, sinPrecio } = totalCarrito(), W = T.mensaje, costo = costoEnvio(), total = productos ? productos + (costo || 0) : 0;
  const falta2 = [sinPrecio && "lo que no tiene precio", envio && costo === null && "el envío"].filter(Boolean).join(" y ");
  const envioA = envio ? `${zona ? `${zona}${costo === null ? "" : ` (${costo ? money(costo) : "gratis"})`}: ` : ""}${direccion}` : "";
  const linea = (i) => { const o = optionSummary(i.options, i.id); return `- ${i.name}${o ? ` (${o})` : ""} x${i.qty}${i.price ? ` — ${money(i.price)} c/u${i.oldPrice ? ` (oferta, antes ${money(i.oldPrice)})` : ""}` : ""}`; };
  const contacto = T.campos.filter((x) => ["nombre", "telefono"].includes(x.id)), resto = T.campos.filter((x) => !contacto.includes(x));
  const dato = (x) => datos[x.id] ? [`- ${x.nombre}: ${datos[x.id]}`] : [];
  const lineas = [W.titulo, "", ...cart.map(linea), ...(total ? ["", `Total aproximado: ${money(total)}${falta2 ? ` (falta sumar ${falta2})` : ""}`] : []),
    "", W.datos || "Mis datos:", ...contacto.flatMap(dato), `- ${envio ? "Día de entrega" : c.nombre || "Día de retiro"}: ${cuandoEnPalabras()}`, ...(envio ? [`- Envío a ${envioA}`] : []), ...(pago ? [`- Pago: ${PAGOS[pago]}`] : []), ...resto.flatMap(dato), "", W.cierre];
  const pedido = {
    cliente: datos.nombre || "", telefono: datos.telefono || "", retiro_fecha: dia, retiro: `${envio ? "Envío: " : ""}${cuandoEnPalabras()}`,
    items: cart.map((i) => ({ cantidad: String(i.qty), nombre: i.name, opciones: optionSummary(i.options, i.id), ...(catalogProducts.some((p) => p.id === i.id) ? { id: i.id } : {}) })), total: total || null,
    // Mi tienda lee "Envío a …" y "Paga con …" del principio (tarjeta del pedido y aviso al confirmar).
    nota: [envio && `Envío a ${envioA.replace(/ · /g, ", ")}`, pago && `Paga con ${PAGOS[pago]}`, ...resto.filter((x) => datos[x.id]).map((x) => x.id === "detalles" ? datos[x.id] : `${x.nombre}: ${datos[x.id]}`)].filter(Boolean).join(" · ")
  };
  const numeroWa = INFO.whatsapp || T.whatsapp, texto = lineas.join("\n");
  const recibo = { fecha: dia, cuando: cuandoEnPalabras(), envio: envio ? [direccion, zona].filter(Boolean).join(", ") : "", costo: envio ? costo : null, direccion: INFO.direccion || "", pago: pago ? PAGOS[pago] : "", total, falta: falta2,
    items: cart.map((i) => ({ n: i.qty, nombre: i.name, opciones: optionSummary(i.options, i.id), precio: i.price })) };
  // Sin nada limitado, WhatsApp abre al instante, como siempre.
  if (INFO.cupo_dia > 0 || cart.some((i) => (catalogProducts.find((p) => p.id === i.id) || { stock: null }).stock !== null)) return apartarYMandar(pedido, numeroWa, texto, recibo);
  mandar(pedido, numeroWa, texto, recibo);
}
async function mandar(pedido, numero, texto, recibo) {
  if (enviando) return;
  enviando = true;
  try {
    const anterior = PL.previo(pedido) ? await enLugarDe(pedido) : false; // sin pedido anterior no se espera nada: WhatsApp abre en el mismo toque
    if (anterior === null) return;
    if (anterior) texto = `${AVISO_CAMBIO}\n\n${texto}`;
    const armado = cart, elegido = { modo, zona, pago }, escrito = ["envioDireccion", ...T.campos.map((x) => `field-${x.id}`)].map((id) => [id, $(id).value]);
    PL.guardarPedido(pedido, anterior || null, async (motivo) => {
      // Cambió justo mientras armaba el pedido: el mensaje ya salió, pero no quedó anotado.
      document.querySelectorAll(".dialogo").forEach((x) => x.remove()); PL.escribir(PENDIENTE, null);
      // Si ya había dicho que lo mandó, se saca el "enviado" y el pedido vuelve a estar armado.
      if ((ultimo() || {}).texto === texto) { PL.escribir(ULTIMO, null); renderUltimo(); cerrarRecibo(); }
      if (!cart.length) { cart = armado; ({ modo, zona, pago } = elegido); escrito.forEach(([id, v]) => { $(id).value = v; }); saveCart(); renderCart(); }
      await refrescar();
      await PL.preguntar(motivo === "DIA_COMPLETO" ? "Ese día se completó recién" : "Alguien se te adelantó", `Tu pedido no quedó anotado. ${motivo === "DIA_COMPLETO" ? "Elegí otro día" : "Revisá lo que queda"} y mandalo de nuevo.`, [{ texto: "Ver mi pedido", valor: true }]);
      openCart();
    });
    PL.whatsApp(numero, texto);
    preguntarSiMando({ numero, texto, recibo });
  } finally { enviando = false; }
}

/* ---------- precios ---------- */
// En Mi tienda cada valor de una opción puede tener su precio ("Caja x12: $1.200"). Sin precio propio, vale el del producto.
// Si dos opciones cambian el precio, se suman las dos diferencias.
// valores ["Unidad","Caja x12"] + precios [null, 1200] -> { "Caja x12": 1200 }
function preciosDeOpcion(g) {
  const out = {};
  (Array.isArray(g.precios) ? g.precios : []).forEach((n, i) => { if (n !== null && n !== "" && Number(n) >= 0 && g.valores[i] !== undefined) out[g.valores[i]] = Number(n); });
  return out;
}
function precioConOpciones(p, elegidas) {
  const propios = p.optionGroups.map((g) => g.prices[(elegidas || {})[g.id]]).filter((n) => n !== undefined);
  if (!propios.length) return p.price;
  const desde = p.price === null ? propios[0] : p.price;
  return propios.reduce((t, n) => t + n - desde, desde);
}
// El más barato que se puede armar, para mostrar "Desde $" en la tarjeta.
function precioMinimo(p) {
  const elegidas = {};
  p.optionGroups.forEach((g) => {
    const precio = (o) => precioConOpciones(p, { [g.id]: o });
    elegidas[g.id] = g.options.filter((o) => precio(o) !== null).sort((a, b) => precio(a) - precio(b))[0];
  });
  return precioConOpciones(p, elegidas);
}
const enOferta = (p) => p.oldPrice !== null && p.price !== null && p.oldPrice > p.price;
function priceBlock(p, elegidas) {
  const n = elegidas ? precioConOpciones(p, elegidas) : precioMinimo(p), desde = !elegidas && p.optionGroups.some((g) => Object.keys(g.prices).length);
  // con una opción de otro precio, el "antes" ya no corresponde
  return `<span class="price-row"><span class="price">${n === null ? "Precio a confirmar" : `${desde ? "Desde " : ""}${money(n)}`}</span>${enOferta(p) && n === p.price ? `<span class="old-price">antes ${money(p.oldPrice)}</span>` : ""}</span>`;
}

/* ---------- cuántos quedan, y encargos con fecha límite ---------- */
const isAgotado = (p) => p.stock !== null && p.stock <= 0;
function stockLeft(p) { return !p || p.stock === null ? null : Math.max(0, p.stock - cart.filter((i) => i.id === p.id).reduce((a, i) => a + i.qty * traeItem(i), 0)); }
// El stock se cuenta de a uno: una "Caja x12" usa 12. Cuántas de esa opción entran en lo que queda (null = sin límite).
const traeItem = (i) => PL.trae(optionSummary(i.options, i.id));
function cuantosEntran(p, opciones) { const n = stockLeft(p); return n === null ? null : Math.floor(n / PL.trae(optionSummary(opciones, p.id))); }
function stockLine(p) { return p.stock === null ? "" : `<span class="quedan">${p.stock <= 0 ? "Agotado por ahora" : p.stock === 1 ? "Queda 1" : `Quedan ${p.stock}`}</span>`; }
function avisarVuelta(id) { const p = catalogProducts.find((x) => x.id === id); if (p) PL.whatsApp(INFO.whatsapp || T.whatsapp, `Hola! Vi que ${p.name} está agotado. ¿Me avisan cuando vuelva?`); }

// El dueño pone en Mi tienda hasta qué día se encarga cada producto. Pasada la fecha, la web deja de tomarlo sola.
function encargoInfo(p) {
  if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(p.encargoHasta || "")) return null;
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const dias = Math.round((desdeIso(p.encargoHasta) - hoy) / 864e5);
  return { cerrado: dias < 0, dias, fecha: desdeIso(p.encargoHasta).toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" }).replace(",", "") };
}
function encargoCerrado(p) { const e = encargoInfo(p); return !!(e && e.cerrado); }
function encargoLine(p) {
  const e = encargoInfo(p);
  if (!e) return "";
  if (e.cerrado) return `<span class="encargo cerrado">Ya cerraron los encargos</span>`;
  return `<span class="encargo${e.dias <= 3 ? " urgente" : ""}">Se encarga hasta el ${e.fecha}, ${e.dias === 0 ? "hoy es el último día" : e.dias === 1 ? "queda 1 día" : `quedan ${e.dias} días`}</span>`;
}
