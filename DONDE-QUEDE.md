# Dónde quedé (23/12/2026)

Actualizar al cerrar cada tarea. Repo público: acá no van nombres de comercios reales, precios acordados ni contactos.

## Espera el OK de Juan
1. **Base real de Supabase:** `supabase/2026-12-23-pedidos-sin-confirmar.PROPUESTA.sql`. Probado en una base local, sin aplicar. Va **antes** de publicar la Mi tienda nueva.
2. **Revisar y mergear** `claude/funny-keller-3j7w3f`: total, precio por opción, días válidos, "Sin confirmar", seguridad y estos documentos. Mientras no esté en `main`, una sesión nueva no los ve.
3. Después de publicar: cargar en Mi tienda los precios de las cajas de Casa Merengue (x6 y x12) y probar en un iPhone de verdad.

## Ramas
- `main`: lo publicado en GitHub Pages.
- `claude/funny-keller-3j7w3f`: web de prueba (Casa Merengue) y Mi tienda real. Lista para revisar.
- `claude/arreglos-demos-3j7w3f`: muestras con nombre real y video. Sale de `demos-comercios-2`. **Nunca a main.**
- Ya incluidas del todo en `main`, se podrían borrar: `dev`, `ideas-de-venta-wip`, `mi-tienda-a-prueba`.
- Tienen commits que no están en `main`; revisar antes: `fase-1-estabilizacion`, `fase-2-arquitectura`, `fase-3-administracion`, `fase-3-supabase-datos-auth`, `fix/enter-pedido`, `ideas-de-venta-wip-comercios`, `piloto/fotos-celular`, `preparacion-primera-entrega`, `respaldo/2026-10-17-trabajo-local`, `sitios-comercios`.

## Sigue, en este orden
1. Plantilla única: hoy hay varios motores. Sacar código muerto, modo Google Sheets y demos viejas.
2. Pantalla Historial en Mi tienda.
3. Lo que falta construir para entregar (`RECETA.md`, parte C).

## Decisiones abiertas
- Mi tienda en una dirección propia: hoy comparte `laburodigital.github.io` con otras páginas de Juan.
- Muestras con nombres reales: pasarlas a un repo privado.
- `docs/PRECIOS.md` y `docs/MENSAJES-VENTA.md` tienen precios viejos en dólares y son públicos. Los nuevos los tiene Juan.
- Mi tienda avisa si un mail no tiene comercio: ayuda al que se equivoca, pero deja averiguar quién es cliente.
