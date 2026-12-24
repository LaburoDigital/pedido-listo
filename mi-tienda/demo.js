// Mi tienda de muestra (?demo=carpeta del comercio): sin cuenta, guardado en este celular.
// Los datos de arranque vienen del datos-demo.js de ese comercio (window.DEMO_DATOS). Lo que publicás acá lo ve la web
// del comercio abierta en el mismo celular, y los pedidos que se mandan desde esa web entran acá.
// Para volver a empezar: mi-tienda/?demo=…&reiniciar
(function () {
  const D = window.DEMO_DATOS;
  const COMERCIO_ID = "00000000-0000-4000-8000-000000000001";
  const CLAVE = "pedidolisto-demo:" + D.slug;
  const now = () => new Date().toISOString();
  const VERSION = D.version || 1; // si cambian los datos de arranque de un comercio, subir "version" en su datos-demo.js
  // Cada foto se guarda una sola vez (aparece en productos, publicado e historial) y las de ejemplo ni se guardan:
  // el celular da poco lugar. Formato: "foto-demo:<producto>" o "foto:<n>", que apunta a la lista "fotos".
  const deEjemplo = new Map(Object.entries(window.DEMO_FOTOS || {}).map(([id, d]) => [d, "foto-demo:" + id]));
  const empacar = (o) => {
    const fotos = [], n = new Map();
    const cuerpo = JSON.stringify({ ...o, fotos: undefined }, (k, v) => {
      if (typeof v !== "string" || !v.startsWith("data:image")) return v;
      if (deEjemplo.has(v)) return deEjemplo.get(v);
      if (!n.has(v)) { n.set(v, "foto:" + fotos.length); fotos.push(v); }
      return n.get(v);
    });
    return cuerpo.slice(0, -1) + ',"fotos":' + JSON.stringify(fotos) + "}";
  };
  const desempacar = (g) => {
    const f = g.fotos || [], ej = window.DEMO_FOTOS || {};
    delete g.fotos;
    return JSON.parse(JSON.stringify(g), (k, v) => typeof v !== "string" ? v : v.startsWith("foto-demo:") ? ej[v.slice(10)] || "" : /^foto:\d+$/.test(v) ? f[+v.slice(5)] || "" : v);
  };
  const guardado = (() => {
    try {
      if (new URLSearchParams(location.search).has("reiniciar")) { localStorage.removeItem(CLAVE + ":db"); localStorage.removeItem(CLAVE + ":pedidos"); return null; }
      const g = JSON.parse(localStorage.getItem(CLAVE + ":db") || "null");
      // datos guardados por una versión anterior de la muestra (sin fotos): se empieza de cero
      return g && g.version === VERSION ? desempacar(g) : null;
    } catch (e) { return null; }
  })();
  const db = guardado || {
    version: VERSION,
    admins: [],
    comercios: [{
      id: COMERCIO_ID, slug: D.slug, nombre: D.nombre, dueno_email: "demo@pedidolisto.uy",
      web_url: new URL(window.DEMO_WEB + "?demo", location.href).href, publicado_at: now(), cambios_at: now(), borrador: D.borrador
    }],
    productos: D.productos.map((p, i) => ({
      comercio_id: COMERCIO_ID, precio_anterior: null, descripcion_larga: "", etiqueta: "", imagen_url: "",
      destacado: false, oferta: false, disponible: true, stock: null, opciones: [], encargo_hasta: null,
      borrado_at: null, ...p, orden: i + 1, updated_at: now()
    })),
    pedidos: D.pedidos.map(([cliente, telefono, diasRetiro, hora, items, total, nota, estado, horas], i) => {
      const f = new Date(); f.setHours(0, 0, 0, 0); f.setDate(f.getDate() + diasRetiro);
      const iso = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;
      return {
        id: `ped${i + 1}`, comercio_id: COMERCIO_ID, cliente, telefono, total, nota, estado,
        retiro: f.toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" }) + (hora ? ` a las ${hora}` : ""),
        retiro_fecha: iso,
        items: items.map(([cantidad, nombre, opciones]) => ({ cantidad, nombre, opciones: opciones || "" })),
        created_at: new Date(Date.now() - horas * 3600e3).toISOString()
      };
    }),
    equipo: [{ comercio_id: COMERCIO_ID, email: "ayuda@ejemplo.com", created_at: now() }],
    cambios: []
  };
  // Pedidos que mandó la web de muestra desde este celular.
  function traerDeLaWeb() {
    try {
      const web = JSON.parse(localStorage.getItem(CLAVE + ":pedidos") || "[]");
      web.forEach((p) => {
        const ya = db.pedidos.find((x) => x.id === p.id);
        if (!ya) db.pedidos.push({ comercio_id: COMERCIO_ID, estado: "nuevo", ...p });
        else if (p.estado === "cancelado" && ya.estado === "nuevo") Object.assign(ya, { estado: "cancelado", nota: p.nota }); // lo cambió por otro
      });
    } catch (e) { /* sin almacenamiento: queda en memoria */ }
  }
  traerDeLaWeb();
  const guardar = () => { 
    try { localStorage.setItem(CLAVE + ":db", empacar(db)); }
    catch (e) { if (typeof toast === "function") setTimeout(() => toast("En esta muestra no entran más fotos: el último cambio no quedó guardado."), 400); }
  };
  let cambioId = db.cambios.reduce((a, c) => Math.max(a, c.id), 0) + 1;
  let deshaciendo = false;
  const yo = "demo@pedidolisto.uy";
  const copia = (x) => JSON.parse(JSON.stringify(x));
  const touch = () => { db.comercios[0].cambios_at = now(); };
  // Igual que publicar() en la base: lo visible y no borrado, guardando la versión anterior.
  function publicarDemo() {
    const c = db.comercios[0];
    c.publicado_anterior = c.publicado || null;
    c.publicado_anterior_at = c.publicado ? c.publicado_at : null;
    c.publicado = copia({
      info: c.borrador,
      productos: db.productos.filter((p) => p.disponible && p.nombre && !p.borrado_at).sort((a, b) => a.orden - b.orden)
        .map(({ id, nombre, categoria, descripcion_corta, descripcion_larga, precio, precio_anterior, etiqueta, imagen_url, destacado, oferta, orden, opciones, stock, encargo_hasta }) =>
          ({ id, nombre, categoria, descripcion_corta, descripcion_larga, precio, precio_anterior, etiqueta, imagen_url, destacado, oferta, orden, opciones, stock, encargo_hasta }))
    });
    c.publicado_at = now();
  }
  if (!guardado) publicarDemo();
  guardar();
  // Igual que mover_stock() en la base: descuenta al confirmar, devuelve al cancelar. Devuelve el producto que no alcanza, si hay.
  const VENDIDO = ["confirmado", "listo", "entregado"];
  const renglones = (p) => p.items.map((i) => ({ n: Number(i.cantidad) * trae(i.opciones), prod: db.productos.find((x) => i.id ? x.id === i.id : x.nombre === i.nombre) })).filter((i) => i.prod && i.prod.stock !== null);
  const aparta = (p) => p.estado === "nuevo" && Date.now() - new Date(p.created_at) < 12 * 3600e3;
  function moverStock(p, estado) {
    if (VENDIDO.includes(estado) && !VENDIDO.includes(p.estado) && !p.descontado) {
      const pide = new Map(); renglones(p).forEach((i) => pide.set(i.prod, (pide.get(i.prod) || 0) + i.n));
      for (const [prod, n] of pide) {
        const deOtros = aparta(p) ? 0 : db.pedidos.filter((x) => x !== p && aparta(x)).flatMap(renglones).filter((i) => i.prod === prod).reduce((a, i) => a + i.n, 0);
        if (n > prod.stock - deOtros) return prod.nombre;
      }
      pide.forEach((n, prod) => { prod.stock -= n; });
      if (pide.size) p.descontado = Object.fromEntries([...pide].map(([prod, n]) => [prod.id, n]));
    } else if (!VENDIDO.includes(estado) && p.descontado) {
      Object.entries(p.descontado).forEach(([id, n]) => { const prod = db.productos.find((x) => x.id === id); if (prod && prod.stock !== null) prod.stock += n; });
      p.descontado = null;
    }
    return "";
  }
  // Igual que los disparadores de la base: anotan cada cambio para poder deshacerlo.
  function anotar(tabla, fila, antes, despues) {
    let accion = antes ? "editar" : "crear";
    if (tabla === "comercios") accion = "info";
    if (tabla === "productos" && antes) {
      const sinOrden = (x) => { const y = { ...x }; delete y.orden; delete y.updated_at; return JSON.stringify(y); };
      if (sinOrden(antes) === sinOrden(despues)) return;
      if (!antes.borrado_at && despues.borrado_at) accion = "borrar";
      else if (antes.borrado_at && !despues.borrado_at) accion = "recuperar";
    }
    if (deshaciendo) accion = "deshacer";
    db.cambios.push({ id: cambioId++, comercio_id: COMERCIO_ID, quien: yo, tabla, fila, accion, antes: antes && copia(antes), despues: copia(despues), deshecho_at: null, created_at: now() });
  }
  let lastUrl = "";
  const ok = (data) => Promise.resolve({ data, error: null });

  function query(table) {
    if (table === "pedidos") traerDeLaWeb();
    let rows = db[table];
    let op = "select", payload = null, single = false;
    const filters = [];
    const q = {
      select() { return q; },
      order() { return q; },
      eq(col, val) { filters.push((r) => r[col] === val); return q; },
      limit() { return q; },
      single() { single = true; return q; },
      update(p) { op = "update"; payload = p; return q; },
      insert(p) { op = "insert"; payload = p; return q; },
      delete() { op = "delete"; return q; },
      then(res, rej) { return run().then((r) => { if (op !== "select") guardar(); return r; }).then(res, rej); }
    };
    function run() {
      const match = rows.filter((r) => filters.every((f) => f(r)));
      if (op === "insert") {
        if (table === "equipo" && rows.some((r) => r.email === payload.email)) return Promise.resolve({ data: null, error: { message: "duplicate key value" } });
        const row = { id: "p" + Date.now(), updated_at: now(), created_at: now(), ...payload };
        if (table === "productos") row.borrado_at = row.borrado_at || null;
        rows.push(row);
        if (table === "productos") { anotar("productos", row.id, null, row); touch(); }
        return ok(single ? copia(row) : [copia(row)]);
      }
      if (op === "update") {
        if (table === "pedidos" && payload.estado) for (const r of match) {
          const falta = moverStock(r, payload.estado);
          if (falta) return Promise.resolve({ data: null, error: { message: "NO_ALCANZA", details: falta } });
        }
        let publicable = false; // el stock se ve al instante: cambiarlo solo no deja "Cambios sin publicar"
        match.forEach((r) => {
          const antes = copia(r);
          Object.assign(r, payload);
          if (Object.keys(payload).some((k) => k !== "stock" && JSON.stringify(antes[k] ?? null) !== JSON.stringify(r[k] ?? null))) publicable = true;
          if (table === "productos") anotar("productos", r.id, antes, r);
          if (table === "comercios" && "borrador" in payload) anotar("comercios", r.id, { ...antes }.borrador, r.borrador);
        });
        if (table !== "pedidos" && publicable) touch();
        return ok(single ? copia(match[0]) : copia(match));
      }
      if (op === "delete") {
        db[table] = rows.filter((r) => !match.includes(r)); touch();
        return ok(null);
      }
      const copy = JSON.parse(JSON.stringify(match.sort((a, b) => (a.orden || 0) - (b.orden || 0) || (b.id > a.id ? 1 : -1))));
      return ok(single ? copy[0] : copy);
    }
    return q;
  }

  window.supabase = {
    createClient() {
      const user = { id: "demo", email: "demo@pedidolisto.uy" };
      let cb = null;
      return {
        auth: {
          onAuthStateChange(fn) { cb = fn; setTimeout(() => fn("INITIAL_SESSION", { user }), 0); return { data: { subscription: { unsubscribe() {} } } }; },
          async signOut() { location.href = location.href; },
          async signInWithPassword() { return { error: null }; },
          async signUp() { return { data: {}, error: null }; },
          async signInWithOtp() { return { error: null }; }
        },
        from: query,
        async rpc(name, args) {
          const c = db.comercios[0];
          if (name === "publicar") { publicarDemo(); guardar(); return { data: now(), error: null }; }
          if (name === "mail_habilitado") {
            const e = String(args.p_email || "").trim().toLowerCase();
            return { data: e === yo || db.equipo.some((x) => x.email === e), error: null };
          }
          if (name === "volver_publicacion") {
            if (!c.publicado_anterior) return { data: null, error: { message: "Todavía no hay una versión anterior" } };
            [c.publicado, c.publicado_anterior] = [c.publicado_anterior, c.publicado];
            [c.publicado_at, c.publicado_anterior_at] = [c.publicado_anterior_at, c.publicado_at];
            guardar();
            return { data: c.publicado_at, error: null };
          }
          if (name === "ajustar_stock") {
            const p = db.productos.find((x) => x.id === args.p_producto), antes = copia(p);
            if (p.stock === null) return { data: null, error: null };
            p.stock = Math.max(0, p.stock + args.p_cambio);
            anotar("productos", p.id, antes, p); guardar();
            return { data: p.stock, error: null };
          }
          if (name === "deshacer_cambio") {
            const x = db.cambios.find((k) => k.id === args.p_cambio);
            if (!x || x.deshecho_at) return { data: null, error: { message: "Ese cambio ya se deshizo" } };
            deshaciendo = true;
            if (x.tabla === "comercios") { const antes = copia(c.borrador); c.borrador = copia(x.antes); anotar("comercios", c.id, antes, c.borrador); }
            else {
              const p = db.productos.find((k) => k.id === x.fila);
              const antes = copia(p);
              if (x.accion === "crear") p.borrado_at = now(); else {
                // El stock no vuelve al número viejo (en el medio pudo haber ventas): se deshace la diferencia.
                const a = x.antes.stock, d = x.despues.stock, stock = a === d ? p.stock : a === null || d === null || p.stock === null ? a : Math.max(0, p.stock + a - d);
                Object.assign(p, copia(x.antes), { orden: p.orden, stock });
              }
              anotar("productos", p.id, antes, p);
            }
            deshaciendo = false;
            x.deshecho_at = now();
            const sinStock = (o) => JSON.stringify({ ...o, stock: null, updated_at: null });
            if (x.accion === "crear" || sinStock(x.antes) !== sinStock(x.despues)) touch();
            guardar();
            return { data: null, error: null };
          }
          return { data: null, error: { message: "En el modo demo no se crean comercios." } };
        },
        storage: {
          from() {
            return {
              // En la muestra la foto se guarda achicada dentro del celular, así la web también la ve.
              async upload(_path, blob) {
                try {
                  const bmp = await createImageBitmap(blob);
                  const k = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
                  const cv = document.createElement("canvas");
                  cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
                  cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
                  lastUrl = cv.toDataURL("image/jpeg", 0.72);
                } catch (e) { lastUrl = URL.createObjectURL(blob); }
                return { error: null };
              },
              getPublicUrl() { return { data: { publicUrl: lastUrl } }; }
            };
          }
        }
      };
    }
  };
})();
