/* República: su forma propia de pedir (menú por día y comanda). Datos, fechas, WhatsApp y avisos los resuelve motor/base.js. */
const { T, $, esc, money, iso, desdeIso, fechaLarga, toast, abrirHoja, cerrarHoja } = PL;
const NOMBRE = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const LARGO = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
/* Los productos salen de Mi tienda, por categoría: "Menú del martes", "Empanadas", "Cafés"; el resto va a pastelería.
   Solo los cafés que llevan leche preguntan cuál. */
const CON_LECHE = ["cor", "flat"];
const LECHES = ["Leche entera", "Descremada", "De almendras"];
const NRO = String(100 + Math.floor(Math.random() * 900));

let ahora = new Date();
let HOY = iso(ahora);
let INFO, HORARIO, MENU, SIEMPRE, DULCES, CAFES;
let diaSel = null; // día en que pasa a buscar (una comanda es para un solo día)
let horaSel = null;
const cant = {}; // clave -> { item, n, extra }

const ico = (it) => it.foto ? `<span class="ico" aria-hidden="true"><img src="${esc(it.foto)}" alt="" /></span>` : "";

// Lo que ya no se puede encargar (la rosca de Navidad en enero) no ocupa lugar en la web.
const vigente = (p) => !(p.encargo_hasta && p.encargo_hasta < iso(new Date()));

/* Lo publicado en Mi tienda: productos, horario y aviso. */
function aplicarPanel({ info, productos }) {
  INFO = info;
  HORARIO = PL.horario(INFO);
  const todos = productos.filter(vigente).map((p) => ({ id: p.id, n: p.nombre, d: p.descripcion_corta || "", p: Number(p.precio) || 0, antes: Number(p.precio_anterior) > Number(p.precio) ? Number(p.precio_anterior) : 0, foto: p.imagen_url || "", cat: p.categoria || "", leche: CON_LECHE.includes(p.id) }));
  const de = (re) => todos.filter((x) => re.test(x.cat));
  // el id de un plato del menú empieza con el número de su día ("2:a"): así se sabe cuáles sacar al cambiar de día
  MENU = LARGO.map((dia, d) => de(new RegExp(`men[uú].*${dia}`, "i")).map((x) => ({ ...x, id: x.id.startsWith(`${d}:`) ? x.id : `${d}:${x.id}` })));
  SIEMPRE = de(/empanada/i);
  CAFES = de(/caf[eé]/i);
  DULCES = todos.filter((x) => !/men[uú]|empanada|caf[eé]/i.test(x.cat));
  PL.historia(INFO);
  PL.ofertas(INFO, todos.filter((x) => x.antes && !/men[uú]/i.test(x.cat)).map((x) => ({ id: x.id, nombre: x.n, foto: x.foto, antes: x.antes, ahora: x.p })),
    (id) => document.querySelector(`main [data-plato="${CSS.escape(id)}"]`).scrollIntoView({ behavior: "smooth", block: "center" }));
}

/* Días para pasar a buscar: hoy si quedan horarios, y los próximos que abre. */
function diasRetiro() {
  return PL.proximosDias(HORARIO, ahora, 9).filter((d) => iso(d) !== HOY || PL.turnos(HORARIO, d, ahora, 40).length).slice(0, 8);
}
const esMenu = (k) => /^\d:/.test(k);

