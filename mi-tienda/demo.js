// Modo demo del panel (?demo): todo en memoria, no guarda nada.
// Sirve para mostrarle el panel a un comercio sin cuenta y para probar el diseño.
(function () {
  const COMERCIO_ID = "00000000-0000-4000-8000-000000000001";
  const now = () => new Date().toISOString();
  const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=70`;
  const db = {
    admins: [],
    comercios: [{
      id: COMERCIO_ID, slug: "demo", nombre: "Casa Merengue", dueno_email: "demo@pedidolisto.uy",
      web_url: "https://casamerengue-pedidolisto.netlify.app/",
      publicado_at: now(), cambios_at: now(),
      borrador: {
        nombre: "Casa Merengue", subtitulo: "Pastelería de barrio", whatsapp: "59899000000", instagram: "",
        aviso: "Pedidos con 48 h de anticipación", hero_titulo: "Armá tu box y pedilo por WhatsApp.",
        hero_texto: "Elegí paletas, cake pops y boxes, definí sabores y día de retiro, y mandá el pedido completo.",
        hero_foto: img("photo-1558301211-0d8c8ddee6ec"), horario: "Retiro de martes a sábado",
        retiro_texto: "Elegís el día de retiro y te confirmamos por WhatsApp.",
        retiro_lineas: ["Retiro de martes a sábado.", "Pedidos grandes con más anticipación."],
        promo_texto: "10% menos pagando en efectivo",
        promo_hasta: "2026-12-31"
      }
    }],
    productos: [
      ["Box de regalo", "Boxes", 990, "photo-1486427944299-d1955d23e34d", true, [{ nombre: "Tamaño", valores: ["Chico", "Grande"] }], "Más pedido"],
      ["Mini paletas", "Paletas", 120, "photo-1614707267537-b85aaf00c4b7", false, [{ nombre: "Sabor", valores: ["Chocolate", "Oreo", "Dulce de leche"] }], "", null, 4],
      ["Cake pops", "Paletas", 110, "photo-1464349095431-e9a21285b5f3", false, [], "", 140],
      ["Galletas sablé", "Galletas", 450, "photo-1606313564200-e75d5e30476c", false, [], ""]
    ].map(([nombre, categoria, precio, foto, destacado, opciones, etiqueta, anterior, stock], i) => ({
      id: `p${i + 1}`, comercio_id: COMERCIO_ID, nombre, categoria, precio, precio_anterior: anterior || null,
      descripcion_corta: "Hecho a pedido.", descripcion_larga: "", etiqueta, imagen_url: img(foto),
      destacado, oferta: !!anterior, disponible: true, stock: stock ?? null, orden: i + 1, opciones, updated_at: now(),
      encargo_hasta: i === 0 ? "2026-12-22" : null
    })),
    pedidos: [
      ["Lucía Pérez", "099123456", "jueves 17 de diciembre", [["2", "Box de regalo", "Tamaño: Grande"], ["6", "Mini paletas", "Sabor: Oreo"]], 2700, "Es para regalar, ¿le ponen moño?", "nuevo", 2],
      ["Martín Silva", "098765432", "viernes 18 de diciembre", [["12", "Cake pops", ""]], 1320, "", "listo", 20],
      ["Lucía Pérez", "099123456", "sábado 5 de diciembre", [["1", "Galletas sablé", ""]], 450, "", "entregado", 260]
    ].map(([cliente, telefono, retiro, items, total, nota, estado, horas], i) => ({
      id: `ped${i + 1}`, comercio_id: COMERCIO_ID, cliente, telefono, retiro, total, nota, estado,
      items: items.map(([cantidad, nombre, opciones]) => ({ cantidad, nombre, opciones })),
      created_at: new Date(Date.now() - horas * 3600e3).toISOString()
    }))
  };
  const touch = () => { db.comercios[0].cambios_at = now(); };
  let lastUrl = "";
  const ok = (data) => Promise.resolve({ data, error: null });

  function query(table) {
    let rows = db[table];
    let op = "select", payload = null, single = false;
    const filters = [];
    const q = {
      select() { return q; },
      order() { return q; },
      eq(col, val) { filters.push((r) => r[col] === val); return q; },
      single() { single = true; return q; },
      update(p) { op = "update"; payload = p; return q; },
      insert(p) { op = "insert"; payload = p; return q; },
      delete() { op = "delete"; return q; },
      then(res, rej) { return run().then(res, rej); }
    };
    function run() {
      const match = rows.filter((r) => filters.every((f) => f(r)));
      if (op === "insert") {
        const row = { id: "p" + Date.now(), updated_at: now(), ...payload };
        rows.push(row); touch();
        return ok(single ? row : [row]);
      }
      if (op === "update") {
        match.forEach((r) => Object.assign(r, payload));
        touch();
        return ok(single ? match[0] : match);
      }
      if (op === "delete") {
        db[table] = rows.filter((r) => !match.includes(r)); touch();
        return ok(null);
      }
      const copy = JSON.parse(JSON.stringify(match.sort((a, b) => (a.orden || 0) - (b.orden || 0))));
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
          async signOut() { location.href = location.pathname; },
          async signInWithPassword() { return { error: null }; },
          async signUp() { return { data: {}, error: null }; },
          async signInWithOtp() { return { error: null }; }
        },
        from: query,
        async rpc(name) {
          if (name === "publicar") { db.comercios[0].publicado_at = now(); return { data: now(), error: null }; }
          return { data: null, error: { message: "En el modo demo no se crean comercios." } };
        },
        storage: {
          from() {
            return {
              async upload(_path, blob) { lastUrl = URL.createObjectURL(blob); return { error: null }; },
              getPublicUrl() { return { data: { publicUrl: lastUrl } }; }
            };
          }
        }
      };
    }
  };
})();
