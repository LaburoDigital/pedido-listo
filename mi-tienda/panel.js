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
  tiendaVista: "datos",
  papelera: [],
  pedidosNuevos: 0,
  infoSucia: false,
  entra: false,
  ordenando: false,
  abiertos: {}, // qué partes de "Datos" dejó abiertas
  loginMode: "entrar",
  loginEmail: (() => { try { return localStorage.getItem("mitienda:email") || ""; } catch (_) { return ""; } })()
};

const app = document.getElementById("app");

// ---------- utilidades ----------
function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
// Texto que va adentro de un onclick="f(…)": sale entre comillas y ningún carácter puede cortar el código.
function jsArg(v) { return esc(JSON.stringify(String(v ?? ""))); }
// Solo direcciones de verdad (o de la misma carpeta): nada de "javascript:".
function urlOk(u) { return /^(https?:\/\/|\.\.?\/)/i.test(String(u || "").trim()) ? String(u).trim() : ""; }
// Instagram: acepta @usuario, usuario o el link, y guarda siempre el link. Devuelve "" si no es de Instagram.
function instagramUrl(v) {
  const t = String(v || "").trim();
  const usuario = t.match(/^@?([a-z0-9._]{1,30})$/i);
  if (usuario && !/instagram\.com$/i.test(t)) return `https://www.instagram.com/${usuario[1]}/`;
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    if (/^(www\.|m\.)?instagram\.com$/i.test(u.hostname) && u.pathname.length > 1) return `https://www.instagram.com${u.pathname}`;
  } catch (e) { /* no es una dirección */ }
  return "";
}
function money(n) {
  if (n === null || n === undefined || n === "") return "Sin precio";
  return "$" + Number(n).toLocaleString("es-UY");
}
// Aviso de abajo. Con accion ({ texto, fn }) muestra un botón, por ejemplo "Deshacer", y dura más.
// Al abrir una hoja o la vista previa, el aviso anterior se va para no tapar lo que hay que tocar.
function ocultarToast() { const t = document.getElementById("toast"); if (t) t.classList.remove("show"); }

function toast(msg, accion) {
  const t = document.getElementById("toast");
  t.textContent = "";
  const span = document.createElement("span");
  span.textContent = msg;
  t.appendChild(span);
  if (accion) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "toast-btn";
    b.textContent = accion.texto;
    b.onclick = () => { t.classList.remove("show"); accion.fn(); };
    t.appendChild(b);
  }
  // Con una ficha abierta o escribiendo, sale arriba: abajo lo tapa el teclado del celular.
  t.classList.toggle("arriba", !accion && (!!document.querySelector(".sheet-bg") || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName) && document.activeElement.type !== "checkbox"));
  t.classList.toggle("con-accion", !!accion);
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), accion ? 7000 : 2600);
}

// Pregunta antes de algo que conviene pensar dos veces. Devuelve true o false.
function preguntar({ titulo, texto = "", si = "Sí", no = "Cancelar", peligro = false }) {
  return new Promise((resolve) => {
    const bg = document.createElement("div");
    bg.className = "dlg-bg";
    bg.innerHTML = `
      <div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlgT">
        <h2 id="dlgT">${esc(titulo)}</h2>
        ${texto ? `<p>${esc(texto)}</p>` : ""}
        <div class="dlg-btns">
          <button type="button" class="btn light" data-r="0">${esc(no)}</button>
          <button type="button" class="btn ${peligro ? "danger-solid" : "primary"}" data-r="1">${esc(si)}</button>
        </div>
      </div>`;
    const fin = (v) => { bg.remove(); resolve(v); };
    bg.addEventListener("click", (e) => {
      if (e.target === bg) return fin(false);
      const b = e.target.closest("[data-r]");
      if (b) fin(b.dataset.r === "1");
    });
    document.body.appendChild(bg);
    bg.querySelector('[data-r="0"]').focus();
  });
}

// ---------- mails: formato y errores de tipeo comunes ----------
const MAIL_OK = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const DOMINIOS = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com", "live.com", "adinet.com.uy", "vera.com.uy"];
function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// "juan@gmial.com" -> "juan@gmail.com". Devuelve null si no parece un error.
function sugerirMail(email) {
  const [user, dom] = email.split("@");
  if (!user || !dom || DOMINIOS.includes(dom)) return null;
  let mejor = null, dist = 3;
  DOMINIOS.forEach((d) => { const k = distancia(dom, d); if (k < dist) { dist = k; mejor = d; } });
  if (!mejor && /^(gmail|hotmail|outlook|yahoo|icloud)$/.test(dom)) mejor = dom + ".com";
  return mejor ? `${user}@${mejor}` : null;
}
function ayudaUrl(extra) {
  const tienda = state.comercio ? ((state.comercio.borrador && state.comercio.borrador.nombre) || state.comercio.nombre) : "";
  const texto = `Hola! Necesito ayuda con Mi tienda${tienda ? ` de ${tienda}` : ""}.${extra ? " " + extra : ""}`;
  return `https://wa.me/${PANEL_CONFIG.ayudaWhatsapp || ""}?text=${encodeURIComponent(texto)}`;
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
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "No hay conexión. Revisá internet y probá de nuevo.";
  if (/duplicate key/i.test(m)) return "Eso ya está cargado.";
  if (/row-level security|permission denied/i.test(m)) return "No tenés permiso para hacer eso. Si creés que es un error, tocá Ayuda.";
  return m || "Algo salió mal. Probá de nuevo.";
}
// Comercio que por ahora solo guarda pedidos: su web tiene los productos en el código, no se maneja desde acá.
const soloPedidos = () => !!(state.comercio && state.comercio.borrador && state.comercio.borrador.solo_pedidos);

function hasPending() {
  const c = state.comercio;
  if (!c || soloPedidos()) return false;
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

// ---------- movimiento ----------
// Título con la última palabra en cursiva: "Casa Merengue" → Casa <em>Merengue</em>.
function tituloHtml(t) {
  const p = String(t || "").trim().split(/\s+/);
  const ultima = p.pop();
  return `${p.length ? esc(p.join(" ")) + " " : ""}<em>${esc(ultima)}</em>`;
}

const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const numeros = new Map(); // el último valor que se mostró de cada número

const num = (clave, n) => `<span class="num" data-num="${esc(clave)}">${esc(n)}</span>`;

// Gira los números que cambiaron desde la última vez, dígito por dígito.
function girarNumeros(caja) {
  caja.querySelectorAll("[data-num]").forEach((el) => {
    const n = Number(el.textContent), clave = el.dataset.num, antes = numeros.get(clave) ?? 0;
    numeros.set(clave, n);
    if (quieto.matches || !Number.isInteger(n) || n < 0 || antes === n) return;
    const a = String(n), de = String(antes).padStart(a.length, "0").slice(-a.length);
    const tira = document.createElement("span");
    tira.className = "tira";
    tira.setAttribute("aria-hidden", "true");
    [...a].forEach((d, i) => {
      const x = Number(de[i]), y = Number(d), paso = y >= x ? 1 : -1, col = document.createElement("i");
      const pasos = Array.from({ length: Math.abs(y - x) + 1 }, (_, k) => x + k * paso);
      if (paso < 0) pasos.reverse();
      col.dataset.d = pasos.join("\n");
      const lejos = `${-(pasos.length - 1)}lh`;
      col.style.setProperty("--de", paso > 0 ? "0lh" : lejos);
      col.style.setProperty("--a", paso > 0 ? lejos : "0lh");
      col.style.setProperty("--t", `${0.35 + pasos.length * 0.05}s`);
      tira.appendChild(col);
    });
    el.style.setProperty("--num", getComputedStyle(el).color);
    el.appendChild(tira);
    el.classList.add("gira");
    setTimeout(() => { tira.remove(); el.classList.remove("gira"); }, 950);
  });
}

// Se llama después de dibujar una sección. Solo entra con animación si se acaba de abrir (state.entra).
function mostrar(caja) {
  girarNumeros(caja);
  if (!state.entra) return;
  state.entra = false;
  if (quieto.matches) return;
  [...caja.querySelectorAll(".aviso, .seg, .card, .field, .semana-dia, .add-btn")].slice(0, 12).forEach((el, i) => {
    el.classList.add("va");
    el.style.animationDelay = `${i * 45}ms`;
  });
  caja.classList.add("entra");
  clearTimeout(mostrar._t);
  mostrar._t = setTimeout(() => {
    caja.classList.remove("entra");
    caja.querySelectorAll(".va").forEach((el) => { el.classList.remove("va"); el.style.animationDelay = ""; });
  }, 1200);
}

// ---------- login ----------
// Sin contraseña: el dueño pone su mail y le llega un link para entrar.
// Si el link abre una página que no carga, puede pegarlo acá y entra igual.
const PANEL_URL = location.origin + location.pathname;

function renderLogin(message) {
  const enviado = state.loginMode === "enviado";
  app.innerHTML = `
    <div class="login">
      <h1>Tu <em>tienda</em></h1>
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
          <input id="email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required value="${esc(state.loginEmail || "")}" /></div>
        ${message ? `<div class="note ${message.warn ? "warn" : ""}">${esc(message.text)}${message.sugerido ? `
          <div class="note-btns"><button type="button" class="btn light small" id="usarSugerido">Usar ${esc(message.sugerido)}</button>
          <button type="button" class="btn light small" id="mantener">Está bien así</button></div>` : ""}</div>` : ""}
        <button class="btn primary full" type="submit" id="loginBtn">Mandame el link</button>
      </form>`}
      <a class="link-btn ayuda-login" href="${esc(ayudaUrl("No puedo entrar."))}" target="_blank" rel="noopener">Necesito ayuda para entrar</a>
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
  const sug = document.getElementById("usarSugerido");
  if (sug) {
    sug.onclick = () => { document.getElementById("email").value = message.sugerido; mandarLink(message.sugerido, true); };
    document.getElementById("mantener").onclick = () => mandarLink(document.getElementById("email").value.trim().toLowerCase(), true);
  }
  document.getElementById("loginForm").onsubmit = (e) => {
    e.preventDefault();
    mandarLink(document.getElementById("email").value.trim().toLowerCase(), false);
  };
}

// Antes de mandar el link revisa el mail: si tiene un error de tipeo común o no tiene tienda, lo dice
// en vez de dejar a la persona esperando un mail que no va a llegar.
async function mandarLink(email, yaRevisado) {
  state.loginEmail = email;
  if (!MAIL_OK.test(email)) return renderLogin({ text: "Ese mail está incompleto. Fijate que tenga @ y termine en algo como .com", warn: true });
  const sugerido = !yaRevisado && sugerirMail(email);
  if (sugerido) return renderLogin({ text: `¿Quisiste poner ${sugerido}?`, warn: true, sugerido });
  const btn = document.getElementById("loginBtn");
  if (btn) { btn.disabled = true; btn.textContent = "Mandando…"; }
  const chequeo = await sb.rpc("mail_habilitado", { p_email: email });
  if (!chequeo.error && chequeo.data === false) {
    return renderLogin({ text: `${email} no tiene una tienda en Pedido Listo. Revisá que esté bien escrito. Si trabajás en un comercio, pedile al dueño que te sume desde Mi tienda.`, warn: true });
  }
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: PANEL_URL } });
  if (error) return renderLogin({ text: errorText(error), warn: true });
  try { localStorage.setItem("mitienda:email", email); } catch (_) { /* sin almacenamiento */ }
  state.loginMode = "enviado";
  renderLogin();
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
  if (!(await preguntar({ titulo: "¿Salir de Mi tienda?", texto: "Para volver a entrar vas a necesitar un link nuevo por mail.", si: "Salir", no: "Quedarme" }))) return;
  await sb.auth.signOut();
  state.comercio = null;
  state.loginMode = "entrar";
}

