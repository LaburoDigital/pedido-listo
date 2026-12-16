// Mi tienda (antes "panel"): el dueño edita su catálogo y publica con un botón.
const sb = window.supabase.createClient(PANEL_CONFIG.url, PANEL_CONFIG.key, {
  auth: { persistSession: true, autoRefreshToken: true }
});

const state = {
  user: null,
  isAdmin: false,
  comercios: [],
  comercio: null,
  productos: [],
  tab: "productos",
  loginMode: "entrar",
  loginEmail: ""
};

const app = document.getElementById("app");

// ---------- utilidades ----------
function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function money(n) {
  if (n === null || n === undefined || n === "") return "Sin precio";
  return "$" + Number(n).toLocaleString("es-UY");
}
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 2600);
}
function slugify(v) {
  return String(v || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function numOrNull(v) {
  const s = String(v ?? "").trim().replace(/\./g, "").replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
function errorText(error) {
  const m = (error && error.message) || String(error || "");
  if (/Invalid login credentials/i.test(m)) return "El mail o la contraseña no coinciden.";
  if (/Email not confirmed/i.test(m)) return "Todavía no confirmaste tu mail. Buscá el mail de confirmación y tocá el link.";
  if (/already registered/i.test(m)) return "Ese mail ya tiene cuenta. Entrá con tu contraseña.";
  if (/Password should be/i.test(m)) return "La contraseña tiene que tener al menos 6 caracteres.";
  if (/rate limit/i.test(m)) return "Se mandaron muchos mails seguidos. Probá de nuevo en un rato.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "No hay conexión. Revisá internet y probá de nuevo.";
  return m || "Algo salió mal. Probá de nuevo.";
}
function hasPending() {
  const c = state.comercio;
  if (!c) return false;
  if (!c.publicado_at) return true;
  return new Date(c.cambios_at) > new Date(c.publicado_at);
}

// ---------- arranque ----------
sb.auth.onAuthStateChange((_event, session) => {
  const user = session ? session.user : null;
  const changed = (user && user.id) !== (state.user && state.user.id);
  state.user = user;
  // setTimeout: no llamar a la base dentro de este aviso (Supabase lo recomienda).
  if (changed || _event === "INITIAL_SESSION") setTimeout(start, 0);
});

async function start() {
  if (!state.user) return renderLogin();
  app.innerHTML = `<div class="center muted">Cargando tu tienda…</div>`;
  const [{ data: admins }, { data: comercios, error }] = await Promise.all([
    sb.from("admins").select("email"),
    sb.from("comercios").select("id, slug, nombre, dueno_email, web_url, borrador, publicado_at, cambios_at").order("nombre")
  ]);
  if (error) {
    app.innerHTML = `<div class="center"><p>${esc(errorText(error))}</p><button class="btn light" onclick="start()">Reintentar</button></div>`;
    return;
  }
  state.isAdmin = !!(admins && admins.length);
  state.comercios = comercios || [];
  if (!state.isAdmin && state.comercios.length === 1) return openComercio(state.comercios[0].id);
  renderComercios();
}

// ---------- login ----------
// Sin contraseña: el dueño pone su mail y le llega un link para entrar.
// Si el link abre una página que no carga, puede pegarlo acá y entra igual.
const PANEL_URL = location.origin + location.pathname;

function renderLogin(message) {
  const enviado = state.loginMode === "enviado";
  app.innerHTML = `
    <div class="login">
      <h1>Tu tienda</h1>
      <p>${enviado
        ? `Te mandamos un mail a <b>${esc(state.loginEmail)}</b>. Abrilo y tocá el link para entrar.`
        : "Poné tu mail y te mandamos un link para entrar. No hace falta contraseña."}</p>
      ${enviado ? `
      <form class="form" id="pasteForm">
        <div class="field"><label for="pegado">¿El link te abrió una página que no carga? Copiá el link del mail (o la dirección de esa página) y pegalo acá</label>
          <input id="pegado" type="url" autocomplete="off" required /></div>
        ${message ? `<div class="note ${message.warn ? "warn" : ""}">${esc(message.text)}</div>` : ""}
        <button class="btn primary full" type="submit" id="pasteBtn">Entrar</button>
        <button class="link-btn" type="button" id="otraVez">Mandar el mail de nuevo o usar otro mail</button>
      </form>` : `
      <form class="form" id="loginForm">
        <div class="field"><label for="email">Mail</label>
          <input id="email" type="email" autocomplete="email" inputmode="email" required value="${esc(state.loginEmail || "")}" /></div>
        ${message ? `<div class="note ${message.warn ? "warn" : ""}">${esc(message.text)}</div>` : ""}
        <button class="btn primary full" type="submit" id="loginBtn">Mandame el link</button>
      </form>`}
    </div>`;
  if (enviado) {
    document.getElementById("otraVez").onclick = () => { state.loginMode = "entrar"; renderLogin(); };
    document.getElementById("pasteForm").onsubmit = async (e) => {
      e.preventDefault();
      const btn = document.getElementById("pasteBtn");
      btn.disabled = true;
      btn.textContent = "Entrando…";
      const error = await entrarConLink(document.getElementById("pegado").value.trim());
      if (error) renderLogin({ text: error, warn: true });
    };
    return;
  }
  document.getElementById("loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const btn = document.getElementById("loginBtn");
    btn.disabled = true;
    btn.textContent = "Mandando…";
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: PANEL_URL } });
    state.loginEmail = email;
    if (error) return renderLogin({ text: errorText(error), warn: true });
    state.loginMode = "enviado";
    renderLogin();
  };
}

