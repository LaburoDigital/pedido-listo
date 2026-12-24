# Pedido Listo

Webs de pedidos para comercios chicos. El cliente elige, manda el pedido por WhatsApp y al dueño le queda anotado en **Mi tienda**.

```text
motor/               Lo compartido por todas las webs. base.js: datos, fechas, WhatsApp, avisos. tienda.js y tienda.css: catálogo y carrito.
demos/panel-prueba/  Casa Merengue, la web de prueba (comercio inventado). También es el modelo para copiar.
mi-tienda/           El panel del dueño, uno solo para todos. /mi-tienda/?demo lo abre sin cuenta.
scripts/             armar.sh (carpeta lista para entregar), version.sh (que los celulares no usen archivos viejos).
supabase/            Los cambios hechos en la base.
panel/               Redirige la dirección vieja a Mi tienda.
```

Cómo se trabaja: `CLAUDE.md`. Comercio nuevo, temporada y entrega: `RECETA.md`. Estado: `DONDE-QUEDE.md`. Diseño: `REGLAS-DISENO.md`.

Probar: `python3 -m http.server 8806` y abrir `/demos/panel-prueba/?demo` y `/mi-tienda/?demo`.