// ---------- lista de comercios (admin o dueño de varios) ----------
function renderComercios() {
  const list = state.comercios.map((c) => `
    <div class="card item" onclick="openComercio(${jsArg(c.id)})">
      <div class="item-main"><strong>${esc(c.nombre)}</strong>
        <span>${esc(c.dueno_email)}</span></div>
      <span class="muted">›</span>
    </div>`).join("");
  app.innerHTML = `
    <div class="top"><div class="wrap top-row">
      <h1>${state.isAdmin ? "Comercios" : "Tus <em>tiendas</em>"}</h1>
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
const COMERCIO_COLS = "id, slug, nombre, dueno_email, web_url, borrador, publicado, publicado_at, publicado_anterior_at, cambios_at";

async function openComercio(id) {
  app.innerHTML = `<div class="center muted">Cargando…</div>`;
  const error = await cargarDatos(id);
  if (error) {
    app.innerHTML = `<div class="center"><p>${esc(errorText(error))}</p><button class="btn light" onclick="openComercio(${jsArg(id)})">Reintentar</button></div>`;
    return;
  }
  if (soloPedidos() && state.tab !== "equipo") state.tab = "pedidos";
  if (!soloPedidos() && state.tab === "equipo") state.tab = "productos";
  renderComercio();
}

async function cargarDatos(id) {
  const [{ data: c, error: e1 }, { data: productos, error: e2 }, { data: pedidos }] = await Promise.all([
    sb.from("comercios").select(COMERCIO_COLS).eq("id", id).single(),
    sb.from("productos").select("*").eq("comercio_id", id).order("orden").order("nombre"),
    sb.from("pedidos").select("id, estado, created_at, items").eq("comercio_id", id).eq("estado", "nuevo")
  ]);
  if (e1 || e2) return e1 || e2;
  state.comercio = c;
  usarProductos(productos);
  usarPedidos(pedidos);
  return null;
}
function usarProductos(productos) {
  const todos = (productos || []).sort((a, b) => (a.orden || 0) - (b.orden || 0));
  state.productos = todos.filter((p) => !p.borrado_at);
  state.papelera = todos.filter((p) => p.borrado_at).sort((a, b) => String(b.borrado_at).localeCompare(String(a.borrado_at)));
}
state.pedidosVistos = new Set();
function usarPedidos(pedidos) {
  const nuevos = (pedidos || []).filter((p) => p.estado === "nuevo");
  state.pedidosNuevos = nuevos.length;
  (pedidos || []).forEach((p) => state.pedidosVistos.add(p.id)); // para avisar solo de los que entran
  contarApartados(nuevos);
}

// Vuelve a leer todo (después de deshacer o recuperar) y redibuja lo que se ve.
// Cuántos descuenta cada uno: "Caja x12" son 12, "Media docena" 6. La misma cuenta está en la base (función trae).
function trae(opciones) {
  const t = String(opciones || ""), m = t.match(/\b(?:x ?|(?:caja|pack|paquete|bandeja|bolsa|box|combo)s? (?:de|por|con) )(\d{1,3})\b(?![.,]\d| ?(?:g|grs?|kg|kilos?|cm|ml|cc|l|lts?|litros?|gramos?|porciones|personas|años)\b)/i) || t.match(/\b(\d{1,3}) ?(?:unidades|unid|u)\b/i);
  const docenas = t.match(/\b(\d{1,2}) docenas\b/i), n = m ? Number(m[1]) : /\bmedia docena\b/i.test(t) ? 6 : docenas ? docenas[1] * 12 : /\bdocena\b/i.test(t) ? 12 : 1;
  return n >= 2 && n <= 500 ? n : 1;
}

// ---------- lo apartado: un pedido sin confirmar guarda lo suyo 12 horas ----------
const HORAS_APARTADO = 12; // igual que en la base (función aparta)
const venceApartado = (p) => new Date(p.created_at).getTime() + HORAS_APARTADO * 3600e3;
// Renglones de un pedido que son de un producto con "Cuántos quedan". En la muestra los pedidos de ejemplo no traen id: van por nombre.
const conStock = (p) => (Array.isArray(p.items) ? p.items : []).map((i) => ({ n: Number(i.cantidad) * trae(i.opciones), producto: state.productos.find((x) => i.id ? x.id === i.id : window.PANEL_DEMO && x.nombre === i.nombre) })).filter((i) => i.producto && i.producto.stock != null);
function contarApartados(pedidos) {
  state.apartados = {};
  pedidos.filter((p) => p.estado === "nuevo" && venceApartado(p) > Date.now()).forEach((p) => conStock(p).forEach((i) => { state.apartados[i.producto.id] = (state.apartados[i.producto.id] || 0) + i.n; }));
}

async function recargar() {
  const error = await cargarDatos(state.comercio.id);
  if (error) return toast(errorText(error));
  state.entra = true;
  renderTab();
  renderPublishBar();
  pintarBadge();
}

// ---------- siempre al día ----------
// Con Mi tienda abierta, los pedidos y lo que va quedando se actualizan solos: al volver y cada 30 segundos.
let ultimoToque = 0;
["pointerdown", "keydown", "input"].forEach((e) => document.addEventListener(e, () => { ultimoToque = Date.now(); }, true));
const enAlgo = () => document.querySelector(".sheet-bg, .dlg-bg, .previa") || state.ordenando || Date.now() - ultimoToque < 3000;
async function ponerAlDia() {
  const c = state.comercio;
  if (!c || !state.user || document.hidden || ponerAlDia.ocupado || enAlgo() || !document.getElementById("tabBody")) return;
  ponerAlDia.ocupado = true;
  try {
    const empezo = Date.now();
    const [{ data: productos, error: e1 }, { data: pedidos, error: e2 }, { data: com, error: e3 }] = await Promise.all([
      sb.from("productos").select("*").eq("comercio_id", c.id).order("orden").order("nombre"),
      sb.from("pedidos").select("*").eq("comercio_id", c.id).order("created_at", { ascending: false }),
      sb.from("comercios").select(COMERCIO_COLS).eq("id", c.id).single()
    ]);
    // Si mientras tanto tocó algo, no se le cambia la pantalla: se prueba en la próxima vuelta.
    if (e1 || e2 || e3 || state.comercio !== c || ultimoToque > empezo || enAlgo()) return;
    const foto = () => JSON.stringify([state.productos, state.papelera, (state.pedidos || []).map((p) => [p.id, p.estado, p.nota]), state.pedidosNuevos, state.comercio.borrador]);
    const antes = foto(), nuevos = pedidos.filter((p) => p.estado === "nuevo" && !state.pedidosVistos.has(p.id));
    usarProductos(productos);
    // Con datos de la tienda a medio escribir, los de la base no los pisan.
    if (!state.infoSucia) Object.assign(c, com);
    state.pedidos = pedidos.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    usarPedidos(state.pedidos);
    if (foto() === antes) return;
    pintarBadge(); renderPublishBar();
    if (state.tab === "productos") renderProductos();
    else if (state.tab === "pedidos") dibujarPedidos();
    if (nuevos.length) toast(nuevos.length === 1 ? `Entró un pedido de ${nuevos[0].cliente || "un cliente"}` : `Entraron ${nuevos.length} pedidos`,
      state.tab === "pedidos" ? undefined : { texto: "Ver", fn: () => setTab("pedidos") });
  } finally { ponerAlDia.ocupado = false; }
}
setInterval(ponerAlDia, 30e3);
document.addEventListener("visibilitychange", ponerAlDia);
window.addEventListener("online", ponerAlDia);
if (window.PANEL_DEMO) window.addEventListener("storage", ponerAlDia);

async function refreshComercio() {
  const { data } = await sb.from("comercios").select("publicado, publicado_at, publicado_anterior_at, cambios_at, borrador").eq("id", state.comercio.id).single();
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
        <h1>${tituloHtml((c.borrador && c.borrador.nombre) || c.nombre)}</h1>
        ${urlOk(c.web_url) ? `<a class="link-btn" href="${esc(urlOk(c.web_url))}" target="_blank" rel="noopener">Ver web</a>` : ""}
        <a class="link-btn" href="${esc(ayudaUrl())}" target="_blank" rel="noopener">Ayuda</a>
      </div>
      <div class="tabs">
        ${soloPedidos() ? "" : `<button class="tab ${state.tab === "productos" ? "on" : ""}" data-tab="productos" onclick="setTab('productos')">Productos</button>`}
        <button class="tab ${state.tab === "pedidos" ? "on" : ""}" data-tab="pedidos" onclick="setTab('pedidos')">Pedidos<span class="badge" id="pedidosBadge"></span></button>
        ${soloPedidos()
          ? `<button class="tab ${state.tab === "equipo" ? "on" : ""}" data-tab="equipo" onclick="setTab('equipo')">Quién entra</button>`
          : `<button class="tab ${state.tab === "comercio" ? "on" : ""}" data-tab="comercio" onclick="setTab('comercio')">Mi tienda</button>`}
      </div>
    </div></div>
    ${window.PANEL_DEMO ? `<div class="wrap"><p class="nota-demo">Muestra: probá lo que quieras, se guarda solo en este celular.</p></div>` : ""}
    ${soloPedidos() ? `<div class="wrap"><div class="note small" style="margin-top:12px">Acá ves los pedidos que entran por tu web. Los productos y precios de esta web todavía los cambiamos nosotros: escribinos por Ayuda.</div></div>` : ""}
    <main><div class="wrap" id="tabBody"></div></main>
    ${soloPedidos() ? "" : `<div class="publish-bar"><div class="wrap publish-row" id="publishRow"></div></div>`}`;
  renderTab();
  renderPublishBar();
  pintarBadge();
}

function pintarBadge() {
  const b = document.getElementById("pedidosBadge");
  if (b) b.textContent = state.pedidosNuevos ? String(state.pedidosNuevos) : "";
}

// Si dejó datos de la tienda sin guardar, avisa antes de cambiar de pestaña o cerrar.
async function puedeSalir() {
  if (!state.infoSucia) return true;
  const ok = await preguntar({ titulo: "Tenés cambios sin guardar", texto: "Cambiaste datos de la tienda y no tocaste Guardar.", si: "Salir sin guardar", no: "Volver y guardar", peligro: true });
  if (ok) state.infoSucia = false;
  return ok;
}
window.addEventListener("beforeunload", (e) => { if (state.infoSucia) { e.preventDefault(); e.returnValue = ""; } });

async function setTab(t) {
  if (t !== state.tab && !(await puedeSalir())) return;
  state.entra = true;
  state.tab = t;
  document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("on", b.dataset.tab === t));
  renderTab();
  window.scrollTo(0, 0);
}

function renderTab() {
  if (state.tab === "equipo") {
    document.getElementById("tabBody").innerHTML = `<div id="tiendaBody"></div>
      <div class="pie-tienda">
        <a class="btn light full" href="${esc(ayudaUrl())}" target="_blank" rel="noopener">Necesito ayuda</a>
        <button type="button" class="link-btn" onclick="logout()">Salir de Mi tienda</button>
      </div>`;
    renderEquipo();
  } else if (state.tab === "productos") renderProductos();
  else if (state.tab === "pedidos") renderPedidos();
  else renderInfo();
}

function renderPublishBar() {
  const row = document.getElementById("publishRow");
  if (!row) return;
  // La barra aparece solo cuando hay algo guardado que la web todavía no muestra. El stock no pasa por acá: se ve al instante.
  row.parentElement.hidden = !hasPending();
  if (!hasPending()) { row.innerHTML = ""; return; }
  row.innerHTML = `
    <div class="publish-state pending">
      <strong>${state.comercio.publicado_at ? "Falta publicar" : "Tu web todavía no está publicada"}</strong>
      ${state.comercio.publicado_at ? "Tus cambios todavía no se ven en la web." : "Mirá cómo queda y publicala."}
    </div>
    <button class="btn primary" id="publishBtn">Ver y publicar</button>`;
  document.getElementById("publishBtn").onclick = verYPublicar;
}

// Muestra la web como va a quedar, con Publicar ahí mismo. Si el comercio no tiene web cargada, solo la lista de cambios.
function verYPublicar() {
  if (state.infoSucia) return toast("Primero guardá los datos que cambiaste.");
  if (urlVistaPrevia()) abrirVistaPrevia(); else revisarAntesDePublicar();
}

// ---------- publicar: primero se revisa qué cambia y se puede ver cómo queda ----------
const CAMPOS_PRODUCTO = [
  ["nombre", "nombre"], ["precio", "precio"], ["precio_anterior", "oferta"], ["imagen_url", "foto"],
  ["descripcion_corta", "descripción"], ["descripcion_larga", "más información"], ["opciones", "sabores y tamaños"],
  ["categoria", "tipo de producto"], ["etiqueta", "cartelito"], ["destacado", "tamaño en la web"], ["encargo_hasta", "hasta qué día se pide"]
];
const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const visibles = () => state.productos.filter((p) => p.disponible && (p.nombre || "").trim());

// Lista en palabras de lo que va a cambiar en la web respecto de lo publicado.
function cambiosPendientes() {
  const c = state.comercio;
  const pub = (c.publicado && c.publicado.productos) || [];
  const porId = new Map(pub.map((p) => [String(p.id), p]));
  const lista = [];
  const ahora = visibles();
  ahora.forEach((p) => {
    const antes = porId.get(String(p.id));
    if (!antes) return lista.push(`Se suma ${p.nombre}`);
    if (!igual(antes.precio, p.precio)) lista.push(`${p.nombre}: precio ${money(antes.precio)} → ${money(p.precio)}`);
    const otros = CAMPOS_PRODUCTO.filter(([k]) => k !== "precio" && !igual(antes[k], p[k])).map(([, n]) => n);
    if (otros.length) lista.push(`${p.nombre}: cambia ${otros.join(", ")}`);
  });
  const idsAhora = new Set(ahora.map((p) => String(p.id)));
  pub.filter((p) => !idsAhora.has(String(p.id))).forEach((p) => lista.push(`Sale de la web: ${p.nombre}`));
  const ordenAntes = pub.filter((p) => idsAhora.has(String(p.id))).map((p) => String(p.id));
  const ordenAhora = ahora.filter((p) => porId.has(String(p.id))).map((p) => String(p.id));
  if (!igual(ordenAntes, ordenAhora)) lista.push("Cambia el orden de los productos");
  const infoAntes = (c.publicado && c.publicado.info) || {};
  const infoAhora = c.borrador || {};
  const campos = INFO_FIELDS.filter((f) => !igual(infoAntes[f.key] || (f.lines ? [] : ""), infoAhora[f.key] || (f.lines ? [] : ""))).map((f) => f.label.replace(/ \(opcional\)$/, "").toLowerCase());
  if (!igual(infoAntes.semana || null, infoAhora.semana || null) || !igual(infoAntes.cerrado_fechas || [], infoAhora.cerrado_fechas || [])) campos.push("días y horas para retirar");
  if (!igual(infoAntes.anticipacion, infoAhora.anticipacion)) campos.push("anticipación");
  if (!igual(infoAntes.cupo_dia, infoAhora.cupo_dia)) campos.push("máximo de pedidos por día");
  [["direccion", "dirección"], ["entrega", "envíos"], ["zonas", "zonas de envío"], ["pagos", "formas de pago"], ["sena", "seña"]].forEach(([k, t]) => { if (!igual(infoAntes[k] ?? null, infoAhora[k] ?? null)) campos.push(t); });
  if (campos.length) lista.push(`Datos de la tienda: ${campos.join(", ")}`);
  return lista;
}

