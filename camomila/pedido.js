/* Camomila: su forma propia de pedir (vitrina de hoy y encargos). Datos, fechas, WhatsApp y avisos los resuelve motor/base.js. */
const { T, $, esc, money, iso, desdeIso, fechaLarga, corto, toast, abrirHoja, cerrarHoja } = PL;
/* Los productos salen de Mi tienda: los de la categoría "Vitrina…" van a la vitrina ("cuántos quedan" = las que hay hoy), el resto es por encargo.
   Acá va lo que cada encargo necesita preguntar: tamanos = para cuántos; cartel = texto arriba; idea = contar el diseño; caja = se pide por cantidad. */
const ENCARGO_PIDE = {
  tcarrot: { tamanos: [{ p: 8, x: 1 }, { p: 12, x: 1.45 }, { p: 20, x: 2.3 }], cartel: true },
  trosca: { tamanos: [{ p: 8, x: 1 }, { p: 12, x: 1.4 }] },
  tpers: { tamanos: [{ p: 12, x: 1 }, { p: 20, x: 1.6 }, { p: 30, x: 2.3 }], idea: true },
  tindis: { caja: true }
};

let ahora = new Date();
let HOY = iso(ahora);
let INFO, VITRINA, TORTAS, HORARIO;
const reservas = {}; // id -> cantidad (todas para el mismo día: diaVitrina)
const encargos = []; // { nombre, detalle, precio, fecha }
let horaSel = null, diaVitrina = null;

// Lo que ya no se puede encargar (la rosca de Navidad en enero) no ocupa lugar en la web.
const vigente = (p) => !(p.encargo_hasta && p.encargo_hasta < iso(new Date()));

/* Lo publicado en Mi tienda: productos, horario y aviso. */
function aplicarPanel({ info, productos }) {
  INFO = info;
  HORARIO = PL.horario(INFO);
  const ficha = (p) => ({ id: p.id, nombre: p.nombre, nota: p.descripcion_corta || "", texto: p.descripcion_larga || "", precio: Number(p.precio) || 0, antes: Number(p.precio_anterior) > Number(p.precio) ? Number(p.precio_anterior) : 0, foto: p.imagen_url || "" });
  productos = productos.filter(vigente);
  const vitrina = (p) => /vitrina/i.test(p.categoria || "");
  VITRINA = productos.filter(vitrina).map((p) => ({ ...ficha(p), hay: p.stock != null ? Number(p.stock) : 6 }));
  TORTAS = productos.filter((p) => !vitrina(p)).map((p) => ({ ...ficha(p), ...ENCARGO_PIDE[p.id] }));
  PL.historia(INFO);
  PL.ofertas(INFO, [...VITRINA, ...TORTAS].filter((p) => p.antes).map((p) => ({ ...p, ahora: p.precio })), (id) => {
    const t = TORTAS.find((x) => x.id === id);
    if (t) return abrirOpciones(t);
    PL.$("estante").querySelector(`[data-pieza="${CSS.escape(id)}"]`).scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  });
}

// sin foto en Mi tienda, la ficha queda solo con texto
const foto = (p) => p.foto ? `<div class="foto"><img src="${esc(p.foto)}" alt="" /></div>` : "";

const redondo = (n) => Math.round(n / 10) * 10;
const chipDia = (d, extra) => `<button class="dia" data-f="${iso(d)}"><small>${iso(d) === HOY ? "hoy" : corto(d, "weekday")}</small><b>${d.getDate()}</b><small>${extra || corto(d, "month")}</small></button>`;
const turnosDe = (f) => PL.turnos(HORARIO, desdeIso(f), ahora, 30);
const esHoy = () => diaVitrina === HOY;

function renderEstado() {
  const e = $("estado"), h = HORARIO.horasDe(ahora), min = ahora.getHours() * 60 + ahora.getMinutes();
  const hh = (m) => `${Math.floor(m / 60)}${m % 60 ? ":30" : ""}`;
  e.classList.remove("cerrado");
  if (!h) { e.textContent = "Hoy cerrado"; e.classList.add("cerrado"); }
  else if (min < h[0]) { e.textContent = `Abre hoy a las ${hh(h[0])}`; e.classList.add("cerrado"); }
  else if (min >= h[1]) { e.textContent = "Ya cerró por hoy"; e.classList.add("cerrado"); }
  else e.textContent = `Abierto · hasta las ${hh(h[1])}`;
  const txt = PL.textoHorario(HORARIO.semana);
  $("chipHorario").textContent = txt;
  $("infoHorario").textContent = `Brito del Pino 1057 esquina Libertad. ${txt}.`;
  PL.aviso(INFO);
}