function renderEstado() {
  const e = $("estado"), h = HORARIO.horasDe(ahora), min = ahora.getHours() * 60 + ahora.getMinutes();
  const hh = (m) => `${Math.floor(m / 60)}${m % 60 ? ":30" : ""}`;
  e.classList.remove("cerrado");
  if (h && min >= h[0] && min < h[1]) e.textContent = `Abierto · hasta las ${hh(h[1])}`;
  else {
    const prox = h && min < h[0] ? ahora : PL.proximosDias(HORARIO, new Date(ahora.getTime() + 864e5), 1)[0];
    const ph = prox && HORARIO.horasDe(prox);
    const cuando = !prox ? "" : iso(prox) === HOY ? "hoy" : iso(prox) === iso(new Date(ahora.getTime() + 864e5)) ? "mañana" : `el ${LARGO[prox.getDay()]}`;
    e.textContent = prox ? `Cerrado · abre ${cuando} a las ${hh(ph[0])}` : "Cerrado";
    e.classList.add("cerrado");
  }
  $("chipHorario").textContent = PL.textoHorario(HORARIO.semana);
  $("pieHorario").textContent = PL.textoHorario(HORARIO.semana);
  PL.aviso(INFO);
}

function chipsDias(cont) {
  const dias = diasRetiro();
  if (!dias.some((d) => iso(d) === diaSel)) diaSel = dias.length ? iso(dias[0]) : null;
  cont.innerHTML = dias.map((d) => { const f = iso(d); return `<button class="dia ${f === diaSel ? "on" : ""} ${f === HOY ? "hoy" : ""}" data-f="${f}"><b>${NOMBRE[d.getDay()]}</b><small>${d.getDate()}/${d.getMonth() + 1}</small></button>`; }).join("");
  cont.querySelectorAll(".dia").forEach((b) => b.onclick = () => cambiarDia(b.dataset.f));
}

/* Vuelve a mirar el reloj. Si el día elegido ya no se puede, pasa al próximo (sin los platos del menú de aquel día) y devuelve true. */
function actualizarHora() {
  ahora = new Date(); HOY = iso(ahora);
  const dias = diasRetiro().map(iso), cambio = !!diaSel && !dias.includes(diaSel);
  if (cambio) { Object.keys(cant).filter(esMenu).forEach((k) => delete cant[k]); diaSel = dias[0] || null; horaSel = null; }
  renderEstado(); renderTodo();
  return cambio;
}

/* Cambiar el día: lo de siempre (empanadas, pastelería, café) se queda; los platos del menú de otro día se sacan. */
function cambiarDia(f) {
  if (f === diaSel) return;
  const otros = Object.keys(cant).filter(esMenu).map((k) => cant[k].item.n);
  Object.keys(cant).filter(esMenu).forEach((k) => delete cant[k]);
  diaSel = f; horaSel = null;
  renderTodo();
  if (otros.length) toast(`Sacamos ${otros.join(" y ")}: ${otros.length === 1 ? "es" : "son"} del menú de otro día.`);
}

const cantClave = (pref) => Object.keys(cant).filter((k) => k === pref || k.startsWith(pref + "|")).reduce((a, k) => a + cant[k].n, 0);
function filaPlato(it, clave) {
  const n = it.leche ? cantClave(clave) : (cant[clave] || {}).n || 0;
  const ctl = n && !it.leche
    ? `<div class="paso"><button aria-label="Uno menos de ${esc(it.n)}" data-k="${esc(clave)}" data-d="-1">−</button><output>${n}</output><button aria-label="Uno más de ${esc(it.n)}" data-k="${esc(clave)}" data-d="1">+</button></div>`
    : `<button class="btn comprar" aria-label="Sumar ${esc(it.n)}, ${money(it.p)}" data-k="${esc(clave)}" data-d="1"><span>${n ? `Otro (${n})` : "Sumar"}</span><span class="pill">${it.antes ? `<del>${money(it.antes)}</del> ` : ""}${money(it.p)}</span></button>`;
  return `<article class="plato${it.antes ? " en-oferta" : ""}" data-plato="${esc(it.id)}">${ico(it)}<div class="plato-txt"><h3>${esc(it.n)}</h3><p>${esc(it.d)}</p>${ctl}</div></article>`;
}