function revisarAntesDePublicar() {
  const lista = cambiosPendientes();
  const bg = abrirHoja("¿Publicar los cambios?", `
    ${lista.length
      ? `<p class="hint" style="margin:0 2px 10px">Esto es lo que va a cambiar en tu web:</p>
         <ul class="cambios-lista">${lista.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`
      : `<p class="hint">Tu web ya se ve así. Podés publicar igual.</p>`}
    <button type="button" class="btn primary full" id="publicarYa">Sí, publicar</button>
    <p class="hint" style="text-align:center">Si algo sale mal, después podés volver a como estaba.</p>`);
  bg.querySelector("#publicarYa").onclick = async (e) => {
    e.target.disabled = true;
    e.target.textContent = "Publicando…";
    const ok = await publicar();
    if (ok) bg.cerrar(); else { e.target.disabled = false; e.target.textContent = "Publicar"; }
  };
}

async function publicar() {
  const { error } = await sb.rpc("publicar", { p_comercio: state.comercio.id });
  if (error) { toast(errorText(error)); return false; }
  await refreshComercio();
  toast(window.PANEL_DEMO ? "Publicado. Abrí la web de muestra en este celular para verlo." : "Publicado. Tu web ya muestra los cambios.",
    { texto: "Deshacer", fn: () => volverPublicacion(true) });
  return true;
}

async function volverPublicacion(sinPreguntar) {
  const c = state.comercio;
  if (!c.publicado_anterior_at) return toast("Todavía no hay una versión anterior.");
  const cuando = new Date(c.publicado_anterior_at).toLocaleString("es-UY", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  if (!sinPreguntar && !(await preguntar({
    titulo: "¿Volver a la versión anterior?",
    texto: `Tu web vuelve a verse como el ${cuando}. Lo que cambiaste acá queda guardado: si publicás de nuevo, vuelve.`,
    si: "Volver a esa versión", no: "Cancelar"
  }))) return;
  const { error } = await sb.rpc("volver_publicacion", { p_comercio: c.id });
  if (error) return toast(errorText(error));
  await refreshComercio();
  if (state.tab === "comercio") renderTab();
  toast(`Listo, tu web volvió a la versión del ${cuando}.`);
}

function urlVistaPrevia() {
  const c = state.comercio;
  const base = window.PANEL_DEMO ? window.DEMO_WEB : urlOk(c.web_url);
  if (!base) return "";
  return base + (base.includes("?") ? "&" : "?") + "vista-previa=1";
}

// Lo mismo que publicar() armaría, pero con lo guardado ahora: la web lo muestra sin publicarlo.
function datosVistaPrevia() {
  return {
    info: state.comercio.borrador || {},
    productos: visibles().map((p) => ({
      id: p.id, nombre: p.nombre, categoria: p.categoria, descripcion_corta: p.descripcion_corta, descripcion_larga: p.descripcion_larga,
      precio: p.precio, precio_anterior: p.precio_anterior, etiqueta: p.etiqueta, imagen_url: p.imagen_url, destacado: p.destacado,
      oferta: p.oferta, orden: p.orden, opciones: p.opciones, stock: p.stock == null ? null : Math.max(0, p.stock - (state.apartados[p.id] || 0)), encargo_hasta: p.encargo_hasta
    }))
  };
}

function abrirVistaPrevia() {
  const url = urlVistaPrevia(), lista = cambiosPendientes();
  const box = document.createElement("div");
  box.className = "previa";
  ocultarToast();
  box.innerHTML = `
    <div class="previa-head"><strong>Así va a quedar tu web</strong><button type="button" class="link-btn" id="previaCerrar">Cerrar</button></div>
    <iframe title="Vista previa de tu web" src="${esc(url)}"></iframe>
    <div class="previa-pie">
      ${lista.length ? `<details${lista.length < 3 ? " open" : ""}><summary>${lista.length === 1 ? "1 cambio" : `${lista.length} cambios`}</summary><ul class="cambios-lista">${lista.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>` : ""}
      <button type="button" class="btn primary full" id="previaPublicar">Publicar</button>
    </div>`;
  const frame = box.querySelector("iframe");
  const responder = (e) => {
    if (e.source !== frame.contentWindow || !e.data || e.data.tipo !== "pedidolisto-pido-vista-previa") return;
    frame.contentWindow.postMessage({ tipo: "pedidolisto-vista-previa", datos: datosVistaPrevia() }, "*");
  };
  window.addEventListener("message", responder);
  const cerrar = () => { window.removeEventListener("message", responder); box.remove(); };
  box.querySelector("#previaCerrar").onclick = cerrar;
  box.querySelector("#previaPublicar").onclick = async (e) => {
    e.target.disabled = true;
    e.target.textContent = "Publicando…";
    if (await publicar()) cerrar(); else { e.target.disabled = false; e.target.textContent = "Publicar"; }
  };
  document.body.appendChild(box);
}

// Hoja genérica que sube desde abajo. Devuelve el fondo, con .cerrar().
function abrirHoja(titulo, html) {
  const bg = document.createElement("div");
  bg.className = "sheet-bg";
  ocultarToast();
  bg.innerHTML = `<div class="sheet" role="dialog" aria-label="${esc(titulo)}"><div class="grab"></div>
    <div class="sheet-head"><span></span><h2>${esc(titulo)}</h2><button type="button" class="link-btn" data-cerrar>Cerrar</button></div>
    <div class="form">${html}</div></div>`;
  bg.cerrar = () => { bg.remove(); document.body.style.overflow = ""; };
  bg.addEventListener("click", (e) => { if (e.target === bg || e.target.closest("[data-cerrar]")) bg.cerrar(); });
  document.body.appendChild(bg);
  document.body.style.overflow = "hidden";
  return bg;
}

// ---------- deshacer ----------
// Deshace el último cambio de esa fila (producto o datos de la tienda) usando el registro de cambios.
async function deshacerUltimo(fila) {
  const { data, error } = await sb.from("cambios").select("id, deshecho_at").eq("fila", fila).order("id", { ascending: false }).limit(5);
  if (error) return toast(errorText(error));
  const c = (data || []).sort((a, b) => b.id - a.id)[0];
  if (!c || c.deshecho_at) return toast("No hay nada para deshacer.");
  return deshacerCambio(c.id);
}

async function deshacerCambio(id) {
  const { error } = await sb.rpc("deshacer_cambio", { p_cambio: id });
  if (error) return toast(errorText(error));
  await refreshComercio();
  await recargar();
  toast("Listo, quedó como estaba.");
}

// ---------- productos ----------
// Igual que en la web: si el precio cambia según lo que elijan, muestra "Desde" el más barato.
function precioTexto(p) {
  const o = (p.opciones || []).find((x) => x.precios);
  const todos = o ? o.precios.map((n) => n ?? p.precio).filter((n) => n != null) : [];
  return new Set(todos).size > 1 ? `Desde ${money(Math.min(...todos))}` : money(todos[0] ?? p.precio);
}
function ordenar() { state.ordenando = !state.ordenando; renderProductos(); }

function renderProductos() {
  const list = state.productos.map((p, i) => `
    <div class="card item ${p.disponible ? "" : "off"}" onclick="editProducto(${jsArg(p.id)})">
      ${state.ordenando ? `<div class="order-btns" onclick="event.stopPropagation()">
        <button class="icon-btn" aria-label="Subir" ${i === 0 ? "disabled" : ""} onclick="moveProducto(${i}, -1)">▲</button>
        <button class="icon-btn" aria-label="Bajar" ${i === state.productos.length - 1 ? "disabled" : ""} onclick="moveProducto(${i}, 1)">▼</button>
      </div>` : ""}
      ${p.imagen_url ? `<img src="${esc(p.imagen_url)}" alt="" loading="lazy" />` : `<div class="thumb-empty">Sin foto</div>`}
      <div class="item-main">
        <strong>${esc(p.nombre || "Sin nombre")}</strong>
        <span>${esc(precioTexto(p))}${p.precio_anterior ? ` <s class="was">${esc(money(p.precio_anterior))}</s>` : ""}</span>${p.precio_anterior ? `<span class="pill offer">Oferta</span>` : ""}${p.disponible ? "" : ""}${p.encargo_hasta ? `<span class="pill ${hastaPasado(p.encargo_hasta) ? "" : "fiesta"}">${hastaPasado(p.encargo_hasta) ? "Encargos cerrados" : `Hasta el ${esc(fechaCorta(p.encargo_hasta))}`}</span>` : ""}
        ${p.stock == null ? `<button type="button" class="stock-poner" onclick="event.stopPropagation(); cuantosQuedan(${jsArg(p.id)})">¿Cuántos quedan?</button>` : `<div class="stock-step" onclick="event.stopPropagation()">
          <button type="button" class="icon-btn" aria-label="Uno menos" ${p.stock <= 0 ? "disabled" : ""} onclick="event.stopPropagation(); changeStock(${jsArg(p.id)}, -1)">−</button>
          <button type="button" class="stock-num ${p.stock === 0 ? "is-out" : ""}" onclick="cuantosQuedan(${jsArg(p.id)})">${p.stock === 0 ? "Agotado" : `Quedan ${num(`s:${p.id}`, p.stock)}`}${state.apartados[p.id] ? `<small>${state.apartados[p.id] === 1 ? "1 ya pedido" : `${state.apartados[p.id]} ya pedidos`}</small>` : ""}</button>
          <button type="button" class="icon-btn" aria-label="Uno más" onclick="event.stopPropagation(); changeStock(${jsArg(p.id)}, 1)">+</button>
        </div>`}
      </div>
      <div class="se-ve" onclick="event.stopPropagation()">
        <label class="switch"><input type="checkbox" aria-label="Se ve en tu web" ${p.disponible ? "checked" : ""} onchange="toggleDisponible(${jsArg(p.id)}, this.checked)" /><span></span></label>
        <small aria-hidden="true">${p.disponible ? "Se ve" : "No se ve"}</small>
      </div>
    </div>`).join("");
  const avisos = avisosTienda();
  document.getElementById("tabBody").innerHTML = `
    ${avisos.length ? `<div class="avisos" aria-label="Para revisar">${avisos.map((a) => `
      <div class="aviso ${a.tipo || ""}">
        <span>${a.html}</span>
        ${a.accion ? `<button type="button" class="link-btn" onclick="${a.accion}">${esc(a.boton)}</button>` : ""}
      </div>`).join("")}</div>` : ""}
    <div class="lista-top"><p class="hint">${state.ordenando ? "Subilos o bajalos con las flechas." : "Tocá un producto para cambiarlo."}</p>
      ${state.productos.length > 1 ? `<button type="button" class="link-btn" onclick="ordenar()">${state.ordenando ? "Listo" : "Ordenar"}</button>` : ""}</div>
    <div class="list">${list || `<div class="card center muted">Todavía no hay productos.</div>`}</div>
    <div style="margin-top:12px"><button class="add-btn" onclick="editProducto(null)">+ Agregar producto</button></div>
    ${state.papelera.length ? `<button type="button" class="link-btn papelera-link" onclick="verHistorial()">Borrados (${state.papelera.length})</button>` : ""}`;
  mostrar(document.getElementById("tabBody"));
}

// Lo que conviene mirar hoy: pedidos nuevos, agotados, encargos que vencen, promo vencida, cambios olvidados.
function avisosTienda() {
  const a = [];
  const hoy = hoyIso();
  if (state.pedidosNuevos) a.push({ tipo: "info", html: `<strong>${state.pedidosNuevos === 1 ? "1 pedido" : `${state.pedidosNuevos} pedidos`}</strong> sin confirmar.`, boton: "Ver", accion: "setTab('pedidos')" });
  state.productos.filter((p) => p.disponible && p.stock === 0).forEach((p) =>
    a.push({ html: `<strong>${esc(p.nombre)}</strong> está agotado. Si ya tenés más, cambiá cuántos quedan.`, boton: "Cambiar", accion: `cuantosQuedan(${jsArg(p.id)})` }));
  state.productos.filter((p) => p.disponible && p.encargo_hasta).forEach((p) => {
    const dias = Math.round((new Date(p.encargo_hasta + "T00:00") - new Date(hoy + "T00:00")) / 864e5);
    if (dias < 0) a.push({ html: `Ya cerraron los encargos de <strong>${esc(p.nombre)}</strong>. Si no lo vas a vender más, ocultalo.`, boton: "Ocultar", accion: `toggleDisponible(${jsArg(p.id)}, false)` });
    else if (dias <= 3) a.push({ html: `Los encargos de <strong>${esc(p.nombre)}</strong> cierran ${dias === 0 ? "hoy" : dias === 1 ? "mañana" : `el ${esc(fechaCorta(p.encargo_hasta))}`}.`, boton: "Cambiar fecha", accion: `editProducto(${jsArg(p.id)})` });
  });
  const b = state.comercio.borrador || {};
  if (b.promo_texto && b.promo_hasta && b.promo_hasta < hoy) a.push({ html: "Tu promo ya terminó y no se muestra. Cambiá la fecha o sacala.", boton: "Ir", accion: "setTab('comercio')" });
  if (hasPending() && state.comercio.cambios_at && Date.now() - new Date(state.comercio.cambios_at) > 864e5) {
    a.push({ tipo: "warn", html: `Tenés cambios guardados desde el ${esc(new Date(state.comercio.cambios_at).toLocaleDateString("es-UY", { day: "numeric", month: "long" }))} que todavía no están en tu web.`, boton: "Revisar", accion: "verYPublicar()" });
  }
  const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  let visto = false; try { visto = localStorage.getItem("mitienda:tip-inicio") === "1"; } catch (_) { /* */ }
  if (ios && !visto) a.push({ tipo: "info", html: "Tenela a mano como una app: tocá Compartir y <strong>Agregar a inicio</strong>.", boton: "Entendido", accion: "ocultarTip()" });
  return a;
}
function ocultarTip() { try { localStorage.setItem("mitienda:tip-inicio", "1"); } catch (_) { /* */ } renderProductos(); }

function verHistorial() { state.tiendaVista = "historial"; setTab("comercio"); }

async function toggleDisponible(id, value) {
  const p = state.productos.find((x) => x.id === id);
  const { error } = await sb.from("productos").update({ disponible: value }).eq("id", id);
  if (error) { toast(errorText(error)); return renderProductos(); }
  p.disponible = value;
  renderProductos();
  await refreshComercio();
  toast(value ? "Guardado. Aparece en tu web cuando publiques." : "Guardado. Deja de verse en tu web cuando publiques.", { texto: "Deshacer", fn: () => deshacerUltimo(id) });
}

// Todo el stock en una hoja: se agotó, un número, o "siempre hay". La web lo muestra al instante.
function cuantosQuedan(id) {
  const p = state.productos.find((x) => x.id === id), pedidos = state.apartados[id] || 0;
  const enCaja = (p.opciones || []).flatMap((o) => o.valores || []).find((v) => trae(v) > 1);
  const bg = abrirHoja(p.nombre || "Sin nombre", `
    ${p.stock === 0 ? "" : `<button type="button" class="btn light full" data-stock="0">Se agotó</button>`}
    <form class="field" id="stockForm"><label for="sCuantos">¿Cuántos te quedan?</label>
      <div class="stock-escribir"><input id="sCuantos" inputmode="numeric" autocomplete="off" value="${p.stock || ""}" placeholder="Ej: 12" /><button type="submit" class="btn primary">Guardar</button></div>
      <p class="hint">${pedidos ? `Contá también ${pedidos === 1 ? "el que ya te pidieron y no confirmaste" : `los ${pedidos} que ya te pidieron y no confirmaste`}. ` : ""}${enCaja ? `Contá de a uno: cada “${esc(enCaja)}” descuenta ${trae(enCaja)}. ` : ""}Baja solo cuando confirmás un pedido.</p></form>
    ${p.stock == null ? "" : `<button type="button" class="btn light full" data-stock="">Siempre hay, no llevar la cuenta</button>`}`);
  const guardar = async (stock) => {
    if (bg.ocupado) return;
    if (stock === p.stock) return bg.cerrar();
    bg.ocupado = true;
    const { error } = await sb.from("productos").update({ stock }).eq("id", id);
    bg.ocupado = false;
    if (error) return toast(errorText(error));
    p.stock = stock;
    bg.cerrar();
    renderProductos();
    avisarStock(p);
  };
  bg.querySelectorAll("[data-stock]").forEach((b) => b.onclick = () => guardar(b.dataset.stock === "" ? null : Number(b.dataset.stock)));
  bg.querySelector("#stockForm").onsubmit = (e) => {
    e.preventDefault();
    const t = bg.querySelector("#sCuantos").value.trim();
    if (!/^\d{1,5}$/.test(t)) return toast("Poné cuántos te quedan, solo el número.");
    guardar(Number(t));
  };
}
function avisarStock(p) {
  const libre = p.stock == null ? null : Math.max(0, p.stock - (state.apartados[p.id] || 0));
  const texto = !p.disponible ? "Guardado. Este producto está oculto en tu web." : libre === null ? "Tu web ya deja pedir sin límite" : libre === 0 ? "En tu web ya sale agotado" : `Tu web ya dice que ${libre === 1 ? "queda 1" : `quedan ${libre}`}`;
  toast(texto, { texto: "Deshacer", fn: () => deshacerUltimo(p.id) });
}

async function changeStock(id, delta) {
  const p = state.productos.find((x) => x.id === id);
  // Suma o resta sobre lo que hay de verdad: puede haber cambiado por una venta o desde otro celular.
  const { data: value, error } = await sb.rpc("ajustar_stock", { p_producto: id, p_cambio: delta });
  if (error) return toast(errorText(error));
  if (value === null) return recargar();
  p.stock = value;
  renderProductos();
  avisarStock(p);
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

// 1200.5 -> "1200,5": numOrNull lee el punto como separador de miles.
function escribirPrecio(n) { return n === null || n === undefined ? "" : String(n).replace(".", ","); }
// Lleva a un campo aunque esté dentro de una parte cerrada.
function irA(el) {
  const d = el.closest("details");
  if (d) d.open = true;
  el.focus();
  el.scrollIntoView({ block: "center" });
}

const partirValores = (t) => [...new Set(String(t).split(",").map((x) => x.trim()).filter(Boolean))];

function editProducto(id) {
  const p = id ? state.productos.find((x) => x.id === id) : {
    nombre: "", categoria: "", descripcion_corta: "", descripcion_larga: "", precio: null, precio_anterior: null,
    etiqueta: "", imagen_url: "", destacado: false, oferta: false, disponible: true, stock: null, opciones: []
  };
  const ops = [0, 1].map((k) => (p.opciones && p.opciones[k]) || { nombre: "", valores: [] });
  let foto = p.imagen_url || "";
  const stockAlAbrir = p.stock ?? null;

  const bg = document.createElement("div");
  bg.className = "sheet-bg";
  ocultarToast();
  bg.innerHTML = `
    <div class="sheet" role="dialog" aria-label="Producto">
      <div class="grab"></div>
      <div class="sheet-head">
        <button class="link-btn" id="cancelBtn">Cancelar</button>
        <h2>${id ? "Editar producto" : "Nuevo producto"}</h2>
        <button class="link-btn" id="saveTop">Guardar</button>
      </div>
      <form class="form" id="pForm" novalidate>
        <div class="photo-box" id="photoBox">
          ${foto ? `<img src="${esc(foto)}" alt="" />` : `<span>Tocá para poner una foto</span>`}
        </div>
        <div class="photo-acc">
          <button type="button" class="btn light" id="photoAcomodar" ${foto ? "" : "hidden"}>Mover o recortar</button>
          <button type="button" class="btn light" id="photoBtn">${foto ? "Cambiar foto" : "Poner foto"}</button>
          <input type="file" accept="image/*" id="photoInput" hidden />
        </div>
        <div class="field"><label for="fNombre">Nombre</label><input id="fNombre" value="${esc(p.nombre)}" placeholder="Ej: Torta de ricota" /></div>
        <div class="row2">
          <div class="field"><label for="fPrecio">Precio ($)</label><input id="fPrecio" inputmode="decimal" value="${esc(escribirPrecio(p.precio))}" placeholder="Ej: 850" /></div>
          <div class="field"><label for="fStock">¿Cuántos te quedan?</label><input id="fStock" inputmode="numeric" value="${p.stock ?? ""}" placeholder="Opcional" /></div>
        </div>
        <p class="hint">Si siempre hacés más, dejá vacío cuántos te quedan. Si ponés un número, baja solo cuando confirmás un pedido.</p>
        <div class="field"><label for="fCorta">Descripción (opcional)</label><input id="fCorta" value="${esc(p.descripcion_corta)}" placeholder="Ej: Para 8 personas" /></div>

        <details class="card mas" ${ops.some((o) => o.nombre) ? "open" : ""} ${((window.DEMO_DATOS && window.DEMO_DATOS.ocultar) || []).includes("opciones") ? "hidden" : ""}>
          <summary><span><strong>Sabores y tamaños</strong><small>Lo que el cliente elige, y si cambia el precio</small></span></summary>
          ${ops.map((o, k) => `
            <div class="option-group">
              <div class="field"><label for="oNombre${k}">${k === 0 ? "¿Qué elige el cliente?" : "¿Elige algo más? (opcional)"}</label><input id="oNombre${k}" value="${esc(o.nombre)}" placeholder="${k === 0 ? "Ej: Sabor" : "Ej: Tamaño"}" /></div>
              <div class="field"><label for="oValores${k}">¿Entre cuáles? Separalos con una coma</label><input id="oValores${k}" value="${esc((o.valores || []).join(", "))}" placeholder="${k === 0 ? "Ej: Chocolate, Frutilla" : "Ej: Chico, Grande"}" /></div>
              <div class="toggle-row cambia-precio"><span>No todos valen lo mismo</span><label class="switch"><input type="checkbox" id="oCambia${k}" ${(o.precios || []).some((n) => n !== null) ? "checked" : ""} aria-label="No todos valen lo mismo" /><span></span></label></div>
              <div class="precios-op" id="oPrecios${k}" hidden></div>
            </div>`).join("")}
        </details>

        <details class="card mas" ${p.precio_anterior ? "open" : ""}>
          <summary><span><strong>Oferta y más detalles</strong><small>Precio rebajado, fecha límite, tipo de producto</small></span></summary>
          <div class="option-group">
            <div class="field"><label for="fPrecioAnt">¿Está en oferta? Precio de antes</label><input id="fPrecioAnt" inputmode="decimal" value="${esc(escribirPrecio(p.precio_anterior))}" placeholder="Vacío si no está en oferta" /></div>
            <p class="hint offer-hint" id="offerHint"></p>
            <div class="field"><label for="fCat">Tipo de producto</label><input id="fCat" list="catList" value="${esc(p.categoria)}" placeholder="Ej: Tortas" />
              <datalist id="catList">${categorias().map((c) => `<option value="${esc(c)}">`).join("")}</datalist><p class="hint">En tu web, los del mismo tipo salen juntos.</p></div>
            <div class="field"><label for="fHasta">¿Hasta qué día lo pueden pedir?</label><input id="fHasta" type="date" value="${esc(p.encargo_hasta || "")}" />
              <p class="hint">Para fiestas. Pasado ese día, la web ya no deja pedirlo.</p></div>
            <div class="field"><label for="fEtiqueta">Cartelito para llamar la atención</label><input id="fEtiqueta" value="${esc(p.etiqueta)}" placeholder="Ej: Más pedido" /></div>
            <div class="field"><label for="fLarga">Más información</label><textarea id="fLarga" placeholder="Se lee al tocar el producto en tu web">${esc(p.descripcion_larga)}</textarea></div>
          </div>
          <div class="toggle-row"><span>Que salga más grande en la web</span><label class="switch"><input type="checkbox" id="fDest" aria-label="Que salga más grande en la web" ${p.destacado ? "checked" : ""} /><span></span></label></div>
          <div class="toggle-row"><span>Se ve en la web</span><label class="switch"><input type="checkbox" id="fDisp" aria-label="Se ve en la web" ${p.disponible ? "checked" : ""} /><span></span></label></div>
        </details>

        <button class="btn primary full" type="submit" id="saveBtn">Guardar</button>
        ${id ? `<button class="btn danger full" type="button" id="delBtn">Borrar producto</button>
        <p class="hint" style="text-align:center;margin-top:-8px">Lo podés recuperar durante 30 días, en Historial.</p>` : ""}
      </form>
    </div>`;
  document.body.appendChild(bg);
  document.body.style.overflow = "hidden";
  const close = () => { bg.remove(); document.body.style.overflow = ""; };
  // Si cambió algo y no guardó, pregunta antes de cerrar.
  const foto0 = foto;
  const leer = () => JSON.stringify([...bg.querySelectorAll("#pForm input:not([type=file]), #pForm textarea")].map((i) => (i.type === "checkbox" ? i.checked : i.value)));
  let inicial = null;
  const intentarCerrar = async () => {
    if ((leer() !== inicial || foto !== foto0) && !(await preguntar({
      titulo: "¿Salir sin guardar?", texto: "Los cambios de este producto se pierden.", si: "Salir sin guardar", no: "Seguir editando", peligro: true
    }))) return;
    close();
  };
  bg.addEventListener("click", (e) => { if (e.target === bg) intentarCerrar(); });
  bg.querySelector("#cancelBtn").onclick = intentarCerrar;
  bg.querySelector("#saveTop").onclick = () => bg.querySelector("#pForm").requestSubmit();

  // Un renglón de precio por cada valor de la opción. Si cambia el texto de los valores, conserva lo ya escrito.
  const precios = ops.map((o) => new Map((o.valores || []).map((v, i) => [v, escribirPrecio((o.precios || [])[i])])));
  const valoresDe = (k) => partirValores(bg.querySelector(`#oValores${k}`).value);
  let valoresAntes = [0, 1].map(valoresDe);
  const pintarPrecios = (k) => {
    const box = bg.querySelector(`#oPrecios${k}`), valores = valoresDe(k), antes = valoresAntes[k];
    // misma cantidad de valores: corrigió un nombre, el precio sigue siendo de ese renglón
    if (valores.length === antes.length) valores.forEach((v, i) => { if (!precios[k].has(v)) precios[k].set(v, precios[k].get(antes[i]) || ""); });
    valoresAntes[k] = valores;
    box.hidden = !bg.querySelector(`#oCambia${k}`).checked;
    const comun = bg.querySelector("#fPrecio").value.trim();
    box.innerHTML = valores.length
      ? valores.map((v, i) => `<label class="precio-op"><span>${esc(v)}</span><span class="precio-in">$<input inputmode="decimal" data-i="${i}" value="${esc(precios[k].get(v) || "")}" placeholder="${esc(comun)}" /></span></label>`).join("")
        + `<p class="hint">El que dejes vacío vale el precio del producto${comun ? ` ($${esc(comun)})` : ""}.</p>`
      : `<p class="hint">Primero escribí arriba entre cuáles elige.</p>`;
    box.querySelectorAll("input").forEach((el) => el.oninput = () => precios[k].set(valores[Number(el.dataset.i)], el.value.trim()));
  };
  [0, 1].forEach((k) => {
    bg.querySelector(`#oValores${k}`).addEventListener("input", () => pintarPrecios(k));
    bg.querySelector(`#oCambia${k}`).addEventListener("change", () => pintarPrecios(k));
    bg.querySelector("#fPrecio").addEventListener("change", () => pintarPrecios(k));
    pintarPrecios(k);
  });

  // Muestra cómo se va a ver la oferta mientras escribe los precios.
  const offerHint = () => {
    const ahora = numOrNull(bg.querySelector("#fPrecio").value.trim());
    const antes = numOrNull(bg.querySelector("#fPrecioAnt").value.trim());
    const el = bg.querySelector("#offerHint");
    if (antes === null) { el.textContent = "En tu web se ven los dos precios: el de antes, tachado."; el.classList.remove("on"); return; }
    if (ahora === null || antes <= ahora) { el.textContent = "El precio de antes tiene que ser más alto que el precio."; el.classList.remove("on"); return; }
    el.textContent = `En tu web se va a ver: ${money(ahora)}, antes ${money(antes)}.`;
    el.classList.add("on");
  };
  bg.querySelector("#fPrecio").addEventListener("input", offerHint);
  bg.querySelector("#fPrecioAnt").addEventListener("input", offerHint);
  offerHint();
  inicial = leer();

  const input = bg.querySelector("#photoInput");
  bg.querySelector("#photoBtn").onclick = () => input.click();
  bg.querySelector("#photoBox").onclick = () => { if (!foto && !subiendo) input.click(); };
  // La foto elegida y su encuadre quedan a mano: "Acomodar" vuelve a la foto entera, no a la ya recortada.
  let original = null, encuadre = null, subiendo = false;
  const btnFoto = bg.querySelector("#photoBtn"), btnAcomodar = bg.querySelector("#photoAcomodar");
  const acomodar = async (fuente, previo) => {
    let r;
    try { r = await encuadrar(fuente, previo); } catch (err) { toast(errorText(err)); return; }
    if (!r) return;
    subiendo = true;
    btnFoto.disabled = btnAcomodar.disabled = true;
    btnFoto.textContent = "Subiendo…";
    try {
      foto = await uploadFoto(r.blob);
      original = fuente; encuadre = r.encuadre;
      bg.querySelector("#photoBox").innerHTML = `<img src="${esc(foto)}" alt="" />`;
    } catch (err) { toast(errorText(err)); }
    subiendo = false;
    btnFoto.disabled = btnAcomodar.disabled = false;
    btnFoto.textContent = foto ? "Cambiar foto" : "Poner foto";
    btnAcomodar.hidden = !foto;
  };
  input.onchange = () => {
    const file = input.files && input.files[0];
    input.value = "";
    if (file) acomodar(file, null);
  };
  btnAcomodar.onclick = () => acomodar(original || foto, encuadre);

  bg.querySelector("#pForm").onsubmit = async (e) => {
    e.preventDefault();
    if (subiendo) return toast("Esperá un segundo, se está subiendo la foto.");
    const v = (sel) => bg.querySelector(sel).value.trim();
    // Con precios cargados pero sin nombre, la opción se perdería sin avisar.
    const sinNombre = [0, 1].find((k) => !v(`#oNombre${k}`) && valoresDe(k).length);
    if (sinNombre !== undefined) { irA(bg.querySelector(`#oNombre${sinNombre}`)); return toast("Falta qué elige el cliente. Por ejemplo: Sabor o Tamaño."); }
    let precioMalo = "";
    const opciones = [0, 1].map((k) => {
      const o = { nombre: v(`#oNombre${k}`), valores: valoresDe(k) };
      if (!bg.querySelector(`#oCambia${k}`).checked) return o;
      const lista = o.valores.map((x) => {
        const t = precios[k].get(x) || "", n = numOrNull(t);
        if (t && (n === null || n < 0)) precioMalo = x;
        return n;
      });
      return lista.some((n) => n !== null) ? { ...o, precios: lista } : o;
    }).filter((o) => o.nombre && o.valores.length);
    if (precioMalo) return toast(`El precio de "${precioMalo}" no es un número.`);
    // Lo que escribió y no se entiende como número no se tira en silencio.
    for (const [sel, que] of [["#fPrecio", "El precio"], ["#fPrecioAnt", "El precio de antes"]]) {
      const n = numOrNull(v(sel));
      if (v(sel) && (n === null || n < 0)) { irA(bg.querySelector(sel)); return toast(`${que} no es un número. Escribilo sin letras, por ejemplo 850.`); }
    }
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
    if (row.stock !== null && !Number.isFinite(row.stock)) { irA(bg.querySelector("#fStock")); return toast("En cuántos te quedan poné un número, o dejalo vacío."); }
    if (row.precio_anterior !== null && !(row.precio !== null && row.precio_anterior > row.precio)) {
      irA(bg.querySelector("#fPrecioAnt"));
      return toast("El precio de antes tiene que ser más alto que el de ahora. Si no está en oferta, dejalo vacío.");
    }
    row.oferta = row.precio_anterior !== null;
    if (!row.oferta) row.precio_anterior = null;
    if (!row.nombre) { irA(bg.querySelector("#fNombre")); return toast("Falta el nombre del producto."); }
    // Un precio muy distinto al de antes suele ser un error de tipeo (450 -> 45).
    if (id && p.precio > 0 && row.precio !== null && (row.precio <= p.precio / 2 || row.precio >= p.precio * 2)) {
      const ok = await preguntar({
        titulo: `¿El precio nuevo es ${money(row.precio)}?`,
        texto: `Antes era ${money(p.precio)}. Si fue un error al escribir, corregilo antes de guardar.`,
        si: `Sí, ${money(row.precio)}`, no: "Corregir"
      });
      if (!ok) { const el = bg.querySelector("#fPrecio"); el.focus(); el.select(); return; }
    }
    // Cambió el precio del producto pero no los de las opciones: es fácil olvidarse.
    const conPrecio = (l) => JSON.stringify((l || []).map((o) => o.precios || null));
    if (id && row.precio !== p.precio && opciones.some((o) => o.precios) && conPrecio(opciones) === conPrecio(p.opciones)) {
      const siguen = opciones.flatMap((o) => (o.precios || []).map((n, i) => n === null ? "" : `${o.valores[i]} ${money(n)}`)).filter(Boolean);
      const ok = await preguntar({ titulo: "¿Estos precios siguen igual?", texto: `${siguen.join(", ")}.`, si: "Sí, guardar", no: "Cambiarlos" });
      if (!ok) { const caja = bg.querySelector(".precios-op:not([hidden])"); caja.closest("details").open = true; caja.scrollIntoView({ block: "center" }); return; }
    }
    if (row.precio === null && !opciones.some((o) => o.precios) && (!id || p.precio !== null)) {
      const ok = await preguntar({ titulo: "¿Lo dejás sin precio?", texto: "En tu web no va a mostrar precio.", si: "Sí, sin precio", no: "Poner precio" });
      if (!ok) { bg.querySelector("#fPrecio").focus(); return; }
    }
    const saveBtn = bg.querySelector("#saveBtn");
    saveBtn.disabled = true;
    let res;
    if (id) {
      // Si no tocó "Cuántos quedan" no se manda: mientras tenía la ficha abierta pudo venderse alguno.
      if (row.stock === stockAlAbrir) delete row.stock;
      res = await sb.from("productos").update(row).eq("id", id).select().single();
    } else {
      row.comercio_id = state.comercio.id;
      row.orden = state.productos.length + 1;
      res = await sb.from("productos").insert(row).select().single();
    }
    saveBtn.disabled = false;
    if (res.error) return toast(errorText(res.error));
    const soloStock = id && Object.keys(row).every((k) => k === "stock" || igual(p[k], res.data[k]));
    if (id) Object.assign(p, res.data); else state.productos.push(res.data);
    close();
    renderProductos();
    const fila = res.data.id;
    await refreshComercio();
    toast(soloStock ? "Guardado. Tu web ya lo muestra." : "Guardado. Falta publicarlo.", { texto: "Deshacer", fn: () => deshacerUltimo(fila) });
  };

  const del = bg.querySelector("#delBtn");
  // Borrar no es para siempre: queda 30 días en Historial.
  if (del) del.onclick = async () => {
    const { error } = await sb.from("productos").update({ borrado_at: new Date().toISOString() }).eq("id", id);
    if (error) return toast(errorText(error));
    close();
    await refreshComercio();
    await recargar();
    toast(`"${p.nombre}" borrado`, { texto: "Deshacer", fn: () => deshacerUltimo(id) });
  };
}

async function uploadFoto(blob) {
  const path = `${state.comercio.id}/${(crypto.randomUUID && crypto.randomUUID()) || Date.now()}.jpg`;
  const { error } = await sb.storage.from("fotos").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw error;
  return sb.storage.from("fotos").getPublicUrl(path).data.publicUrl;
}

// ---------- acomodar la foto (mover, acercar, girar) ----------
// La abre achicada a 2000 px: las fotos de celular enteras no entran en un canvas de iPhone.
function abrirFoto(fuente) {
  return new Promise((resolve, reject) => {
    const url = typeof fuente === "string" ? fuente : URL.createObjectURL(fuente);
    const soltar = () => { if (url !== fuente) URL.revokeObjectURL(url); };
    const img = new Image();
    if (/^https?:/.test(url)) img.crossOrigin = "anonymous";
    img.onload = () => {
      const k = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * k));
      c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      soltar();
      resolve(c);
    };
    img.onerror = () => { soltar(); reject(new Error("Esa foto no se pudo abrir. Probá con otra.")); };
    img.src = url;
  });
}

function girarFoto(c) {
  const g = document.createElement("canvas");
  g.width = c.height; g.height = c.width;
  const x = g.getContext("2d");
  x.translate(g.width, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0);
  return g;
}

// Devuelve { blob, encuadre }, o null si cancela. Siempre cuadrada: así la muestran todas las webs.
async function encuadrar(fuente, previo) {
  let src = await abrirFoto(fuente);
  const e = { zoom: 1, x: .5, y: .5, giros: 0, ...(previo || {}) }; // x, y: punto de la foto que queda en el centro
  for (let i = 0; i < e.giros; i++) src = girarFoto(src);
  const MAX = 4;
  const bg = document.createElement("div");
  bg.className = "enc-bg";
  bg.innerHTML = `
    <div class="enc" role="dialog" aria-modal="true" aria-labelledby="encT">
      <h2 id="encT">Acomodá la foto</h2>
      <p>Movela con un dedo y acercala con dos, o con la barra. Así se va a ver en tu web.</p>
      <canvas id="encVista" tabindex="0" aria-label="Foto. Se mueve con el dedo o con las flechas del teclado."></canvas>
      <div class="enc-zoom">
        <button type="button" class="btn light" id="encMenos" aria-label="Alejar">−</button>
        <input type="range" id="encZoom" min="1" max="${MAX}" step="0.01" aria-label="Acercar la foto" />
        <button type="button" class="btn light" id="encMas" aria-label="Acercar">+</button>
        <button type="button" class="btn light" id="encGirar">Girar</button>
      </div>
      <div class="enc-btns">
        <button type="button" class="btn light" id="encNo">Cancelar</button>
        <button type="button" class="btn primary" id="encSi">Listo</button>
      </div>
    </div>`;
  document.body.appendChild(bg);
  const $e = (id) => bg.querySelector(id);
  const vista = $e("#encVista"), barra = $e("#encZoom");
  const lado = Math.min(bg.clientWidth - 32, 420, Math.max(180, bg.clientHeight - 300));
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  vista.style.width = vista.style.height = `${lado}px`;
  vista.width = vista.height = Math.round(lado * dpr);

  const escala = (w, h) => Math.max(w / src.width, h / src.height) * e.zoom;
  const dibujar = (c) => {
    const k = escala(c.width, c.height), x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingQuality = "high";
    x.drawImage(src, c.width / 2 - e.x * src.width * k, c.height / 2 - e.y * src.height * k, src.width * k, src.height * k);
  };
  // Nunca deja bordes vacíos: la foto siempre tapa todo el recuadro.
  const pintar = () => {
    e.zoom = Math.min(MAX, Math.max(1, e.zoom));
    const k = escala(vista.width, vista.height);
    const mx = vista.width / 2 / (src.width * k), my = vista.height / 2 / (src.height * k);
    e.x = Math.min(1 - mx, Math.max(mx, e.x)); e.y = Math.min(1 - my, Math.max(my, e.y));
    barra.value = e.zoom;
    dibujar(vista);
  };
  const mover = (dx, dy) => { const k = escala(vista.width, vista.height) / dpr; e.x -= dx / k / src.width; e.y -= dy / k / src.height; };
  // Acerca dejando quieto el punto que está entre los dedos (px, py: distancia al centro del recuadro).
  const acercar = (z, px = 0, py = 0) => { mover(-px, -py); e.zoom = Math.min(MAX, Math.max(1, z)); mover(px, py); pintar(); };

  const dedos = new Map();
  const medida = () => {
    const [a, b] = [...dedos.values()], r = vista.getBoundingClientRect();
    return b ? { x: (a.x + b.x) / 2 - r.left - r.width / 2, y: (a.y + b.y) / 2 - r.top - r.height / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 } : null;
  };
  vista.addEventListener("pointerdown", (ev) => { if (dedos.size < 2) { dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); vista.setPointerCapture(ev.pointerId); } });
  vista.addEventListener("pointermove", (ev) => {
    const antes = dedos.get(ev.pointerId);
    if (!antes) return;
    const m0 = medida(), ahora = { x: ev.clientX, y: ev.clientY };
    dedos.set(ev.pointerId, ahora);
    if (!m0) { mover(ahora.x - antes.x, ahora.y - antes.y); return pintar(); }
    const m1 = medida();
    mover(m1.x - m0.x, m1.y - m0.y);
    acercar(e.zoom * m1.d / m0.d, m1.x, m1.y);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => vista.addEventListener(t, (ev) => dedos.delete(ev.pointerId)));
  vista.addEventListener("keydown", (ev) => {
    const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[ev.key];
    if (d) { ev.preventDefault(); mover(d[0], d[1]); pintar(); }
  });
  barra.oninput = () => acercar(Number(barra.value));
  $e("#encMenos").onclick = () => acercar(e.zoom - .25);
  $e("#encMas").onclick = () => acercar(e.zoom + .25);
  $e("#encGirar").onclick = () => { src = girarFoto(src); e.giros = (e.giros + 1) % 4; [e.x, e.y] = [1 - e.y, e.x]; pintar(); };
  pintar();

  return new Promise((resolve, reject) => {
    const fin = (v) => { bg.remove(); resolve(v); };
    $e("#encNo").onclick = () => fin(null);
    $e("#encSi").onclick = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 1000;
      dibujar(c);
      c.toBlob((b) => { if (b) return fin({ blob: b, encuadre: { ...e } }); bg.remove(); reject(new Error("No se pudo leer la foto")); }, "image/jpeg", .85);
    };
  });
}

// ---------- datos de la tienda ----------
const INFO_FIELDS = [
  { key: "nombre", label: "Nombre de la tienda" },
  { key: "subtitulo", label: "Qué vendés, en pocas palabras", placeholder: "Ej: Pastelería" },
  { key: "whatsapp", label: "WhatsApp para pedidos", placeholder: "Ej: 099 123 456", type: "tel" },
  { key: "instagram", label: "Instagram (opcional)", placeholder: "@tutienda" },
  { key: "aviso", label: "Aviso que se ve arriba en tu web", placeholder: "Ej: Pedidos con 48 h de anticipación" },
  { key: "promo_texto", label: "Promo (opcional)", placeholder: "Ej: 10% menos pagando en efectivo" },
  { key: "promo_hasta", label: "¿Hasta qué día es la promo? (opcional)", type: "date", hint: "Ese día a la noche la promo se saca sola de tu web." },
  { key: "retiro_texto", label: "¿Algo más que tengan que saber? (opcional)", area: true },
  { key: "retiro_lineas", label: "Otros datos, uno por renglón (opcional)", area: true, lines: true }
];

// Los datos, en partes que se abren de a una. Sin lista de campos = días y horarios.
const PARTES = [
  ["horarios", "Días y horarios", "Cuándo retiran, feriados, cuántos pedidos por día"],
  ["promo", "Promo y avisos", "Lo que se anuncia en tu web", ["aviso", "promo_texto", "promo_hasta"]],
  ["contacto", "Nombre y contacto", "WhatsApp, Instagram", ["nombre", "subtitulo", "whatsapp", "instagram"]],
  ["entrega", "Dirección y envíos", "Dónde te encuentran y si llevás pedidos", entregaHtml],
  ["pagos", "Cómo te pagan", "Formas de pago y seña", pagosHtml]
];
const FORMAS_PAGO = [["efectivo", "Efectivo"], ["transferencia", "Transferencia"], ["mercadopago", "Mercado Pago"], ["tarjeta", "Tarjeta"]];
const SENAS = [[0, "No pido seña"], [20, "20 %"], [30, "30 %"], [50, "La mitad"], [100, "Todo por adelantado"]];
// La cuenta para transferir no va en los datos de la tienda: esos se publican enteros y los puede leer cualquiera.
// Queda en el celular del dueño y sale solo en el mensaje al confirmar.
const claveCuenta = () => `mi-tienda:cuenta:${state.comercio.id}`;
function leerCuenta() { try { return localStorage.getItem(claveCuenta()) || ""; } catch (e) { return ""; } }
function guardarCuenta(t) { try { if (t) localStorage.setItem(claveCuenta(), t); else localStorage.removeItem(claveCuenta()); } catch (e) { /* sin lugar: el mensaje sale sin la cuenta */ } }
const opcion = (v, t, elegido) => `<option value="${v}" ${String(v) === String(elegido ?? "") ? "selected" : ""}>${t}</option>`;
const zonaHtml = (z) => `<div class="zona-fila"><input class="z-nombre" value="${esc(z.nombre || "")}" placeholder="Ej: Pocitos" aria-label="Zona" /><input class="z-precio" inputmode="decimal" value="${esc(escribirPrecio(z.precio ?? null))}" placeholder="$" aria-label="Cuánto cobrás el envío" /><button type="button" class="z-sacar" aria-label="Sacar esta zona">✕</button></div>`;
function entregaHtml(b) {
  const zonas = Array.isArray(b.zonas) && b.zonas.length ? b.zonas : [{}];
  return `<div class="field"><label for="iDireccion">¿Dónde retiran?</label><input id="iDireccion" value="${esc(b.direccion || "")}" placeholder="Ej: Rivera 2500, Montevideo" autocomplete="off" />
      <p class="hint">Poné también la ciudad: tu web muestra un botón para verla en el mapa.</p></div>
    <div class="field"><label for="iEntrega">¿Hacés envíos?</label><select id="iEntrega">${b.entrega ? "" : opcion("", "Elegí una opción", "")}${opcion("retiro", "No, siempre retiran", b.entrega)}${opcion("ambos", "Sí, retiran o les llevo", b.entrega)}${opcion("envio", "Siempre les llevo", b.entrega)}</select></div>
    <div class="field" id="zonasBox" ${["ambos", "envio"].includes(b.entrega) ? "" : "hidden"}><label>¿A qué zonas y cuánto cobrás?</label>
      <div id="zonasLista">${zonas.map(zonaHtml).join("")}</div>
      <button type="button" class="btn light small" id="zonaMas">+ Agregar zona</button>
      <p class="hint">Sin precio, tu web dice "a confirmar". Con 0, dice "gratis".</p></div>
    ${["retiro_texto", "retiro_lineas"].map((k) => campoHtml(INFO_FIELDS.find((f) => f.key === k), b)).join("")}`;
}
function pagosHtml(b) {
  const p = b.pagos || [];
  return `<div class="field" id="iPagos"><label>¿Qué aceptás?</label>${FORMAS_PAGO.map(([k, t]) => `<label class="toggle-row"><span>${t}</span><span class="switch"><input type="checkbox" data-pago="${k}" ${p.includes(k) ? "checked" : ""} /><span></span></span></label>`).join("")}</div>
    <div class="field"><label for="iSena">¿Pedís seña?</label><select id="iSena">${Number.isInteger(b.sena) ? "" : opcion("", "Elegí una opción", "")}${SENAS.map(([v, t]) => opcion(v, t, b.sena)).join("")}</select></div>
    <div class="field"><label for="iCuenta">Tu cuenta para que te transfieran (opcional)</label><textarea id="iCuenta" placeholder="Ej: BROU 1234567, a nombre de Ana Pérez">${esc(leerCuenta())}</textarea>
      <p class="hint">No se ve en tu web. Va en el WhatsApp cuando confirmás un pedido con seña o transferencia. Queda guardada nada más que en este celular.</p></div>`;
}
function enlazarEntrega() {
  const lista = document.getElementById("zonasLista");
  document.getElementById("iEntrega").onchange = (e) => { document.getElementById("zonasBox").hidden = !["ambos", "envio"].includes(e.target.value); };
  document.getElementById("zonaMas").onclick = () => { lista.insertAdjacentHTML("beforeend", zonaHtml({})); lista.lastElementChild.querySelector("input").focus(); state.infoSucia = true; };
  lista.onclick = (e) => { if (e.target.closest(".z-sacar")) { e.target.closest(".zona-fila").remove(); state.infoSucia = true; } };
}
// Pone en "nuevo" lo de estas dos partes. Devuelve false si hay algo para corregir.
function leerEntregaYPagos(nuevo) {
  const v = (id) => document.getElementById(id).value.trim(), mal = (el, t) => { irA(el); toast(t); return false; };
  const zonas = [];
  for (const f of document.querySelectorAll("#zonasLista .zona-fila")) {
    const n = f.querySelector(".z-nombre"), p = f.querySelector(".z-precio"), precio = numOrNull(p.value);
    if (!n.value.trim() && !p.value.trim()) continue;
    if (!n.value.trim()) return mal(n, "Falta el nombre de la zona.");
    if (p.value.trim() && (precio === null || precio < 0)) return mal(p, "El precio del envío no es un número. Escribilo sin letras, por ejemplo 150.");
    if (zonas.some((z) => z.nombre.toLowerCase() === n.value.trim().toLowerCase())) return mal(n, "Esa zona está dos veces.");
    zonas.push({ nombre: n.value.trim(), precio });
  }
  const pagos = [...document.querySelectorAll("#iPagos input:checked")].map((x) => x.dataset.pago);
  // Lo que nunca tocó no se guarda: su web sigue igual que hoy.
  const poner = (k, valor, vacio) => { if (vacio && !(k in nuevo)) return; nuevo[k] = valor; };
  poner("direccion", v("iDireccion"), !v("iDireccion"));
  poner("zonas", zonas, !zonas.length);
  poner("pagos", pagos, !pagos.length);
  if (v("iEntrega")) nuevo.entrega = v("iEntrega");
  if (v("iSena") !== "") nuevo.sena = Number(v("iSena"));
  return true;
}
function campoHtml(f, b) {
  const val = f.lines ? (b[f.key] || []).join("\n") : (b[f.key] || "");
  return `<div class="field"><label for="i_${f.key}">${esc(f.label)}</label>${f.area
    ? `<textarea id="i_${f.key}" placeholder="${esc(f.placeholder || "")}">${esc(val)}</textarea>`
    : `<input id="i_${f.key}" type="${f.type || "text"}" value="${esc(val)}" placeholder="${esc(f.placeholder || "")}" />`}${f.hint ? `<p class="hint">${esc(f.hint)}</p>` : ""}</div>`;
}

// Pestaña "Mi tienda": datos, quién puede entrar y últimos cambios.
function renderInfo() {
  const v = state.tiendaVista;
  document.getElementById("tabBody").innerHTML = `
    <div class="seg" role="tablist">
      <button class="${v === "datos" ? "on" : ""}" onclick="vistaTienda('datos')">Datos</button>
      <button class="${v === "equipo" ? "on" : ""}" onclick="vistaTienda('equipo')">Quién entra</button>
      <button class="${v === "historial" ? "on" : ""}" onclick="vistaTienda('historial')">Historial</button>
    </div>
    <div id="tiendaBody"></div>
    <div class="pie-tienda">
      <a class="btn light full" href="${esc(ayudaUrl())}" target="_blank" rel="noopener">Necesito ayuda</a>
      <button type="button" class="link-btn" onclick="logout()">Salir de Mi tienda</button>
    </div>`;
  if (v === "equipo") renderEquipo();
  else if (v === "historial") renderHistorial();
  else renderDatos();
}

async function vistaTienda(v) {
  if (v !== state.tiendaVista && !(await puedeSalir())) return;
  state.entra = true;
  state.tiendaVista = v;
  renderInfo();
}

function renderDatos() {
  const b = state.comercio.borrador || {};
  document.getElementById("tiendaBody").innerHTML = `
    <form class="form" id="iForm">
      ${PARTES.map(([id, titulo, texto, campos]) => `
        <details class="card mas" data-parte="${id}" ${state.abiertos[id] ? "open" : ""}>
          <summary><span><strong>${titulo}</strong><small>${texto}</small></span></summary>
          <div class="option-group">${Array.isArray(campos) ? campos.map((k) => campoHtml(INFO_FIELDS.find((f) => f.key === k), b)).join("") : (campos || semanaHtml)(b)}</div>
        </details>`).join("")}
      <button class="btn primary full" type="submit" id="iSave">Guardar cambios</button>
    </form>`;

  document.getElementById("iForm").addEventListener("input", () => { state.infoSucia = true; });
  enlazarSemana(b);
  enlazarEntrega();
  document.querySelectorAll("#iForm details").forEach((d) => { d.ontoggle = () => { state.abiertos[d.dataset.parte] = d.open; }; });
  mostrar(document.getElementById("tabBody"));
  document.getElementById("iForm").onsubmit = async (e) => {
    e.preventDefault();
    const nuevo = { ...b };
    INFO_FIELDS.forEach((f) => {
      const raw = document.getElementById(`i_${f.key}`).value;
      nuevo[f.key] = f.lines ? raw.split("\n").map((s) => s.trim()).filter(Boolean) : raw.trim();
    });
    if (nuevo.instagram) {
      const ig = instagramUrl(nuevo.instagram);
      if (!ig) { irA(document.getElementById("i_instagram")); return toast("Ese Instagram no parece bien escrito. Poné @ y tu usuario."); }
      nuevo.instagram = ig;
    }
    // "099 123 456" se guarda con el código de país: sin eso, el link de WhatsApp de la web no abre.
    if (nuevo.whatsapp) {
      nuevo.whatsapp = waNumero(nuevo.whatsapp);
      if (nuevo.whatsapp.length < 10) { irA(document.getElementById("i_whatsapp")); return toast("Revisá el WhatsApp: tiene que ser un celular completo, como 099 123 456."); }
    }
    if (document.getElementById("semana")) {
      const cupo = document.getElementById("iCupo"), n = cupo.value.trim();
      if (n && !/^[1-9]\d{0,3}$/.test(n)) { irA(cupo); return toast("En cuántos pedidos por día poné un número, o dejalo vacío."); }
      const alReves = [...document.querySelectorAll("#semana .semana-dia:not(.cerrado)")].find((r) => { const [a, z] = r.querySelectorAll("select"); return z.value <= a.value; });
      if (alReves) { irA(alReves.querySelector("select")); return toast(`Revisá el ${DIAS_SEMANA[alReves.dataset.d].toLowerCase()}: cierra antes de abrir.`); }
      document.getElementById("cfNueva").value && document.getElementById("cfBtn").click(); // eligió la fecha y no tocó Agregar
      Object.assign(nuevo, leerSemana());
    }
    if (!leerEntregaYPagos(nuevo)) return;
    guardarCuenta(document.getElementById("iCuenta").value.trim());
    const btn = document.getElementById("iSave");
    btn.disabled = true;
    const { error } = await sb.from("comercios").update({ borrador: nuevo }).eq("id", state.comercio.id);
    btn.disabled = false;
    if (error) return toast(errorText(error));
    state.comercio.borrador = nuevo;
    state.infoSucia = false;
    document.querySelector(".top h1").innerHTML = tituloHtml(nuevo.nombre || state.comercio.nombre);
    await refreshComercio();
    toast("Guardado. Falta publicarlo.", { texto: "Deshacer", fn: () => deshacerUltimo(state.comercio.id) });
  };
}

// ---------- días y horas en que se puede retirar ----------
// semana: 7 lugares (domingo a sábado), cada uno null (cerrado) o ["09:00", "20:00"].
// cerrado_fechas: días sueltos que no abre (feriados, vacaciones). La web los usa para ofrecer días y horas.
const DIAS_SEMANA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const HORAS_OPC = Array.from({ length: 37 }, (_, i) => { const m = 6 * 60 + i * 30; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${m % 60 ? "30" : "00"}`; });
function semanaHtml(b) {
  // Tienda de verdad que todavía no los cargó: su web usa los que quedaron configurados. No se guarda nada hasta que toque el botón.
  if (!Array.isArray(b.semana)) return `<div class="field" id="semanaVacia"><label>Días y horas para retirar</label>
    <p class="hint" style="margin-top:0">Hoy tu web usa los que te dejamos configurados.</p>
    <button type="button" class="btn light" id="semanaPoner">Cambiarlos desde acá</button></div>`;
  const sel = (id, val) => `<select id="${id}">${HORAS_OPC.map((h) => `<option ${h === val ? "selected" : ""}>${h}</option>`).join("")}</select>`;
  const orden = [1, 2, 3, 4, 5, 6, 0];
  return `<div class="field" id="semana"><label>¿Cuándo pueden retirar?</label>
    <div class="semana">${orden.map((d) => { const h = b.semana[d]; return `<div class="semana-dia ${h ? "" : "cerrado"}" data-d="${d}">
      <label class="semana-nombre"><input type="checkbox" ${h ? "checked" : ""} /> ${DIAS_SEMANA[d]}</label>
      <span class="semana-horas">${sel(`sA${d}`, h ? h[0] : "09:00")}<span>a</span>${sel(`sC${d}`, h ? h[1] : "19:00")}</span>
      <span class="semana-cerrado">Cerrado</span></div>`; }).join("")}</div></div>
    ${Number.isInteger(b.anticipacion) || !window.DEMO_DATOS ? `<div class="field"><label for="iAnticipa">¿Con cuánto tiempo te tienen que pedir?</label>
      <select id="iAnticipa">${Array.from({ length: 16 }, (_, n) => `<option value="${n}" ${n === (b.anticipacion || 0) ? "selected" : ""}>${n === 0 ? "Para el mismo día" : n === 1 ? "1 día antes (24 h)" : `${n} días antes${n === 2 ? " (48 h)" : ""}`}</option>`).join("")}</select></div>` : ""}
    <div class="field"><label for="iCupo">¿Cuántos pedidos podés hacer por día? (opcional)</label>
      <input id="iCupo" inputmode="numeric" value="${esc(b.cupo_dia || "")}" placeholder="Vacío si no tenés límite" />
      <p class="hint">Cuando un día se llena, la web ofrece los otros.</p></div>
    <div class="field"><label for="cfNueva">Feriados y vacaciones</label>
      <p class="hint" style="margin-top:0">Esos días la web no deja pedir.</p>
      <div class="cf-lista" id="cfLista"></div>
      <div class="cf-agregar"><input type="date" id="cfNueva" /><button type="button" class="btn light small" id="cfBtn">Agregar</button></div></div>`;
}
function enlazarSemana(b) {
  const poner = document.getElementById("semanaPoner");
  if (poner) poner.onclick = () => {
    const nueva = { ...b, semana: [null, ...Array(6).fill(["09:00", "19:00"])], cerrado_fechas: [], anticipacion: 1 };
    document.getElementById("semanaVacia").outerHTML = semanaHtml(nueva);
    state.infoSucia = true;
    enlazarSemana(nueva);
    toast("Revisá los siete días antes de guardar.");
  };
  const box = document.getElementById("semana");
  if (!box) return;
  box.querySelectorAll(".semana-dia").forEach((row) => {
    row.querySelector("input").onchange = (e) => row.classList.toggle("cerrado", !e.target.checked);
  });
  let fechas = [...(b.cerrado_fechas || [])];
  const pintar = () => {
    document.getElementById("cfLista").innerHTML = fechas.length
      ? fechas.sort().map((f) => `<span class="pill">${esc(fechaCorta(f))} <button type="button" aria-label="Sacar ${esc(fechaCorta(f))}" data-f="${esc(f)}">✕</button></span>`).join("")
      : `<span class="hint">Ninguno.</span>`;
    document.querySelectorAll("#cfLista button").forEach((x) => x.onclick = () => { fechas = fechas.filter((f) => f !== x.dataset.f); state.infoSucia = true; pintar(); });
  };
  document.getElementById("cfBtn").onclick = () => {
    const v = document.getElementById("cfNueva").value;
    if (!v) return toast("Elegí la fecha.");
    if (!fechas.includes(v)) fechas.push(v);
    document.getElementById("cfNueva").value = "";
    state.infoSucia = true; pintar();
  };
  leerSemana.fechas = () => fechas;
  pintar();
}
function leerSemana() {
  const semana = Array(7).fill(null);
  document.querySelectorAll("#semana .semana-dia").forEach((row) => {
    const d = Number(row.dataset.d);
    if (!row.querySelector("input").checked) return;
    let a = document.getElementById(`sA${d}`).value, c = document.getElementById(`sC${d}`).value;
    if (c <= a) c = HORAS_OPC[Math.min(HORAS_OPC.length - 1, HORAS_OPC.indexOf(a) + 2)];
    semana[d] = [a, c];
  });
  const ant = document.getElementById("iAnticipa");
  const cupo = Number(document.getElementById("iCupo").value.trim());
  return { semana, cerrado_fechas: leerSemana.fechas ? leerSemana.fechas() : [], cupo_dia: cupo || null, ...(ant ? { anticipacion: Number(ant.value) } : {}) };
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
// En la muestra va sin número (WhatsApp deja elegir a quién): los teléfonos inventados pueden ser de alguien.
const linkWa = (tel, texto) => `https://wa.me/${window.PANEL_DEMO ? "" : waNumero(tel)}?text=${encodeURIComponent(texto)}`;
const hola = (n) => `¡Hola ${String(n || "").trim().split(/\s+/)[0]}`.trim() + "!";
const diaRetiro = (p) => String(p.retiro || "").replace(/^Envío: /, "").replace(/,/g, "").trim();
// La web anota el envío y el pago al principio de la nota: "Envío a Pocitos ($150): Rivera 2500 · Paga con Transferencia · …"
function partesNota(p) {
  const partes = String(p.nota || "").split(" · "), envio = /^Envío: /.test(p.retiro || "");
  const i = envio ? partes.findIndex((x) => /Envío a /.test(x)) : -1, [antes, dir] = i < 0 ? ["", ""] : partes[i].match(/^(.*?)Envío a (.*)$/s).slice(1);
  if (i >= 0) partes.splice(i, 1, ...[antes.trim()].filter(Boolean)); // "Lo cambió por otro pedido." va adelante
  const j = partes.findIndex((x) => /^Paga con (Efectivo|Transferencia|Mercado Pago|Tarjeta)$/.test(x)), pago = j < 0 ? "" : partes.splice(j, 1)[0].slice(9);
  return { envio, dir, pago, resto: partes.join(" · ") };
}
function textoConfirmado(p) {
  const tienda = (state.comercio.borrador && state.comercio.borrador.nombre) || state.comercio.nombre;
  const b = state.comercio.borrador || {}, dia = diaRetiro(p), { envio, dir, pago } = partesNota(p), cuenta = leerCuenta();
  const sena = Number(b.sena) || 0, monto = sena && p.total ? money(Math.round(p.total * Math.min(sena, 100) / 100)) : "";
  const donde = envio ? "" : b.direccion ? ` en ${b.direccion}` : "";
  const plata = sena >= 100 ? ` Para reservarlo te pedimos el pago por adelantado${monto ? `: ${monto}` : ""}.` : sena ? ` Para reservarlo te pedimos una seña${monto ? ` de ${monto}` : ""}.` : "";
  const conCuenta = cuenta && (sena || pago === "Transferencia") ? `\n\nPara transferir:\n${cuenta}` : "";
  return `${hola(p.cliente)} ${sena ? `Podemos hacer tu pedido en ${tienda}.` : `Tu pedido en ${tienda} está confirmado.`}${dia ? envio ? ` Te lo llevamos el ${dia}.` : ` Lo retirás el ${dia}${donde}.` : ""}${plata} ¡Gracias!${conCuenta}${donde ? `\n\nCómo llegar: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.direccion)}` : ""}`;
}
function cuando(ts) {
  const d = new Date(ts);
  return d.toLocaleString("es-UY", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).replace(/\./g, "");
}

async function renderPedidos() {
  const body = document.getElementById("tabBody");
  body.innerHTML = `<div class="center muted">Cargando pedidos…</div>`;
  const { data, error } = await sb.from("pedidos").select("*").eq("comercio_id", state.comercio.id).order("created_at", { ascending: false });
  if (state.tab !== "pedidos") return;
  if (error) { body.innerHTML = `<div class="note warn">${esc(errorText(error))}</div>`; return; }
  state.pedidos = (data || []).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  usarPedidos(state.pedidos);
  pintarBadge();
  dibujarPedidos();
}

function dibujarPedidos() {
  const body = document.getElementById("tabBody");
  const todos = state.pedidos;
  const pend = todos.filter((p) => p.estado === "confirmado" || p.estado === "listo");
  const sinConf = todos.filter((p) => p.estado === "nuevo");
  const vista = state.pedidosVista;
  const lista = vista === "pendientes" ? pend : vista === "todos" ? todos : [];
  const cuantos = pend.length + sinConf.length;
  const clientes = clientesDe(todos.filter((p) => p.estado !== "nuevo" && p.estado !== "cancelado")); // los que nunca se confirmaron no compraron
  const nombreTienda = (state.comercio.borrador && state.comercio.borrador.nombre) || state.comercio.nombre;

  const tarjeta = (p) => {
    const items = Array.isArray(p.items) ? p.items : [], n = partesNota(p);
    const wa = waNumero(p.telefono);
    // En los confirmados va el mismo aviso que abre Confirmar, por si no lo llegó a mandar.
    const saludo = p.estado === "cancelado" && p.aviso ? p.aviso : p.estado === "confirmado" ? textoConfirmado(p) : `${hola(p.cliente)} Te escribo de ${nombreTienda} por tu pedido.`;
    return `
    <div class="card pedido ${ESTADOS[p.estado] ? p.estado : ""}">
      <div class="pedido-top">
        <strong>${esc(p.cliente || "Sin nombre")}</strong>
        <span class="pill ${p.estado === "nuevo" ? "fiesta" : ""}">${esc(ESTADOS[p.estado] || p.estado)}</span>
      </div>
      ${p.retiro ? `<div class="retira">${n.envio ? "Llevar el" : "Retira el"} ${esc(p.retiro.replace(/^Envío: /, ""))}</div>` : ""}
      ${n.dir ? `<div class="retira">${esc(n.dir)}</div>` : ""}
      <div class="hint">Lo pidió el ${esc(cuando(p.created_at))}</div>
      <ul class="pedido-items">${items.map((i) => `<li><strong>${esc(i.cantidad)} ×</strong> ${esc(i.nombre)}${i.opciones ? ` <span class="muted">(${esc(i.opciones)})</span>` : ""}</li>`).join("")}</ul>
      ${p.estado === "nuevo" && conStock(p).length ? `<p class="hint">${venceApartado(p) > Date.now() ? `Se lo guardamos hasta el ${esc(cuando(venceApartado(p)))}.` : "Pasaron 12 horas y ya no se lo guardamos. Si todavía te queda, podés confirmarlo."}</p>` : ""}
      ${n.pago ? `<p class="hint">Paga con ${esc(n.pago.toLowerCase().replace("mercado pago", "Mercado Pago"))}</p>` : ""}
      ${n.resto ? `<p class="hint">“${esc(n.resto)}”</p>` : ""}
      <div class="pedido-pie">
        <span>${p.total != null ? `Total aprox. <strong>${esc(money(p.total))}</strong>` : ""}</span>
        <span class="pedido-btns">
          ${wa ? `<a class="btn light small" href="${esc(linkWa(p.telefono, saludo))}" target="_blank" rel="noopener">Escribirle</a>` : ""}
          ${p.estado === "nuevo" ? `<button class="btn light small" onclick="noPuedo(${jsArg(p.id)})">No puedo</button>
            <button class="btn primary small" onclick="confirmarPedido(${jsArg(p.id)})">Confirmar</button>` : ""}
          ${p.estado === "cancelado" ? `<button class="btn light small" onclick="confirmarPedido(${jsArg(p.id)})">Volver a confirmarlo</button>` : ""}
          ${p.estado === "confirmado" ? `<button class="btn light small" onclick="estadoPedido(${jsArg(p.id)},'listo')">Está listo</button>` : ""}
          ${p.estado === "confirmado" || p.estado === "listo" ? `<button class="btn primary small" onclick="estadoPedido(${jsArg(p.id)},'entregado')">Entregado</button>` : ""}
        </span>
      </div>
      ${p.estado === "nuevo" ? `<button type="button" class="link-btn cancelar" onclick="estadoPedido(${jsArg(p.id)},'cancelado')">Nunca me escribió</button>` : ""}
      ${p.estado === "confirmado" || p.estado === "listo" ? `<button type="button" class="link-btn cancelar" onclick="noPuedo(${jsArg(p.id)})">Cancelar este pedido</button>` : ""}
    </div>`;
  };

  const tarjetaCliente = (c) => {
    const wa = waNumero(c.telefono);
    const texto = `${hola(c.nombre)} Te escribo de ${nombreTienda}. `;
    return `
    <div class="card cliente">
      <div><strong>${esc(c.nombre || "Sin nombre")}</strong>
        <div class="hint">${c.veces === 1 ? "1 pedido" : `${c.veces} pedidos`} · último ${esc(cuando(c.ultimo))}</div></div>
      ${wa ? `<a class="btn light small" href="${esc(linkWa(c.telefono, texto))}" target="_blank" rel="noopener">Escribirle</a>` : ""}
    </div>`;
  };

  body.innerHTML = `
    <div class="seg" role="tablist">
      <button class="${vista === "pendientes" ? "on" : ""}" onclick="vistaPedidos('pendientes')">Por entregar${cuantos ? ` ${num("entregar", cuantos)}` : ""}</button>
      <button class="${vista === "todos" ? "on" : ""}" onclick="vistaPedidos('todos')">Todos</button>
      <button class="${vista === "clientes" ? "on" : ""}" onclick="vistaPedidos('clientes')">Clientes${clientes.length ? ` ${num("clientes", clientes.length)}` : ""}</button>
    </div>
    ${vista === "clientes"
      ? `<p class="hint" style="margin:0 4px 12px">Los que ya te compraron. Escribiles antes de una fecha especial para avisar que tomás encargos.</p>
         <div class="list">${clientes.map(tarjetaCliente).join("") || `<div class="center muted">Todavía no hay clientes.</div>`}</div>`
      : `${vista === "pendientes" && sinConf.length ? `<div class="dia-titulo">Sin confirmar</div>
           <p class="hint" style="margin:0 4px 10px">¿Te llegó el WhatsApp? Tocá Confirmar o No puedo: se abre la respuesta ya escrita y solo la mandás.</p>
           <div class="list" id="sinConfirmar">${sinConf.map(tarjeta).join("")}</div>
           ${pend.length ? `<div class="dia-titulo confirmados">Confirmados</div>` : ""}` : ""}
         <div class="list">${(vista === "pendientes" ? porDia(lista, tarjeta) : lista.map(tarjeta).join("")) || `<div class="center muted">${vista === "pendientes" ? (sinConf.length ? "Cuando confirmes un pedido, pasa acá." : "No tenés pedidos por entregar.") : "Todavía no llegaron pedidos."}</div>`}</div>`}`;
  mostrar(body);
}

// La base guarda el retiro en palabras ("jueves 24 de diciembre, a las 11:00"): de ahí sale la fecha para ordenar.
function fechaRetiro(p) {
  if (p.retiro_fecha) return p.retiro_fecha;
  const m = String(p.retiro || "").toLowerCase().match(/(\d{1,2}) de ([a-z]+)/);
  const mes = m ? ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"].indexOf(m[2].replace("setiembre", "septiembre")) : -1;
  if (mes < 0) return "";
  const pedido = new Date(p.created_at), anio = pedido.getFullYear() + (mes < pedido.getMonth() - 1 ? 1 : 0); // pedido en diciembre para enero
  return `${anio}-${String(mes + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}

// "Por entregar" ordenado por el día en que retiran, con un título por día (si los pedidos traen fecha).
function porDia(lista, tarjeta) {
  lista = lista.map((p) => ({ ...p, retiro_fecha: fechaRetiro(p) }));
  if (!lista.some((p) => p.retiro_fecha)) return lista.map(tarjeta).join("");
  const hoy = hoyIso();
  const man = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
  const titulo = (f) => !f ? "Sin día" : f < hoy ? "Atrasados" : f === hoy ? "Para hoy" : f === man ? "Para mañana" : "Para el " + (() => { const [y, m, d] = f.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("es-UY", { weekday: "long", day: "numeric", month: "long" }); })();
  const clave = (p) => !p.retiro_fecha ? "9999" : p.retiro_fecha < hoy ? "0000" : p.retiro_fecha;
  const orden = [...lista].sort((a, b) => clave(a).localeCompare(clave(b)) || String(a.retiro).localeCompare(String(b.retiro)));
  let html = "", ult = null;
  orden.forEach((p) => { const t = titulo(clave(p) === "0000" ? "0000" : p.retiro_fecha); if (t !== ult) { html += `<div class="dia-titulo">${esc(t)}</div>`; ult = t; } html += tarjeta(p); });
  return html;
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

const ESTADOS = { nuevo: "Sin confirmar", confirmado: "Confirmado", listo: "Listo", entregado: "Entregado", cancelado: "Cancelado" };
function vistaPedidos(v) { state.entra = v !== state.pedidosVista; state.pedidosVista = v; dibujarPedidos(); }

// Primero se guarda y después se abre WhatsApp: si no alcanza el stock o no hay internet, no se le avisa nada al cliente.
async function confirmarPedido(id) {
  if (confirmarPedido.ocupado) return;
  confirmarPedido.ocupado = true;
  let listo = false;
  try { listo = await estadoPedido(id, "confirmado"); } finally { confirmarPedido.ocupado = false; }
  const p = state.pedidos.find((x) => x.id === id);
  if (!listo || !p || !sirveWa(p.telefono)) return;
  abrirWa(linkWa(p.telefono, textoConfirmado(p)));
}
function abrirWa(link) {
  // En el celular, una pestaña nueva abierta después de guardar la bloquea el iPhone.
  if (matchMedia("(pointer: coarse)").matches && window.top === window) location.href = link;
  else { const a = document.createElement("a"); a.href = link; a.target = "_blank"; a.rel = "noopener"; a.click(); }
}
const sirveWa = (tel) => waNumero(tel).length >= 10;

// Cuando no puede hacerlo: elige por qué, se cancela (lo apartado se libera) y se abre WhatsApp con la explicación escrita.
const MOTIVOS = [
  ["stock", "No me queda", "no me queda lo que pediste. Si querés, te ofrezco otra cosa."],
  ["dia", "No llego para ese día", (dia) => dia ? `no llego para el ${dia}. ¿Te sirve otro día?` : "no llego para ese día. ¿Te sirve otro?"],
  ["otro", "Otro motivo", "no voy a poder hacerlo. ¡Disculpá las molestias!"]
];
function textoNoPuedo(p, motivo) {
  const tienda = (state.comercio.borrador && state.comercio.borrador.nombre) || state.comercio.nombre;
  const items = (Array.isArray(p.items) ? p.items : []).map((i) => `${i.cantidad} × ${i.nombre}`);
  const lista = items.length > 1 ? `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}` : items.join("");
  const por = MOTIVOS.find((m) => m[0] === motivo)[2];
  return `${hola(p.cliente)} Gracias por tu pedido en ${tienda}${lista ? ` (${lista})` : ""}. Esta vez ${typeof por === "function" ? por(diaRetiro(p)) : por}`;
}
function noPuedo(id) {
  const p = state.pedidos.find((x) => x.id === id);
  const avisa = sirveWa(p.telefono), quien = String(p.cliente || "").trim().split(/\s+/)[0] || "el cliente";
  const bg = abrirHoja("¿Por qué no podés?", `
    <p class="hint">${avisa ? `Se cancela el pedido y se abre el WhatsApp para ${esc(quien)} con la explicación ya escrita.` : "Se cancela el pedido. No dejó un WhatsApp que sirva para avisarle."}</p>
    ${MOTIVOS.map(([k, t]) => `<button type="button" class="btn light full" data-motivo="${k}">${t}</button>`).join("")}
    ${avisa ? `<button type="button" class="link-btn" data-motivo="">Cancelar sin avisarle</button>` : ""}`);
  bg.querySelectorAll("[data-motivo]").forEach((b) => b.onclick = async () => {
    if (bg.ocupado) return;
    bg.ocupado = true;
    const motivo = b.dataset.motivo, texto = motivo ? textoNoPuedo(p, motivo) : "";
    p.aviso = texto; // "Escribirle" lo repite, por si WhatsApp no se abrió
    let listo = false;
    try { listo = await estadoPedido(id, "cancelado", false, motivo === "stock" ? "Pedido cancelado. Fijate en Productos cuántos te quedan." : ""); } finally { bg.cerrar(); }
    if (listo && texto && avisa) abrirWa(linkWa(p.telefono, texto));
  });
}

async function estadoPedido(id, estado, deshaciendo, mensaje) {
  const p = state.pedidos.find((x) => x.id === id);
  const antes = p ? p.estado : null;
  const { error } = await sb.from("pedidos").update({ estado }).eq("id", id);
  if (error && error.message === "NO_ALCANZA") {
    if (await preguntar({ titulo: `No alcanza: ${error.details || "un producto"}`, texto: "Queda menos de lo que lleva este pedido. Si igual lo tenés, sumalo en Productos. Si no, tocá No puedo en el pedido y le avisás.", si: "Ir a Productos", no: "Cerrar" })) { await recargar(); setTab("productos"); }
    return;
  }
  if (error) return toast(errorText(error));
  // La base descuenta al confirmar y devuelve al cancelar: se trae cuánto quedó.
  const movido = p ? conStock(p) : [];
  if (p) p.estado = estado;
  if (movido.length) {
    const { data } = await sb.from("productos").select("id, stock").eq("comercio_id", state.comercio.id);
    (data || []).forEach((x) => { const y = state.productos.find((z) => z.id === x.id); if (y) y.stock = x.stock; });
  }
  contarApartados(state.pedidos);
  state.pedidosNuevos = state.pedidos.filter((x) => x.estado === "nuevo").length;
  pintarBadge();
  if (state.tab === "pedidos") dibujarPedidos();
  if (deshaciendo) return toast("Listo, el pedido volvió a como estaba");
  // Si tocó el botón equivocado, lo vuelve atrás desde el aviso.
  const quedo = [...new Set(movido.map((i) => i.producto))].map((x) => `${x.nombre}: ${x.stock === 1 ? "queda 1" : x.stock ? `quedan ${x.stock}` : "agotado"}`).join(", ");
  toast(mensaje || { confirmado: `Pedido confirmado${quedo ? `. ${quedo}` : ""}${p && !sirveWa(p.telefono) ? ". No dejó un WhatsApp que sirva para avisarle." : ""}`, listo: "Marcado como listo", entregado: "Pedido entregado", cancelado: "Pedido cancelado. Lo encontrás en Todos." }[estado],
    antes && antes !== estado ? { texto: "Deshacer", fn: () => estadoPedido(id, antes, true) } : undefined);
  return true;
}

// ---------- equipo: quién puede entrar a esta tienda ----------
function soyDueno() {
  return state.isAdmin || (state.user && (state.user.email || "").toLowerCase() === (state.comercio.dueno_email || "").toLowerCase());
}

async function renderEquipo() {
  const box = document.getElementById("tiendaBody");
  box.innerHTML = `<div class="center muted">Cargando…</div>`;
  const { data, error } = await sb.from("equipo").select("email, created_at").eq("comercio_id", state.comercio.id);
  if (state.tab !== "equipo" && !(state.tab === "comercio" && state.tiendaVista === "equipo")) return;
  if (error) { box.innerHTML = `<div class="note warn">${esc(errorText(error))}</div>`; return; }
  const dueno = soyDueno();
  const yo = (state.user && state.user.email || "").toLowerCase();
  const gente = (data || []).sort((a, b) => a.email.localeCompare(b.email));
  box.innerHTML = `
    <p class="hint" style="margin:0 4px 12px">Cada persona entra con su propio mail, sin contraseña. ${soloPedidos() ? "Pueden ver los pedidos y marcarlos." : "Pueden cambiar productos, pedidos y publicar."}${dueno ? " Solo vos podés sumar o sacar gente." : ""}</p>
    <div class="list">
      <div class="card persona"><div><strong>${esc(state.comercio.dueno_email)}</strong><span class="hint">Cuenta principal${(state.comercio.dueno_email || "").toLowerCase() === yo ? " · vos" : ""}</span></div></div>
      ${gente.map((g) => `
        <div class="card persona"><div><strong>${esc(g.email)}</strong><span class="hint">Te ayuda${g.email === yo ? " · vos" : ""}</span></div>
          ${dueno ? `<button type="button" class="btn light small" onclick="sacarDelEquipo(${jsArg(g.email)})">Sacar</button>` : ""}</div>`).join("")}
    </div>
    ${dueno ? `
      <form class="form sumar-form" id="equipoForm">
        <div class="field"><label for="eMail">¿Alguien te ayuda? Dejalo entrar con su mail</label>
          <input id="eMail" type="email" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="mail de la persona" required /></div>
        <div id="eAviso"></div>
        <button class="btn primary full" type="submit">Dejar entrar</button>
        <p class="hint">Después pasale el link de Mi tienda para que entre. No le avisamos nosotros.</p>
      </form>` : ""}`;
  mostrar(document.getElementById("tabBody"));
  const form = document.getElementById("equipoForm");
  if (!form) return;
  let confirmado = "";
  form.onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById("eMail").value.trim().toLowerCase();
    const aviso = document.getElementById("eAviso");
    if (!MAIL_OK.test(email)) { aviso.innerHTML = `<div class="note warn">Ese mail está incompleto.</div>`; return; }
    const sug = sugerirMail(email);
    if (sug && confirmado !== email) {
      confirmado = email;
      aviso.innerHTML = `<div class="note warn">¿Quisiste poner ${esc(sug)}? <div class="note-btns"><button type="button" class="btn light small" id="eUsar">Usar ${esc(sug)}</button></div> Si está bien así, tocá Sumar de nuevo.</div>`;
      document.getElementById("eUsar").onclick = () => { document.getElementById("eMail").value = sug; confirmado = sug; form.requestSubmit(); };
      return;
    }
    if (gente.some((g) => g.email === email) || email === (state.comercio.dueno_email || "").toLowerCase()) {
      aviso.innerHTML = `<div class="note warn">${esc(email)} ya puede entrar.</div>`; return;
    }
    const { error: err } = await sb.from("equipo").insert({ comercio_id: state.comercio.id, email });
    if (err) { aviso.innerHTML = `<div class="note warn">${esc(errorText(err))}</div>`; return; }
    toast(`Listo, ${email} ya puede entrar`);
    renderEquipo();
  };
}

async function sacarDelEquipo(email) {
  if (!(await preguntar({ titulo: `¿Sacar a ${email}?`, texto: "Ya no va a poder entrar a Mi tienda. Lo podés volver a sumar cuando quieras.", si: "Sacar", no: "Cancelar", peligro: true }))) return;
  const { error } = await sb.from("equipo").delete().eq("comercio_id", state.comercio.id).eq("email", email);
  if (error) return toast(errorText(error));
  toast(`${email} ya no puede entrar`);
  renderEquipo();
}

// ---------- historial: todo lo que se puede volver atrás, en una sola pantalla ----------
// 1) lo publicado y la versión anterior de la web; 2) productos borrados (30 días); 3) cambios, con Deshacer.
function describirCambio(c) {
  const a = c.antes || {}, d = c.despues || {};
  if (c.tabla === "comercios") {
    const campos = INFO_FIELDS.filter((f) => !igual(a[f.key], d[f.key])).map((f) => f.label.replace(/ \(opcional\)$/, "").toLowerCase());
    if (["semana", "cerrado_fechas", "anticipacion"].some((k) => !igual(a[k], d[k]))) campos.push("días y horas para retirar");
    if (!igual(a.cupo_dia, d.cupo_dia)) campos.push("máximo de pedidos por día");
    return c.accion === "deshacer" ? "Deshizo un cambio en los datos de la tienda" : `Cambió datos de la tienda${campos.length ? `: ${campos.join(", ")}` : ""}`;
  }
  const n = d.nombre || a.nombre || "un producto";
  if (c.accion === "crear") return `Agregó ${n}`;
  if (c.accion === "borrar") return `Borró ${n}`;
  if (c.accion === "recuperar") return `Recuperó ${n}`;
  if (c.accion === "deshacer") return `Deshizo un cambio en ${n}`;
  if (!igual(a.precio, d.precio)) return `${n}: precio ${money(a.precio)} → ${money(d.precio)}`;
  if (!igual(a.stock, d.stock)) return `${n}: ${d.stock === 0 ? "agotado" : d.stock == null ? "sin límite de stock" : `quedan ${d.stock}`}${a.stock != null ? ` (antes ${a.stock})` : ""}`;
  if (!igual(a.disponible, d.disponible)) return d.disponible ? `Mostró ${n}` : `Ocultó ${n}`;
  const campos = CAMPOS_PRODUCTO.filter(([k]) => !igual(a[k], d[k])).map(([, x]) => x);
  return `Cambió ${campos.length ? campos.join(", ") : "datos"} de ${n}`;
}

async function renderHistorial() {
  const box = document.getElementById("tiendaBody");
  box.innerHTML = `<div class="center muted">Cargando…</div>`;
  const { data, error } = await sb.from("cambios").select("id, quien, tabla, fila, accion, antes, despues, deshecho_at, created_at")
    .eq("comercio_id", state.comercio.id).order("id", { ascending: false }).limit(40);
  if (state.tab !== "comercio" || state.tiendaVista !== "historial") return;
  if (error) { box.innerHTML = `<div class="note warn">${esc(errorText(error))}</div>`; return; }
  const yo = (state.user && state.user.email || "").toLowerCase();
  const c = state.comercio, vistos = new Set(), borrados = new Set(state.papelera.map((p) => p.id));
  const fecha = (t) => new Date(t).toLocaleString("es-UY", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).replace(/\./g, "");
  const dias = (p) => Math.max(0, 30 - Math.floor((Date.now() - new Date(p.borrado_at)) / 864e5));
  const fila = (titulo, texto, boton, clase = "") => `<div class="card cambio ${clase}"><div><strong>${esc(titulo)}</strong><span class="hint">${esc(texto)}</span></div>${boton}</div>`;
  const boton = (texto, accion) => `<button type="button" class="btn light small" onclick="${accion}">${texto}</button>`;
  box.innerHTML = `
    <h2 class="dia-titulo">Tu web</h2>
    ${fila(c.publicado_at ? `Publicada el ${fecha(c.publicado_at)}` : "Todavía no publicaste",
      c.publicado_anterior_at ? `La versión anterior es del ${fecha(c.publicado_anterior_at)}.` : c.publicado_at ? "Cuando vuelvas a publicar, vas a poder volver a esta." : "",
      c.publicado_anterior_at ? boton("Volver a la anterior", "volverPublicacion()") : "", "tuweb")}
    ${state.papelera.length ? `<h2 class="dia-titulo">Productos borrados</h2>
      <div class="list" id="borrados">${state.papelera.map((p) => fila(p.nombre || "Sin nombre",
        dias(p) === 0 ? "Se borra del todo hoy" : `Se borra del todo en ${dias(p)} día${dias(p) === 1 ? "" : "s"}`,
        boton("Recuperar", `recuperarProducto(${jsArg(p.id)}, this)`))).join("")}</div>` : ""}
    <h2 class="dia-titulo">Últimos cambios</h2>
    <div class="list">${(data || []).sort((a, b) => b.id - a.id).map((x) => {
      // Se deshace de a uno: el último de cada producto. Lo borrado se recupera arriba.
      const puede = !vistos.has(x.fila) && !x.deshecho_at && !borrados.has(x.fila);
      vistos.add(x.fila);
      const quien = x.quien === yo ? "Vos" : (x.quien || "").split("@")[0] || "Alguien";
      return fila(describirCambio(x), `${quien} · ${fecha(x.created_at)}${x.deshecho_at ? " · deshecho" : ""}`,
        puede ? boton("Deshacer", `deshacerCambio(${x.id})`) : "", x.deshecho_at ? "deshecho" : "");
    }).join("") || `<div class="center muted">Todavía no hay cambios.</div>`}</div>`;
  mostrar(document.getElementById("tabBody"));
}

async function recuperarProducto(id, btn) {
  btn.disabled = true;
  const { error } = await sb.from("productos").update({ borrado_at: null }).eq("id", id);
  if (error) { btn.disabled = false; return toast(errorText(error)); }
  await refreshComercio();
  await recargar();
  toast("Recuperado. Vuelve a tu web cuando publiques.");
}
