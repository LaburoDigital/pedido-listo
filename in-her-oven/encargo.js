/* In Her Oven trabaja a puertas cerradas y por encargue (no abre domingo ni lunes), y da talleres y cumples.
   Por eso esta web: 1) primero se elige el día de retiro, 2) después se arma el pedido,
   y tiene talleres con lugares, cumples y una calculadora de mesa dulce. Fechas y precios de ejemplo. */
const ENCARGO = {
  anticipacion: 2,            // días de anticipación mínimos
  cerrados: [0, 1],           // domingo y lunes
  feriados: ["2026-12-25", "2027-01-01", "2027-01-06"],
  diasMostrados: 15
};

const TALLERES = [
  { id: "cookies", nombre: "Cookies decoradas", para: "Grandes", fecha: "2027-01-09", hora: "10:00 a 12:00", precio: 1400, cupos: 8, anotados: 5,
    texto: "Glasé, colores y manga. Te llevás tus 6 cookies en caja." },
  { id: "cakepops", nombre: "Cake pops", para: "Chicos de 7 a 12", fecha: "2027-01-13", hora: "16:00 a 17:30", precio: 1200, cupos: 10, anotados: 4,
    texto: "Bañan y decoran sus cake pops. Merienda incluida." },
  { id: "paletas", nombre: "Paletas de trufa", para: "Grandes", fecha: "2027-01-23", hora: "10:00 a 12:30", precio: 1600, cupos: 8, anotados: 8,
    texto: "La paleta de la casa, de la trufa al baño de chocolate." }
];

const MESA = {
  // precio por unidad de compra (ejemplo) y cómo se arma cada tipo de mesa
  chicos: [
    { prod: "minipaletas-caja", opciones: { caja: "10 unidades", sabor: "Surtidas" }, unidad: 10, porInvitado: 1, precio: 1000, nombre: "Minipaletas, caja de 10" },
    { prod: "cookies-sable", opciones: { tipo: "Cookies", cantidad: "Caja x12" }, unidad: 12, porInvitado: 1, precio: 780, nombre: "Cookies decoradas, caja de 12" }
  ],
  grandes: [
    { prod: "paletas-trufa", opciones: { sabor: "Surtidas" }, unidad: 1, porInvitado: 0.5, precio: 140, nombre: "Paletas de trufa" },
    { prod: "cookies-sable", opciones: { tipo: "Mitad y mitad", cantidad: "Caja x12" }, unidad: 12, porInvitado: 1, precio: 780, nombre: "Cookies y alfajorcitos, caja de 12" },
    { prod: "torta-salchichon", opciones: { tamano: "Entera" }, unidad: 1, porInvitado: 1 / 15, precio: 1250, nombre: "Torta salchichón entera" }
  ]
};

const DIA_KEY = () => `${cartKey()}:dia`;
let diaElegido = "";
let pendiente = null;          // producto que quiso sumar antes de elegir el día
let mesaInvitados = 20;
let mesaTipo = "chicos";

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const desdeIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const diaLargo = (s) => desdeIso(s).toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" });

function estadoDia(d) {
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const primero = new Date(hoy); primero.setDate(hoy.getDate() + ENCARGO.anticipacion);
  if (ENCARGO.cerrados.includes(d.getDay())) return "Cerrado";
  if (ENCARGO.feriados.includes(iso(d))) return "Feriado";
  if (d < primero) return "Muy pronto";
  return "";
}

function renderDias() {
  const box = document.getElementById("diaChips");
  if (!box) return;
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const html = [];
  for (let i = 0; i < ENCARGO.diasMostrados; i++) {
    const d = new Date(hoy); d.setDate(hoy.getDate() + i);
    const motivo = estadoDia(d);
    const key = iso(d);
    html.push(`<button type="button" class="dia${key === diaElegido ? " active" : ""}" ${motivo ? "disabled" : ""} onclick="elegirDia('${key}')" aria-label="${escapeAttr(diaLargo(key))}${motivo ? `, ${motivo.toLowerCase()}` : ""}">
      <span class="dia-sem">${d.toLocaleDateString("es-UY", { weekday: "short" }).replace(".", "")}</span>
      <strong>${d.getDate()}</strong>
      <span class="dia-mes">${motivo || d.toLocaleDateString("es-UY", { month: "short" }).replace(".", "")}</span>
    </button>`);
  }
  box.innerHTML = html.join("");
  const msg = document.getElementById("diaMsg");
  msg.innerHTML = diaElegido
    ? `Retirás el <strong>${escapeHtml(diaLargo(diaElegido))}</strong>. Ahora armá tu pedido.`
    : pendiente
      ? `Elegí el día y sumamos <strong>${escapeHtml(pendiente.product.name)}</strong> a tu pedido.`
      : "Horneamos a encargo, de martes a sábado.";
  document.getElementById("dia").classList.toggle("done", !!diaElegido);
  syncCampoFecha();
}