// Acepta el link del mail (…/auth/v1/verify?token=…) o la dirección a la que
// llevó (…#access_token=…&refresh_token=…).
async function entrarConLink(texto) {
  let url;
  try { url = new URL(texto); } catch (_) { return "Eso no parece un link. Copialo entero y pegalo de nuevo."; }
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
  if (hash.get("access_token") && hash.get("refresh_token")) {
    const { error } = await sb.auth.setSession({ access_token: hash.get("access_token"), refresh_token: hash.get("refresh_token") });
    return error ? errorText(error) : null;
  }
  if (hash.get("error_description")) return "Ese link ya se usó o venció. Pedí uno nuevo.";
  const token = url.searchParams.get("token") || url.searchParams.get("token_hash");
  if (!token) return "Ese link no sirve para entrar. Copiá el del mail.";
  const type = url.searchParams.get("type") === "signup" ? "signup" : "email";
  const { error } = await sb.auth.verifyOtp({ token_hash: token, type });
  return error ? (/expired|invalid/i.test(error.message) ? "Ese link ya se usó o venció. Pedí uno nuevo." : errorText(error)) : null;
}

async function logout() {
  await sb.auth.signOut();
  state.comercio = null;
  state.loginMode = "entrar";
}

// ---------- lista de comercios (admin o dueño de varios) ----------
function renderComercios() {
  const list = state.comercios.map((c) => `
    <div class="card item" onclick="openComercio('${c.id}')">
      <div class="item-main"><strong>${esc(c.nombre)}</strong>
        <span>${esc(c.dueno_email)}</span></div>
      <span class="muted">›</span>
    </div>`).join("");
  app.innerHTML = `
    <div class="top"><div class="wrap top-row">
      <h1>${state.isAdmin ? "Comercios" : "Tus tiendas"}</h1>
      <button class="link-btn" onclick="logout()">Salir</button>
    </div></div>
    <main><div class="wrap">
      ${state.comercios.length ? `<div class="list">${list}</div>` :
        `<div class="card center"><p>Tu cuenta todavía no tiene una tienda.</p><p class="muted small">Pedile a quien te armó la web que la active con este mail: ${esc(state.user.email)}</p></div>`}
      ${state.isAdmin ? `
        <div class="section-title">Nuevo comercio</div>
        <form class="card form" style="padding:14px" id="newForm">
          <div class="field"><label>Nombre</label><input id="nNombre" required /></div>
          <div class="field"><label>Mail del dueño</label><input id="nMail" type="email" inputmode="email" required /></div>
          <div class="field"><label>Dirección de la web (opcional)</label><input id="nWeb" type="url" inputmode="url" placeholder="https://" /></div>
          <p class="hint">El dueño entra a Mi tienda con ese mail (le llega un link, sin contraseña) y ve solo su tienda.</p>
          <button class="btn primary full" type="submit">Crear comercio</button>
        </form>` : ""}
    </div></main>`;
  const f = document.getElementById("newForm");
  if (f) f.onsubmit = async (e) => {
    e.preventDefault();
    const nombre = document.getElementById("nNombre").value.trim();
    const { error } = await sb.rpc("crear_comercio", {
      p_slug: slugify(nombre),
      p_nombre: nombre,
      p_dueno_email: document.getElementById("nMail").value.trim(),
      p_web_url: document.getElementById("nWeb").value.trim() || null
    });
    if (error) return toast(/duplicate/i.test(error.message) ? "Ya hay un comercio con ese nombre." : errorText(error));
    toast("Comercio creado");
    start();
  };
}

// ---------- un comercio ----------
async function openComercio(id) {
  app.innerHTML = `<div class="center muted">Cargando…</div>`;
  const [{ data: c, error: e1 }, { data: productos, error: e2 }] = await Promise.all([
    sb.from("comercios").select("id, slug, nombre, dueno_email, web_url, borrador, publicado_at, cambios_at").eq("id", id).single(),
    sb.from("productos").select("*").eq("comercio_id", id).order("orden").order("nombre")
  ]);
  if (e1 || e2) return toast(errorText(e1 || e2));
  state.comercio = c;
  state.productos = productos || [];
  renderComercio();
}

