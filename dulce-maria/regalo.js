/* Dulce María vende cajas de regalo: acá se arma la caja pieza por pieza y se escribe la tarjeta.
   Tamaños, precios y sabores de ejemplo, sacados de lo que vende la chocolatería. */
const CAJA = {
  tamanos: [
    { n: 9, cols: 3, precio: 690 },
    { n: 16, cols: 4, precio: 1150 },
    { n: 25, cols: 5, precio: 1690 }
  ],
  sabores: [
    { id: "praline", nombre: "Praliné de avellanas", tipo: "bombon", color: "#8a5a3c" },
    { id: "gianduia", nombre: "Gianduia", tipo: "bombon", color: "#4a261c" },
    { id: "pistacho", nombre: "Mazapán de pistacho", tipo: "bombon", color: "#7fa956" },
    { id: "naranja", nombre: "Pasta de naranja", tipo: "bombon", color: "#e0782c" },
    { id: "frambuesa", nombre: "Gomita de frambuesa", tipo: "gomita", color: "#d9547a" },
    { id: "yuzu", nombre: "Gomita de yuzu", tipo: "gomita", color: "#e8b923" }
  ],
  mensajeMax: 140,
  // varias cajas iguales (regalos de fin de año): descuento por cantidad
  escalas: [{ desde: 5, pct: 10 }, { desde: 10, pct: 15 }],
  maxCajas: 60,
  encargoHasta: "2026-12-28"   // hasta qué día se encargan cajas para fin de año
};

/* En el carrito: un producto que acompañe lo que ya eligió. Se ofrece el primero que no esté en el pedido y tenga stock. */
const ACOMPANAR = [
  { prod: "gomitas", opciones: { sabor: "Surtidas", caja: "Chica" }, porque: "Frutales, cortan lo dulce del chocolate." },
  { prod: "cascanueces", opciones: { relleno: "Praliné de avellanas", chocolate: "Semiamargo" }, porque: "El de las fiestas, para sumar uno a la caja." },
  { prod: "nougat", opciones: { version: "Blanco clásico" }, porque: "Para la mesa de Navidad." }
];

let cajaTam = 0;
let cajaCant = 1;
let cajaPiezas = [];

const cajaN = () => CAJA.tamanos[cajaTam].n;
const contar = (id) => cajaPiezas.filter(x => x === id).length;

function renderCaja() {
  const t = CAJA.tamanos[cajaTam];
  document.getElementById("cajaTamanos").innerHTML = CAJA.tamanos.map((x, i) => `
    <button type="button" class="${i === cajaTam ? "active" : ""}" onclick="tamanoCaja(${i})">
      <strong>${x.n} piezas</strong><span>${money(x.precio)}</span>
    </button>`).join("");

  const slots = Array.from({ length: t.n }, (_, i) => {
    const s = CAJA.sabores.find(x => x.id === cajaPiezas[i]);
    return s
      ? `<button type="button" class="pieza ${s.tipo}" style="--c:${s.color}" onclick="sacarPieza(${i})" aria-label="${escapeAttr(s.nombre)}, tocá para sacarla"></button>`
      : `<span class="pieza vacia" aria-hidden="true"></span>`;
  }).join("");
  const caja = document.getElementById("cajaVista");
  caja.style.setProperty("--cols", t.cols);
  caja.innerHTML = slots;

  const lleno = cajaPiezas.length >= t.n;
  document.getElementById("cajaCuenta").textContent = lleno
    ? `Caja completa: ${t.n} de ${t.n}`
    : `Llevás ${cajaPiezas.length} de ${t.n}. Tocá una pieza de la caja para sacarla.`;

  document.getElementById("cajaSabores").innerHTML = CAJA.sabores.map(s => `
    <li>
      <span class="muestra ${s.tipo}" style="--c:${s.color}" aria-hidden="true"></span>
      <span class="sabor-nombre">${escapeHtml(s.nombre)}</span>
      <span class="qty-control">
        <button type="button" onclick="quitarSabor('${s.id}')" aria-label="Uno menos de ${escapeAttr(s.nombre)}" ${contar(s.id) ? "" : "disabled"}>−</button>
        <strong>${contar(s.id)}</strong>
        <button type="button" onclick="sumarSabor('${s.id}')" aria-label="Uno más de ${escapeAttr(s.nombre)}" ${lleno ? "disabled" : ""}>+</button>
      </span>
    </li>`).join("");

  document.getElementById("cajaSurtir").hidden = lleno;
  renderVarias();
  const cerrado = encargoCerrado({ encargoHasta: CAJA.encargoHasta });
  const btn = document.getElementById("cajaAgregar");
  const unidad = precioCaja();
  btn.disabled = !lleno || cerrado;
  btn.textContent = cerrado ? "Ya no tomamos cajas para fin de año"
    : !lleno ? `Faltan ${t.n - cajaPiezas.length} piezas`
    : cajaCant === 1 ? `Agregar la caja al pedido · ${money(unidad)}`
    : `Agregar ${cajaCant} cajas al pedido · ${money(unidad * cajaCant)}`;
  renderTarjeta();
}

