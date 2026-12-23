/* Casa Merengue: torta a medida. Se elige pisos, bizcochuelo, relleno y cobertura, se ve cómo queda
   y se suma al pedido. La foto de referencia se manda por WhatsApp (el link no puede llevar fotos). Precios de ejemplo. */
const TORTA = {
  pisos: [
    { n: 1, porciones: "12 a 15", precio: 1900 },
    { n: 2, porciones: "25 a 30", precio: 3600 },
    { n: 3, porciones: "45 a 50", precio: 5600 }
  ],
  bizcochuelo: [{ v: "Vainilla" }, { v: "Chocolate" }, { v: "Red velvet", extra: 200 }],
  relleno: [{ v: "Dulce de leche", c: "#b86b2b" }, { v: "Crema y frutillas", c: "#e0526a" }, { v: "Nutella", c: "#5a2e1e", extra: 250 }, { v: "Crema de limón", c: "#e8c547" }],
  cobertura: [
    { v: "Merengue italiano", nota: "la de la casa", c: "#fbf1e4" },
    { v: "Ganache de chocolate", c: "#4a2a20" },
    { v: "Buttercream", c: "#f3d3cc" }
  ],
  textoMax: 30,
  anticipacion: "5 días"
};
// Con una torta en el pedido, el primer día para retirar respeta esos 5 días (lo lee muestra-plantilla.js).
window.ANTICIPACION_DE = { "torta-medida": { dias: 5, texto: "La torta a medida se pide con 5 días." } };

const torta = { pisos: 1, bizcochuelo: "Vainilla", relleno: "Dulce de leche", cobertura: "Merengue italiano" };
let tortaFoto = "";

const tortaPrecio = () => {
  const base = TORTA.pisos.find(p => p.n === torta.pisos).precio;
  const extra = (lista, v) => (lista.find(x => x.v === v)?.extra || 0) * torta.pisos;
  return base + extra(TORTA.bizcochuelo, torta.bizcochuelo) + extra(TORTA.relleno, torta.relleno);
};