async function refreshComercio() {
  const { data } = await sb.from("comercios").select("publicado_at, cambios_at, borrador").eq("id", state.comercio.id).single();
  if (data) Object.assign(state.comercio, data);
  renderPublishBar();
}

function renderComercio() {
  const c = state.comercio;
  const many = state.isAdmin || state.comercios.length > 1;
  app.innerHTML = `
    <div class="top"><div class="wrap">
      <div class="top-row">
        ${many ? `<button class="link-btn" onclick="state.comercio=null; renderComercios()">‹ Volver</button>` : ""}
        <h1>${esc((c.borrador && c.borrador.nombre) || c.nombre)}</h1>
        ${c.web_url ? `<a class="link-btn" href="${esc(c.web_url)}" target="_blank" rel="noopener">Ver web</a>` : ""}
        ${many ? "" : `<button class="link-btn" onclick="logout()">Salir</button>`}
      </div>
      <div class="tabs">
        <button class="tab ${state.tab === "productos" ? "on" : ""}" data-tab="productos" onclick="setTab('productos')">Productos</button>
        <button class="tab ${state.tab === "pedidos" ? "on" : ""}" data-tab="pedidos" onclick="setTab('pedidos')">Pedidos</button>
        <button class="tab ${state.tab === "comercio" ? "on" : ""}" data-tab="comercio" onclick="setTab('comercio')">Mi tienda</button>
      </div>
    </div></div>
    ${window.PANEL_DEMO ? `<div class="wrap"><div class="note warn small" style="margin-top:12px">Modo demo: probá todo lo que quieras, no se guarda nada.</div></div>` : ""}
    <main><div class="wrap" id="tabBody"></div></main>
    <div class="publish-bar"><div class="wrap publish-row" id="publishRow"></div></div>`;
  renderTab();
  renderPublishBar();
}

function setTab(t) {
  state.tab = t;
  document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("on", b.dataset.tab === t));
  renderTab();
  window.scrollTo(0, 0);
}

function renderTab() {
  if (state.tab === "productos") renderProductos();
  else if (state.tab === "pedidos") renderPedidos();
  else renderInfo();
}

