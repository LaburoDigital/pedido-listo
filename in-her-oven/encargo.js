/* In Her Oven trabaja a puertas cerradas y por encargue (no abre domingo ni lunes), y da talleres y cumples.
   Por eso esta web: 1) primero se elige el día de retiro, 2) después se arma el pedido,
   y tiene talleres con lugares, cumples y una calculadora de mesa dulce. Fechas y precios de ejemplo. */
const ENCARGO = {
  diasMostrados: 15,
  // días de fiesta: se retira ese día, pero el encargo cierra antes (hasta = último día para encargar)
  fiestas: [
    { dia: "2026-12-24", nombre: "Nochebuena", hasta: "2026-12-21" },
    { dia: "2026-12-31", nombre: "Fin de año", hasta: "2026-12-28" }
  ]
};

/* Para regalar: lo que In Her Oven agrega cuando el pedido es un regalo. Precios de ejemplo. */
const REGALO = [
  { id: "extra-moño", nombre: "Caja con moño", precio: 120, texto: "Te lo entregamos en caja cerrada con moño." },
  { id: "extra-tarjetita", nombre: "Tarjetita escrita a mano", precio: 60, texto: "La escribimos nosotras con lo que nos digas.", campo: "Dice" }
];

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
    { prod: "cookies-sable", opciones: { "que-queres": "Cookies", cantidad: "Caja x12" }, unidad: 12, porInvitado: 1, precio: 780, nombre: "Cookies decoradas, caja de 12" }
  ],
  grandes: [
    { prod: "paletas-trufa", opciones: { sabor: "Surtidas" }, unidad: 1, porInvitado: 0.5, precio: 140, nombre: "Paletas de trufa" },
    { prod: "cookies-sable", opciones: { "que-queres": "Mitad y mitad", cantidad: "Caja x12" }, unidad: 12, porInvitado: 1, precio: 780, nombre: "Cookies y alfajorcitos, caja de 12" },
    { prod: "torta-salchichon", opciones: { tamano: "Entera" }, unidad: 1, porInvitado: 1 / 15, precio: 1250, nombre: "Torta salchichón entera" }
  ]
};

const DIA_KEY = `${CLAVE}:dia`;
const WA = () => INFO.whatsapp || T.whatsapp;
let diaElegido = "";
let pendiente = null;          // producto que quiso sumar antes de elegir el día
let mesaInvitados = 20;
let mesaTipo = "chicos";

// Lo que esta pieza le dice al motor (ver motor/tienda.js): el día se elige primero, en su propia sección.
const diaOk = () => { if (diaElegido && estadoDia(desdeIso(diaElegido))) diaElegido = ""; return diaElegido; };
window.FIRMA = {
  dia: { elegido: diaOk, cambiar: () => document.getElementById("dia").scrollIntoView({ behavior: "smooth" }), sirve: (d) => !estadoDia(d) },
  antesDeSumar: () => !!diaOk() || pedirDia({ product: detailProduct, options: { ...selectedOptions }, qty: detailQty }),
  antesDeEnviar: () => { if (diaOk()) return true; closeCart(); return pedirDia(null); },
  alActualizar: () => { diaOk(); renderDias(); renderMesa(); },
  extras: renderExtras
};

const hoyIso = () => iso(new Date());
const fiestaDe = (key) => ENCARGO.fiestas.find(f => f.dia === key);
const diaCorto = (s) => desdeIso(s).toLocaleDateString("es-UY", { weekday: "long", day: "numeric" });

// Por qué no se puede elegir ese día ("" = se puede). Los días que abre y la anticipación salen de Mi tienda.
function estadoDia(d) {
  const f = fiestaDe(iso(d));
  if (f && hoyIso() > f.hasta) return "Encargos cerrados";
  if (!HORARIO.horasDe(d)) return "Cerrado";
  return !f && d < primerDia() ? "Muy pronto" : "";
}

/* Cuántos días mostrar: los de siempre, o hasta la última fiesta que todavía se puede encargar. */
function cuantosDias(hoy) {
  const abiertas = ENCARGO.fiestas.filter(f => hoyIso() <= f.hasta);
  if (!abiertas.length) return ENCARGO.diasMostrados;
  const ultima = desdeIso(abiertas[abiertas.length - 1].dia);
  return Math.max(ENCARGO.diasMostrados, Math.round((ultima - hoy) / 864e5) + 1);
}

function renderFiestasAviso() {
  const box = document.getElementById("diaFiestas");
  const abiertas = ENCARGO.fiestas.filter(f => hoyIso() <= f.hasta);
  box.hidden = !abiertas.length;
  box.innerHTML = abiertas.map(f => `<li><strong>${esc(f.nombre)}</strong> <span>encargá hasta el ${esc(diaCorto(f.hasta))}</span></li>`).join("");
}