function elegirDia(key) {
  if (estadoDia(desdeIso(key))) return;
  diaElegido = key;
  try { localStorage.setItem(DIA_KEY(), key); } catch (e) { /* sin almacenamiento */ }
  renderDias();
  if (pendiente) {
    const p = pendiente; pendiente = null;
    if (p.mesa) { sumarMesa(); return; }
    detailProduct = p.product; selectedOptions = p.options; detailQty = p.qty;
    agregarOriginal();
    return;
  }
  document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
}

function syncCampoFecha() {
  const el = document.getElementById("field-fecha");
  if (!el) return;
  el.readOnly = true;
  el.value = diaElegido ? diaLargo(diaElegido) : "";
  el.placeholder = "Tocá para elegir el día";
  el.onclick = () => { closeCart(); document.getElementById("dia").scrollIntoView({ behavior: "smooth" }); };
}

function pedirDia(datos) {
  pendiente = datos;
  closeProductDetail();
  renderDias();
  const sec = document.getElementById("dia");
  sec.scrollIntoView({ behavior: "smooth" });
  sec.classList.remove("llamar"); void sec.offsetWidth; sec.classList.add("llamar");
}

const agregarOriginal = addCurrentProductToCart;
addCurrentProductToCart = function () {
  if (!detailProduct) return;
  if (!diaElegido || estadoDia(desdeIso(diaElegido))) {
    diaElegido = "";
    return pedirDia({ product: detailProduct, options: { ...selectedOptions }, qty: detailQty });
  }
  agregarOriginal();
};

const enviarOriginal = sendWhatsApp;
sendWhatsApp = function () {
  if (cart.length && (!diaElegido || estadoDia(desdeIso(diaElegido)))) {
    diaElegido = "";
    closeCart();
    return pedirDia(null);
  }
  enviarOriginal();
};

/* ---------- Talleres y cumples ---------- */
function renderTalleres() {
  const box = document.getElementById("talleresList");
  if (!box) return;
  box.innerHTML = TALLERES.map(t => {
    const d = desdeIso(t.fecha);
    const libres = Math.max(0, t.cupos - t.anotados);
    const puntos = Array.from({ length: t.cupos }, (_, i) => `<i class="${i < t.anotados ? "lleno" : ""}"></i>`).join("");
    return `<article class="taller${libres ? "" : " completo"}" id="taller-${t.id}">
      <div class="taller-fecha" aria-hidden="true"><span>${d.toLocaleDateString("es-UY", { weekday: "short" }).replace(".", "")}</span><strong>${d.getDate()}</strong><span>${d.toLocaleDateString("es-UY", { month: "short" }).replace(".", "")}</span></div>
      <div class="taller-body">
        <span class="taller-para">${escapeHtml(t.para)} · ${escapeHtml(t.hora)}</span>
        <h3>${escapeHtml(t.nombre)}</h3>
        <p>${escapeHtml(t.texto)}</p>
        <div class="cupos"><span class="puntos">${puntos}</span><span>${libres ? `Quedan ${libres} lugar${libres === 1 ? "" : "es"}` : "Completo"}</span></div>
        <div class="taller-foot"><strong>${money(t.precio)}</strong>
          ${libres
            ? `<button class="btn primary" type="button" onclick="abrirAnotarme('${t.id}')">Anotarme</button>`
            : `<button class="btn secondary" type="button" onclick="avisarProximo('${t.id}')">Avisame del próximo</button>`}
        </div>
        <div class="anotarme" id="anotarme-${t.id}" hidden></div>
      </div>
    </article>`;
  }).join("");
}

function abrirAnotarme(id) {
  const t = TALLERES.find(x => x.id === id);
  const box = document.getElementById(`anotarme-${id}`);
  if (!box.hidden) { box.hidden = true; return; }
  box.hidden = false;
  box.dataset.n = "1";
  box.innerHTML = `<div class="field"><label for="tn-${id}">Tu nombre</label><input id="tn-${id}" placeholder="Nombre" /></div>
    <div class="quantity-row"><span>Lugares</span><div class="qty-control">
      <button type="button" onclick="lugares('${id}', -1)" aria-label="Menos">−</button><strong id="tq-${id}">1</strong>
      <button type="button" onclick="lugares('${id}', 1)" aria-label="Más">+</button></div></div>
    <button class="btn primary full" type="button" onclick="mandarAnotarme('${id}')">Mandar por WhatsApp</button>`;
  box.querySelector("input").focus();
}