function tortaSVG() {
  const cob = TORTA.cobertura.find(c => c.v === torta.cobertura);
  const rel = TORTA.relleno.find(r => r.v === torta.relleno);
  const anchos = [190, 146, 104].slice(0, torta.pisos);
  const alto = 46;
  let y = 176;
  let out = `<ellipse cx="120" cy="${y + 6}" rx="112" ry="12" fill="#e9ddd3"/>`;
  anchos.forEach((w, i) => {
    const x = 120 - w / 2;
    const top = y - alto;
    out += `<rect x="${x}" y="${top}" width="${w}" height="${alto}" rx="6" fill="${cob.c}" stroke="rgba(42,18,15,.18)"/>`;
    out += `<rect x="${x + 6}" y="${top + alto / 2 - 3}" width="${w - 12}" height="6" rx="3" fill="${rel.c}" opacity=".85"/>`;
    if (torta.cobertura === "Merengue italiano") {
      const picos = Math.round(w / 16);
      for (let k = 0; k < picos; k++) {
        const cx = x + 8 + k * ((w - 16) / Math.max(1, picos - 1));
        out += `<path d="M${cx - 8} ${top + 3}q8 -16 8 -16q0 0 8 16z" fill="${cob.c}" stroke="rgba(42,18,15,.12)"/><path d="M${cx - 2.5} ${top - 7}q2.5 -6 2.5 -6q0 0 2.5 6z" fill="#cf8f4f"/>`;
      }
    } else if (torta.cobertura === "Ganache de chocolate") {
      let d = `M${x} ${top + 4}`;
      for (let k = 0; k < Math.round(w / 18); k++) d += `q4 ${k % 2 ? 10 : 18} 9 0t9 0`;
      out += `<path d="${d}V${top}H${x}z" fill="#2e1812"/>`;
    } else {
      for (let k = 0; k < Math.round(w / 12); k++) out += `<circle cx="${x + 6 + k * 12}" cy="${top + 1}" r="4.5" fill="#fff6f2" stroke="rgba(42,18,15,.12)"/>`;
    }
    y = top;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200">${out}</svg>`;
}

function chips(grupo, lista) {
  return lista.map(o => `<button type="button" class="${torta[grupo] === o.v ? "active" : ""}" onclick="tortaElegir(${jsArg(grupo)}, ${jsArg(o.v)})">${escapeHtml(o.v)}${o.nota ? ` <em>${escapeHtml(o.nota)}</em>` : ""}${o.extra ? ` <em>+${money(o.extra)} por piso</em>` : ""}</button>`).join("");
}

function renderTorta() {
  const box = document.getElementById("tortaArma");
  if (!box) return;
  document.getElementById("tortaVista").innerHTML = tortaSVG();
  const texto = document.getElementById("tortaTexto").value.trim();
  document.getElementById("tortaLeyenda").textContent = texto ? `“${texto}”` : "";
  document.getElementById("tortaPisos").innerHTML = TORTA.pisos.map(p => `<button type="button" class="${torta.pisos === p.n ? "active" : ""}" onclick="tortaElegir('pisos', ${p.n})"><strong>${p.n} piso${p.n > 1 ? "s" : ""}</strong><span>${p.porciones} porciones</span></button>`).join("");
  document.getElementById("tortaBiz").innerHTML = chips("bizcochuelo", TORTA.bizcochuelo);
  document.getElementById("tortaRel").innerHTML = chips("relleno", TORTA.relleno);
  document.getElementById("tortaCob").innerHTML = chips("cobertura", TORTA.cobertura);
  document.getElementById("tortaPrecio").textContent = `Desde ${money(tortaPrecio())}`;
}

function tortaElegir(grupo, valor) { torta[grupo] = valor; renderTorta(); }

function tortaFotoElegida(input) {
  const file = input.files && input.files[0];
  const prev = document.getElementById("tortaFotoPrev");
  if (!file) { tortaFoto = ""; prev.hidden = true; return; }
  tortaFoto = file.name;
  document.getElementById("tortaFotoTxt").textContent = "Cambiar la foto";
  const r = new FileReader();
  r.onload = () => { prev.src = r.result; prev.hidden = false; };
  r.readAsDataURL(file);
  document.getElementById("tortaFotoNota").hidden = false;
}

function agregarTorta() {
  const texto = document.getElementById("tortaTexto").value.trim();
  const options = { "Bizcochuelo": torta.bizcochuelo, "Relleno": torta.relleno, "Cobertura": torta.cobertura };
  if (texto) options["Texto en la torta"] = texto;
  if (tortaFoto) options["Foto de referencia"] = "te la mando por acá";
  const svg = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(tortaSVG());
  cart.push({
    key: `torta-medida|${Date.now()}`, id: "torta-medida",
    name: `Torta a medida de ${torta.pisos} piso${torta.pisos > 1 ? "s" : ""}`,
    price: tortaPrecio(), oldPrice: null, image: svg, qty: 1, options
  });
  saveCart();
  renderCart();
  openCart();
}

document.addEventListener("DOMContentLoaded", () => {
  const t = document.getElementById("tortaTexto");
  if (!t) return;
  t.maxLength = TORTA.textoMax;
  t.addEventListener("input", renderTorta);
  text("tortaAnticipacion", TORTA.anticipacion);
  renderTorta();
});

/* Antes de enviar: lo que se suele olvidar para el cumple. Velas con el número y cartelito con el nombre. */
const FESTEJO = [
  { id: "extra-velas", nombre: "Velas con número", precio: 90, campo: "Número", ph: "Ej: 30", max: 3 },
  { id: "extra-cartel", nombre: "Cartelito de Feliz cumple", precio: 180, campo: "Nombre", ph: "Ej: Sofi", max: 20 }
];

function renderExtras() {
  const box = document.getElementById("cartExtra");
  if (!box) return;
  const reales = cart.filter(i => !String(i.id).startsWith("extra-"));
  if (!reales.length) {
    // sin productos no tiene sentido dejar solo el extra
    if (cart.length) { cart.length = 0; saveCart(); text("cartCount", "0"); }
    box.innerHTML = "";
    return;
  }
  box.innerHTML = `
    <div class="festejo">
      <strong class="festejo-tit">¿Es para un cumple?</strong>
      ${FESTEJO.map(x => {
        const en = cart.find(i => i.id === x.id);
        const val = en ? (en.options[x.campo] || "") : "";
        return `<div class="festejo-fila${en ? " on" : ""}">
          <div class="festejo-txt"><span>${escapeHtml(x.nombre)}</span><small>${money(x.precio)}</small></div>
          <input type="text" inputmode="${x.id === "extra-velas" ? "numeric" : "text"}" maxlength="${x.max}" placeholder="${escapeAttr(x.ph)}"
            aria-label="${escapeAttr(x.campo)}" value="${escapeAttr(val)}" onchange="festejoValor('${x.id}', this.value)" />
          <button type="button" class="festejo-btn" onclick="festejoToggle('${x.id}', this)">${en ? "Sacar" : "Sumar"}</button>
        </div>`;
      }).join("")}
    </div>`;
}

function festejoToggle(id, btn) {
  const x = FESTEJO.find(f => f.id === id);
  const i = cart.findIndex(c => c.id === id);
  if (i >= 0) cart.splice(i, 1);
  else {
    const input = btn.parentElement.querySelector("input");
    const val = input.value.trim();
    if (!val) { input.focus(); return; }   // sin el número o el nombre no sirve
    cart.push({ key: id, id, name: x.nombre, price: x.precio, oldPrice: null, image: "", qty: 1, options: val ? { [x.campo]: val } : {} });
  }
  saveCart();
  renderCart();
}

function festejoValor(id, val) {
  const it = cart.find(c => c.id === id);
  if (!it) return;
  const x = FESTEJO.find(f => f.id === id);
  it.options = val.trim() ? { [x.campo]: val.trim() } : {};
  saveCart();
  renderCart();
}
