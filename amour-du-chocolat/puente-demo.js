// Puente entre una web de muestra y su Mi tienda de muestra (carpeta mi-tienda/ de al lado).
// Todo queda en este celular (localStorage): lo que se publica en Mi tienda se ve en la web,
// y los pedidos que se mandan desde la web entran a Mi tienda. Fuente: _comun/puente-demo.js
window.PLDemo = (function () {
  let slug = "";
  const clave = () => "pedidolisto-demo:" + slug;
  const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? def : v; } catch (e) { return def; } };
  const vistaPrevia = new URLSearchParams(location.search).has("vista-previa") && window.parent !== window;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const aMin = (h) => { const [a, b] = String(h).split(":").map(Number); return a * 60 + (b || 0); };

  return {
    vistaPrevia,
    iso,
    // cb(datos): lo publicado en Mi tienda ({ info, productos }) o lo que se está editando si es la vista previa; null si nunca se publicó.
    cargar(s, cb) {
      slug = s;
      if (vistaPrevia) {
        let listo = false;
        const fin = (d) => { if (!listo) { listo = true; cb(d); } };
        addEventListener("message", (e) => { if (e.source === window.parent && e.data && e.data.tipo === "pedidolisto-vista-previa") fin(e.data.datos); });
        window.parent.postMessage({ tipo: "pedidolisto-pido-vista-previa" }, "*");
        setTimeout(() => fin(null), 1500);
        return;
      }
      let db = leer(clave() + ":db", null);
      if (db && db.version !== ((window.DEMO_DATOS || {}).version || 5)) db = null; // de una versión anterior de la muestra (igual que en mi-tienda/demo-local.js)
      // Las fotos se guardan aparte, una sola vez (ver empacar en mi-tienda/demo-local.js).
      const F = (v) => v && v.startsWith("foto-demo:") ? (window.DEMO_FOTOS || {})[v.slice(10)] || "" : /^foto:\d+$/.test(v || "") ? (db.fotos || [])[+v.slice(5)] || "" : v;
      let pub = (db && db.comercios && db.comercios[0] && db.comercios[0].publicado) || null;
      if (pub) { pub.productos.forEach((p) => { p.imagen_url = F(p.imagen_url); }); if (pub.info) pub.info.hero_foto = F(pub.info.hero_foto); }
      // Si en este celular todavía no se abrió su Mi tienda, la web muestra lo que Mi tienda trae publicado de entrada (mi-tienda/datos-demo.js).
      const D = window.DEMO_DATOS;
      if (!pub && D && D.slug === s) pub = {
        info: D.borrador,
        productos: D.productos.map((p, i) => ({ precio_anterior: null, descripcion_larga: "", etiqueta: "", imagen_url: "", destacado: false, oferta: false, stock: null, opciones: [], encargo_hasta: null, ...p, orden: i + 1 }))
      };
      // "Cuántos quedan" se ve al instante, sin publicar (como en la web de verdad).
      if (pub && db) pub.productos.forEach((p) => { const vivo = db.productos.find((x) => x.id === p.id); if (vivo) p.stock = vivo.stock; });
      cb(pub);
    },
    // Guarda el pedido para que aparezca en Mi tienda. retiro_fecha en formato 2026-12-24.
    guardarPedido(p) {
      if (vistaPrevia) return;
      const lista = leer(clave() + ":pedidos", []);
      // Tocar "Enviar" dos veces no anota dos pedidos iguales.
      const igual = (x) => JSON.stringify([x.cliente, x.telefono, x.retiro_fecha, x.retiro, x.items, x.total, x.nota]);
      if (lista.some((x) => igual(x) === igual(p) && Date.now() - new Date(x.created_at) < 30 * 60e3)) return;
      lista.push({ id: `web${Date.now()}-${lista.length + 1}`, created_at: new Date().toISOString(), estado: "nuevo", ...p });
      try { localStorage.setItem(clave() + ":pedidos", JSON.stringify(lista)); } catch (e) { /* sin lugar: igual sale por WhatsApp */ }
    },
    // Horario: semana = 7 lugares (domingo a sábado) con null o ["09:00", "20:00"]; cerrados = fechas sueltas.
    // Devuelve horasDe(fecha) -> [abre, cierra] en minutos, o null si ese día no se retira.
    horario(semana, cerrados) {
      const horasDe = (f) => {
        if ((cerrados || []).includes(iso(f))) return null;
        const h = semana[f.getDay()];
        return h ? [aMin(h[0]), aMin(h[1])] : null;
      };
      return { horasDe, semana, cerrados: cerrados || [] };
    },
    // Próximos días en que se puede retirar, desde "desde" (Date) en adelante.
    proximosDias(horario, desde, cuantos) {
      const d = new Date(desde); d.setHours(0, 0, 0, 0);
      const out = [];
      for (let i = 0; out.length < cuantos && i < 90; i++) { if (horario.horasDe(d)) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
      return out;
    },
    // Turnos de 30 minutos para retirar ese día; si es hoy, desde "margen" minutos después de ahora.
    turnos(horario, fecha, ahora, margen) {
      const h = horario.horasDe(fecha);
      if (!h) return [];
      const esHoy = iso(fecha) === iso(ahora);
      const desde = esHoy ? Math.max(h[0] + 30, ahora.getHours() * 60 + ahora.getMinutes() + margen) : h[0] + 30;
      const out = [];
      for (let m = Math.ceil(desde / 30) * 30; m < h[1]; m += 30) out.push(`${Math.floor(m / 60)}:${m % 60 ? "30" : "00"}`);
      return out;
    },
    // Texto corto del horario: "Mar a sáb 11 a 20 · dom 12 a 16".
    textoHorario(semana) {
      const N = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
      const hh = (x) => x.replace(/^0/, "").replace(":00", "");
      const grupos = [];
      [1, 2, 3, 4, 5, 6, 0].forEach((d) => {
        const h = semana[d]; if (!h) return;
        const k = h.join("-"), g = grupos[grupos.length - 1];
        if (g && g.k === k && g.fin === (d + 6) % 7) { g.fin = d; g.n++; } else grupos.push({ k, ini: d, fin: d, n: 1, h });
      });
      const t = grupos.map((g) => `${g.n === 1 ? N[g.ini] : `${N[g.ini]} a ${N[g.fin]}`} ${hh(g.h[0])} a ${hh(g.h[1])}`).join(" · ");
      return t ? t.charAt(0).toUpperCase() + t.slice(1) : "A confirmar";
    }
  };
})();
