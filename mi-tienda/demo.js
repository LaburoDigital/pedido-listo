// Mi tienda de muestra (?demo=carpeta del comercio): sin cuenta, guardado en este celular.
// Los datos de arranque vienen del datos-demo.js de ese comercio (window.DEMO_DATOS). Lo que publicás acá lo ve la web
// del comercio abierta en el mismo celular, y los pedidos que se mandan desde esa web entran acá.
// Para volver a empezar: mi-tienda/?demo=…&reiniciar
(function () {
  const D = window.DEMO_DATOS;
  const COMERCIO_ID = "00000000-0000-4000-8000-000000000001";
  const ADMIN = "admin@ejemplo.com", DUENA = "duena@ejemplo.com", ENCARGADA = "encargada@ejemplo.com", MOSTRADOR = "mostrador@ejemplo.com";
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
      // datos guardados por una versión anterior de la muestra (sin fotos o sin cuentas): se empieza de cero
      return g && g.version === VERSION && g.cuentas ? desempacar(g) : null;
    } catch (e) { return null; }
  })();
  // Los pedidos de ejemplo van contados desde hoy: si se abre otro día, se arman de nuevo y siempre hay algo para mañana.
  const HOY = new Date().toLocaleDateString("sv");
  // Hasta cuándo se le guarda lo suyo a un pedido sin confirmar: 12 horas como mínimo y, si el comercio estaba cerrado,
  // hasta que haya tenido 3 horas abierto para verlo. Nunca más de 7 días. Sin horario cargado: 12 horas.
  // La misma cuenta está en la base (función guardado_hasta) y en motor/base.js.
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
  const pedidosDeEjemplo = () => D.pedidos.map(([cliente, telefono, diasRetiro, hora, items, total, nota, estado, horas], i) => {
      const f = new Date(); f.setHours(0, 0, 0, 0); f.setDate(f.getDate() + diasRetiro);
      // nadie retira con el local cerrado: pasa al próximo día abierto
      const { semana, cerrado_fechas = [] } = D.borrador, cerrado = () => (semana && !semana[f.getDay()]) || cerrado_fechas.includes(f.toLocaleDateString("sv"));
      for (let k = 0; diasRetiro >= 0 && k < 14 && cerrado(); k++) f.setDate(f.getDate() + 1);
      const iso = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;
      return {
        id: `ped${i + 1}`, comercio_id: COMERCIO_ID, cliente, telefono, total, nota, estado,
        retiro: f.toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" }) + (hora ? ` a las ${hora}` : ""),
        retiro_fecha: iso,
        items: items.map(([cantidad, nombre, opciones]) => ({ cantidad, nombre, opciones: opciones || "" })),
        created_at: new Date(Date.now() - horas * 3600e3).toISOString(),
        apartado_hasta: new Date(guardadoHasta(Date.now() - horas * 3600e3, D.borrador)).toISOString()
      };
    });
  const db = guardado || {
    version: VERSION,
    admins: [{ email: ADMIN }],
    comercios: [{
      id: COMERCIO_ID, slug: D.slug, nombre: D.nombre,
      web_url: new URL(window.DEMO_WEB + "?demo", location.href).href, publicado_at: now(), cambios_at: now(), borrador: D.borrador
    }],
    productos: D.productos.map((p, i) => ({
      comercio_id: COMERCIO_ID, precio_anterior: null, descripcion_larga: "", etiqueta: "", imagen_url: "",
      destacado: false, oferta: false, disponible: true, stock: null, opciones: [], encargo_hasta: null,
      borrado_at: null, ...p, orden: i + 1, updated_at: now()
    })),
    dia: HOY,
    pedidos: pedidosDeEjemplo(),
    equipo: [[DUENA, "dueno"], [ENCARGADA, "encargado"], [MOSTRADOR, "mostrador"]].map(([email, rol]) => ({ comercio_id: COMERCIO_ID, email, rol, created_at: now() })),
    cuentas: {}, // las que se crean en la muestra: mail → { clave, temporal }
    cambios: []
  };
  if (db.dia !== HOY) { db.dia = HOY; db.pedidos = [...pedidosDeEjemplo(), ...db.pedidos.filter((p) => !/^ped\d+$/.test(p.id))]; }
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
  // Quién entró: arranca como dueña. Con &entrar abre la pantalla de entrar; con &admin también se puede ver la parte de Pedido Listo.
  const URLP = new URLSearchParams(location.search);
  const sesion = {
    get() { if (URLP.has("entrar") && !sesion.leida) { sesion.leida = true; return ""; } try { return sessionStorage.getItem(CLAVE + ":yo") ?? DUENA; } catch (e) { return sesion.v ?? DUENA; } },
    set(v) { sesion.v = v; sesion.leida = true; try { sessionStorage.setItem(CLAVE + ":yo", v); } catch (e) { /* queda en memoria */ } }
  };
  let yo = sesion.get();
  const copia = (x) => JSON.parse(JSON.stringify(x));
  const comercio = (id) => db.comercios.find((c) => c.id === id) || db.comercios[0];
  const touch = (id) => { comercio(id).cambios_at = now(); };
  // Igual que publicar() en la base: lo visible y no borrado, guardando la versión anterior.
  function publicarDemo(id) {
    const c = comercio(id);
    c.publicado_anterior = c.publicado || null;
    c.publicado_anterior_at = c.publicado ? c.publicado_at : null;
    c.publicado = copia({
      info: c.borrador,
      productos: db.productos.filter((p) => p.comercio_id === c.id && p.disponible && p.nombre && !p.borrado_at).sort((a, b) => a.orden - b.orden)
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
  const aparta = (p) => p.estado === "nuevo" && Date.now() < (p.apartado_hasta ? new Date(p.apartado_hasta).getTime() : new Date(p.created_at).getTime() + HORAS_APARTADO * 3600e3);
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
    db.cambios.push({ id: cambioId++, comercio_id: despues.comercio_id || fila, quien: yo, tabla, fila, accion, antes: antes && copia(antes), despues: copia(despues), deshecho_at: null, created_at: now() });
  }
  let lastUrl = "";
  const ok = (data) => Promise.resolve({ data, error: null });

  function query(table) {
    if (table === "pedidos") traerDeLaWeb();
    let rows = db[table];
    const admin = yo === ADMIN, mios = db.equipo.filter((x) => x.email === yo).map((x) => x.comercio_id);
    if (table === "admins") rows = rows.filter((r) => r.email === yo);
    if (table === "comercios" && !admin) rows = rows.filter((r) => mios.includes(r.id));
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
        if (table === "equipo" && rows.some((r) => r.email === payload.email && r.comercio_id === payload.comercio_id)) return Promise.resolve({ data: null, error: { message: "duplicate key value" } });
        const row = { id: "p" + Date.now(), updated_at: now(), created_at: now(), ...payload };
        if (table === "productos") row.borrado_at = row.borrado_at || null;
        rows.push(row);
        if (table === "productos") { anotar("productos", row.id, null, row); touch(row.comercio_id); }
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
        if (["productos", "comercios"].includes(table) && publicable) match.forEach((r) => touch(r.comercio_id || r.id));
        return ok(single ? copia(match[0]) : copia(match));
      }
      if (op === "delete") {
        db[table] = rows.filter((r) => !match.includes(r));
        return ok(null);
      }
      const copy = JSON.parse(JSON.stringify(match.sort((a, b) => (a.orden || 0) - (b.orden || 0) || (b.id > a.id ? 1 : -1))));
      return ok(single ? copy[0] : copy);
    }
    return q;
  }

  window.supabase = {
    createClient() {
      let cb = null;
      const usuario = () => yo ? { user: { id: yo, email: yo, user_metadata: { clave_temporal: !!(db.cuentas[yo] || {}).temporal } } } : null;
      const entrar = (mail) => { yo = mail; sesion.set(mail); setTimeout(() => cb(mail ? "SIGNED_IN" : "SIGNED_OUT", usuario()), 0); };
      const deEjemploCuentas = [[DUENA, "Dueña"], [ENCARGADA, "Encargada"], [MOSTRADOR, "Mostrador"]].concat(URLP.has("admin") ? [[ADMIN, "Pedido Listo (crea las cuentas)"]] : []);
      window.entrarDemo = entrar;
      return {
        demoEntrar: () => `<div class="muestra-entrar"><p class="hint">Muestra: probá cómo la ve cada uno.</p>${deEjemploCuentas.map(([m, n]) => `<button type="button" class="btn light full" onclick="entrarDemo('${m}')">${n}</button>`).join("")}</div>`,
        auth: {
          onAuthStateChange(fn) { cb = fn; setTimeout(() => fn("INITIAL_SESSION", usuario()), 0); return { data: { subscription: { unsubscribe() {} } } }; },
          async signOut() { entrar(""); return { error: null }; },
          async signInWithPassword({ email, password }) {
            const c = db.cuentas[email], ok = c ? c.clave === password : email === yo;
            if (!ok) return { error: { message: "Invalid login credentials" } };
            if (email !== yo) entrar(email);
            return { error: null };
          },
          async updateUser({ password }) { db.cuentas[yo] = { clave: password, temporal: false }; guardar(); return { data: usuario(), error: null }; },
          async resetPasswordForEmail() { return { error: null }; }
        },
        functions: {
          async invoke(_n, { body }) {
            const otra = db.equipo.some((x) => x.email === body.email && x.comercio_id !== body.comercio);
            if (body.nueva && otra && yo !== "admin@ejemplo.com") return { data: { yaTenia: true }, error: null };
            const p = ["luna", "trigo", "farol", "canela", "nube", "pera", "barco", "limon"], n = () => p[Math.floor(Math.random() * p.length)];
            const clave = `${n()}-${n()}-${n()}-${n()}-${100 + Math.floor(Math.random() * 900)}`;
            db.cuentas[body.email] = { clave, temporal: true };
            guardar();
            return { data: { clave }, error: null };
          }
        },
        from: query,
        async rpc(name, args) {
          const c = comercio(args.p_comercio);
          if (name === "publicar") { publicarDemo(args.p_comercio); guardar(); return { data: now(), error: null }; }
          if (name === "crear_comercio") {
            if (db.comercios.some((x) => x.slug === args.p_slug)) return { data: null, error: { message: "duplicate key value" } };
            const id = "c" + Date.now();
            db.comercios.push({ id, slug: args.p_slug, nombre: args.p_nombre, web_url: args.p_web_url, borrador: { nombre: args.p_nombre }, publicado: null, publicado_at: null, cambios_at: now() });
            guardar();
            return { data: id, error: null };
          }
          if (name === "poner_stock") {
            const p = db.productos.find((x) => x.id === args.p_producto), antes = copia(p);
            p.stock = args.p_stock; anotar("productos", p.id, antes, p); guardar();
            return { data: true, error: null };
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
            const c = x && comercio(x.comercio_id);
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
            if (x.accion === "crear" || sinStock(x.antes) !== sinStock(x.despues)) touch(c.id);
            guardar();
            return { data: null, error: null };
          }
          return { data: null, error: { message: "Eso no anda en la muestra." } };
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