function renderPublishBar() {
  const row = document.getElementById("publishRow");
  if (!row) return;
  const pending = hasPending();
  const when = state.comercio.publicado_at ? new Date(state.comercio.publicado_at) : null;
  const whenText = when ? when.toLocaleString("es-UY", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
  row.innerHTML = `
    <div class="publish-state ${pending ? "pending" : ""}">
      <strong>${pending ? "Cambios sin publicar" : "Tu web está al día"}</strong>
      ${pending ? "Tu web todavía muestra la versión anterior." : (whenText ? `Publicado ${esc(whenText)}` : "")}
    </div>
    <button class="btn primary" id="publishBtn" ${pending ? "" : "disabled"}>Publicar</button>`;
  document.getElementById("publishBtn").onclick = publicar;
}

async function publicar() {
  const btn = document.getElementById("publishBtn");
  btn.disabled = true;
  btn.textContent = "Publicando…";
  const { error } = await sb.rpc("publicar", { p_comercio: state.comercio.id });
  if (error) {
    toast(errorText(error));
    btn.disabled = false;
    btn.textContent = "Publicar";
    return;
  }
  await refreshComercio();
  toast(window.PANEL_DEMO ? "Publicado (en el demo la web no cambia)." : "Publicado. Tu web ya muestra los cambios.");
}

// ---------- productos ----------
function renderProductos() {
  const list = state.productos.map((p, i) => `
    <div class="card item ${p.disponible ? "" : "off"}">
      <div class="order-btns" onclick="event.stopPropagation()">
        <button class="icon-btn" aria-label="Subir" ${i === 0 ? "disabled" : ""} onclick="moveProducto(${i}, -1)">▲</button>
        <button class="icon-btn" aria-label="Bajar" ${i === state.productos.length - 1 ? "disabled" : ""} onclick="moveProducto(${i}, 1)">▼</button>
      </div>
      ${p.imagen_url ? `<img src="${esc(p.imagen_url)}" alt="" loading="lazy" onclick="editProducto('${p.id}')" />` : `<div class="thumb-empty" onclick="editProducto('${p.id}')">Sin foto</div>`}
      <div class="item-main" onclick="editProducto('${p.id}')">
        <strong>${esc(p.nombre || "Sin nombre")}</strong>
        <span>${esc(money(p.precio))}${p.precio_anterior ? ` <s class="was">${esc(money(p.precio_anterior))}</s>` : ""}</span>${p.precio_anterior ? `<span class="pill offer">Oferta</span>` : ""}${p.disponible ? "" : `<span class="pill">Oculto</span>`}${p.encargo_hasta ? `<span class="pill ${hastaPasado(p.encargo_hasta) ? "" : "fiesta"}">${hastaPasado(p.encargo_hasta) ? "Encargos cerrados" : `Hasta el ${esc(fechaCorta(p.encargo_hasta))}`}</span>` : ""}
        ${p.stock != null ? `<div class="stock-step" onclick="event.stopPropagation()">
          <button type="button" class="icon-btn" aria-label="Uno menos" ${p.stock <= 0 ? "disabled" : ""} onclick="changeStock('${p.id}', -1)">−</button>
          <span class="${p.stock === 0 ? "is-out" : ""}">${p.stock === 0 ? "Agotado" : `Quedan ${p.stock}`}</span>
          <button type="button" class="icon-btn" aria-label="Uno más" onclick="changeStock('${p.id}', 1)">+</button>
        </div>` : ""}
      </div>
      <label class="switch" aria-label="Disponible" onclick="event.stopPropagation()">
        <input type="checkbox" ${p.disponible ? "checked" : ""} onchange="toggleDisponible('${p.id}', this.checked)" />
        <span></span>
      </label>
    </div>`).join("");
  document.getElementById("tabBody").innerHTML = `
    <p class="hint" style="margin:0 4px 12px">Tocá un producto para cambiarlo. El interruptor lo muestra u oculta en tu web.</p>
    <div class="list">${list}</div>
    <div style="margin-top:12px"><button class="add-btn" onclick="editProducto(null)">+ Agregar producto</button></div>`;
}

async function toggleDisponible(id, value) {
  const p = state.productos.find((x) => x.id === id);
  const { error } = await sb.from("productos").update({ disponible: value }).eq("id", id);
  if (error) { toast(errorText(error)); return renderProductos(); }
  p.disponible = value;
  renderProductos();
  toast(value ? "Se va a mostrar" : "Oculto de tu web");
  refreshComercio();
}

async function changeStock(id, delta) {
  const p = state.productos.find((x) => x.id === id);
  const value = Math.max(0, (p.stock || 0) + delta);
  const { error } = await sb.from("productos").update({ stock: value }).eq("id", id);
  if (error) return toast(errorText(error));
  p.stock = value;
  renderProductos();
  toast(value === 0 ? "Listo: en tu web sale agotado, con \"Avisame cuando vuelva\"" : `Listo: tu web ya dice que quedan ${value}`);
}

async function moveProducto(i, dir) {
  const j = i + dir;
  const list = state.productos;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  renderProductos();
  const updates = list.map((p, k) => ({ id: p.id, orden: k + 1 })).filter((u, k) => list[k].orden !== u.orden);
  updates.forEach((u) => { list.find((p) => p.id === u.id).orden = u.orden; });
  const results = await Promise.all(updates.map((u) => sb.from("productos").update({ orden: u.orden }).eq("id", u.id)));
  const bad = results.find((r) => r.error);
  if (bad) toast(errorText(bad.error));
  refreshComercio();
}

function categorias() {
  return [...new Set(state.productos.map((p) => p.categoria).filter(Boolean))];
}

function editProducto(id) {
  const p = id ? state.productos.find((x) => x.id === id) : {
    nombre: "", categoria: "", descripcion_corta: "", descripcion_larga: "", precio: null, precio_anterior: null,
    etiqueta: "", imagen_url: "", destacado: false, oferta: false, disponible: true, stock: null, opciones: []
  };
  const ops = [0, 1].map((k) => (p.opciones && p.opciones[k]) || { nombre: "", valores: [] });
  let foto = p.imagen_url || "";

  const bg = document.createElement("div");
  bg.className = "sheet-bg";
  bg.innerHTML = `
    <div class="sheet" role="dialog" aria-label="Producto">
      <div class="grab"></div>
      <div class="sheet-head">
        <button class="link-btn" id="cancelBtn">Cancelar</button>
        <h2>${id ? "Editar producto" : "Nuevo producto"}</h2>
        <button class="link-btn" id="saveTop">Guardar</button>
      </div>
      <form class="form" id="pForm">
        <div class="photo-box" id="photoBox">
          ${foto ? `<img src="${esc(foto)}" alt="" />` : `<span>Sin foto</span>`}
          <button type="button" class="btn light photo-btn" id="photoBtn">${foto ? "Cambiar foto" : "Subir foto"}</button>
          <input type="file" accept="image/*" id="photoInput" hidden />
        </div>
        <div class="field"><label>Nombre</label><input id="fNombre" value="${esc(p.nombre)}" required /></div>
        <div class="row2">
          <div class="field"><label>Precio</label><input id="fPrecio" inputmode="decimal" value="${p.precio ?? ""}" /></div>
          <div class="field"><label>Precio de antes</label><input id="fPrecioAnt" inputmode="decimal" value="${p.precio_anterior ?? ""}" placeholder="Solo si está en oferta" /></div>
        </div>
        <p class="hint offer-hint" id="offerHint"></p>
        <div class="field"><label>Cuántos quedan (opcional)</label><input id="fStock" inputmode="numeric" value="${p.stock ?? ""}" placeholder="Vacío = sin límite" /></div>
        <p class="hint">Si lo completás, tu web muestra cuántos quedan y, en 0, "Agotado" con "Avisame cuando vuelva". Se actualiza al instante, sin Publicar. En la lista lo cambiás con − y +.</p>
        <div class="field"><label>Se encarga hasta (opcional)</label><input id="fHasta" type="date" value="${esc(p.encargo_hasta || "")}" /></div>
        <p class="hint">Para cosas de fiestas: tu web muestra hasta qué día se puede encargar y cuántos días faltan. Pasada esa fecha, deja de tomar encargos sola.</p>
        <div class="field"><label>Categoría</label><input id="fCat" list="catList" value="${esc(p.categoria)}" placeholder="Ej: Tortas" />
          <datalist id="catList">${categorias().map((c) => `<option value="${esc(c)}">`).join("")}</datalist></div>
        <div class="field"><label>Descripción corta</label><input id="fCorta" value="${esc(p.descripcion_corta)}" placeholder="Se ve en la tarjeta" /></div>
        <div class="field"><label>Descripción larga</label><textarea id="fLarga" placeholder="Se ve al abrir el producto">${esc(p.descripcion_larga)}</textarea></div>
        <div class="field"><label>Etiqueta (opcional)</label><input id="fEtiqueta" value="${esc(p.etiqueta)}" placeholder="Ej: Más pedido" /></div>

        <div class="card">
          <div class="toggle-row"><span>Se muestra en la web</span><label class="switch"><input type="checkbox" id="fDisp" ${p.disponible ? "checked" : ""} /><span></span></label></div>
          <div class="toggle-row"><span>Destacado (sale grande)</span><label class="switch"><input type="checkbox" id="fDest" ${p.destacado ? "checked" : ""} /><span></span></label></div>
        </div>

        <div>
          <div class="label" style="margin:0 4px 6px">Opciones para elegir (opcional)</div>
          <div class="card">
            ${ops.map((o, k) => `
              <div class="option-group">
                <div class="field"><label>Opción ${k + 1}</label><input id="oNombre${k}" value="${esc(o.nombre)}" placeholder="${k === 0 ? "Ej: Sabor" : "Ej: Tamaño"}" /></div>
                <div class="field"><label>Valores, separados por coma</label><input id="oValores${k}" value="${esc((o.valores || []).join(", "))}" placeholder="${k === 0 ? "Chocolate, Frutilla" : "Chico, Grande"}" /></div>
              </div>`).join("")}
          </div>
        </div>

        <button class="btn primary full" type="submit" id="saveBtn">Guardar</button>
        ${id ? `<button class="btn danger full" type="button" id="delBtn">Borrar producto</button>` : ""}
        <p class="hint" style="text-align:center">Al guardar no cambia tu web. Cuando termines, tocá Publicar.</p>
      </form>
    </div>`;
  document.body.appendChild(bg);
  document.body.style.overflow = "hidden";
  const close = () => { bg.remove(); document.body.style.overflow = ""; };
  bg.addEventListener("click", (e) => { if (e.target === bg) close(); });
  bg.querySelector("#cancelBtn").onclick = close;
  bg.querySelector("#saveTop").onclick = () => bg.querySelector("#pForm").requestSubmit();

  // Muestra cómo se va a ver la oferta mientras escribe los precios.
  const offerHint = () => {
    const ahora = numOrNull(bg.querySelector("#fPrecio").value.trim());
    const antes = numOrNull(bg.querySelector("#fPrecioAnt").value.trim());
    const el = bg.querySelector("#offerHint");
    if (antes === null) { el.textContent = "Para ponerlo en oferta, escribí el precio de antes. El descuento se calcula solo."; el.classList.remove("on"); return; }
    if (ahora === null || antes <= ahora) { el.textContent = "El precio de antes tiene que ser más alto que el precio."; el.classList.remove("on"); return; }
    const pct = Math.round((antes - ahora) / antes * 100);
    el.textContent = `En tu web se va a ver: ${pct}% menos, tu cliente ahorra $${(antes - ahora).toLocaleString("es-UY")}.`;
    el.classList.add("on");
  };
  bg.querySelector("#fPrecio").addEventListener("input", offerHint);
  bg.querySelector("#fPrecioAnt").addEventListener("input", offerHint);
  offerHint();

  const input = bg.querySelector("#photoInput");
  bg.querySelector("#photoBtn").onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const box = bg.querySelector("#photoBox");
    const btn = bg.querySelector("#photoBtn");
    btn.disabled = true;
    btn.textContent = "Subiendo…";
    try {
      foto = await uploadFoto(file);
      box.querySelector("img, span").outerHTML = `<img src="${esc(foto)}" alt="" />`;
      btn.textContent = "Cambiar foto";
    } catch (err) {
      toast(errorText(err));
      btn.textContent = foto ? "Cambiar foto" : "Subir foto";
    }
    btn.disabled = false;
    input.value = "";
  };

  bg.querySelector("#pForm").onsubmit = async (e) => {
    e.preventDefault();
    const v = (sel) => bg.querySelector(sel).value.trim();
    const opciones = [0, 1].map((k) => ({
      nombre: v(`#oNombre${k}`),
      valores: v(`#oValores${k}`).split(",").map((s) => s.trim()).filter(Boolean)
    })).filter((o) => o.nombre && o.valores.length);
    const row = {
      nombre: v("#fNombre"),
      precio: numOrNull(v("#fPrecio")),
      precio_anterior: numOrNull(v("#fPrecioAnt")),
      categoria: v("#fCat"),
      descripcion_corta: v("#fCorta"),
      descripcion_larga: v("#fLarga"),
      etiqueta: v("#fEtiqueta"),
      imagen_url: foto,
      disponible: bg.querySelector("#fDisp").checked,
      destacado: bg.querySelector("#fDest").checked,
      oferta: false,
      stock: v("#fStock") === "" ? null : Math.max(0, Math.round(Number(v("#fStock")))),
      encargo_hasta: v("#fHasta") || null,
      opciones
    };
    if (row.stock !== null && !Number.isFinite(row.stock)) return toast("En \"Cuántos quedan\" poné un número, o dejalo vacío.");
    if (row.precio_anterior !== null && !(row.precio !== null && row.precio_anterior > row.precio)) {
      return toast("El precio de antes tiene que ser más alto que el precio. Si no está en oferta, dejalo vacío.");
    }
    row.oferta = row.precio_anterior !== null;
    if (!row.oferta) row.precio_anterior = null;
    if (!row.nombre) return toast("Poné un nombre");
    const saveBtn = bg.querySelector("#saveBtn");
    saveBtn.disabled = true;
    let res;
    if (id) {
      res = await sb.from("productos").update(row).eq("id", id).select().single();
    } else {
      row.comercio_id = state.comercio.id;
      row.orden = state.productos.length + 1;
      res = await sb.from("productos").insert(row).select().single();
    }
    saveBtn.disabled = false;
    if (res.error) return toast(errorText(res.error));
    if (id) Object.assign(p, res.data); else state.productos.push(res.data);
    close();
    renderProductos();
    toast("Guardado. Tocá Publicar para verlo en tu web.");
    refreshComercio();
  };

  const del = bg.querySelector("#delBtn");
  if (del) del.onclick = async () => {
    if (!confirm(`¿Borrar "${p.nombre}"? Si solo se terminó, mejor apagá el interruptor.`)) return;
    const { error } = await sb.from("productos").delete().eq("id", id);
    if (error) return toast(errorText(error));
    state.productos = state.productos.filter((x) => x.id !== id);
    close();
    renderProductos();
    toast("Producto borrado");
    refreshComercio();
  };
}

