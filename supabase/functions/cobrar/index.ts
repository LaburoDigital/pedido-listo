// Link de Mercado Pago para un pedido confirmado, y el aviso de Mercado Pago cuando se paga.
// Se sube sin verificación de JWT (Mercado Pago no manda una sesión): cada camino controla lo suyo.
//   con sesión: { pedido, monto } → { link }
//   sin sesión: aviso de Mercado Pago, con firma. "Pagado" sale solo de preguntarle a Mercado Pago.
const URL_BASE = Deno.env.get("SUPABASE_URL")!;
const SERVICIO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const MP = Deno.env.get("MP_URL") || "https://api.mercadopago.com";
const REALES = Deno.env.get("COBROS_REALES") === "si"; // sin esto, solo cuentas de prueba
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const HORAS = 48;

const responder = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function pedir(url: string, metodo: string, llave: string, cuerpo?: unknown, extra: Record<string, string> = {}) {
  const r = await fetch(url, {
    method: metodo,
    headers: { Authorization: llave, "Content-Type": "application/json", ...extra },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(15000),
  });
  const datos = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`${metodo} ${new URL(url).pathname}: ${r.status}`);
  return datos;
}
// deno-lint-ignore no-explicit-any
const base = (camino: string, metodo = "GET", cuerpo?: unknown, quien = `Bearer ${SERVICIO}`): Promise<any> =>
  pedir(`${URL_BASE}/rest/v1/${camino}`, metodo, quien, cuerpo, { apikey: SERVICIO, Prefer: "return=representation" });

// Una cuenta marcada de prueba tiene que serlo de verdad: se le pregunta a Mercado Pago.
async function cuentaDe(comercio: string) {
  const [c] = await base(`cobros_cuentas?comercio_id=eq.${comercio}&select=token,firma,prueba`);
  if (!c) return null;
  if (!c.prueba) return REALES ? c : null;
  if (String(c.token).startsWith("TEST-")) return c;
  const yo = await pedir(`${MP}/users/me`, "GET", `Bearer ${c.token}`);
  return Array.isArray(yo.tags) && yo.tags.includes("test_user") ? c : null;
}

async function crearLink(quien: string, cuerpo: { pedido?: string; monto?: number }) {
  const pedidoId = String(cuerpo.pedido || ""), monto = Math.round(Number(cuerpo.monto) * 100) / 100;
  if (!UUID.test(pedidoId) || !(monto >= 1 && monto <= 1e6)) return responder({ error: "datos" }, 400);
  if (await base("rpc/permiso_cobrar", "POST", { p_pedido: pedidoId }, quien) !== true) return responder({ error: "no" }, 403);

  const [pedido] = await base(`pedidos?id=eq.${pedidoId}&select=comercio_id`);
  const [comercio] = await base(`comercios?id=eq.${pedido.comercio_id}&select=nombre,web_url`);
  const cuenta = await cuentaDe(pedido.comercio_id);
  if (!cuenta) return responder({ error: "sin-cuenta" });

  // Tocar dos veces no hace dos links
  const [viejo] = await base(`pagos?pedido_id=eq.${pedidoId}&estado=eq.esperando&select=id,monto,link,mp_preferencia,created_at`);
  if (viejo) {
    const sirve = viejo.link && Number(viejo.monto) === monto && Date.now() - Date.parse(viejo.created_at) < (HORAS - 24) * 3600e3;
    if (sirve) return responder({ link: viejo.link });
    // Primero se apaga el link viejo: si no, el cliente podría pagar los dos.
    if (viejo.mp_preferencia) {
      await pedir(`${MP}/checkout/preferences/${viejo.mp_preferencia}`, "PUT", `Bearer ${cuenta.token}`,
        { expires: true, expiration_date_to: new Date(Date.now() - 60e3).toISOString() });
    }
    await base(`pagos?id=eq.${viejo.id}&estado=eq.esperando`, "PATCH", { estado: "anulado" });
  }
  const [pago] = await base("pagos", "POST", { comercio_id: pedido.comercio_id, pedido_id: pedidoId, monto, medio: "mercadopago", estado: "esperando", prueba: cuenta.prueba });
  try {
    const web = /^https:\/\//.test(comercio.web_url || "") ? comercio.web_url : "";
    const pref = await pedir(`${MP}/checkout/preferences`, "POST", `Bearer ${cuenta.token}`, {
      items: [{ id: pago.id, title: `Pedido en ${comercio.nombre}`, quantity: 1, currency_id: "UYU", unit_price: monto }],
      external_reference: pago.id,
      notification_url: `${URL_BASE}/functions/v1/cobrar?pago=${pago.id}&source_news=webhooks`,
      expires: true,
      expiration_date_to: new Date(Date.now() + HORAS * 3600e3).toISOString(),
      ...(web ? { back_urls: { success: web, pending: web, failure: web } } : {}),
    }, { "X-Idempotency-Key": pago.id });
    if (!/^https:\/\//.test(pref.init_point || "")) throw new Error("sin link");
    await base(`pagos?id=eq.${pago.id}`, "PATCH", { link: pref.init_point, mp_preferencia: pref.id });
    return responder({ link: pref.init_point });
  } catch (e) {
    await base(`pagos?id=eq.${pago.id}`, "PATCH", { estado: "anulado" });
    throw e;
  }
}

// Igual que WebhookSignatureValidator de la librería oficial (mercadopago 3.7.0)
async function firmaBien(req: Request, dataId: string, clave: string) {
  const partes = Object.fromEntries((req.headers.get("x-signature") || "").split(",").map((p) => {
    const i = p.indexOf("=");
    return [p.slice(0, i).trim().toLowerCase(), p.slice(i + 1).trim()];
  }));
  if (!clave || !/^\d+$/.test(partes.ts || "") || !/^[0-9a-f]{64}$/i.test(partes.v1 || "")) return false;
  const id = (req.headers.get("x-request-id") || "").trim();
  const texto = `id:${dataId};${id ? `request-id:${id};` : ""}ts:${partes.ts};`;
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", enc.encode(clave), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", k, Uint8Array.from(partes.v1.match(/../g)!, (h) => parseInt(h, 16)), enc.encode(texto));
}

