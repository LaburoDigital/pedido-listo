(function () {
  const plata = (n) => `$${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`, V = VENTA;
  const wa = (texto) => `https://wa.me/${String(V.whatsapp || "").replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
  const poner = (sel, href) => document.querySelectorAll(sel).forEach((a) => { a.href = href; a.target = "_blank"; a.rel = "noopener"; });
  if (V.precios) {
    const { normal: n, fundador: f } = V.precios;
    document.getElementById("planes").innerHTML = `
      <div class="plan top"><h3>Fundador</h3><p class="para">Para los primeros locales que se suman.</p>
        <p class="mes"><b>${plata(f.mes)}</b> por mes <del>${plata(n.mes)}</del></p>
        <p class="inicio">Armarla: <b>${plata(f.inicio)}</b>, una sola vez <del>${plata(n.inicio)}</del></p>
        <span class="ahorro">Ahorrás ${plata(n.inicio - f.inicio + 12 * (n.mes - f.mes))} el primer año</span>
        <p class="cond">El precio por mes queda fijo todo el primer año. A cambio, me contás cómo te fue y lo puedo mostrar.</p>
        <a class="btn" data-plan="Fundador" href="#">Quiero ser fundador <i>${plata(f.mes)}/mes</i></a></div>
      <div class="plan"><h3>Normal</h3><p class="para">La misma web, sin nada a cambio.</p>
        <p class="mes"><b>${plata(n.mes)}</b> por mes</p>
        <p class="inicio">Armarla: <b>${plata(n.inicio)}</b>, una sola vez</p>
        <a class="link" data-plan="Normal" href="#">Prefiero este</a></div>`;
    document.getElementById("precios").hidden = false;
    document.querySelectorAll("[data-plan]").forEach((a) => { a.href = wa(`${V.mensaje} Me interesa el precio ${a.dataset.plan}.`); a.target = "_blank"; a.rel = "noopener"; });
  }
  poner("[data-wa]", wa(V.mensaje)); poner("[data-demo]", V.demo); poner("[data-panel]", V.panel);

  // El botón fijo aparece cuando el de arriba ya no se ve, y se va cuando hay otro a la vista.
  const fija = document.getElementById("fija"), otros = [...document.querySelectorAll(".btn")].filter((b) => !fija.contains(b)).concat(document.getElementById("planes")), vistos = new Set();
  const mira = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
    fija.classList.toggle("on", !vistos.size); fija.firstElementChild.tabIndex = vistos.size ? -1 : 0;
  });
  otros.forEach((b) => mira.observe(b));

  // El total del pedido cuenta cuando se arma, una sola vez.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const el = document.getElementById("total"), hasta = 1930, desde = performance.now() + 1750;
    el.setAttribute("aria-label", plata(hasta));
    const paso = (t) => { const p = Math.min(1, Math.max(0, (t - desde) / 600)); el.textContent = plata(p < 1 ? Math.round(hasta * (1 - Math.pow(2, -10 * p))) : hasta); if (p < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }
})();