function cambiar(k, it, d, extra) {
  const c = cant[k] || (cant[k] = { item: it, n: 0, extra: extra || "" });
  c.n = Math.max(0, c.n + d);
  if (!c.n) delete cant[k];
  renderTodo(d > 0);
}
function enlazar(cont, items) {
  cont.querySelectorAll("button[data-k]").forEach((b) => b.onclick = () => {
    const k = b.dataset.k, it = items.find((x) => x.id === k);
    if (it.leche) return abrirLeche(it);
    cambiar(k, it, Number(b.dataset.d));
  });
}

function renderMenu() {
  if (!diaSel) { $("menuDia").innerHTML = `<div class="cerrado-dia">Por ahora no hay días para pedir. Escribinos.</div>`; return; }
  const d = desdeIso(diaSel).getDay();
  const items = MENU[d] || [];
  $("menuDia").innerHTML = (diaSel !== HOY ? `<div class="cerrado-dia">Menú del ${LARGO[d]} ${desdeIso(diaSel).getDate()}: lo pedís hoy y lo pasás a buscar ese día.</div>` : "")
    + (items.map((it) => filaPlato(it, it.id)).join("") || `<div class="cerrado-dia">Ese día no hay menú del día. Podés pedir lo de siempre.</div>`);
  enlazar($("menuDia"), items);
}
function renderFijos() {
  $("siempre").innerHTML = SIEMPRE.map((it) => filaPlato(it, it.id)).join(""); enlazar($("siempre"), SIEMPRE);
  $("pasteleria").innerHTML = DULCES.map((it) => filaPlato(it, it.id)).join(""); enlazar($("pasteleria"), DULCES);
  $("cafes").innerHTML = CAFES.map((it) => filaPlato(it, it.id)).join(""); enlazar($("cafes"), CAFES);
}

/* hoja de la leche: solo para cafés con leche */
let lecheCafe = null, lecheSel = LECHES[0];
function abrirLeche(it) {
  lecheCafe = it; lecheSel = LECHES[0];
  $("lecheTitulo").textContent = `${it.n} · ${money(it.p)}`;
  const pintar = () => {
    $("leches").innerHTML = LECHES.map((l) => `<button class="opcion ${l === lecheSel ? "on" : ""}"><i class="radio"></i>${esc(l)}</button>`).join("");
    $("leches").querySelectorAll(".opcion").forEach((b) => b.onclick = () => { lecheSel = b.textContent; pintar(); });
  };
  pintar(); abrirHoja("fondoLeche");
}
$("lecheSumar").onclick = () => { cambiar(`${lecheCafe.id}|${lecheSel}`, lecheCafe, 1, lecheSel.toLowerCase()); cerrarHoja("fondoLeche"); toast(`${lecheCafe.n} sumado.`); };

function renderHoras() {
  if (!diaSel) return;
  $("retiroSub").textContent = `· ${diaSel === HOY ? "hoy" : fechaLarga(diaSel)}`;
  const slots = PL.turnos(HORARIO, desdeIso(diaSel), ahora, 40); // 40 min para preparar
  if (!slots.includes(horaSel)) horaSel = null;
  PL.horas($("horas"), slots, horaSel, (h) => { horaSel = h; renderHoras(); renderComanda(); });
}

