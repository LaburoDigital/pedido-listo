/* Amour du Chocolat: su forma propia de pedir (caja de bombones, versiones y empresas). Datos, fechas, WhatsApp y avisos los resuelve motor/base.js. */
const { T, $, esc, money, iso, desdeIso, fechaLarga, corto, toast, abrirHoja, cerrarHoja } = PL;
let INFO, HORARIO, TAMANOS, TABLETAS, horaSel = null;
/* "no": versiones en las que ese sabor no tiene sentido (lleva leche o azúcar) */
const SABORES = [
  { id: "rojo", nombre: "Rojo pintado", nota: "frutos rojos", base: "#7a1416", arriba: "#a3201f", deco: "oro" },
  { id: "verde", nombre: "Verde pintado", nota: "pistacho", base: "#2f4a2a", arriba: "#4d6b3a", deco: "oro" },
  { id: "dorado", nombre: "Dorado", nota: "dulce de leche", base: "#8a5a1c", arriba: "#c9a23a", deco: "brillo", no: ["sinaz", "vegano"] },
  { id: "70", nombre: "Ganache 70%", nota: "amargo, intenso", base: "#3b2017", arriba: "#2a150f", deco: "nibs" },
  { id: "cafe", nombre: "Café", nota: "con leche", base: "#6e4532", arriba: "#3b2017", deco: "grano", no: ["vegano"] },
  { id: "mara", nombre: "Maracuyá", nota: "chocolate blanco", base: "#efe3cf", arriba: "#f2b632", deco: "punto", no: ["vegano"] },
  { id: "cara", nombre: "Caramelo salado", nota: "con leche", base: "#7a4b33", arriba: "#e7c08a", deco: "sal", no: ["sinaz", "vegano"] },
  { id: "nuez", nombre: "Praliné de nuez", nota: "semiamargo", base: "#4a2c20", arriba: "#a8794f", deco: "nuez" }
];
/* lo que dice su Instagram: chocolate para diabéticos y para veganos e intolerantes a la lactosa */
const VERSIONES = [{ id: "comun", nombre: "Clásico" }, { id: "sinaz", nombre: "Sin azúcar" }, { id: "vegano", nombre: "Vegano, sin lactosa" }];
let version = VERSIONES[0];
/* Los productos salen de Mi tienda: estos ids son las cajas que se arman; el resto va a la lista. */
const CAJAS = { caja4: { n: 4, cols: 2 }, caja9: { n: 9, cols: 3 }, caja16: { n: 16, cols: 4 } };
// Lo que ya no se puede encargar (la rosca de Navidad en enero) no ocupa lugar en la web.
const vigente = (p) => !(p.encargo_hasta && p.encargo_hasta < iso(new Date()));
/* Lo publicado en Mi tienda: productos, horario y aviso. */
function aplicarPanel({ info, productos }) {
  INFO = info;
  HORARIO = PL.horario(INFO);
  productos = productos.filter(vigente);
  const antes = (p) => Number(p.precio_anterior) > Number(p.precio) ? Number(p.precio_anterior) : 0;
  TAMANOS = productos.filter((p) => CAJAS[p.id]).map((p) => ({ ...CAJAS[p.id], id: p.id, nombre: p.nombre, precio: Number(p.precio) || 0, antes: antes(p), foto: p.imagen_url || "" })).sort((a, b) => a.n - b.n);
  TABLETAS = productos.filter((p) => !CAJAS[p.id]).map((p) => ({ id: p.id, nombre: p.nombre, precio: Number(p.precio) || 0, nota: p.descripcion_corta || "", texto: p.descripcion_larga || "", antes: antes(p), foto: p.imagen_url || "" }));
  PL.historia(INFO);
  PL.ofertas(INFO, [...TAMANOS, ...TABLETAS].filter((p) => p.antes).map((p) => ({ ...p, ahora: p.precio })), (id) => {
    const t = TAMANOS.find((x) => x.id === id);
    if (t) { $("tamanos").querySelector(`[data-n="${t.n}"]`).click(); return $("caja").scrollIntoView({ behavior: "smooth" }); }
    $("tabletas").querySelector(`[data-prod="${CSS.escape(id)}"]`).scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
const FIESTA = { nombre: "Navidad", hasta: "2026-12-22" };
const ESCALA = [{ desde: 10, off: 0 }, { desde: 30, off: 10 }, { desde: 80, off: 15 }, { desde: 150, off: 20 }];

let tam = null;
let caja = [];
let ultima = -1, nCajas = 0;
const pedido = []; // { clave, nombre, detalle, cant, precio }
let entrega = "Retiro", diaSel = null;
const sirve = (s) => !(s.no || []).includes(version.id);

function bombon(s, size = 40) {
  const deco = {
    nibs: `<path d="M15 16l3-2M21 14l2 3M18 20l3-1" stroke="#7a4b33" stroke-width="1.6" stroke-linecap="round"/>`,
    punto: `<circle cx="20" cy="17" r="3.2" fill="#f2b632"/>`,
    grano: `<ellipse cx="20" cy="16" rx="3.6" ry="2.4" fill="#2a150f"/><path d="M17 16h6" stroke="#6e4532" stroke-width="1"/>`,
    sal: `<path d="M16 15l1.4 1.4M21 13.5l1.4 1.4M23 17.5l1.4 1.4" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`,
    nuez: `<path d="M17 13c2 1 4 1 6 0-1 3-5 3-6 0Z" fill="#c99464"/>`,
    oro: `<path d="M11 15c4-2 6 2 9-1s5 1 8-1M14 19l5-4 3 3 4-3" fill="none" stroke="#e2c15a" stroke-width="1.1" stroke-linecap="round"/>`,
    brillo: `<ellipse cx="16" cy="14" rx="3.4" ry="1.6" fill="#fff" opacity=".45"/>`
  }[s.deco];
  return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true"><ellipse cx="20" cy="31" rx="13" ry="3" fill="#000" opacity=".18"/><path d="M7 18c0-6 6-10 13-10s13 4 13 10v8c0 3-6 5-13 5s-13-2-13-5z" fill="${s.base}"/><path d="M7 18c0-6 6-10 13-10s13 4 13 10c0 3-6 5-13 5S7 21 7 18Z" fill="${s.arriba}"/>${deco}</svg>`;
}

function renderVersiones() {
  $("versiones").innerHTML = VERSIONES.map((v) => `<button class="pildora ${v === version ? "on" : ""}" data-id="${v.id}" aria-pressed="${v === version}">${esc(v.nombre)}</button>`).join("");
  $("versiones").querySelectorAll(".pildora").forEach((b) => b.onclick = () => {
    version = VERSIONES.find((v) => v.id === b.dataset.id);
    // saca de la caja los sabores que no existen en esta versión
    const antes = caja.filter(Boolean).length;
    caja = caja.map((s) => (s && sirve(s) ? s : null));
    const sacados = antes - caja.filter(Boolean).length;
    if (sacados) toast(sacados === 1 ? "Sacamos 1 bombón que no viene en esta versión." : `Sacamos ${sacados} bombones que no vienen en esta versión.`);
    renderVersiones(); renderSabores(); renderCaja();
  });
}

function renderTamanos() {
  $("tamanos").innerHTML = TAMANOS.map((t) => `<button class="tam ${t === tam ? "on" : ""}" data-n="${t.n}">${t.foto ? `<img src="${esc(t.foto)}" alt="" />` : ""}<span class="tam-txt"><strong>${t.n} bombones</strong><small>${money(Math.round(t.precio / t.n))} cada uno</small></span><span class="precio-op">${t.antes ? `<del>${money(t.antes)}</del> ` : ""}<b>${money(t.precio)}</b></span></button>`).join("");
  $("tamanos").querySelectorAll(".tam").forEach((b) => b.onclick = () => {
    const nuevo = TAMANOS.find((t) => t.n === Number(b.dataset.n));
    const llenos = caja.filter(Boolean);
    tam = nuevo; caja = Array(tam.n).fill(null);
    llenos.slice(0, tam.n).forEach((s, i) => caja[i] = s);
    if (llenos.length > tam.n) toast(`Quedaron los primeros ${tam.n}.`);
    ultima = -1; renderTamanos(); renderCaja();
  });
}

function renderCaja() {
  const c = $("celdas");
  c.style.gridTemplateColumns = `repeat(${tam.cols}, 1fr)`;
  c.style.maxWidth = tam.cols === 2 ? "200px" : tam.cols === 3 ? "270px" : "100%";
  c.innerHTML = caja.map((s, i) => `<button class="celda ${s ? "" : "vacia"} ${i === ultima ? "nueva" : ""}" data-i="${i}" aria-label="${s ? "Sacar " + esc(s.nombre) : "Lugar vacío"}">${s ? bombon(s) : ""}</button>`).join("");
  c.querySelectorAll(".celda").forEach((b) => b.onclick = () => { const i = Number(b.dataset.i); if (caja[i]) { caja[i] = null; ultima = -1; renderCaja(); } });
  const n = caja.filter(Boolean).length;
  $("cajaNombre").textContent = `caja de ${tam.n}`;
  $("cajaCuenta").textContent = n === tam.n ? "¡Caja completa!" : `${n} de ${tam.n}`;
  $("sumarCaja").disabled = n !== tam.n;
  $("sumarCaja").innerHTML = `<span>${n === tam.n ? "Sumar mi caja" : tam.n - n === 1 ? "Falta 1 bombón" : `Faltan ${tam.n - n} bombones`}</span><span class="pill">${money(tam.precio)}</span>`;
  $("sabores").querySelectorAll(".sabor").forEach((b) => b.disabled = n === tam.n || !sirve(SABORES.find((s) => s.id === b.dataset.id)));
}

function renderSabores() {
  $("saboresNota").textContent = version.id === "comun" ? "" : `· en ${version.nombre.toLowerCase()}`;
  $("sabores").innerHTML = SABORES.map((s) => `<button class="sabor" data-id="${s.id}">${bombon(s, 38)}<span>${esc(s.nombre)}<small>${sirve(s) ? esc(s.nota) : "no viene en esta versión"}</small></span></button>`).join("");
  $("sabores").querySelectorAll(".sabor").forEach((b) => b.onclick = () => {
    const i = caja.indexOf(null);
    if (i < 0) return;
    caja[i] = SABORES.find((s) => s.id === b.dataset.id); ultima = i; renderCaja();
  });
}

function resumenCaja() {
  const cuenta = {};
  caja.forEach((s) => cuenta[s.nombre] = (cuenta[s.nombre] || 0) + 1);
  return Object.entries(cuenta).map(([n, c]) => `${c} ${n}`).join(", ");
}

$("azar").onclick = () => { const ok = SABORES.filter(sirve); caja = caja.map((s) => s || ok[Math.floor(Math.random() * ok.length)]); ultima = -1; renderCaja(); };
$("vaciar").onclick = () => { caja = Array(tam.n).fill(null); renderCaja(); };
$("sumarCaja").onclick = () => {
  const msg = $("tarjeta").value.trim();
  sumar({ clave: "caja-" + (++nCajas), nombre: `Caja de ${tam.n} bombones${version.id === "comun" ? "" : " · " + version.nombre.toLowerCase()}`, detalle: resumenCaja() + (msg ? ` · Tarjeta: "${msg}"` : ""), cant: 1, precio: tam.precio });
  caja = Array(tam.n).fill(null); $("tarjeta").value = ""; renderCaja();
  toast("Caja sumada. Podés armar otra.");
};

const cantDe = (id) => (pedido.find((x) => x.clave === id) || {}).cant || 0;
function renderTabletas() {
  $("tabletas").innerHTML = TABLETAS.map((t) => { const n = cantDe(t.id);
    const ctl = n ? `<div class="paso"><button aria-label="Uno menos de ${esc(t.nombre)}" data-id="${esc(t.id)}" data-d="-1">−</button><output>${n}</output><button aria-label="Uno más de ${esc(t.nombre)}" data-id="${esc(t.id)}" data-d="1">+</button></div>` : `<button class="btn comprar" aria-label="Sumar ${esc(t.nombre)}, ${money(t.precio)}" data-id="${esc(t.id)}" data-d="1"><span>Lo quiero</span><span class="pill">${t.antes ? `<del>${money(t.antes)}</del> ` : ""}${money(t.precio)}</span></button>`;
    return `<article class="prod${t.antes ? " en-oferta" : ""}" data-prod="${esc(t.id)}">${t.foto ? `<img src="${esc(t.foto)}" alt="" loading="lazy" />` : ""}<div class="prod-txt"><h3>${esc(t.nombre)}</h3><p>${esc(t.texto || t.nota)}</p>${ctl}</div></article>`; }).join("");
  $("tabletas").querySelectorAll("button[data-id]").forEach((b) => b.onclick = () => {
    const t = TABLETAS.find((x) => x.id === b.dataset.id);
    const l = pedido.find((x) => x.clave === t.id);
    if (Number(b.dataset.d) > 0) sumar({ clave: t.id, nombre: t.nombre, detalle: t.nota, cant: 1, precio: t.precio });
    else if (l) { l.cant--; if (!l.cant) pedido.splice(pedido.indexOf(l), 1); renderPedido(); }
  });
}

function renderEmpresas() {
  const n = Number($("empCant").value);
  const tramo = [...ESCALA].reverse().find((e) => n >= e.desde);
  const unit = Math.round((TAMANOS.find((t) => t.n === 9) || TAMANOS[0]).precio * (1 - tramo.off / 100));
  $("empNum").textContent = n;
  $("escala").innerHTML = ESCALA.map((e) => `<span class="${e === tramo ? "on" : ""}">${e.desde}+ · ${e.off ? e.off + "% menos" : "precio de lista"}</span>`).join("");
  $("empPrecio").textContent = `Caja de 9 a ${money(unit)} cada una · unos ${money(unit * n)} en total, a confirmar.`;
  $("empSumar").textContent = `Pedir presupuesto de ${n} cajas`;
}
$("empCant").oninput = renderEmpresas;
$("empSumar").onclick = () => {
  const n = Number($("empCant").value);
  sumar({ clave: "emp", nombre: `Presupuesto: ${n} regalos para empresa`, detalle: "cajas de 9 o chocolatines con el nombre de la empresa", cant: 1, precio: 0, reemplaza: true });
  toast("Lo sumamos al pedido como consulta.");
};

function sumar(l) {
  const ya = pedido.find((x) => x.clave === l.clave);
  if (ya && l.reemplaza) Object.assign(ya, l);
  else if (ya) ya.cant += l.cant;
  else pedido.push({ ...l });
  renderPedido(true);
}

function renderPedido(salto) {
  const total = pedido.reduce((a, l) => a + l.precio * l.cant, 0);
  const cant = pedido.reduce((a, l) => a + l.cant, 0);
  const barra = $("barra");
  barra.classList.toggle("on", cant > 0);
  if (salto && cant) { PL.saltar(barra); }
  $("barraCant").textContent = cant;
  if (total) PL.contar($("barraTotal"), total); else { $("barraTotal").textContent = "A cotizar"; $("barraTotal")._n = 0; }
  $("barraDet").textContent = cant === 1 ? "1 cosa en tu pedido" : `${cant} cosas en tu pedido`;
  $("total").textContent = total ? money(total) : "a confirmar";
  $("lineas").innerHTML = pedido.map((l, i) => `<div class="linea-ped"><div>${l.cant} × ${esc(l.nombre)}<small>${esc(l.detalle)}</small></div><span>${l.precio ? money(l.precio * l.cant) : ""}</span><button class="sacar" aria-label="Sacar ${esc(l.nombre)}" data-i="${i}">✕</button></div>`).join("");
  $("lineas").querySelectorAll("button").forEach((b) => b.onclick = () => { pedido.splice(Number(b.dataset.i), 1); renderPedido(); if (!pedido.length) cerrarHoja("fondo"); });
  renderTabletas();
}

$("barra").onclick = () => abrirHoja("fondo");
$("entrega").querySelectorAll(".pildora").forEach((b) => b.onclick = () => { entrega = b.textContent; $("entrega").querySelectorAll(".pildora").forEach((x) => x.classList.toggle("on", x === b)); renderHoras(); });

let hoy = new Date(); hoy.setHours(0, 0, 0, 0);
// días para pedir: con la anticipación de Mi tienda, los que abre (los días que no abre se marcan en su Mi tienda)
function renderDias() {
  const d = new Date(hoy); d.setDate(d.getDate() + Math.max(1, Number.isInteger(INFO.anticipacion) ? INFO.anticipacion : T.anticipacion));
  const out = PL.proximosDias(HORARIO, d, 12);
  if (!out.some((x) => iso(x) === diaSel)) diaSel = null;
  $("dias").innerHTML = out.map((x) => `<button class="dia" data-f="${iso(x)}"><small>${corto(x, "weekday")}</small><b>${x.getDate()}</b><small>${corto(x, "month")}</small></button>`).join("");
  $("dias").querySelectorAll(".dia").forEach((b) => b.onclick = () => {
    diaSel = b.dataset.f; $("dias").querySelectorAll(".dia").forEach((x) => x.classList.toggle("on", x === b));
    horaSel = null; renderHoras();
    $("diaNota").textContent = diaSel > FIESTA.hasta && diaSel <= "2026-12-24" ? `Para ${FIESTA.nombre} los pedidos cierran el ${desdeIso(FIESTA.hasta).getDate()}: te confirman si llegan.` : "";
  });
}

/* Vuelve a mirar el reloj: si el día elegido ya no se puede, lo saca y devuelve true. */
function actualizarHora() {
  const antes = diaSel;
  hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  renderDias();
  $("dias").querySelectorAll(".dia").forEach((x) => x.classList.toggle("on", x.dataset.f === diaSel));
  if (antes && !diaSel) { horaSel = null; $("diaNota").textContent = ""; }
  renderHoras(); renderEstado();
  return !!antes && !diaSel;
}

/* hora: para retiro, en horas enteras del horario de ese día; para envío, mañana o tarde */
function renderHoras() {
  $("horaCampo").hidden = !diaSel;
  if (!diaSel) return;
  const envio = entrega !== "Retiro";
  const opciones = envio ? ["De mañana", "De tarde"] : PL.turnos(HORARIO, desdeIso(diaSel), new Date(), 0).filter((t) => t.endsWith(":00"));
  if (!opciones.includes(horaSel)) horaSel = null;
  $("horaEtq").textContent = envio ? "¿En qué horario te lo llevamos?" : `¿A qué hora pasás el ${fechaLarga(diaSel)}?`;
  PL.horas($("horas"), opciones, horaSel, (h) => { horaSel = h; renderHoras(); });
}

function renderEstado() {
  $("chipHorario").textContent = PL.textoHorario(HORARIO.semana);
  PL.aviso(INFO);
  const dias = Math.round((desdeIso(FIESTA.hasta) - hoy) / 864e5);
  $("estado").innerHTML = dias < 0 ? `Tomando pedidos` : dias === 0 ? `<b>!</b>Hoy cierran los pedidos de ${FIESTA.nombre}` : `<b>${dias}</b>${dias === 1 ? "día" : "días"} para pedir para ${FIESTA.nombre}`;
}

$("enviar").onclick = () => {
  if (!pedido.length) return toast("Sumá algo al pedido primero.");
  if (PL.vistaPrevia) return toast("Es la vista previa: desde acá no se manda.");
  if (actualizarHora()) { PL.llevarA($("dias")); return toast("Para ese día ya no llegamos. Elegí otro."); }
  if (!diaSel) { PL.llevarA($("dias")); return toast("Elegí para qué día."); }
  if (!horaSel) { PL.llevarA($("horas")); return toast(entrega === "Retiro" ? "Elegí a qué hora pasás." : "Elegí el horario del envío."); }
  const nombre = $("nombre").value.trim();
  if (!nombre) { $("nombre").focus(); return toast("Poné tu nombre."); }
  const f = fechaLarga(diaSel);
  const lineas = ["Hola! Quiero hacer este pedido:", ""];
  pedido.forEach((l) => lineas.push(`- ${l.cant} × ${l.nombre}${l.detalle ? ` (${l.detalle})` : ""}${l.precio ? ` — ${money(l.precio * l.cant)}` : ""}`));
  const total = pedido.reduce((a, l) => a + l.precio * l.cant, 0);
  if (total) lineas.push("", `Total aprox.: ${money(total)}`);
  const cuando = entrega === "Retiro" ? `a las ${horaSel}` : horaSel.toLowerCase();
  lineas.push("", `Nombre: ${nombre}`, `${entrega} para el ${f}, ${cuando}`, "", "¿Me confirman?");
  PL.guardarPedido({
    cliente: nombre, telefono: "", retiro_fecha: diaSel, retiro: `${entrega === "Retiro" ? "" : "Envío: "}${f}, ${cuando}`,
    items: pedido.map((l) => ({ cantidad: String(l.cant), nombre: l.nombre, opciones: l.detalle || "" })), total, nota: ""
  });
  const numero = INFO.whatsapp || T.whatsapp, texto = lineas.join("\n");
  PL.whatsApp(numero, texto);
  PL.cerrarPedido({ numero, texto, cuando: `el ${f}`, vaciar() { pedido.length = 0; cerrarHoja("fondo"); renderPedido(); } });
};

PL.pestanas(".tab");
PL.alVolver(() => { if (INFO) actualizarHora(); });

PL.cargar().then((pub) => {
  if (!pub) return toast("No pudimos cargar los productos. Probá de nuevo en un rato.");
  aplicarPanel(pub);
  if (!TAMANOS.length) return toast("Falta cargar las cajas en Mi tienda.");
  tam = TAMANOS.find((t) => t.n === 9) || TAMANOS[0]; caja = Array(tam.n).fill(null);
  renderVersiones(); renderTamanos(); renderSabores(); renderCaja(); renderEmpresas(); renderPedido(); renderDias(); renderHoras(); renderEstado();
});
