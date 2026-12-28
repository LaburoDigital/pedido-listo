/* Motor de Pedido Listo, parte 1: lo que usan todas las webs, tengan el diseño que tengan.
   Necesita window.TIENDA (config.js del comercio). Trae los datos publicados, guarda pedidos y resuelve fechas, avisos y WhatsApp. */
window.PL = (function () {
  const T = window.TIENDA;
  const url = new URLSearchParams(location.search);
  const vistaPrevia = url.has("vista-previa") && window.parent !== window;
  // Muestra: sin base de datos (o con ?demo). Todo queda en este celular y se comparte con su Mi tienda de muestra.
  const demo = !T.base || url.has("demo");
  const $ = (id) => document.getElementById(id);

  // ---------- texto ----------
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Texto que va adentro de un onclick="f(…)": sale entre comillas y ningún carácter puede cortar el código.
  const jsArg = (v) => esc(JSON.stringify(String(v ?? "")));
  const money = (n) => n === null || n === undefined || n === "" ? "" : "$" + Number(n).toLocaleString("es-UY", { maximumFractionDigits: 2 });
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const slugify = (v) => String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "producto";
  // Instagram: acepta @usuario, usuario o el link. Cualquier otra dirección no se muestra.
  function instagramUrl(v) {
    const t = String(v || "").trim(), usuario = t.match(/^@?([a-z0-9._]{1,30})$/i);
    if (usuario && !/instagram\.com$/i.test(t)) return `https://www.instagram.com/${usuario[1]}/`;
    try {
      const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
      if (/^(www\.|m\.)?instagram\.com$/i.test(u.hostname) && u.pathname.length > 1) return `https://www.instagram.com${u.pathname}`;
    } catch (e) { /* no es una dirección */ }
    return "";
  }

  // ---------- fechas, días y horas ----------
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const desdeIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const fechaLarga = (s) => desdeIso(s).toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" });
  const corto = (d, que) => d.toLocaleDateString("es-UY", { [que]: "short" }).replace(".", "");
  const minutos = (d) => d.getHours() * 60 + d.getMinutes();
  const aMin = (h) => { const [a, b] = String(h).split(":").map(Number); return a * 60 + (b || 0); };
  // Horario: semana = 7 lugares (domingo a sábado) con null o ["09:00", "20:00"]; cerrados = fechas sueltas.
  // horasDe(fecha) -> [abre, cierra] en minutos, o null si ese día no se retira.
  function horario(info) {
    const semana = Array.isArray(info.semana) && info.semana.length === 7 ? info.semana : T.semana;
    // los días que ya llegaron al tope de pedidos se tratan como cerrados
    const cerrados = [...(Array.isArray(info.cerrado_fechas) ? info.cerrado_fechas : T.cerrado_fechas || []), ...(info.dias_completos || [])];
    return {
      semana,
      horasDe(f) { const h = cerrados.includes(iso(f)) ? null : semana[f.getDay()]; return h ? [aMin(h[0]), aMin(h[1])] : null; }
    };
  }
  // Próximos días en que se puede retirar, desde "desde" en adelante.
  function proximosDias(H, desde, cuantos) {
    const d = new Date(desde), out = []; d.setHours(0, 0, 0, 0);
    for (let i = 0; out.length < cuantos && i < 90; i++) { if (H.horasDe(d)) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
    return out;
  }
  // Turnos de 30 minutos de ese día; si es hoy, desde "margen" minutos después de ahora.
  function turnos(H, fecha, ahora, margen) {
    const h = H.horasDe(fecha), out = [];
    if (!h) return out;
    const desde = iso(fecha) === iso(ahora) ? Math.max(h[0] + 30, minutos(ahora) + margen) : h[0] + 30;
    for (let m = Math.ceil(desde / 30) * 30; m < h[1]; m += 30) out.push(`${Math.floor(m / 60)}:${m % 60 ? "30" : "00"}`);
    return out;
  }
  // "Mar a sáb 11 a 20 · dom 12 a 16"
  function textoHorario(semana) {
    const N = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"], hh = (x) => x.replace(/^0/, "").replace(":00", ""), grupos = [];
    [1, 2, 3, 4, 5, 6, 0].forEach((d) => {
      const h = semana[d]; if (!h) return;
      const k = h.join("-"), g = grupos[grupos.length - 1];
      if (g && g.k === k && g.fin === (d + 6) % 7) { g.fin = d; g.n++; } else grupos.push({ k, ini: d, fin: d, n: 1, h });
    });
    return mayus(grupos.map((g) => `${g.n === 1 ? N[g.ini] : `${N[g.ini]} a ${N[g.fin]}`} ${hh(g.h[0])} a ${hh(g.h[1])}`).join(" · ")) || "A confirmar";
  }

  // Cuántos descuenta cada uno: "Caja x12" son 12, "Media docena" 6. La misma cuenta está en la base (función trae).
  function trae(opciones) {
    const t = String(opciones || ""), m = t.match(/\b(?:x ?|(?:caja|pack|paquete|bandeja|bolsa|box|combo)s? (?:de|por|con) )(\d{1,3})\b(?![.,]\d| ?(?:g|grs?|kg|kilos?|cm|ml|cc|l|lts?|litros?|gramos?|porciones|personas|años)\b)/i) || t.match(/\b(\d{1,3}) ?(?:unidades|unid|u)\b/i);
    const docenas = t.match(/\b(\d{1,2}) docenas\b/i), n = m ? Number(m[1]) : /\bmedia docena\b/i.test(t) ? 6 : docenas ? docenas[1] * 12 : /\bdocena\b/i.test(t) ? 12 : 1;
    return n >= 2 && n <= 500 ? n : 1;
  }

  // ---------- datos publicados ----------
  // cargar() devuelve siempre lo mismo, { info, productos }, venga de la base, de la vista previa, de la muestra o de la copia.
  const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v ?? def; } catch (e) { return def; } };
  const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const claveDemo = (x) => `pedidolisto-demo:${T.slug}:${x}`;

  // Mi tienda abre la web adentro de un recuadro y le pasa lo que todavía no se publicó.
  const pedirVistaPrevia = () => new Promise((resolve) => {
    const fin = setTimeout(() => resolve(null), 5000);
    addEventListener("message", (e) => {
      if (e.source !== window.parent || !e.data || e.data.tipo !== "pedidolisto-vista-previa") return;
      clearTimeout(fin); resolve(e.data.datos || null);
    });
    window.parent.postMessage({ tipo: "pedidolisto-pido-vista-previa" }, "*");
  });
  const cargarScript = (src) => new Promise((r) => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = r; document.head.appendChild(s); });

  // Muestra: lo guardado en este celular, si es de esta versión.
  function dbDemo() {
    const db = leer(claveDemo("db"), null);
    return db && db.version === ((window.DEMO_DATOS || {}).version || 1) ? db : null;
  }
  // Hasta cuándo se le guarda lo suyo a un pedido sin confirmar: 12 horas como mínimo y, si el comercio estaba cerrado,
  // hasta que haya tenido 3 horas abierto para verlo. Nunca más de 7 días. Sin horario cargado: 12 horas.
  // La misma cuenta está en la base (función guardado_hasta) y en mi-tienda/demo.js.
  const HORAS_APARTADO = 12;
  function guardadoHasta(creado, info) {
    const t0 = new Date(creado).getTime(), minimo = t0 + HORAS_APARTADO * 3600e3, tope = t0 + 7 * 24 * 3600e3, { semana, cerrado_fechas } = info || {};
    if (!Array.isArray(semana) || semana.length !== 7 || !semana.some(Boolean)) return minimo;
    const min = (h) => { const [a, b] = String(h).split(":").map(Number); return a * 60 + (b || 0); };
    const d = new Date(t0); let faltan = 180 * 60e3;
    for (let i = 0; i < 8; i++, d.setDate(d.getDate() + 1)) {
      const h = (cerrado_fechas || []).includes(d.toLocaleDateString("sv")) ? null : semana[d.getDay()];
      if (!Array.isArray(h)) continue;
      const abre = Math.max(new Date(d).setHours(0, min(h[0]), 0, 0), t0), abierto = new Date(d).setHours(0, min(h[1]), 0, 0) - abre;
      if (Number.isNaN(abierto)) return minimo; // horario mal escrito
      if (abierto >= faltan) return Math.min(tope, Math.max(minimo, abre + faltan));
      if (abierto > 0) faltan -= abierto;
    }
    return tope;
  }
  let infoActual = {}; // lo publicado que se está viendo: de ahí sale el horario
  const vigente = (x) => Date.now() < (x.vence || x.t + HORAS_APARTADO * 3600e3);

  // Muestra: lo mismo que hace la base de verdad con lo apartado y los días completos.
  function controlDemo(sinPedido) {
    const D = window.DEMO_DATOS || {}, db = dbDemo(), base = db ? db.pedidos : (D.pedidos || []).map(([, , , , items, , , estado, horas]) => (
      { estado, created_at: Date.now() - horas * 3600e3, items: items.map(([cantidad, nombre, opciones]) => ({ cantidad, nombre, opciones })) }));
    const todos = [...base, ...leer(claveDemo("pedidos"), []).filter((p) => !base.some((x) => x.id === p.id))].filter((p) => p.id === undefined || p.id !== sinPedido);
    const info = (db ? db.comercios[0].publicado.info : D.borrador) || {}, cupo = Number(info.cupo_dia) || 0;
    const aparta = (p) => p.estado === "nuevo" && Date.now() < (p.apartado_hasta ? new Date(p.apartado_hasta).getTime() : guardadoHasta(p.created_at, info));
    const delDia = (f) => todos.filter((p) => p.retiro_fecha === f && (aparta(p) || ["confirmado", "listo", "entregado"].includes(p.estado))).length;
    return {
      productos: db ? db.productos : D.productos || [],
      libre(p) { return p.stock === null || p.stock === undefined ? null : p.stock - todos.filter(aparta).flatMap((x) => x.items).filter((i) => i.id ? i.id === p.id : i.nombre === p.nombre).reduce((a, i) => a + Number(i.cantidad) * trae(i.opciones), 0); },
      completo: (f) => cupo > 0 && delDia(f) >= cupo,
      completos() { return [...new Set(todos.map((p) => p.retiro_fecha))].filter((f) => f && this.completo(f)); }
    };
  }

  async function cargarDemo() {
    if (!window.DEMO_DATOS) for (const f of ["datos-demo.js", "fotos-demo.js"]) await cargarScript(`${f}?v=39`);
    const D = window.DEMO_DATOS || {};
    const db = dbDemo(), control = controlDemo();
    const libre = (p) => { const n = control.libre(p); return n === null ? null : Math.max(0, n); };
    // Las fotos se guardan aparte, una sola vez (ver "empacar" en mi-tienda/demo.js).
    const foto = (v) => !v ? "" : v.startsWith("foto-demo:") ? (window.DEMO_FOTOS || {})[v.slice(10)] || "" : /^foto:\d+$/.test(v) ? (db.fotos || [])[+v.slice(5)] || "" : v;
    const pub = db && db.comercios[0].publicado;
    if (!pub) return D.productos ? { info: { ...D.borrador, dias_completos: control.completos() }, productos: D.productos.map((p, i) => ({ ...p, orden: i + 1, stock: libre(p) })) } : null;
    // "Cuántos quedan" se ve al instante, sin publicar (como en la web de verdad).
    return { info: { ...pub.info, historia_foto: foto(pub.info.historia_foto), dias_completos: control.completos() }, productos: pub.productos.map((p) => { const vivo = db.productos.find((x) => x.id === p.id); return { ...p, imagen_url: foto(p.imagen_url), stock: libre(vivo || p) }; }) };
  }
  const rpc = (nombre, cuerpo, extra) => fetch(`${T.base.url}/rest/v1/rpc/${nombre}`, {
    method: "POST", cache: "no-store", headers: { apikey: T.base.key, "Content-Type": "application/json" }, body: cuerpo, ...extra
  });
  // releer: la página ya está abierta y solo se pone al día. Si la base no contesta devuelve null y se deja lo que había.
  async function cargar(releer) {
    if (vistaPrevia) { const d = await pedirVistaPrevia(); if (d) return d; }
    const d = conLoMio(demo ? await cargarDemo() : await cargarPublicado(releer));
    if (d && d.info) infoActual = d.info;
    return d;
  }
  // Lo que apartó este mismo celular sigue siendo suyo: si vuelve a la página, no le aparece como agotado ni el día como completo.
  function conLoMio(d) {
    if (!d || d.copia) return d;
    // En la muestra el mismo celular hace de cliente y de dueño: lo ya confirmado se descontó y no se le devuelve.
    const db = demo && dbDemo(), mios = apartados().filter((x) => Date.now() - x.t < HORAS_APARTADO * 3600e3).filter((x) => !db || !db.pedidos.some((p) => p.id === x.id && p.estado !== "nuevo"));
    if (!mios.length) return d;
    const suyos = (id) => mios.flatMap((x) => x.items).filter((i) => i.id === String(id)).reduce((a, i) => a + Number(i.cantidad) * trae(i.opciones), 0);
    return { ...d, info: { ...d.info, dias_completos: (d.info.dias_completos || []).filter((f) => !mios.some((x) => x.fecha === f)) },
      productos: d.productos.map((p) => p.stock === null || p.stock === undefined ? p : { ...p, stock: p.stock + suyos(p.id) }) };
  }
  async function cargarPublicado(releer) {
    try {
      const corte = new AbortController(); setTimeout(() => corte.abort(), 8000);
      const r = await rpc("web_comercio", JSON.stringify({ p_slug: T.slug }), { signal: corte.signal });
      const d = r.ok && await r.json();
      if (d) return { info: d.info || {}, productos: d.productos || [] };
      throw new Error(`respuesta ${r.status}`);
    } catch (e) {
      if (releer) return null;
      console.warn("No se pudo leer lo publicado.", e);
      // La base no contesta: se muestra la copia que viaja con la web (catalogo.js), así igual se puede pedir.
      await cargarScript("catalogo.js?v=39");
      return window.CATALOGO ? { ...window.CATALOGO, copia: true } : null;
    }
  }

  // ---------- pedidos ----------
  // Tocar "Enviar" dos veces (o volver de WhatsApp y reintentar) no anota dos pedidos iguales.
  const claveEnviados = `pedido:${T.slug}:enviados`;
  const enviados = () => leer(claveEnviados, []).filter(vigente);
  // El último pedido distinto que mandó este celular, mientras se lo guardan: para preguntarle si el nuevo es en lugar de ese.
  function previo(p) {
    const cuerpo = JSON.stringify(p), l = enviados();
    return l.some((x) => x.cuerpo === cuerpo) ? null : l.pop() || null;
  }
  // Muestra: el pedido reemplazado se cancela solo si el comercio todavía no lo confirmó, igual que en la base.
  function reemplazarDemo(id, pedidos) {
    const db = leer(claveDemo("db"), null);
    const viejo = (l) => (l || []).filter((x) => x.id === id && x.estado === "nuevo").forEach((x) => { x.estado = "cancelado"; x.nota = `Lo cambió por otro pedido. ${x.nota || ""}`.trim(); });
    viejo(pedidos); if (db) { viejo(db.pedidos); escribir(claveDemo("db"), db); }
  }
  // Pedidos de este celular que la base está guardando.
  const apartados = () => enviados().filter((x) => x.apartado);
  // Si el anterior ya estaba confirmado no se cancela solo: Mi tienda lee este aviso y le muestra al dueño que hay dos.
  const conAviso = (nota, reemplaza) => reemplaza ? [nota, "Cambia un pedido anterior"].filter(Boolean).join(" · ") : nota;
  const cuerpoRpc = (p, reemplaza) => JSON.stringify({
    p_slug: T.slug, p_cliente: p.cliente, p_telefono: p.telefono, p_retiro: p.retiro, p_items: p.items, p_total: p.total || null, p_nota: conAviso(p.nota, reemplaza),
    p_retiro_fecha: p.retiro_fecha || null, p_reemplaza: reemplaza || null
  });
  // Si la base todavía no tiene el control de stock (no conoce los dos datos nuevos), se anota como antes, sin apartar.
  async function registrar(p, reemplaza) {
    const r = await rpc("registrar_pedido", cuerpoRpc(p, reemplaza), { keepalive: true });
    if (r.status !== 404) return { r, apartado: r.ok };
    const { p_retiro_fecha, p_reemplaza, ...viejo } = JSON.parse(cuerpoRpc(p));
    return { r: await rpc("registrar_pedido", JSON.stringify(viejo), { keepalive: true }), apartado: false };
  }

  // Pedidos que salieron por WhatsApp pero no llegaron a Mi tienda (se cortó internet): se vuelven a anotar solos.
  // Si el primero sí había llegado, la base reconoce el pedido repetido y no lo duplica.
  const claveSinAnotar = `pedido:${T.slug}:sin-anotar`;
  const sinAnotar = () => leer(claveSinAnotar, []).filter(vigente);
  const anotarDespues = (p, reemplaza) => { if (!demo) escribir(claveSinAnotar, [...sinAnotar(), { t: Date.now(), p, reemplaza: reemplaza || null }]); };
  const noAnotar = () => escribir(claveSinAnotar, []);
  async function anotarPendientes() {
    if (demo || vistaPrevia || anotarPendientes.ocupado || !sinAnotar().length) return;
    anotarPendientes.ocupado = true;
    try {
      for (const x of sinAnotar()) {
        const { r } = await registrar(x.p, x.reemplaza);
        if (r.status >= 500) break; // la base sigue sin andar: queda para la próxima
        escribir(claveSinAnotar, sinAnotar().filter((y) => y.t !== x.t));
      }
    } catch (e) { /* sigue sin internet: queda para la próxima */ } finally { anotarPendientes.ocupado = false; }
  }

  // Para lo que tiene cantidad limitada o tope por día: anota el pedido, espera la respuesta y recién ahí se abre WhatsApp.
  // Devuelve { ok } · { faltan: [{ id, nombre, quedan }] } · { diaCompleto } · { sinRespuesta } (igual se manda por WhatsApp).
  async function apartar(p, reemplaza) {
    const cuerpo = JSON.stringify(p), igual = apartados().find((x) => x.cuerpo === cuerpo);
    if (igual && Date.now() - igual.t < 30 * 60e3) return { ok: true, vence: igual.vence };
    if (igual) reemplaza = igual.id;
    const vence = guardadoHasta(Date.now(), infoActual);
    const anotar = (id) => escribir(claveEnviados, [...enviados().filter((x) => x.id !== reemplaza || !x.id),
      { cuerpo, t: Date.now(), vence, id, apartado: true, fecha: p.retiro_fecha, items: p.items.filter((i) => i.id) }]);
    if (demo) {
      const c = controlDemo(reemplaza), pedidos = leer(claveDemo("pedidos"), []);
      if (c.completo(p.retiro_fecha)) return { diaCompleto: true };
      const faltan = c.productos.map((x) => ({ x, n: p.items.filter((i) => i.id === x.id).reduce((a, i) => a + Number(i.cantidad) * trae(i.opciones), 0), libre: c.libre(x) }))
        .filter((f) => f.n && f.libre !== null && f.n > f.libre).map((f) => ({ id: f.x.id, nombre: f.x.nombre, quedan: Math.max(0, f.libre) }));
      if (faltan.length) return { faltan };
      const id = `web${Date.now()}-${pedidos.length + 1}`;
      if (reemplaza) reemplazarDemo(reemplaza, pedidos);
      pedidos.push({ id, created_at: new Date().toISOString(), apartado_hasta: new Date(vence).toISOString(), estado: "nuevo", ...p, nota: conAviso(p.nota, reemplaza) });
      escribir(claveDemo("pedidos"), pedidos); anotar(id);
      return { ok: true, vence };
    }
    // Si contesta tarde, lo que haya anotado igual queda recordado.
    const respuesta = registrar(p, reemplaza).then(async ({ r, apartado }) => {
      const d = await r.json().catch(() => null);
      if (r.ok) { if (!apartado) return { sinRespuesta: true }; anotar(d); return { ok: true, vence }; }
      if (d && d.message === "DIA_COMPLETO") return { diaCompleto: true };
      if (d && d.message === "SIN_STOCK") return { faltan: JSON.parse(d.details) };
      if (r.status >= 500) anotarDespues(p, reemplaza);
      return { sinRespuesta: true };
    }).catch(() => { anotarDespues(p, reemplaza); return { sinRespuesta: true }; });
    return Promise.race([respuesta, new Promise((r) => setTimeout(() => r({ sinRespuesta: true }), 6000))]);
  }

  // p: { cliente, telefono, retiro_fecha (2026-12-24), retiro (en palabras), items: [{ cantidad, nombre, opciones, id? }], total, nota }
  // Se guarda sin esperar, así WhatsApp abre al instante. Si falla, el pedido igual sale por WhatsApp.
  // anterior: lo que devolvió previo(), si este pedido va en lugar de aquel. alNoEntrar(motivo): la base no lo tomó (día completo o sin stock).
  function guardarPedido(p, anterior, alNoEntrar) {
    if (vistaPrevia) return;
    const cuerpo = JSON.stringify(p), igual = enviados().find((x) => x.cuerpo === cuerpo), t = Date.now(), vence = guardadoHasta(t, infoActual);
    if (igual && t - igual.t < 30 * 60e3) return;
    if (igual) anterior = igual;
    escribir(claveEnviados, [...enviados().filter((x) => !anterior || x.t !== anterior.t), { cuerpo, t, vence }]);
    const anotarId = (id) => escribir(claveEnviados, enviados().map((x) => x.t === t ? { ...x, id } : x));
    if (demo) {
      const pedidos = leer(claveDemo("pedidos"), []), id = `web${t}-${pedidos.length + 1}`;
      if (anterior && anterior.id) reemplazarDemo(anterior.id, pedidos);
      anotarId(id);
      pedidos.push({ id, created_at: new Date().toISOString(), apartado_hasta: new Date(vence).toISOString(), estado: "nuevo", ...p, nota: conAviso(p.nota, anterior && anterior.id) });
      escribir(claveDemo("pedidos"), pedidos);
      return;
    }
    const olvidar = () => escribir(claveEnviados, enviados().filter((x) => x.cuerpo !== cuerpo));
    registrar(p, anterior && anterior.id).then(async ({ r }) => {
      if (!r.ok) { olvidar(); if (r.status >= 500) return anotarDespues(p, anterior && anterior.id); const d = await r.json().catch(() => null); if (d && alNoEntrar && ["DIA_COMPLETO", "SIN_STOCK"].includes(d.message)) alNoEntrar(d.message); return; }
      const id = await r.json().catch(() => null); if (id) anotarId(id);
    }).catch(() => { olvidar(); anotarDespues(p, anterior && anterior.id); });
  }

  // Abre el chat del comercio con el texto escrito. Sin número (o con el de relleno), WhatsApp deja elegir a quién mandarlo.
  const mapa = (direccion) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;
  const linkWhatsApp = (numero, texto) => `${whatsApp(numero)}?text=${encodeURIComponent(texto)}`;
  function whatsApp(numero, texto) {
    const n = String(numero || "").replace(/\D/g, ""), link = `https://wa.me/${n === "59899000000" ? "" : n}`;
    if (texto === undefined) return link;
    if (vistaPrevia) return toast("Es la vista previa: desde acá no se manda.");
    const destino = linkWhatsApp(numero, texto);
    // Adentro de un recuadro, cambiar la dirección rompería la página: ahí siempre en otra pestaña.
    if (matchMedia("(pointer: coarse)").matches && window.top === window) location.href = destino;
    else { const a = document.createElement("a"); a.href = destino; a.target = "_blank"; a.rel = "noopener noreferrer"; a.click(); }
  }

  // ---------- pantalla ----------
  function toast(t) {
    let el = $("toast");
    if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("on"), 2800);
  }
  const llevarA = (el) => el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
  function saltar(el) { el.classList.remove("salta"); void el.offsetWidth; el.classList.add("salta"); }
  /* ---------- movimiento (las curvas y los tiempos están en movimiento.css) ---------- */
  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Un número que cuenta del valor que muestra al nuevo. Si se vuelve a cambiar a mitad de camino, sigue desde ahí.
  function contar(el, valor, formato = money) {
    const de = el._n ?? 0; cancelAnimationFrame(el._cuenta);
    if (quieto() || document.hidden || !de || !valor || de === valor) { el._n = valor; el.textContent = valor ? formato(valor) : "A confirmar"; return; }
    const t0 = performance.now(), paso = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 420)), v = Math.round(de + (valor - de) * (1 - Math.pow(2, -10 * p)) / (1 - Math.pow(2, -10)));
      el._n = p < 1 ? v : valor; el.textContent = formato(el._n);
      if (p < 1) el._cuenta = requestAnimationFrame(paso);
    };
    el._cuenta = requestAnimationFrame(paso);
  }
  // Una foto que viaja de un lugar a otro. de y a: { left, top, width, height }. Es una copia: lo de abajo se puede seguir tocando.
  function volar(foto, de, a, { ms = 420, radioDe = 0, radioA = 0, apaga = false, alLlegar } = {}) {
    if (!foto || quieto() || !document.body.animate || !de.width || !a.width) { if (alLlegar) alLlegar(); return () => {}; }
    const im = document.createElement("img"), sx = de.width / a.width, sy = de.height / a.height;
    im.className = "vuela"; im.src = foto; im.alt = "";
    Object.assign(im.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.appendChild(im);
    const fin = () => { im.remove(); if (alLlegar) { const f = alLlegar; alLlegar = null; f(); } };
    const an = im.animate([
      { transform: `translate(${de.left - a.left}px, ${de.top - a.top}px) scale(${sx}, ${sy})`, borderRadius: `${radioDe / sx}px`, opacity: 1 },
      { opacity: 1, offset: .8 },
      { transform: "none", borderRadius: `${radioA}px`, opacity: apaga ? 0 : 1 }
    ], { duration: ms, easing: getComputedStyle(document.documentElement).getPropertyValue(apaga ? "--mueve" : "--hoja").trim() || "ease-out" });
    an.onfinish = fin; an.oncancel = fin;
    return () => an.cancel();
  }
  // Cerrar una hoja tirando de ella hacia abajo. Solo si está arriba de todo; decide también por la velocidad con que se suelta.
  function arrastrable(hoja, cerrar, seMueve = () => hoja) {
    let y0 = 0, x0 = 0, t0 = 0, dy = 0, va = null;
    hoja.addEventListener("touchstart", (e) => { va = e.touches.length === 1 && innerWidth < 640 && !e.target.closest("input, textarea, select") && (seMueve(e.target) || hoja).scrollTop <= 0 ? undefined : false; y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; t0 = e.timeStamp; dy = 0; }, { passive: true });
    hoja.addEventListener("touchmove", (e) => {
      if (va === false) return;
      const y = e.touches[0].clientY - y0, x = e.touches[0].clientX - x0;
      if (va === undefined) { if (Math.abs(y) < 7 && Math.abs(x) < 7) return; va = y > 0 && y > Math.abs(x); if (!va) return; hoja.classList.add("arrastrando"); y0 += y; t0 = e.timeStamp; }
      if (e.cancelable) e.preventDefault();
      dy = Math.max(0, e.touches[0].clientY - y0); hoja.style.transform = `translateY(${dy}px)`;
    }, { passive: false });
    const soltar = (e) => {
      if (va !== true) return; va = false;
      const v = dy / Math.max(1, e.timeStamp - t0);
      void hoja.offsetHeight; hoja.classList.remove("arrastrando"); hoja.style.transform = "";
      if (e.type === "touchend" && (dy > hoja.offsetHeight * .3 || (dy > 24 && v > .25))) cerrar();
    };
    hoja.addEventListener("touchend", soltar); hoja.addEventListener("touchcancel", soltar);
  }
  // Aviso que hay que leer: queda hasta que se toca un botón. botones: [{ texto, valor, link? }]; el primero es el principal.
  const TILDE = `<svg class="tilde" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M19 33.5 28.5 43 46 23.5"/></svg>`;
  function preguntar(titulo, texto, botones, dibujo = "") {
    return new Promise((listo) => {
      const el = document.createElement("div"), antes = document.activeElement;
      el.className = "dialogo";
      const cartel = $("toast"); if (cartel) cartel.classList.remove("on"); // que no quede un aviso viejo tapando
      el.innerHTML = `<div class="dialogo-caja" role="alertdialog" aria-modal="true" aria-labelledby="dlgTitulo" aria-describedby="dlgTexto">${dibujo}<h2 id="dlgTitulo">${esc(titulo)}</h2><p id="dlgTexto">${esc(texto)}</p>
        ${botones.map((b, i) => b.link ? `<a class="btn ${i ? "ghost" : "primary"} full" data-i="${i}" href="${esc(b.link)}" target="_blank" rel="noopener">${esc(b.texto)}</a>` : `<button type="button" class="btn ${i ? "ghost" : "primary"} full" data-i="${i}">${esc(b.texto)}</button>`).join("")}</div>`;
      const cerrar = (v) => { document.removeEventListener("keydown", tecla); el.remove(); if (antes && antes.focus) antes.focus({ preventScroll: true }); listo(v); };
      const tecla = (e) => {
        if (e.key === "Escape") return cerrar(null);
        if (e.key !== "Tab") return;
        const b = [...el.querySelectorAll("[data-i]")], k = b.indexOf(document.activeElement);
        e.preventDefault(); b[(k + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus();
      };
      el.querySelectorAll("[data-i]").forEach((b) => { b.onclick = () => { const x = botones[b.dataset.i]; if (x.sigue) return; if (x.link) setTimeout(() => cerrar(x.valor), 300); else cerrar(x.valor); }; });
      document.addEventListener("keydown", tecla);
      document.body.appendChild(el);
      el.querySelector("[data-i]").focus({ preventScroll: true });
    });
  }
  // Para las webs con forma propia de pedir: después de abrir WhatsApp, pregunta si lo mandó. Solo si dice que sí vacía el pedido y festeja.
  async function cerrarPedido({ numero, texto, cuando = "", vaciar }) {
    if (vistaPrevia) return;
    const v = await preguntar("¿Mandaste el mensaje?", "El pedido llega cuando tocás enviar en WhatsApp.",
      [{ texto: "Sí, lo mandé", valor: "si" }, { texto: "Abrir WhatsApp de nuevo", link: linkWhatsApp(numero, texto), sigue: true }, { texto: "Cambiar algo del pedido", valor: "cambiar" }]);
    if (v !== "si") return;
    vaciar();
    return preguntar("¡Pedido enviado!", `${cuando ? `Es para ${cuando}. ` : ""}Ahora te contestan por WhatsApp para confirmarlo.`, [{ texto: "Listo", valor: true }], TILDE);
  }

  // Pestañas que siguen al scroll. Cada botón lleva data-s="id de la sección".
  function pestanas(selector) {
    const tabs = [...document.querySelectorAll(selector)];
    tabs.forEach((b) => { b.onclick = () => $(b.dataset.s).scrollIntoView({ behavior: "smooth" }); });
    const marcar = () => {
      let act = tabs[0].dataset.s;
      tabs.forEach((b) => { if (!b.hidden && $(b.dataset.s).getBoundingClientRect().top < 120) act = b.dataset.s; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) act = tabs[tabs.length - 1].dataset.s;
      tabs.forEach((b) => {
        const on = b.dataset.s === act;
        if (on && !b.classList.contains("on")) b.parentElement.scrollTo({ left: b.offsetLeft - 16, behavior: "smooth" });
        b.classList.toggle("on", on);
      });
    };
    if (tabs.length) addEventListener("scroll", marcar, { passive: true });
  }
  // Hojas que suben desde abajo: <div class="fondo-hoja" id><div class="hoja">…<button data-cierra>.
  function abrirHoja(id) { $(id).classList.add("on"); document.body.style.overflow = "hidden"; $(id).querySelector(".hoja").scrollTop = 0; const t = $("toast"); if (t) t.classList.remove("on"); }
  function cerrarHoja(id) { $(id).classList.remove("on"); if (!document.querySelector(".fondo-hoja.on")) document.body.style.overflow = ""; }
  document.querySelectorAll(".fondo-hoja").forEach((f) => { f.onclick = (e) => { if (e.target === f || e.target.closest("[data-cierra]")) cerrarHoja(f.id); }; const h = f.querySelector(".hoja"); if (h) arrastrable(h, () => cerrarHoja(f.id)); });
  // Botones de hora: marca la elegida y avisa cuál se tocó.
  function horas(box, lista, elegida, alElegir) {
    box.innerHTML = lista.map((o) => `<button type="button" class="hora ${o === elegida ? "on" : ""}" data-h="${o}">${o}</button>`).join("");
    box.querySelectorAll(".hora").forEach((b) => { b.onclick = () => alElegir(b.dataset.h); });
  }
  // Aviso y promo del día, juntos en un recuadro bajo el nombre. La promo se saca sola cuando vence.
  function aviso(info) {
    const promo = info.promo_texto && !(info.promo_hasta && info.promo_hasta < iso(new Date())) ? info.promo_texto + (info.promo_hasta ? ` (hasta el ${desdeIso(info.promo_hasta).toLocaleDateString("es-UY", { day: "numeric", month: "long" })})` : "") : "";
    const t = [info.aviso, promo].filter(Boolean).join(" · "), el = $("avisoTienda");
    el.hidden = !t; el.textContent = t;
  }
  // Quién lo hace: lo que escribió el dueño en Mi tienda o, si no, T.historia. Sin texto no aparece, ni su pestaña.
  function historia(info) {
    const H = T.historia || {}, nombre = info.historia_nombre || H.nombre || "", texto = info.historia_texto || H.texto || "", foto = info.historia_foto || H.foto || "", el = $("historia");
    if (info.historia_frase && $("frase")) $("frase").textContent = info.historia_frase;
    if ($("heroQuien")) { $("heroQuien").hidden = !texto; $("heroQuien").textContent = info.historia_nombre || !H.boton ? (nombre ? `Conocé a ${nombre}` : "Conocé la historia") : H.boton; }
    if (!el) return;
    el.hidden = !texto;
    document.querySelectorAll('.tab[data-s="historia"]').forEach((b) => { b.hidden = !texto; });
    const [primero, ...resto] = texto.split(/\n+/).filter((x) => x.trim());
    if (texto) el.innerHTML = `<div class="wrap">${foto ? `<img src="${esc(foto)}" alt="" loading="lazy" />` : ""}<div><h2>${esc(primero)}</h2>${resto.map((x) => `<p>${esc(x)}</p>`).join("")}${nombre ? `<p class="firma">${esc(nombre)}</p>` : ""}</div></div>`;
  }
  // Promo del dueño y productos rebajados. lista: [{ id, nombre, foto, antes, ahora }]. Sin nada para mostrar no aparece, ni su pestaña.
  function ofertas(info, lista, alTocar) {
    const el = $("ofertas"); if (!el) return;
    const promo = info.promo_texto && !(info.promo_hasta && info.promo_hasta < iso(new Date())) ? info.promo_texto : "";
    el.hidden = !promo && !lista.length;
    document.querySelectorAll('.tab[data-s="ofertas"]').forEach((b) => { b.hidden = el.hidden; });
    el.innerHTML = `<div class="wrap"><h2>Ofertas</h2>${promo ? `<p class="promo">${esc(promo)}${info.promo_hasta ? ` <small>Hasta el ${esc(desdeIso(info.promo_hasta).toLocaleDateString("es-UY", { day: "numeric", month: "long" }))}</small>` : ""}</p>` : ""}
      <div class="ofertas-lista">${lista.map((p) => `<button type="button" class="oferta">${p.foto ? `<img src="${esc(p.foto)}" alt="" loading="lazy" />` : ""}<span class="oferta-txt"><strong>${esc(p.nombre)}</strong><span class="oferta-precio"><del><span class="oculto">Antes </span>${money(p.antes)}</del> <b><span class="oculto">ahora </span>${money(p.ahora)}</b></span></span></button>`).join("")}</div></div>`;
    el.querySelectorAll(".oferta").forEach((b, i) => { b.onclick = () => alTocar(lista[i].id); });
  }
  // La página pudo quedar abierta desde ayer: al volver se recalculan los días y horas que se pueden elegir.
  const alVolver = (fn) => document.addEventListener("visibilitychange", () => { if (!document.hidden) fn(); });

  return { T, $, vistaPrevia, demo, esc, jsArg, money, mayus, slugify, instagramUrl, iso, desdeIso, fechaLarga, corto, minutos, horario, proximosDias, turnos, textoHorario,
    trae, cargar, anotarPendientes, noAnotar, guardarPedido, previo, apartar, mapa, whatsApp, linkWhatsApp, leer, escribir, toast, llevarA, saltar, contar, volar, TILDE, preguntar, cerrarPedido, arrastrable, pestanas, abrirHoja, cerrarHoja, horas, aviso, historia, ofertas, alVolver };
})();