// Achica la foto en el celu antes de subirla (más rápida y liviana).
async function uploadFoto(file) {
  const blob = await resizeImage(file, 1400, 0.82);
  const path = `${state.comercio.id}/${(crypto.randomUUID && crypto.randomUUID()) || Date.now()}.jpg`;
  const { error } = await sb.storage.from("fotos").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw error;
  return sb.storage.from("fotos").getPublicUrl(path).data.publicUrl;
}

function resizeImage(file, max, quality) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No se pudo leer la foto"))), "image/jpeg", quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Esa foto no se pudo abrir. Probá con otra.")); };
    img.src = url;
  });
}

// ---------- datos de la tienda ----------
const INFO_FIELDS = [
  { key: "nombre", label: "Nombre de la tienda" },
  { key: "subtitulo", label: "Qué vendés, en pocas palabras", placeholder: "Ej: Pastelería" },
  { key: "whatsapp", label: "WhatsApp para pedidos", placeholder: "Ej: 59899123456", type: "tel" },
  { key: "instagram", label: "Link de Instagram (opcional)", placeholder: "https://instagram.com/…", type: "url" },
  { key: "aviso", label: "Aviso de arriba", placeholder: "Ej: Pedidos con 48 h de anticipación" },
  { key: "promo_texto", label: "Promo de la tienda (opcional)", placeholder: "Ej: 10% menos pagando en efectivo" },
  { key: "promo_hasta", label: "La promo termina el (opcional)", type: "date", hint: "Ese día a la noche la promo se saca sola de tu web." },
  { key: "hero_titulo", label: "Título de la portada" },
  { key: "hero_texto", label: "Texto de la portada", area: true },
  { key: "horario", label: "Días y horario", placeholder: "Ej: Retiro de martes a sábado" },
  { key: "retiro_texto", label: "Cómo se retira o se envía", area: true },
  { key: "retiro_lineas", label: "Datos importantes, uno por renglón", area: true, lines: true }
];

