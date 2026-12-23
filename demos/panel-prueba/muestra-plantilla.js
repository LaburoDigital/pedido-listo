/* Modo nuevo para las webs de plantilla (las que tienen app.js).
   Se carga al final, después de app.js y de su script propio (encargo.js / regalo.js). Hace cuatro cosas:
   1) Lee lo publicado en su Mi tienda de muestra (este celular): precios, productos, horario, días cerrados y aviso.
   2) "¿Cuándo pasás?": día y hora dentro del pedido, solo con los días y horas que abre.
   3) Guarda cada pedido en su Mi tienda de muestra (nunca en la de verdad).
   4) Encabezado tipo perfil, pestañas que siguen al scroll y barra de pedido flotante. */
(function () {
  const M = window.MUESTRA; // { slug, semana, anticipacion, diaEnSeccion, sinPanel, cuandoTitulo, cuandoFalta }
  // sinPanel: la web ya lee su Mi tienda de verdad (Supabase) y guarda ahí los pedidos; acá solo se suma día, hora y el diseño.
  const $ = (id) => document.getElementById(id);
  const iso = PLDemo.iso;
  const desdeIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const largo = (s) => desdeIso(s).toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" });
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  let INFO = { semana: M.semana, cerrado_fechas: M.cerrado_fechas || [], aviso: "", promo_texto: "" };
  let HORARIO = PLDemo.horario(INFO.semana, INFO.cerrado_fechas);
  // Días, horas y anticipación que puso el dueño en Mi tienda; lo que no puso, queda como en window.MUESTRA.
  function usarInfo(info) {
    INFO = { ...INFO, ...(info || {}) };
    if (!Array.isArray(INFO.semana) || INFO.semana.length !== 7) INFO.semana = M.semana;
    if (!Array.isArray(INFO.cerrado_fechas)) INFO.cerrado_fechas = [];
    HORARIO = PLDemo.horario(INFO.semana, INFO.cerrado_fechas);
    if (typeof ENCARGO !== "undefined") ENCARGO.anticipacion = anticipacion();
  }
  const anticipacion = () => Number.isInteger(INFO.anticipacion) && INFO.anticipacion >= 0 ? INFO.anticipacion : M.anticipacion || 0;
  let dia = "", hora = "";
  M.estado = () => ({ dia, hora, horario: HORARIO });

  /* avisos cortos arriba, en vez de ventanas de alerta */
  function toast(t) {
    let el = $("toastMuestra");
    if (!el) { el = document.createElement("div"); el.id = "toastMuestra"; el.className = "toast-muestra"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("on"), 2800);
  }
  window.alert = (t) => toast(String(t));

  /* 1) lo publicado en su Mi tienda */
  const cargarOriginal = loadProducts;
  loadProducts = async function () {
    await cargarOriginal();
    if (M.sinPanel) return usarInfo(typeof panelInfo !== "undefined" ? panelInfo : null);
    const pub = await new Promise((r) => PLDemo.cargar(M.slug, r));
    if (!pub) return;
    usarInfo(pub.info);
    // Opciones y precios de Mi tienda. Si el grupo ya existía se conserva su id (lo usan encargo.js y regalo.js).
    const grupos = (x, viejos) => (Array.isArray(x.opciones) ? x.opciones : []).filter((g) => g && g.nombre && Array.isArray(g.valores) && g.valores.length).map((g) => ({
      id: ((viejos || []).find((v) => v.label === g.nombre) || {}).id || slugify(g.nombre), label: g.nombre, options: g.valores, prices: preciosDeOpcion(g)
    }));
    const porId = new Map(pub.productos.map((p) => [p.id, p]));
    catalogProducts.forEach((p) => {
      const x = porId.get(p.id);
      if (!x) { p.available = false; return; }
      Object.assign(p, { name: x.nombre, price: x.precio === null || x.precio === undefined ? null : Number(x.precio), oldPrice: x.precio_anterior ? Number(x.precio_anterior) : undefined, short: x.descripcion_corta || p.short, stock: x.stock ?? p.stock, encargoHasta: x.encargo_hasta || undefined, badge: x.etiqueta || p.badge, featured: !!x.destacado, optionGroups: grupos(x, p.optionGroups) });
      if (x.imagen_url) p.image = x.imagen_url;
    });
    const conocidos = new Set(catalogProducts.map((p) => p.id));
    pub.productos.filter((x) => !conocidos.has(x.id)).forEach((x, i) => catalogProducts.push({
      id: x.id, name: x.nombre, category: x.categoria || "Otros", short: x.descripcion_corta || "", description: x.descripcion_larga || x.descripcion_corta || "",
      price: x.precio === null || x.precio === undefined ? null : Number(x.precio), image: x.imagen_url || "", tags: [], order: 50 + i, available: true, stock: x.stock ?? undefined, optionGroups: grupos(x)
    }));
    const av = $("avisoMuestra"); if (av) { av.textContent = INFO.aviso || ""; av.hidden = !INFO.aviso; }
    APP_CONFIG.promo = INFO.promo_texto ? { texto: INFO.promo_texto, hasta: INFO.promo_hasta || "" } : null;
    if (typeof renderPromo === "function") renderPromo();
  };

  /* 2) día y hora */
  const primerDia = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + Math.max(anticipacion(), ...masLargos().map((x) => x.dias))); return d; };
  // Productos del pedido que llevan más días que el resto (por ejemplo una torta a medida).
  const masLargos = () => cart.map((i) => (window.ANTICIPACION_DE || {})[i.id]).filter((x, k, l) => x && l.indexOf(x) === k);
  const turnos = (f) => {
    const t = PLDemo.turnos(HORARIO, desdeIso(f), new Date(), 60).filter((x) => x.endsWith(":00"));
    if (!M.horasCompletas || f !== iso(primerDia())) return t;
    // "48 h" son 48 h: el primer día posible, solo desde la hora en que se está pidiendo.
    const ahora = new Date(), min = ahora.getHours() * 60 + ahora.getMinutes();
    return t.filter((x) => parseInt(x, 10) * 60 >= min);
  };
  const diasPosibles = (n) => PLDemo.proximosDias(HORARIO, primerDia(), n + 1).filter((d) => turnos(iso(d)).length).slice(0, n);
  function textoCuando() { return dia ? `${largo(dia)}${hora ? `, a las ${hora}` : ""}` : ""; }
  M.abreEl = (d) => !!HORARIO.horasDe(d); // lo usa encargo.js para no ofrecer días cerrados
  M.textoHorario = () => PLDemo.textoHorario(INFO.semana);

  function renderCuando() {
    const box = $("cuandoMuestra"); if (!box) return;
    if (M.diaEnSeccion) dia = typeof diaElegido !== "undefined" ? diaElegido : "";
    const dias = diasPosibles(12);
    const corrido = (box.querySelector(".cuando-dias") || {}).scrollLeft || 0;
    if (!M.diaEnSeccion && dia && !dias.some((d) => iso(d) === dia)) dia = "";
    const horas = dia ? turnos(dia) : [];
    if (!horas.includes(hora)) hora = "";
    box.innerHTML = `<h3>${M.cuandoTitulo || "¿Cuándo lo retirás?"}</h3>
      ${M.diaEnSeccion
        ? `<p class="cuando-dia">${dia ? `<strong>${mayus(largo(dia))}</strong>` : "Todavía no elegiste el día."} <button type="button" class="cuando-cambiar" id="cuandoCambiar">${dia ? "Cambiar" : "Elegir día"}</button></p>`
        : `<div class="cuando-dias">${dias.map((d) => `<button type="button" class="cuando-chip dia-m ${iso(d) === dia ? "on" : ""}" data-f="${iso(d)}"><small>${d.toLocaleDateString("es-UY", { weekday: "short" }).replace(".", "")}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString("es-UY", { month: "short" }).replace(".", "")}</small></button>`).join("") || `<p class="cuando-nota">Por ahora no hay días para elegir. Escribinos por WhatsApp.</p>`}</div>`}
      ${masLargos().map((x) => `<p class="cuando-nota">${x.texto}</p>`).join("")}
      ${dia ? `<div class="cuando-etq">¿A qué hora?</div><div class="cuando-horas">${horas.map((h) => `<button type="button" class="cuando-chip ${h === hora ? "on" : ""}" data-h="${h}">${h}</button>`).join("")}</div>` : ""}`;
    if (corrido) box.querySelector(".cuando-dias").scrollLeft = corrido;
    box.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => { dia = b.dataset.f; hora = ""; renderCuando(); });
    box.querySelectorAll("[data-h]").forEach((b) => b.onclick = () => { hora = b.dataset.h; renderCuando(); });
    const c = $("cuandoCambiar"); if (c) c.onclick = () => { closeCart(); document.getElementById("dia").scrollIntoView({ behavior: "smooth" }); };
    const campo = $("field-fecha");
    if (campo) { campo.type = "text"; campo.value = textoCuando(); campo.closest(".field").hidden = true; }
  }
  M.renderCuando = renderCuando;
  const camposOriginal = renderOrderFields;
  renderOrderFields = function () {
    camposOriginal();
    if (!$("cuandoMuestra")) { const b = document.createElement("div"); b.id = "cuandoMuestra"; b.className = "cuando"; $("orderFields").before(b); }
    renderCuando();
  };
  const abrirOriginal = openCart;
  openCart = function () { renderCuando(); abrirOriginal(); };

  const enviarOriginal = sendWhatsApp;
  sendWhatsApp = function () {
    if (PLDemo.vistaPrevia) return toast("Es la vista previa: desde acá no se manda.");
    // Se vuelve a calcular con la hora de ahora: la página pudo quedar abierta desde ayer.
    const habia = dia;
    if (cart.length) renderCuando();
    if (cart.length && habia && !dia) { $("cuandoMuestra").scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" }); return toast(`Para el ${largo(habia)} ya no llegamos. Elegí otro día.`); }
    if (cart.length && dia && !hora) { $("cuandoMuestra").scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" }); return toast("Elegí a qué hora lo retirás."); }
    if (cart.length && !dia && !M.diaEnSeccion) { $("cuandoMuestra").scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" }); return toast(M.cuandoFalta || "Elegí qué día lo retirás."); }
    const campo = $("field-fecha"); if (campo) campo.value = textoCuando();
    enviarOriginal();
  };

  /* 3) el pedido queda en su Mi tienda de muestra */
  const registrarOriginal = registrarPedido;
  registrarPedido = function (fields) {
    if (M.sinPanel) return registrarOriginal(fields);
    const por = (ids) => { const f = APP_CONFIG.orderFields.find((x) => ids.includes(x.id)); return f ? String(fields[f.label] || "") : ""; };
    const usados = ["nombre", "telefono", "celular", "fecha", "dia", "retiro"];
    PLDemo.guardarPedido({
      cliente: por(["nombre"]), telefono: por(["telefono", "celular"]), retiro_fecha: dia || null, retiro: textoCuando(),
      items: cart.map((i) => ({ cantidad: String(i.qty), nombre: i.name, opciones: optionSummary(i.options, i.id) })),
      total: totalCarrito().total || null,
      nota: APP_CONFIG.orderFields.filter((f) => !usados.includes(f.id) && String(fields[f.label] || "").trim()).map((f) => `${f.label}: ${fields[f.label]}`).join(" · ")
    });
  };

  /* 4) barra flotante y pestañas */
  const carritoOriginal = renderCart;
  renderCart = function () {
    carritoOriginal();
    const n = cart.reduce((a, i) => a + i.qty, 0), { total } = totalCarrito();
    if ($("cartDrawer").classList.contains("open")) renderCuando(); // según lo que haya en el pedido cambia el primer día
    const b = $("barraMuestra"); if (!b) return;
    const antes = b.dataset.n || "0";
    b.classList.toggle("on", n > 0);
    $("barraCant").textContent = n; $("barraTotal").textContent = total ? money(total) : "A cotizar";
    if (Number(n) > Number(antes)) { b.classList.remove("salta"); void b.offsetWidth; b.classList.add("salta"); }
    b.dataset.n = n;
  };
  function marcarTab() {
    const tabs = [...document.querySelectorAll(".tabs-m .tab-m")];
    let act = tabs[0] && tabs[0].dataset.s;
    tabs.forEach((t) => { const s = $(t.dataset.s); if (s && s.getBoundingClientRect().top < 120) act = t.dataset.s; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && tabs.length) act = tabs[tabs.length - 1].dataset.s;
    tabs.forEach((t) => { const on = t.dataset.s === act; if (on && !t.classList.contains("on")) t.parentElement.scrollTo({ left: t.offsetLeft - 16, behavior: "smooth" }); t.classList.toggle("on", on); });
  }
  function estado() {
    const e = $("estadoMuestra"); if (!e) return;
    const ahora = new Date(), h = HORARIO.horasDe(ahora), min = ahora.getHours() * 60 + ahora.getMinutes();
    // el primer día que se puede elegir (respeta anticipación, días cerrados y cierres de fiestas)
    const prox = diasPosibles(30).find((d) => typeof estadoDia !== "function" || !estadoDia(d));
    e.textContent = h && min >= h[0] && min < h[1] ? "Tomando pedidos hoy" : "Tomando pedidos";
    $("chipHorarioMuestra").textContent = M.textoHorario();
    $("chipProximoMuestra").textContent = prox ? `Próximo retiro: ${prox.toLocaleDateString("es-UY", { weekday: "long", day: "numeric" })}` : "";
  }
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".tabs-m .tab-m").forEach((t) => t.onclick = () => $(t.dataset.s).scrollIntoView({ behavior: "smooth" }));
    addEventListener("scroll", marcarTab, { passive: true });
    // Al volver a la pestaña (WhatsApp, otra app, al otro día) se actualizan los días que se pueden elegir.
    document.addEventListener("visibilitychange", () => { if (!document.hidden && catalogProducts.length) { estado(); renderCuando(); if (typeof renderDias === "function") renderDias(); } });
    const b = $("barraMuestra"); if (b) b.onclick = () => openCart();
  });
  // después de cargar todo (app.js arranca en DOMContentLoaded con await)
  const listo = setInterval(() => { if (catalogProducts.length) { clearInterval(listo); estado(); renderCuando(); if (typeof renderDias === "function") renderDias(); if (typeof renderMesa === "function") renderMesa(); } }, 60);
})();