function tamanoCaja(i) {
  cajaTam = i;
  cajaPiezas = cajaPiezas.slice(0, cajaN());
  renderCaja();
}
function sumarSabor(id) { if (cajaPiezas.length < cajaN()) { cajaPiezas.push(id); renderCaja(); } }
function quitarSabor(id) { const i = cajaPiezas.lastIndexOf(id); if (i >= 0) { cajaPiezas.splice(i, 1); renderCaja(); } }
function sacarPieza(i) { cajaPiezas.splice(i, 1); renderCaja(); }
function surtirCaja() {
  let k = 0;
  while (cajaPiezas.length < cajaN()) { cajaPiezas.push(CAJA.sabores[k % CAJA.sabores.length].id); k++; }
  renderCaja();
}

/* ---------- Varias cajas iguales ---------- */
function descuentoCajas(n) { return CAJA.escalas.reduce((pct, e) => (n >= e.desde ? e.pct : pct), 0); }
function precioCaja() {
  const base = CAJA.tamanos[cajaTam].precio;
  return Math.round(base * (1 - descuentoCajas(cajaCant) / 100));
}
function nombresCajas() {
  return document.getElementById("tNombres").value.split("\n").map(x => x.trim()).filter(Boolean);
}

function renderVarias() {
  text("cajaCant", String(cajaCant));
  document.getElementById("cajaMenos").disabled = cajaCant <= 1;
  const base = CAJA.tamanos[cajaTam].precio;
  const pct = descuentoCajas(cajaCant);
  const tramos = [{ desde: 1, pct: 0 }, ...CAJA.escalas];
  document.getElementById("cajaEscalas").innerHTML = tramos.map((e, i) => {
    const hasta = tramos[i + 1] ? tramos[i + 1].desde - 1 : null;
    const rango = hasta ? `${e.desde} a ${hasta}` : `${e.desde} o más`;
    return `<li class="${e.pct === pct ? "active" : ""}"><span>${rango}</span><strong>${money(Math.round(base * (1 - e.pct / 100)))}</strong><small>${e.pct ? `${e.pct}% menos` : "c/u"}</small></li>`;
  }).join("");
  const varias = cajaCant > 1;
  document.getElementById("variasNombres").hidden = !varias;
  document.getElementById("tParaIn").closest(".field").hidden = varias;
  const n = nombresCajas().length;
  text("nombresCuenta", varias ? `${n} de ${cajaCant}` : "");
  const e = encargoInfo({ encargoHasta: CAJA.encargoHasta });
  const hasta = document.getElementById("cajaHasta");
  hasta.innerHTML = !e ? "" : e.cerrado ? "Ya cerraron los pedidos de cajas para fin de año."
    : `Cajas para fin de año: se encargan hasta el ${escapeHtml(e.fecha)}${e.dias <= 3 ? `, ${e.dias === 0 ? "hoy es el último día" : e.dias === 1 ? "queda 1 día" : `quedan ${e.dias} días`}` : ""}.`;
}

function cantidadCajas(delta) {
  cajaCant = Math.min(CAJA.maxCajas, Math.max(1, cajaCant + delta));
  renderCaja();
}

function renderTarjeta() {
  const v = (id) => document.getElementById(id).value.trim();
  const msg = document.getElementById("tMensaje").value;
  document.getElementById("tCuenta").textContent = `${msg.length}/${CAJA.mensajeMax}`;
  const para = cajaCant > 1 ? (nombresCajas()[0] || "") : v("tParaIn");
  document.getElementById("tPara").textContent = para ? `Para ${para}` : "Para …";
  document.getElementById("tTexto").textContent = msg.trim() || "Tu mensaje va acá.";
  document.getElementById("tDe").textContent = v("tDeIn") ? `${v("tDeIn")}` : "";
}