/* Vitrina: hoy (si todavía hay turnos) o cualquier otro día que abran. */
function diasVitrina() {
  const dias = PL.proximosDias(HORARIO, ahora, 8).filter((d) => iso(d) !== HOY || turnosDe(HOY).length);
  return dias.slice(0, 7);
}
function renderDiasVitrina() {
  const dias = diasVitrina();
  if (!dias.some((d) => iso(d) === diaVitrina)) diaVitrina = dias.length ? iso(dias[0]) : null;
  $("diasVitrina").innerHTML = dias.map((d) => chipDia(d)).join("");
  $("diasVitrina").querySelectorAll(".dia").forEach((b) => {
    b.classList.toggle("on", b.dataset.f === diaVitrina);
    b.onclick = () => {
      if (b.dataset.f === diaVitrina) return;
      const habia = Object.keys(reservas).length;
      diaVitrina = b.dataset.f; horaSel = null;
      if (esHoy()) VITRINA.forEach((v) => { if ((reservas[v.id] || 0) > v.hay) reservas[v.id] = v.hay; if (!reservas[v.id]) delete reservas[v.id]; });
      renderDiasVitrina(); renderVitrina(); renderHoras(); renderPedido();
      if (habia) toast(`Tu reserva de la vitrina pasó al ${fechaLarga(diaVitrina)}.`);
    };
  });
}

function renderVitrina() {
  const hoy = esHoy();
  $("estante").innerHTML = VITRINA.map((v) => {
    const r = reservas[v.id] || 0, quedan = hoy ? v.hay - r : 99;
    const control = r
      ? `<div class="paso"><button aria-label="Una menos de ${esc(v.nombre)}" data-id="${esc(v.id)}" data-d="-1">−</button><output>${r}</output><button aria-label="Una más de ${esc(v.nombre)}" data-id="${esc(v.id)}" data-d="1" ${quedan > 0 && r < 30 ? "" : "disabled"}>+</button></div>`
      : `<button class="btn comprar" aria-label="Reservar ${esc(v.nombre)}, ${money(v.precio)}" data-id="${esc(v.id)}" data-d="1" ${quedan > 0 && diaVitrina ? "" : "disabled"}><span>Reservar</span><span class="pill">${v.antes ? `<del>${money(v.antes)}</del> ` : ""}${money(v.precio)}</span></button>`;
    const stock = hoy
      ? `<div class="quedan" aria-hidden="true">${Array.from({ length: Math.min(v.hay, 12) }, (_, i) => `<i class="${i >= quedan ? "ya" : ""}"></i>`).join("")}</div>
      <span class="quedan-txt ${quedan <= 2 ? "pocas" : ""}">${v.hay === 0 ? "Hoy no hay" : quedan === 0 ? "Reservaste las últimas" : quedan === 1 ? "Queda 1" : `Quedan ${quedan}`}</span>`
      : `<span class="quedan-txt" style="margin-top:8px">Se hace para ese día</span>`;
    return `<div class="pieza${v.antes ? " en-oferta" : ""}" data-pieza="${esc(v.id)}">${foto(v)}<strong>${esc(v.nombre)}</strong><p>${esc(v.texto || v.nota)}</p>${stock}<div class="pie">${control}</div></div>`;
  }).join("") || `<p class="sub">Hoy no hay nada en la vitrina.</p>`;
  $("estante").querySelectorAll("button").forEach((b) => b.onclick = () => {
    const id = b.dataset.id; reservas[id] = Math.max(0, (reservas[id] || 0) + Number(b.dataset.d));
    if (!reservas[id]) delete reservas[id];
    const x = $("estante").scrollLeft; renderVitrina(); $("estante").scrollLeft = x; renderPedido(true);
  });
  $("mostrador").innerHTML = !diaVitrina
    ? `Por ahora no hay días para reservar. <b>Escribinos por WhatsApp.</b>`
    : hoy ? `Reservás acá y lo retirás <b>hoy</b>. Las barritas muestran cuántas quedan.`
    : `Reservás para el <b>${esc(fechaLarga(diaVitrina))}</b> y lo hacemos para ese día.`;
}