function lugares(id, delta) {
  const t = TALLERES.find(x => x.id === id);
  const box = document.getElementById(`anotarme-${id}`);
  const n = Math.min(t.cupos - t.anotados, Math.max(1, Number(box.dataset.n) + delta));
  box.dataset.n = String(n);
  text(`tq-${id}`, String(n));
}

function mandarAnotarme(id) {
  const t = TALLERES.find(x => x.id === id);
  const nombre = document.getElementById(`tn-${id}`).value.trim();
  if (!nombre) { document.getElementById(`tn-${id}`).focus(); return; }
  const n = Number(document.getElementById(`anotarme-${id}`).dataset.n);
  abrirWhats(`Hola! Quiero anotarme al taller de ${t.nombre} del ${diaLargo(t.fecha)} (${t.hora}), ${n} lugar${n === 1 ? "" : "es"}. Soy ${nombre}. ¿Cómo hago para reservarlo?`);
}

function avisarProximo(id) {
  const t = TALLERES.find(x => x.id === id);
  abrirWhats(`Hola! Vi que el taller de ${t.nombre} está completo. ¿Me avisan cuando haya una fecha nueva?`);
}

function consultarCumple() {
  const chicos = document.getElementById("cumpleChicos").value.trim();
  const fecha = document.getElementById("cumpleFecha").value;
  const lines = ["Hola! Quiero hacer un cumple con taller en In Her Oven."];
  if (fecha) lines.push(`Fecha que pensamos: ${diaLargo(fecha)}.`);
  if (chicos) lines.push(`Serían ${chicos} chicos.`);
  lines.push("¿Tienen lugar y cuánto sale?");
  abrirWhats(lines.join("\n"));
}

function abrirWhats(msg) {
  window.open(`${whatsAppBaseUrl()}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
}

/* ---------- Mesa dulce ---------- */
function lineasMesa() {
  return MESA[mesaTipo].map(l => {
    const qty = Math.max(1, Math.ceil(mesaInvitados * l.porInvitado / l.unidad));
    return { ...l, qty, subtotal: qty * l.precio };
  });
}

function renderMesa() {
  const box = document.getElementById("mesaResultado");
  if (!box) return;
  text("mesaN", String(mesaInvitados));
  document.querySelectorAll("[data-mesa-tipo]").forEach(b => b.classList.toggle("active", b.dataset.mesaTipo === mesaTipo));
  const lineas = lineasMesa();
  const total = lineas.reduce((a, l) => a + l.subtotal, 0);
  box.innerHTML = `<ul class="mesa-lista">${lineas.map(l => `<li><span><strong>${l.qty} ×</strong> ${escapeHtml(l.nombre)}</span><span>${money(l.subtotal)}</span></li>`).join("")}</ul>
    <div class="mesa-total"><span>Total aproximado</span><strong>${money(total)}</strong></div>
    <p class="mesa-nota">Calculamos ${mesaTipo === "chicos" ? "2 dulces por chico" : "2 o 3 dulces por invitado"}. El total final lo confirma In Her Oven.</p>`;
}

function cambiarInvitados(delta) {
  mesaInvitados = Math.min(120, Math.max(10, mesaInvitados + delta));
  renderMesa();
}

function tipoMesa(t) { mesaTipo = t; renderMesa(); }

function sumarMesa() {
  if (!diaElegido || estadoDia(desdeIso(diaElegido))) { diaElegido = ""; return pedirDia({ mesa: true }); }
  lineasMesa().forEach(l => {
    const product = catalogProducts.find(p => p.id === l.prod);
    if (!product) return;
    const key = `${l.prod}|mesa|${optionSummary(l.opciones, l.prod)}`;
    const existing = cart.find(i => i.key === key);
    if (existing) { existing.qty += l.qty; return; }
    cart.push({ key, id: l.prod, name: product.name, price: l.precio, oldPrice: null, image: primaryImage(product), qty: l.qty, options: { ...l.opciones } });
  });
  saveCart();
  renderCart();
  openCart();
}

const camposOriginal = renderOrderFields;
renderOrderFields = function () { camposOriginal(); syncCampoFecha(); };

document.addEventListener("DOMContentLoaded", () => {
  try { diaElegido = localStorage.getItem(DIA_KEY()) || ""; } catch (e) { diaElegido = ""; }
  if (diaElegido && estadoDia(desdeIso(diaElegido))) diaElegido = "";
  renderDias();
  renderTalleres();
  renderMesa();
  const f = document.getElementById("cumpleFecha");
  if (f) { const d = new Date(); d.setDate(d.getDate() + 7); f.min = iso(d); }
});