async function aviso(req: Request, url: URL) {
  const pagoId = url.searchParams.get("pago") || "", dataId = url.searchParams.get("data.id") || "";
  if (!UUID.test(pagoId) || !/^\d{1,30}$/.test(dataId)) return responder({ error: "no" }, 401);
  const [pago] = await base(`pagos?id=eq.${pagoId}&medio=eq.mercadopago&select=*`);
  const cuenta = pago && (await base(`cobros_cuentas?comercio_id=eq.${pago.comercio_id}&select=token,firma,prueba`))[0];
  if (!cuenta || !(await firmaBien(req, dataId, cuenta.firma))) return responder({ error: "no" }, 401);
  if (url.searchParams.get("type") !== "payment") return responder({ ok: true });

  const mp = await pedir(`${MP}/v1/payments/${dataId}`, "GET", `Bearer ${cuenta.token}`);
  if (mp.external_reference !== pago.id || String(mp.id) !== dataId) return responder({ ok: true });
  const devuelto = ["refunded", "charged_back"].includes(mp.status);
  if (mp.status !== "approved" && !devuelto) return responder({ ok: true }); // pendiente o rechazado: sigue esperando

  const bien = mp.currency_id === "UYU" && Number(mp.transaction_amount) === Number(pago.monto) && !Number(mp.transaction_amount_refunded);
  const datos = { estado: devuelto ? "devuelto" : bien ? "pagado" : "revisar", mp_pago: dataId, pagado_at: mp.date_approved || new Date().toISOString() };
  // Pagó dos veces con el mismo link: queda como otro pago, a la vista para devolverlo.
  if (pago.mp_pago && pago.mp_pago !== dataId) {
    const [otro] = await base(`pagos?mp_pago=eq.${dataId}&select=id`);
    if (otro) await base(`pagos?id=eq.${otro.id}`, "PATCH", { estado: datos.estado === "pagado" ? "revisar" : datos.estado });
    else await base("pagos", "POST", { comercio_id: pago.comercio_id, pedido_id: pago.pedido_id, medio: "mercadopago", prueba: pago.prueba,
      monto: mp.transaction_amount, ...datos, estado: devuelto ? "devuelto" : "revisar" });
  } else {
    // Dos avisos a la vez de pagos distintos: el que llega segundo no pisa al primero y Mercado Pago reintenta.
    const hecho = await base(`pagos?id=eq.${pago.id}&or=(mp_pago.is.null,mp_pago.eq.${dataId})`, "PATCH", datos);
    if (!hecho.length) return responder({ error: "reintentar" }, 409);
  }
  return responder({ ok: true });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return responder({ error: "no" }, 405);
  try {
    const url = new URL(req.url), quien = req.headers.get("Authorization") || "";
    if (url.searchParams.has("pago")) return await aviso(req, url);
    if (!/^Bearer .+/.test(quien)) return responder({ error: "no" }, 401);
    return await crearLink(quien, await req.json());
  } catch (e) {
    console.error(String(e)); // el error lleva camino y código, nunca la clave
    return responder({ error: "falla" }, 500);
  }
});