function renderTortas() {
  $("tortas").innerHTML = TORTAS.map((t) => `<article class="encargo${t.antes ? " en-oferta" : ""}">
    ${foto(t)}<div class="encargo-txt"><h3>${esc(t.nombre)}</h3><p>${esc(t.texto || t.nota)}</p>
    ${t.tamanos ? `<div class="precios">${t.tamanos.map((z, i) => { const n = redondo(t.precio * z.x); return `<button type="button" data-id="${esc(t.id)}" data-i="${i}"><span>Para ${z.p}<small>${money(Math.round(n / z.p))} la porción</small></span><span class="precio-op">${t.antes && !i ? `<del>${money(t.antes)}</del> ` : ""}<b>${money(n)}</b></span></button>`; }).join("")}</div>` : ""}
    <button type="button" class="btn comprar" data-id="${esc(t.id)}"><span>Encargar</span><span class="pill">${t.tamanos ? "Desde " : ""}${money(t.precio)}</span></button></div></article>`).join("");
  $("tortas").querySelectorAll("button").forEach((b) => b.onclick = () => abrirOpciones(TORTAS.find((t) => t.id === b.dataset.id), Number(b.dataset.i) || 0));
}

const anticipacion = () => Number.isInteger(INFO.anticipacion) ? INFO.anticipacion : T.anticipacion;
const primerEncargo = () => { const d = new Date(ahora); d.setDate(d.getDate() + anticipacion()); return d; };
/* Vuelve a mirar el reloj. Saca los encargos cuyo día ya no se puede y devuelve sus nombres. */
function actualizarHora() {
  ahora = new Date(); HOY = iso(ahora);
  const sirve = (e) => e.fecha >= iso(primerEncargo()) && HORARIO.horasDe(desdeIso(e.fecha));
  const fuera = encargos.filter((e) => !sirve(e));
  fuera.forEach((e) => encargos.splice(encargos.indexOf(e), 1));
  const antes = diaVitrina;
  renderEstado(); renderDiasVitrina();
  if (diaVitrina !== antes) horaSel = null;
  if (esHoy()) VITRINA.forEach((v) => { if ((reservas[v.id] || 0) > v.hay) reservas[v.id] = v.hay; if (!reservas[v.id]) delete reservas[v.id]; });
  renderVitrina(); renderHoras(); renderPedido();
  return fuera.map((e) => e.nombre);
}

/* hoja de opciones de un encargo: solo muestra lo que ese producto necesita */
let opc = null;
function abrirOpciones(t, i0 = 0) {
  opc = { t, tam: t.tamanos ? t.tamanos[i0] : null, cant: 1, fecha: null };
  $("opcTitulo").textContent = t.nombre;
  ahora = new Date();
  const dias = PL.proximosDias(HORARIO, primerEncargo(), 12);
  $("opcCuerpo").innerHTML = `${t.foto ? `<div class="hoja-foto"><img src="${esc(t.foto)}" alt="" /></div>` : ""}${t.texto || t.nota ? `<p class="cuento">${esc(t.texto || t.nota)}</p>` : ""}
    ${t.tamanos ? `<div class="etq">¿Para cuántos?</div><div class="opciones" id="oTam">${t.tamanos.map((z, i) => `<button class="opcion ${i === i0 ? "on" : ""}" data-i="${i}"><i class="radio"></i><span>${z.p} porciones</span><em>${money(redondo(t.precio * z.x))}</em></button>`).join("")}</div>` : ""}
    ${t.caja ? `<div class="etq">¿Cuántas cajas?</div><div class="cantidad"><button id="oMenos" aria-label="Una caja menos" disabled>−</button><output id="oCant">1</output><button id="oMas" aria-label="Una caja más">+</button></div>` : ""}
    <div class="etq">¿Qué día lo retirás? <small>· con ${anticipacion()} días de anticipación</small></div>
    <div class="dias" id="oDias">${dias.map((d) => chipDia(d)).join("")}</div>
    ${t.cartel ? `<div class="etq"><label for="oCartel">Cartelito arriba <small>· opcional</small></label></div><input type="text" id="oCartel" maxlength="40" placeholder="Feliz cumple, Sofi" />` : ""}
    ${t.idea ? `<div class="etq"><label for="oIdea">Contanos la idea <small>· colores, tema, nombre</small></label></div><textarea id="oIdea" maxlength="240" placeholder="Unicornio en tonos rosa, que diga Martina 6"></textarea>` : ""}`;
  const c = $("opcCuerpo");
  c.querySelectorAll("#oTam .opcion").forEach((b) => b.onclick = () => { opc.tam = t.tamanos[Number(b.dataset.i)]; c.querySelectorAll("#oTam .opcion").forEach((x) => x.classList.toggle("on", x === b)); precioOpc(); });
  if (t.caja) {
    const set = (n) => { opc.cant = Math.max(1, Math.min(10, n)); $("oCant").textContent = opc.cant; $("oMenos").disabled = opc.cant === 1; $("oMas").disabled = opc.cant === 10; precioOpc(); };
    $("oMenos").onclick = () => set(opc.cant - 1); $("oMas").onclick = () => set(opc.cant + 1);
  }
  c.querySelectorAll(".dia").forEach((b) => b.onclick = () => { opc.fecha = b.dataset.f; c.querySelectorAll(".dia").forEach((x) => x.classList.toggle("on", x === b)); });
  precioOpc();
  abrirHoja("fondoOpc");
}
const precioActual = () => opc.t.caja ? opc.t.precio * opc.cant : redondo(opc.t.precio * (opc.tam ? opc.tam.x : 1));
function precioOpc() { $("opcSumar").innerHTML = `<span>Sumar al pedido${opc.tam ? `<small>Para ${opc.tam.p}</small>` : opc.cant > 1 ? `<small>${opc.cant} cajas</small>` : ""}</span><span class="pill">${money(precioActual())}</span>`; }
$("opcSumar").onclick = () => {
  if (!opc.fecha) { PL.llevarA($("oDias")); return toast("Elegí qué día lo retirás."); }
  const t = opc.t, extra = [];
  if (opc.tam) extra.push(`para ${opc.tam.p}`);
  const cartel = $("oCartel") && $("oCartel").value.trim(); if (cartel) extra.push(`cartel: "${cartel}"`);
  const idea = $("oIdea") && $("oIdea").value.trim(); if (idea) extra.push(`idea: ${idea}`);
  encargos.push({ nombre: t.caja ? `${opc.cant} × ${t.nombre}` : t.nombre, cant: t.caja ? opc.cant : 1, base: t.nombre, detalle: extra.join(" · "), precio: precioActual(), fecha: opc.fecha });
  cerrarHoja("fondoOpc"); renderPedido(true); renderHoras(); toast(`${t.nombre}: sumado al pedido.`);
};