function renderDias() {
  const box = document.getElementById("diaChips");
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const html = [];
  const total = cuantosDias(hoy);
  for (let i = 0; i < total; i++) {
    const d = new Date(hoy); d.setDate(hoy.getDate() + i);
    const motivo = estadoDia(d);
    const key = iso(d);
    const fiesta = fiestaDe(key);
    html.push(`<button type="button" class="dia${fiesta ? " fiesta" : ""}${key === diaElegido ? " active" : ""}" ${motivo ? "disabled" : ""} onclick="elegirDia('${key}')" aria-label="${esc(fechaLarga(key))}${fiesta ? `, ${fiesta.nombre}` : ""}${motivo ? `, ${motivo.toLowerCase()}` : ""}">
      <span class="dia-sem">${d.toLocaleDateString("es-UY", { weekday: "short" }).replace(".", "")}</span>
      <strong>${d.getDate()}</strong>
      <span class="dia-mes">${fiesta ? (motivo ? "Cerrado" : esc(fiesta.nombre)) : motivo || d.toLocaleDateString("es-UY", { month: "short" }).replace(".", "")}</span>
    </button>`);
  }
  const x = box.scrollLeft;
  box.innerHTML = html.join("");
  box.scrollLeft = x;
  const msg = document.getElementById("diaMsg");
  const fiestaElegida = diaElegido && fiestaDe(diaElegido);
  msg.innerHTML = diaElegido
    ? `Retirás el <strong>${esc(fechaLarga(diaElegido))}</strong>${fiestaElegida ? `, ${esc(fiestaElegida.nombre)}. Para ese día tomamos encargos hasta el ${esc(diaCorto(fiestaElegida.hasta))}` : ""}. Ahora armá tu pedido.`
    : pendiente
      ? `Elegí el día y sumamos <strong>${esc(pendiente.product.name)}</strong> a tu pedido.`
      : `Horneamos a encargo: ${PL.textoHorario(HORARIO.semana).toLowerCase()}.`;
  document.getElementById("dia").classList.toggle("done", !!diaElegido);
  renderFiestasAviso();
}

function elegirDia(key) {
  if (estadoDia(desdeIso(key))) return;
  diaElegido = key;
  PL.escribir(DIA_KEY, key);
  renderDias();
  const p = pendiente; pendiente = null;
  if (!p) return;
  if (p.mesa) return sumarMesa();
  sumarAlPedido(p.product, p.options, p.qty);
  openCart();
}

// Devuelve false: así el motor frena lo que estaba por hacer. "datos" es lo que se suma apenas elige el día.
function pedirDia(datos) {
  pendiente = datos;
  closeProductDetail();
  renderDias();
  const sec = document.getElementById("dia");
  sec.scrollIntoView({ behavior: "smooth" });
  sec.classList.remove("llamar"); void sec.offsetWidth; sec.classList.add("llamar");
  return false;
}