const textoFila = (c) => `${c.n} x ${c.item.n}${c.extra ? ` (${c.extra})` : ""}`;
function renderComanda() {
  const claves = Object.keys(cant), filas = Object.values(cant);
  const total = filas.reduce((a, c) => a + c.item.p * c.n, 0);
  const n = filas.reduce((a, c) => a + c.n, 0);
  const f = diaSel ? desdeIso(diaSel) : ahora;
  $("comanda").innerHTML = `<div class="comanda-head"><strong>REPÚBLICA</strong>COMANDA Nº ${NRO}<br />${f.toLocaleDateString("es-UY", { weekday: "short", day: "2-digit", month: "2-digit" }).toUpperCase()} · RETIRA ${horaSel || "--:--"}</div>
    ${claves.map((k) => `<div class="comanda-row"><span>${esc(textoFila(cant[k]))}</span><span>${money(cant[k].item.p * cant[k].n)}</span><button aria-label="Uno menos de ${esc(cant[k].item.n)}" data-k="${k}">−</button></div>`).join("")}<div class="comanda-sep"></div><div class="comanda-total"><span>TOTAL</span><span>${money(total)}</span></div>`;
  $("comanda").querySelectorAll("button[data-k]").forEach((b) => b.onclick = () => {
    const c = cant[b.dataset.k]; c.n--; if (!c.n) delete cant[b.dataset.k];
    renderTodo(); if (!Object.keys(cant).length) cerrarHoja("fondoCom");
  });
  const barra = $("barra");
  barra.classList.toggle("on", n > 0);
  $("barraCant").textContent = n;
  PL.contar($("barraTotal"), total);
  $("barraDet").textContent = diaSel ? `Para ${diaSel === HOY ? "hoy" : `el ${LARGO[f.getDay()]} ${f.getDate()}`}${horaSel ? ` a las ${horaSel}` : ""}` : "";
}

function renderTodo(salto) {
  chipsDias($("dias")); chipsDias($("diasHoja"));
  renderMenu(); renderFijos(); renderHoras(); renderComanda();
  if (salto) { const b = $("barra"); b.classList.remove("salta"); void b.offsetWidth; b.classList.add("salta"); }
}

$("barra").onclick = () => abrirHoja("fondoCom");

$("enviar").onclick = () => {
  if (PL.vistaPrevia) return toast("Es la vista previa: desde acá no se manda.");
  if (Object.keys(cant).length && actualizarHora()) return toast(diaSel ? `Ese día ya pasó: tu comanda quedó para el ${fechaLarga(diaSel)}. Revisala y elegí la hora.` : "Por ahora no hay días para pasar a buscar.");
  const filas = Object.values(cant);
  if (!filas.length) return toast("Sumá algo a la comanda.");
  if (!horaSel) { PL.llevarA($("retiro")); return toast("Elegí a qué hora pasás."); }
  const nombre = $("nombre").value.trim();
  if (!nombre) { $("nombre").focus(); return toast("¿A nombre de quién?"); }
  const cuando = diaSel === HOY ? `hoy, ${fechaLarga(diaSel)}` : fechaLarga(diaSel);
  const l = ["Hola República! Quiero pedir para llevar:", ""];
  filas.forEach((c) => l.push(`- ${textoFila(c)} — ${money(c.item.p * c.n)}`));
  const total = filas.reduce((a, c) => a + c.item.p * c.n, 0);
  l.push("", `Total aprox.: ${money(total)}`, `Retiro: ${cuando} a las ${horaSel}`, `A nombre de: ${nombre}`);
  const o = $("obs").value.trim(); if (o) l.push(`Nota: ${o}`);
  PL.guardarPedido({
    cliente: nombre, telefono: "", retiro_fecha: diaSel, retiro: `${diaSel === HOY ? "hoy" : fechaLarga(diaSel)} a las ${horaSel}`,
    items: filas.map((c) => ({ cantidad: String(c.n), nombre: c.item.n, opciones: c.extra || "" })), total, nota: o
  });
  const numero = INFO.whatsapp || T.whatsapp, texto = l.join("\n");
  PL.whatsApp(numero, texto);
  PL.cerrarPedido({ numero, texto, cuando: diaSel === HOY ? "hoy" : `el ${fechaLarga(diaSel)}`, vaciar() { Object.keys(cant).forEach((k) => delete cant[k]); $("obs").value = ""; cerrarHoja("fondoCom"); renderTodo(); } });
};

PL.pestanas(".tab");
PL.alVolver(() => { if (INFO) actualizarHora(); });

PL.cargar().then((pub) => {
  if (!pub) return toast("No pudimos cargar los productos. Probá de nuevo en un rato."); aplicarPanel(pub); renderEstado(); renderTodo(); });
