// Crea una cuenta o le hace una contraseña nueva. Solo un dueño o un administrador: lo decide la base (permiso_clave).
// La contraseña se muestra una vez a quien la pidió. Al entrar, la persona elige la suya.
const URL_BASE = Deno.env.get("SUPABASE_URL")!;
const SERVICIO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const PALABRAS = ("luna miel pera nube trigo limon menta canela coco nuez cacao moca uva higo mora fresa kiwi anis " +
  "sal pan rosa lila azul verde rojo sol mar rio lago isla cielo viento arena piedra bosque hoja flor pino " +
  "gato zorro puma lobo tero grillo pez barco tren farol lampara mesa silla taza plato cuchara jarra reloj " +
  "libro lapiz papel tambor flauta piano").split(" ");

const responder = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });

function azar(n: number) { // sin favorecer a ningún número
  const tope = Math.floor(2 ** 32 / n) * n, x = new Uint32Array(1);
  do crypto.getRandomValues(x); while (x[0] >= tope);
  return x[0] % n;
}
// Fácil de leer y de dictar: "luna-trigo-farol-nube-482"
const nuevaClave = () => [1, 2, 3, 4].map(() => PALABRAS[azar(PALABRAS.length)]).join("-") + "-" + (100 + azar(900));

async function pedir(camino: string, metodo: string, cuerpo: unknown, autorizacion = `Bearer ${SERVICIO}`) {
  const r = await fetch(URL_BASE + camino, {
    method: metodo,
    headers: { apikey: SERVICIO, Authorization: autorizacion, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });
  const datos = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`${camino}: ${r.status}`);
  return datos;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const quien = req.headers.get("Authorization") || "";
    // Sin una sesión de verdad no sigue: la clave de servicio nunca viaja en nombre de quien llama.
    if (req.method !== "POST" || !/^Bearer .+/.test(quien)) return responder({ error: "no" }, 401);
    const { comercio, email, nueva } = await req.json();
    const mail = String(email || "").trim().toLowerCase();
    if (!comercio || !mail) return responder({ error: "datos" }, 400);

    const permiso = await pedir("/rest/v1/rpc/permiso_clave", "POST", { p_comercio: comercio, p_email: mail }, quien);
    if (permiso === "ajena") return responder(nueva ? { yaTenia: true } : { error: "ajena" });
    if (permiso !== "si" && permiso !== "otra") return responder({ error: "no" }, 403);

    const id = await pedir("/rest/v1/rpc/id_de_cuenta", "POST", { p_email: mail });
    if (nueva && id && permiso === "otra") return responder({ yaTenia: true });

    const clave = nuevaClave();
    const datos = { password: clave, email_confirm: true, user_metadata: { clave_temporal: true } };
    if (id) {
      await pedir(`/auth/v1/admin/users/${id}`, "PUT", datos);
      await pedir("/rest/v1/rpc/cerrar_sesiones", "POST", { p_id: id });
    }
    else await pedir("/auth/v1/admin/users", "POST", { email: mail, ...datos });
    return responder({ clave });
  } catch (e) {
    console.error(e);
    return responder({ error: "falla" }, 500);
  }
});