function agregarCaja() {
  const t = CAJA.tamanos[cajaTam];
  if (cajaPiezas.length < t.n) return;
  if (encargoCerrado({ encargoHasta: CAJA.encargoHasta })) return;
  const piezas = CAJA.sabores.filter(s => contar(s.id)).map(s => `${contar(s.id)} ${s.nombre}`).join(", ");
  const v = (id) => document.getElementById(id).value.trim();
  const varias = cajaCant > 1;
  const nombres = nombresCajas();
  if (varias && nombres.length > cajaCant) {
    document.getElementById("tNombres").focus();
    text("nombresCuenta", `${nombres.length} de ${cajaCant}: sobran nombres o sumá cajas`);
    return;
  }
  const tarjeta = [!varias && v("tParaIn") && `Para ${v("tParaIn")}`, v("tMensaje") && `"${v("tMensaje")}"`, v("tDeIn") && `De ${v("tDeIn")}`].filter(Boolean).join(" · ");
  const options = { "Piezas": piezas };
  if (varias && nombres.length) options["Para"] = nombres.join(", ") + (nombres.length < cajaCant ? ` (faltan ${cajaCant - nombres.length})` : "");
  if (tarjeta) options["Tarjeta"] = tarjeta;
  const unidad = precioCaja();
  cart.push({
    key: `caja-regalo|${Date.now()}`, id: "caja-regalo", name: `Caja de regalo de ${t.n}`,
    price: unidad, oldPrice: unidad < t.precio ? t.precio : null, image: window.CAJA_REGALO_IMG || "", qty: cajaCant, options
  });
  saveCart();
  renderCart();
  cajaPiezas = [];
  cajaCant = 1;
  ["tParaIn", "tMensaje", "tDeIn", "tNombres"].forEach(id => { document.getElementById(id).value = ""; });
  renderCaja();
  openCart();
}

document.addEventListener("DOMContentLoaded", () => {
  const m = document.getElementById("tMensaje");
  if (!m) return;
  m.maxLength = CAJA.mensajeMax;
  ["tParaIn", "tMensaje", "tDeIn"].forEach(id => document.getElementById(id).addEventListener("input", renderTarjeta));
  document.getElementById("tNombres").addEventListener("input", () => { renderVarias(); renderTarjeta(); });
  renderCaja();
});

/* ---------- Para acompañar (en el carrito, antes de mandar) ---------- */
function sugerencia() {
  const ids = new Set(cart.map(i => i.id));
  for (const a of ACOMPANAR) {
    const p = catalogProducts.find(x => x.id === a.prod);
    if (!p || p.available === false || ids.has(p.id) || isAgotado(p) || encargoCerrado(p) || stockLeft(p) === 0) continue;
    return { a, p };
  }
  return null;
}

function renderExtras() {
  const box = document.getElementById("cartExtra");
  if (!box) return;
  const s = cart.length ? sugerencia() : null;
  if (!s) { box.innerHTML = ""; return; }
  const op = optionSummary(s.a.opciones, s.p.id);
  box.innerHTML = `
    <div class="acompanar">
      <span class="acompanar-k">Para acompañar</span>
      <div class="acompanar-fila">
        ${primaryImage(s.p) ? `<img src="${escapeAttr(primaryImage(s.p))}" alt="" />` : ""}
        <div>
          <strong>${escapeHtml(s.p.name)}</strong>
          <p>${escapeHtml(op)} · ${money(precioConOpciones(s.p, s.a.opciones))}</p>
          <p class="acompanar-porque">${escapeHtml(s.a.porque)}</p>
        </div>
        <button type="button" class="btn secondary acompanar-btn" onclick="sumarSugerencia(${jsArg(s.p.id)})">Sumar</button>
      </div>
    </div>`;
}

function sumarSugerencia(id) {
  const a = ACOMPANAR.find(x => x.prod === id);
  const p = catalogProducts.find(x => x.id === id);
  if (!a || !p) return;
  const key = `${p.id}|${optionSummary(a.opciones)}`;
  cart.push({ key, id: p.id, name: p.name, price: precioConOpciones(p, a.opciones), oldPrice: offerInfo(p) && precioConOpciones(p, a.opciones) === Number(p.price) ? p.oldPrice : null, image: primaryImage(p), qty: 1, options: { ...a.opciones } });
  saveCart();
  renderCart();
}