function renderInfo() {
  const b = state.comercio.borrador || {};
  document.getElementById("tabBody").innerHTML = `
    <form class="form" id="iForm">
      <div>
        <div class="label" style="margin:0 4px 6px">Foto de portada</div>
        <div class="photo-box" id="heroBox">
          ${b.hero_foto ? `<img src="${esc(b.hero_foto)}" alt="" />` : `<span>Sin foto</span>`}
          <button type="button" class="btn light photo-btn" id="heroBtn">Cambiar foto</button>
          <input type="file" accept="image/*" id="heroInput" hidden />
        </div>
      </div>
      ${INFO_FIELDS.map((f) => {
        const val = f.lines ? (b[f.key] || []).join("\n") : (b[f.key] || "");
        return `<div class="field"><label for="i_${f.key}">${esc(f.label)}</label>${f.area
          ? `<textarea id="i_${f.key}" placeholder="${esc(f.placeholder || "")}">${esc(val)}</textarea>`
          : `<input id="i_${f.key}" type="${f.type || "text"}" value="${esc(val)}" placeholder="${esc(f.placeholder || "")}" />`}${f.hint ? `<p class="hint">${esc(f.hint)}</p>` : ""}</div>`;
      }).join("")}
      <button class="btn primary full" type="submit" id="iSave">Guardar cambios</button>
      <p class="hint" style="text-align:center">Al guardar no cambia tu web. Cuando termines, tocá Publicar.</p>
    </form>`;

  let heroFoto = b.hero_foto || "";
  const input = document.getElementById("heroInput");
  document.getElementById("heroBtn").onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const btn = document.getElementById("heroBtn");
    btn.disabled = true;
    btn.textContent = "Subiendo…";
    try {
      heroFoto = await uploadFoto(file);
      document.querySelector("#heroBox img, #heroBox span").outerHTML = `<img src="${esc(heroFoto)}" alt="" />`;
      toast("Foto lista. Tocá Guardar cambios.");
    } catch (err) { toast(errorText(err)); }
    btn.disabled = false;
    btn.textContent = "Cambiar foto";
    input.value = "";
  };

  document.getElementById("iForm").onsubmit = async (e) => {
    e.preventDefault();
    const nuevo = { ...b, hero_foto: heroFoto };
    INFO_FIELDS.forEach((f) => {
      const raw = document.getElementById(`i_${f.key}`).value;
      nuevo[f.key] = f.lines ? raw.split("\n").map((s) => s.trim()).filter(Boolean) : raw.trim();
    });
    if (nuevo.whatsapp) nuevo.whatsapp = nuevo.whatsapp.replace(/\D/g, "");
    const btn = document.getElementById("iSave");
    btn.disabled = true;
    const { error } = await sb.from("comercios").update({ borrador: nuevo }).eq("id", state.comercio.id);
    btn.disabled = false;
    if (error) return toast(errorText(error));
    state.comercio.borrador = nuevo;
    document.querySelector(".top h1").textContent = nuevo.nombre || state.comercio.nombre;
    toast("Guardado. Tocá Publicar para verlo en tu web.");
    refreshComercio();
  };
}

