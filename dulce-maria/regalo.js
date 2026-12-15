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
  mensajeMax: 140
};

let cajaTam = 0;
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
  const btn = document.getElementById("cajaAgregar");
  btn.disabled = !lleno;
  btn.textContent = lleno ? `Agregar la caja al pedido · ${money(t.precio)}` : `Faltan ${t.n - cajaPiezas.length} piezas`;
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

function renderTarjeta() {
  const v = (id) => document.getElementById(id).value.trim();
  const msg = document.getElementById("tMensaje").value;
  document.getElementById("tCuenta").textContent = `${msg.length}/${CAJA.mensajeMax}`;
  document.getElementById("tPara").textContent = v("tParaIn") ? `Para ${v("tParaIn")}` : "Para …";
  document.getElementById("tTexto").textContent = msg.trim() || "Tu mensaje va acá.";
  document.getElementById("tDe").textContent = v("tDeIn") ? `${v("tDeIn")}` : "";
}

function agregarCaja() {
  const t = CAJA.tamanos[cajaTam];
  if (cajaPiezas.length < t.n) return;
  const piezas = CAJA.sabores.filter(s => contar(s.id)).map(s => `${contar(s.id)} ${s.nombre}`).join(", ");
  const v = (id) => document.getElementById(id).value.trim();
  const tarjeta = [v("tParaIn") && `Para ${v("tParaIn")}`, v("tMensaje") && `"${v("tMensaje")}"`, v("tDeIn") && `De ${v("tDeIn")}`].filter(Boolean).join(" · ");
  const options = { "Piezas": piezas };
  if (tarjeta) options["Tarjeta"] = tarjeta;
  cart.push({
    key: `caja-regalo|${Date.now()}`, id: "caja-regalo", name: `Caja de regalo de ${t.n}`,
    price: t.precio, oldPrice: null, image: window.CAJA_REGALO_IMG || "", qty: 1, options
  });
  saveCart();
  renderCart();
  cajaPiezas = [];
  ["tParaIn", "tMensaje", "tDeIn"].forEach(id => { document.getElementById(id).value = ""; });
  renderCaja();
  openCart();
}

document.addEventListener("DOMContentLoaded", () => {
  const m = document.getElementById("tMensaje");
  if (!m) return;
  m.maxLength = CAJA.mensajeMax;
  ["tParaIn", "tMensaje", "tDeIn"].forEach(id => document.getElementById(id).addEventListener("input", renderTarjeta));
  renderCaja();
});