function totalPedido() { return VITRINA.reduce((a, v) => a + (reservas[v.id] || 0) * v.precio, 0) + encargos.reduce((a, e) => a + e.precio, 0); }
function renderPedido(salto) {
  const nVit = Object.values(reservas).reduce((a, b) => a + b, 0);
  const n = nVit + encargos.length;
  const barra = $("barra");
  barra.classList.toggle("on", n > 0);
  if (salto && n) { PL.saltar(barra); }
  $("barraCant").textContent = n;
  PL.contar($("barraTotal"), totalPedido());
  $("barraDet").textContent = [nVit ? (esHoy() ? `${nVit} para hoy` : `${nVit} para el ${desdeIso(diaVitrina).getDate()}`) : "", encargos.length ? `${encargos.length} por encargo` : ""].filter(Boolean).join(" · ");
  let html = "";
  if (nVit) html += `<div class="grupo">De la vitrina · ${esHoy() ? "hoy" : esc(fechaLarga(diaVitrina))}</div>` + VITRINA.filter((v) => reservas[v.id]).map((v) => `<div class="linea"><div>${reservas[v.id]} × ${esc(v.nombre)}</div><span>${money(v.precio * reservas[v.id])}</span><button class="sacar" aria-label="Sacar ${esc(v.nombre)}" data-v="${esc(v.id)}">✕</button></div>`).join("");
  if (encargos.length) html += `<div class="grupo">Por encargo</div>` + encargos.map((e, i) => `<div class="linea"><div>${esc(e.nombre)}<small>${esc(fechaLarga(e.fecha))}${e.detalle ? ` · ${esc(e.detalle)}` : ""}</small></div><span>${money(e.precio)}</span><button class="sacar" aria-label="Sacar ${esc(e.nombre)}" data-e="${i}">✕</button></div>`).join("");
  $("lineas").innerHTML = html;
  $("total").textContent = money(totalPedido());
  $("lineas").querySelectorAll("button").forEach((b) => b.onclick = () => {
    if (b.dataset.v) delete reservas[b.dataset.v]; else encargos.splice(Number(b.dataset.e), 1);
    renderVitrina(); renderPedido(); renderHoras(); if (!Object.keys(reservas).length && !encargos.length) cerrarHoja("fondoPed");
  });
}