// ---------- fechas de encargo ----------
function hoyIso() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function hastaPasado(f) { return !!f && f < hoyIso(); }
function fechaCorta(f) { const [y, m, d] = String(f).split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("es-UY", { day: "numeric", month: "short" }).replace(".", ""); }

// ---------- pedidos: cada pedido que llega por la web queda guardado acá ----------
state.pedidos = [];
state.pedidosVista = "pendientes";

function waNumero(tel) {
  let n = String(tel || "").replace(/\D/g, "");
  if (/^09\d{7}$/.test(n)) n = "598" + n.slice(1);
  else if (/^9\d{7}$/.test(n)) n = "598" + n;
  return n;
}
function cuando(ts) {
  const d = new Date(ts);
  return d.toLocaleString("es-UY", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).replace(/\./g, "");
}

async function renderPedidos() {
  const body = document.getElementById("tabBody");
  body.innerHTML = `<div class="center muted">Cargando pedidos…</div>`;
  const { data, error } = await sb.from("pedidos").select("*").eq("comercio_id", state.comercio.id).order("created_at", { ascending: false });
  if (state.tab !== "pedidos") return;
  if (error) { body.innerHTML = `<div class="note warn">${esc(errorText(error))}</div>`; return; }
  state.pedidos = (data || []).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  dibujarPedidos();
}

