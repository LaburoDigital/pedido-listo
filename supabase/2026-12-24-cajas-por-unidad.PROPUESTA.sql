-- PROPUESTA, sin aplicar en la base real. Va después de 2026-12-24-stock-y-cupo.sql y antes de publicar la v31.
-- El stock se cuenta de a uno: una "Caja x12" aparta y descuenta 12. Antes descontaba 1.
-- Solo cambia esta función; apartar, confirmar y devolver ya la usan. Los pedidos ya confirmados devuelven lo que descontaron en su momento.
-- La misma cuenta está en motor/base.js y mi-tienda/panel.js (función trae): si se toca una, se tocan las tres.
create or replace function public.trae(p_opciones text) returns integer
language sql immutable set search_path to '' as $$
  select case when n between 2 and 500 then n else 1 end from (select coalesce(
    (regexp_match(p_opciones, '\m(?:x ?|(?:caja|pack|paquete|bandeja|bolsa|box|combo)s? (?:de|por|con) )(\d{1,3})\M(?![.,]\d| ?(?:g|grs?|kg|kilos?|cm|ml|cc|l|lts?|litros?|gramos?|porciones|personas|años)\M)', 'i'))[1]::int,
    (regexp_match(p_opciones, '\m(\d{1,3}) ?(?:unidades|unid|u)\M', 'i'))[1]::int,
    case when p_opciones ~* '\mmedia docena\M' then 6 end,
    (regexp_match(p_opciones, '\m(\d{1,2}) docenas\M', 'i'))[1]::int * 12,
    case when p_opciones ~* '\mdocena\M' then 12 end, 1) as n) x
$$;
create or replace function public.cantidades(p_items jsonb) returns table (id uuid, n integer)
language sql immutable set search_path to '' as $$
  select (i->>'id')::uuid, sum((i->>'cantidad')::int * public.trae(coalesce(i->>'opciones', '')))::int
  from jsonb_array_elements(p_items) i where i ? 'id' group by 1
$$;
revoke all on function public.trae(text) from public, anon, authenticated;