/* ---------- Talleres y cumples ---------- */
function renderTalleres() {
  const box = document.getElementById("talleresList");
  box.innerHTML = TALLERES.map(t => {
    const d = desdeIso(t.fecha);
    const libres = Math.max(0, t.cupos - t.anotados);
    const puntos = Array.from({ length: t.cupos }, (_, i) => `<i class="${i < t.anotados ? "lleno" : ""}"></i>`).join("");
    return `<article class="taller${libres ? "" : " completo"}" id="taller-${t.id}">
      <div class="taller-fecha" aria-hidden="true"><span>${d.toLocaleDateString("es-UY", { weekday: "short" }).replace(".", "")}</span><strong>${d.getDate()}</strong><span>${d.toLocaleDateString("es-UY", { month: "short" }).replace(".", "")}</span></div>
      <div class="taller-body">
        <span class="taller-para">${esc(t.para)} · ${esc(t.hora)}</span>
        <h3>${esc(t.nombre)}</h3>
        <p>${esc(t.texto)}</p>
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
  PL.whatsApp(WA(), `Hola! Quiero anotarme al taller de ${t.nombre} del ${fechaLarga(t.fecha)} (${t.hora}), ${n} lugar${n === 1 ? "" : "es"}. Soy ${nombre}. ¿Cómo hago para reservarlo?`);
}

function avisarProximo(id) {
  const t = TALLERES.find(x => x.id === id);
  PL.whatsApp(WA(), `Hola! Vi que el taller de ${t.nombre} está completo. ¿Me avisan cuando haya una fecha nueva?`);
}

function consultarCumple() {
  const chicos = document.getElementById("cumpleChicos").value.trim();
  const fecha = document.getElementById("cumpleFecha").value;
  const lines = ["Hola! Quiero hacer un cumple con taller en In Her Oven."];
  if (fecha) lines.push(`Fecha que pensamos: ${fechaLarga(fecha)}.`);
  if (chicos) lines.push(`Serían ${chicos} chicos.`);
  lines.push("¿Tienen lugar y cuánto sale?");
  PL.whatsApp(WA(), lines.join("\n"));
}

/* ---------- Mesa dulce ---------- */
function lineasMesa() {
  const esta = l => !catalogProducts.length || catalogProducts.some(p => p.id === l.prod);
  return MESA[mesaTipo].filter(esta).map(l => {
    const qty = Math.max(1, Math.ceil(mesaInvitados * l.porInvitado / l.unidad));
    // el precio sale de Mi tienda; el de acá es solo por si ese producto ya no está
    const p = catalogProducts.find(x => x.id === l.prod);
    const precio = (p && precioConOpciones(p, l.opciones)) ?? l.precio;
    return { ...l, precio, qty, subtotal: qty * precio };
  });
}

function renderMesa() {
  const box = document.getElementById("mesaResultado");
  text("mesaN", String(mesaInvitados));
  document.querySelectorAll("[data-mesa-tipo]").forEach(b => b.classList.toggle("active", b.dataset.mesaTipo === mesaTipo));
  const lineas = lineasMesa();
  const total = lineas.reduce((a, l) => a + l.subtotal, 0);
  box.innerHTML = `<ul class="mesa-lista">${lineas.map(l => `<li><span><strong>${l.qty} ×</strong> ${esc(l.nombre)}</span><span>${money(l.subtotal)}</span></li>`).join("")}</ul>
    <div class="mesa-total"><span>Total aproximado</span><strong>${money(total)}</strong></div>
    <p class="mesa-nota">Calculamos ${mesaTipo === "chicos" ? "2 dulces por chico" : "2 o 3 dulces por invitado"}. El total final lo confirma In Her Oven.</p>`;
}

function cambiarInvitados(delta) {
  mesaInvitados = Math.min(120, Math.max(10, mesaInvitados + delta));
  renderMesa();
}

function tipoMesa(t) { mesaTipo = t; renderMesa(); }

function sumarMesa() {
  if (!diaOk()) return pedirDia({ mesa: true });
  lineasMesa().forEach(l => {
    const p = catalogProducts.find(x => x.id === l.prod);
    if (p) sumarAlPedido(p, l.opciones, l.qty);
  });
  openCart();
}

document.addEventListener("DOMContentLoaded", () => {
  diaElegido = PL.leer(DIA_KEY, "");
  renderTalleres();
  const d = new Date(); d.setDate(d.getDate() + 7);
  document.getElementById("cumpleFecha").min = iso(d);
});

/* ---------- ¿Es para regalar? (en el carrito, antes de mandar) ---------- */
let esRegalo = false;

function renderExtras(box) {
  if (!cart.length) { box.innerHTML = ""; return; }
  const abierto = esRegalo || cart.some(i => String(i.id).startsWith("extra-"));
  box.innerHTML = `
    <div class="regalo${abierto ? " on" : ""}">
      <label class="regalo-q"><input type="checkbox" ${abierto ? "checked" : ""} onchange="toggleRegalo(this.checked)" /> <span>¿Es para regalar?</span></label>
      ${abierto ? REGALO.map(x => {
        const en = cart.find(i => i.id === x.id);
        return `<div class="regalo-op${en ? " sumado" : ""}">
          <div><strong>${esc(x.nombre)}</strong> <span class="regalo-precio">+${money(x.precio)}</span><p>${esc(x.texto)}</p>
            ${x.campo && en ? `<input type="text" maxlength="120" placeholder="Ej: Feliz Navidad abuela, te quiero" aria-label="Qué dice la tarjetita" value="${esc(en.options[x.campo] || "")}" onchange="regaloTexto('${x.id}', this.value)" />` : ""}
          </div>
          <button type="button" class="btn ${en ? "secondary" : "primary"} regalo-btn" onclick="regaloToggle('${x.id}')">${en ? "Sacar" : "Sumar"}</button>
        </div>`;
      }).join("") : ""}
    </div>`;
}

function toggleRegalo(on) {
  esRegalo = on;
  if (!on) {
    for (let i = cart.length - 1; i >= 0; i--) if (String(cart[i].id).startsWith("extra-")) cart.splice(i, 1);
    saveCart();
  }
  renderCart();
}

function regaloToggle(id) {
  const x = REGALO.find(r => r.id === id);
  const i = cart.findIndex(c => c.id === id);
  if (i >= 0) cart.splice(i, 1);
  else cart.push({ key: id, id, name: x.nombre, price: x.precio, oldPrice: null, image: "", qty: 1, options: {} });
  esRegalo = true;
  saveCart();
  renderCart();
  if (i < 0 && x.campo) { const inp = document.querySelector(".regalo-op.sumado input"); if (inp) inp.focus(); }
}

function regaloTexto(id, val) {
  const it = cart.find(c => c.id === id);
  const x = REGALO.find(r => r.id === id);
  if (!it || !x) return;
  it.options = val.trim() ? { [x.campo]: val.trim() } : {};
  saveCart();
  renderCart();
}
