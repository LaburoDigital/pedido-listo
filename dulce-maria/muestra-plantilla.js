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
  let INFO = { semana: M.semana, cerrado_fechas: [], aviso: "", promo_texto: "" };
  let HORARIO = PLDemo.horario(INFO.semana, []);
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
  if (!M.sinPanel) loadProducts = async function () {
    await cargarOriginal();
    const pub = await new Promise((r) => PLDemo.cargar(M.slug, r));
    if (!pub) return;
    INFO = { ...INFO, ...(pub.info || {}) };
    if (!Array.isArray(INFO.semana)) INFO.semana = M.semana;
    HORARIO = PLDemo.horario(INFO.semana, INFO.cerrado_fechas || []);
    const porId = new Map(pub.productos.map((p) => [p.id, p]));
    catalogProducts.forEach((p) => {
      const x = porId.get(p.id);
      if (!x) { p.available = false; return; }
      Object.assign(p, { name: x.nombre, price: Number(x.precio) || 0, oldPrice: x.precio_anterior ? Number(x.precio_anterior) : undefined, short: x.descripcion_corta || p.short, stock: x.stock ?? p.stock, encargoHasta: x.encargo_hasta || undefined, badge: x.etiqueta || p.badge, featured: !!x.destacado });
      if (x.imagen_url) p.image = x.imagen_url;
    });
    const conocidos = new Set(catalogProducts.map((p) => p.id));
    pub.productos.filter((x) => !conocidos.has(x.id)).forEach((x, i) => catalogProducts.push({
      id: x.id, name: x.nombre, category: x.categoria || "Otros", short: x.descripcion_corta || "", description: x.descripcion_larga || x.descripcion_corta || "",
      price: Number(x.precio) || 0, image: x.imagen_url || "", tags: [], order: 50 + i, available: true, stock: x.stock ?? undefined, optionGroups: []
    }));
    const av = $("avisoMuestra"); if (av) { av.textContent = INFO.aviso || ""; av.hidden = !INFO.aviso; }
    APP_CONFIG.promo = INFO.promo_texto ? { texto: INFO.promo_texto, hasta: INFO.promo_hasta || "" } : null;
    if (typeof renderPromo === "function") renderPromo();
  };

  /* 2) día y hora */
  const primerDia = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (M.anticipacion || 0)); return d; };
  const turnos = (f) => PLDemo.turnos(HORARIO, desdeIso(f), new Date(), 60).filter((t) => t.endsWith(":00"));
  function textoCuando() { return dia ? `${largo(dia)}${hora ? `, a las ${hora}` : ""}` : ""; }
  M.abreEl = (d) => !!HORARIO.horasDe(d); // lo usa encargo.js para no ofrecer días cerrados
  M.textoHorario = () => PLDemo.textoHorario(INFO.semana);

  function renderCuando() {
    const box = $("cuandoMuestra"); if (!box) return;
    if (M.diaEnSeccion) dia = typeof diaElegido !== "undefined" ? diaElegido : "";
    const dias = PLDemo.proximosDias(HORARIO, primerDia(), 12);
    if (!M.diaEnSeccion && dia && !dias.some((d) => iso(d) === dia)) dia = "";
    const horas = dia ? turnos(dia) : [];
    if (!horas.includes(hora)) hora = "";
    box.innerHTML = `<h3>${M.cuandoTitulo || "¿Cuándo lo retirás?"}</h3>
      ${M.diaEnSeccion
        ? `<p class="cuando-dia">${dia ? `<strong>${mayus(largo(dia))}</strong>` : "Todavía no elegiste el día."} <button type="button" class="cuando-cambiar" id="cuandoCambiar">${dia ? "Cambiar" : "Elegir día"}</button></p>`
        : `<div class="cuando-dias">${dias.map((d) => `<button type="button" class="cuando-chip dia-m ${iso(d) === dia ? "on" : ""}" data-f="${iso(d)}"><small>${d.toLocaleDateString("es-UY", { weekday: "short" }).replace(".", "")}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString("es-UY", { month: "short" }).replace(".", "")}</small></button>`).join("")}</div>`}
      ${dia ? `<div class="cuando-etq">¿A qué hora?</div><div class="cuando-horas">${horas.map((h) => `<button type="button" class="cuando-chip ${h === hora ? "on" : ""}" data-h="${h}">${h}</button>`).join("")}</div>` : ""}`;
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
    if (cart.length && M.diaEnSeccion) renderCuando();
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
      total: cart.reduce((a, i) => a + (Number(i.price) || 0) * i.qty, 0),
      nota: APP_CONFIG.orderFields.filter((f) => !usados.includes(f.id) && String(fields[f.label] || "").trim()).map((f) => `${f.label}: ${fields[f.label]}`).join(" · ")
    });
  };

  /* 4) barra flotante y pestañas */
  const carritoOriginal = renderCart;
  renderCart = function () {
    carritoOriginal();
    const n = cart.reduce((a, i) => a + i.qty, 0), total = cart.reduce((a, i) => a + (Number(i.price) || 0) * i.qty, 0);
    const b = $("barraMuestra"); if (!b) return;
    const antes = b.dataset.n || "0";
    b.classList.toggle("on", n > 0);
    $("barraCant").textContent = n; $("barraTotal").textContent = money(total);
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
    const prox = PLDemo.proximosDias(HORARIO, primerDia(), 30).find((d) => typeof estadoDia !== "function" || !estadoDia(d));
    e.textContent = h && min >= h[0] && min < h[1] ? "Tomando pedidos hoy" : "Tomando pedidos";
    $("chipHorarioMuestra").textContent = M.textoHorario();
    $("chipProximoMuestra").textContent = prox ? `Próximo retiro: ${prox.toLocaleDateString("es-UY", { weekday: "long", day: "numeric" })}` : "";
  }
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".tabs-m .tab-m").forEach((t) => t.onclick = () => $(t.dataset.s).scrollIntoView({ behavior: "smooth" }));
    addEventListener("scroll", marcarTab, { passive: true });
    const b = $("barraMuestra"); if (b) b.onclick = () => openCart();
  });
  // después de cargar todo (app.js arranca en DOMContentLoaded con await)
  const listo = setInterval(() => { if (catalogProducts.length) { clearInterval(listo); estado(); renderCuando(); if (typeof renderDias === "function") renderDias(); } }, 60);
})();