/* Hora de retiro: la de la vitrina si hay algo de la vitrina; si no, la de los encargos (si son todos el mismo día). */
function diaRetiro() {
  if (Object.keys(reservas).length) return diaVitrina;
  const f = [...new Set(encargos.map((e) => e.fecha))];
  return f.length === 1 ? f[0] : null;
}
function renderHoras() {
  const dia = diaRetiro();
  $("horaCampo").hidden = !dia;
  if (!dia) return;
  const opciones = turnosDe(dia);
  if (!opciones.includes(horaSel)) horaSel = null;
  $("horaEtq").textContent = `¿A qué hora pasás ${dia === HOY ? "hoy" : `el ${fechaLarga(dia)}`}?`;
  PL.horas($("horas"), opciones, horaSel, (h) => { horaSel = h; renderHoras(); });
}

$("barra").onclick = () => { renderHoras(); abrirHoja("fondoPed"); };

$("enviar").onclick = () => {
  if (PL.vistaPrevia) return toast("Es la vista previa: desde acá no se manda.");
  const diaAntes = diaRetiro(), fuera = actualizarHora();
  if (fuera.length) return toast(`${fuera.join(", ")}: para ese día ya no llegamos. Sumalo de nuevo con otro día.`);
  if (!Object.keys(reservas).length && !encargos.length) return toast("Sumá algo al pedido primero.");
  const dia = diaRetiro();
  if (Object.keys(reservas).length && !dia) return toast("Por ahora no hay días para retirar.");
  if (dia !== diaAntes) { PL.llevarA($("horaCampo")); return toast(`Tu pedido pasó al ${fechaLarga(dia)}. Elegí a qué hora pasás.`); }
  if (dia && !horaSel) { PL.llevarA($("horas")); return toast("Elegí a qué hora pasás."); }
  const nombre = $("nombre").value.trim();
  if (!nombre) { $("nombre").focus(); return toast("Poné tu nombre."); }
  const l = ["Hola Camomila! Quiero hacer este pedido:"];
  const vit = VITRINA.filter((v) => reservas[v.id]);
  const hora = (f) => (f === dia && horaSel ? ` a las ${horaSel}` : "");
  if (vit.length) {
    l.push("", `De la vitrina, para retirar ${diaVitrina === HOY ? "hoy" : `el ${fechaLarga(diaVitrina)}`}${hora(diaVitrina)}:`);
    vit.forEach((v) => l.push(`- ${reservas[v.id]} × ${v.nombre} — ${money(v.precio * reservas[v.id])}`));
  }
  if (encargos.length) {
    l.push("", "Por encargo:");
    encargos.forEach((e) => l.push(`- ${e.nombre}, el ${fechaLarga(e.fecha)}${hora(e.fecha)}${e.detalle ? ` (${e.detalle})` : ""} — ${money(e.precio)}`));
  }
  l.push("", `Total aprox.: ${money(totalPedido())}`, `Nombre: ${nombre}`, "", "¿Me confirman?");
  // Queda anotado en su Mi tienda, uno por cada día de retiro.
  const porDia = {};
  vit.forEach((v) => (porDia[diaVitrina] = porDia[diaVitrina] || []).push({ cantidad: String(reservas[v.id]), nombre: v.nombre, opciones: "", total: v.precio * reservas[v.id] }));
  encargos.forEach((e) => (porDia[e.fecha] = porDia[e.fecha] || []).push({ cantidad: String(e.cant), nombre: e.base, opciones: e.detalle, total: e.precio }));
  Object.entries(porDia).forEach(([f, items]) => PL.guardarPedido({
    cliente: nombre, telefono: "", retiro_fecha: f, retiro: (f === HOY ? "hoy" : fechaLarga(f)) + hora(f),
    items: items.map(({ cantidad, nombre: n, opciones }) => ({ cantidad, nombre: n, opciones })), total: items.reduce((a, x) => a + x.total, 0), nota: ""
  }));
  const numero = INFO.whatsapp || T.whatsapp, texto = l.join("\n"), dias = Object.keys(porDia).sort();
  PL.whatsApp(numero, texto);
  PL.cerrarPedido({ numero, texto, cuando: dias.map((f) => (f === HOY ? "hoy" : `el ${fechaLarga(f)}`)).join(" y "), vaciar() {
    Object.keys(reservas).forEach((k) => delete reservas[k]); encargos.length = 0;
    cerrarHoja("fondoPed"); renderVitrina(); renderPedido(); renderHoras();
  } });
};

PL.pestanas(".tab");
PL.alVolver(() => { if (INFO) actualizarHora(); });

PL.cargar().then((pub) => {
  if (!pub) return toast("No pudimos cargar los productos. Probá de nuevo en un rato.");
  aplicarPanel(pub);
  renderEstado(); renderDiasVitrina(); renderVitrina(); renderTortas(); renderHoras(); renderPedido();
});
