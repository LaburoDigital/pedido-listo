-- PROPUESTA, SIN APLICAR (23/12/2026). Se aplica solo con el OK de Juan, y ANTES de publicar la Mi tienda nueva
-- (la nueva usa los estados "confirmado" y "cancelado"; la vieja sigue andando igual con esto aplicado).
-- No borra ni cambia ningún dato.
begin;

-- 1) Pedidos: entran como "nuevo" (en Mi tienda: "Sin confirmar"). Se suman "confirmado" y "cancelado" ("No llegó").
alter table public.pedidos drop constraint pedidos_estado_check;
alter table public.pedidos add constraint pedidos_estado_check
  check (estado in ('nuevo', 'confirmado', 'listo', 'entregado', 'cancelado'));

-- 2) registrar_pedido(): igual que antes, y además
--    a) de cada producto guarda solo cantidad, nombre y opciones, como texto y con largo máximo;
--    b) si llega dos veces el mismo pedido en 30 minutos, no lo anota de nuevo.
create or replace function public.registrar_pedido(p_slug text, p_cliente text, p_telefono text, p_retiro text, p_items jsonb, p_total numeric, p_nota text)
returns uuid language plpgsql security definer set search_path to '' as $$
declare
  v_comercio uuid; v_id uuid; v_items jsonb;
  v_cliente text := left(coalesce(p_cliente, ''), 80);
  v_telefono text := left(regexp_replace(coalesce(p_telefono, ''), '[^0-9+]', '', 'g'), 20);
  v_retiro text := left(coalesce(p_retiro, ''), 80);
  v_nota text := left(coalesce(p_nota, ''), 500);
  v_total numeric := case when p_total between 0 and 10000000 then p_total end;
begin
  select id into v_comercio from public.comercios where slug = p_slug and publicado is not null;
  if v_comercio is null then raise exception 'Comercio no encontrado'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or length(p_items::text) > 20000 then
    raise exception 'Pedido inválido';
  end if;
  if jsonb_array_length(p_items) not between 1 and 60 then raise exception 'Pedido inválido'; end if;
  if exists (select 1 from jsonb_array_elements(p_items) x where jsonb_typeof(x) <> 'object' or coalesce(trim(x->>'nombre'), '') = '') then
    raise exception 'Pedido inválido';
  end if;
  select jsonb_agg(jsonb_build_object(
           'cantidad', left(coalesce(x->>'cantidad', '1'), 10),
           'nombre', left(x->>'nombre', 120),
           'opciones', left(coalesce(x->>'opciones', ''), 600)) order by n)
    into v_items from jsonb_array_elements(p_items) with ordinality as t(x, n);

  select id into v_id from public.pedidos
   where comercio_id = v_comercio and created_at > now() - interval '30 minutes' and estado = 'nuevo'
     and cliente = v_cliente and telefono = v_telefono and retiro = v_retiro and nota = v_nota
     and items = v_items and total is not distinct from v_total
   limit 1;
  if v_id is not null then return v_id; end if;

  if (select count(*) from public.pedidos where comercio_id = v_comercio and created_at > now() - interval '10 minutes') >= 40 then
    raise exception 'Demasiados pedidos seguidos, probá en un rato';
  end if;
  insert into public.pedidos (comercio_id, cliente, telefono, retiro, items, total, nota)
  values (v_comercio, v_cliente, v_telefono, v_retiro, v_items, v_total, v_nota)
  returning id into v_id;
  return v_id;
end $$;

-- 3) Permisos de más. Hoy ya los frena RLS; esto es una segunda traba.
--    Las webs no leen tablas: usan web_comercio() y registrar_pedido(), que no cambian de permisos.
revoke all on public.admins, public.comercios, public.productos, public.pedidos, public.equipo, public.cambios from anon;
revoke truncate, references, trigger on public.admins, public.comercios, public.productos, public.pedidos, public.equipo, public.cambios from authenticated;
-- De un pedido, desde Mi tienda solo se puede cambiar el estado (no el total ni los datos del cliente).
revoke update on public.pedidos from authenticated;
grant update (estado) on public.pedidos to authenticated;
revoke execute on function public.anotar_cambio_producto(), public.anotar_cambio_comercio() from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon;

commit;

-- Para volver atrás el punto 1 (solo si ningún pedido quedó "confirmado" o "cancelado"):
--   alter table public.pedidos drop constraint pedidos_estado_check;
--   alter table public.pedidos add constraint pedidos_estado_check check (estado in ('nuevo','listo','entregado'));