function dibujarPedidos() {
  const body = document.getElementById("tabBody");
  const todos = state.pedidos;
  const pend = todos.filter((p) => p.estado !== "entregado");
  const vista = state.pedidosVista;
  const lista = vista === "pendientes" ? pend : vista === "todos" ? todos : [];
  const clientes = clientesDe(todos);
  const nombreTienda = (state.comercio.borrador && state.comercio.borrador.nombre) || state.comercio.nombre;

  const tarjeta = (p) => {
    const items = Array.isArray(p.items) ? p.items : [];
    const wa = waNumero(p.telefono);
    const saludo = encodeURIComponent(`Hola ${p.cliente || ""}! Te escribo de ${nombreTienda} por tu pedido.`);
    return `
    <div class="card pedido ${p.estado}">
      <div class="pedido-top">
        <strong>${esc(p.cliente || "Sin nombre")}</strong>
        <span class="pill ${p.estado === "nuevo" ? "fiesta" : ""}">${p.estado === "nuevo" ? "Nuevo" : p.estado === "listo" ? "Listo" : "Entregado"}</span>
      </div>
      <div class="hint">${p.retiro ? `Retira: ${esc(p.retiro)} · ` : ""}Llegó ${esc(cuando(p.created_at))}</div>
      <ul class="pedido-items">${items.map((i) => `<li><strong>${esc(i.cantidad)} ×</strong> ${esc(i.nombre)}${i.opciones ? ` <span class="muted">(${esc(i.opciones)})</span>` : ""}</li>`).join("")}</ul>
      ${p.nota ? `<p class="hint">“${esc(p.nota)}”</p>` : ""}
      <div class="pedido-pie">
        <span>${p.total != null ? `Total aprox. <strong>${esc(money(p.total))}</strong>` : ""}</span>
        <span class="pedido-btns">
          ${wa ? `<a class="btn light small" href="https://wa.me/${wa}?text=${saludo}" target="_blank" rel="noopener">Escribirle</a>` : ""}
          ${p.estado === "nuevo" ? `<button class="btn light small" onclick="estadoPedido('${p.id}','listo')">Está listo</button>` : ""}
          ${p.estado !== "entregado" ? `<button class="btn primary small" onclick="estadoPedido('${p.id}','entregado')">Entregado</button>` : ""}
        </span>
      </div>
    </div>`;
  };

  const tarjetaCliente = (c) => {
    const wa = waNumero(c.telefono);
    const texto = encodeURIComponent(`Hola ${c.nombre}! Te escribo de ${nombreTienda}. `);
    return `
    <div class="card cliente">
      <div><strong>${esc(c.nombre || "Sin nombre")}</strong>
        <div class="hint">${c.veces === 1 ? "1 pedido" : `${c.veces} pedidos`} · último ${esc(cuando(c.ultimo))}</div></div>
      ${wa ? `<a class="btn light small" href="https://wa.me/${wa}?text=${texto}" target="_blank" rel="noopener">Escribirle</a>` : ""}
    </div>`;
  };

  body.innerHTML = `
    <div class="seg" role="tablist">
      <button class="${vista === "pendientes" ? "on" : ""}" onclick="vistaPedidos('pendientes')">Por entregar${pend.length ? ` (${pend.length})` : ""}</button>
      <button class="${vista === "todos" ? "on" : ""}" onclick="vistaPedidos('todos')">Todos</button>
      <button class="${vista === "clientes" ? "on" : ""}" onclick="vistaPedidos('clientes')">Clientes${clientes.length ? ` (${clientes.length})` : ""}</button>
    </div>
    ${vista === "clientes"
      ? `<p class="hint" style="margin:0 4px 12px">La gente que ya te compró. Antes de una fecha (Día de la Madre, Navidad) podés escribirles para avisar que ya tomás encargos.</p>
         <div class="list">${clientes.map(tarjetaCliente).join("") || `<div class="center muted">Todavía no hay clientes.</div>`}</div>`
      : `<p class="hint" style="margin:0 4px 12px">Cada pedido que te mandan por tu web queda guardado acá. Solo vos los ves.</p>
         <div class="list">${lista.map(tarjeta).join("") || `<div class="center muted">${vista === "pendientes" ? "No tenés pedidos por entregar." : "Todavía no llegaron pedidos."}</div>`}</div>`}`;
}

function clientesDe(pedidos) {
  const map = new Map();
  pedidos.forEach((p) => {
    const key = waNumero(p.telefono) || (p.cliente || "").toLowerCase();
    if (!key) return;
    const c = map.get(key) || { nombre: p.cliente, telefono: p.telefono, veces: 0, ultimo: p.created_at };
    c.veces += 1;
    if (String(p.created_at) > String(c.ultimo)) { c.ultimo = p.created_at; c.nombre = p.cliente || c.nombre; }
    map.set(key, c);
  });
  return [...map.values()].sort((a, b) => String(b.ultimo).localeCompare(String(a.ultimo)));
}

function vistaPedidos(v) { state.pedidosVista = v; dibujarPedidos(); }

async function estadoPedido(id, estado) {
  const { error } = await sb.from("pedidos").update({ estado }).eq("id", id);
  if (error) return toast(errorText(error));
  const p = state.pedidos.find((x) => x.id === id);
  if (p) p.estado = estado;
  dibujarPedidos();
  toast(estado === "entregado" ? "Listo, pedido entregado" : "Marcado como listo");
}
