-- PROPUESTA: todavía NO está aplicado en la base real. Falta el sí de Juan. Va ANTES de publicar la web y la Mi tienda v37
-- (las de hoy siguen andando igual con esto aplicado). No borra pedidos ni cambia su estado ni sus productos.
--   Antes  un pedido sin confirmar guardaba lo suyo 12 horas corridas: el del domingo a la mañana se soltaba el domingo a la noche.
--   Ahora  12 horas como mínimo y, si el comercio estaba cerrado, hasta que haya tenido 3 horas abierto para verlo.
--          Nunca más de 7 días. Sin horario cargado: 12 horas, como hoy. El pedido no se cancela solo: solo deja de guardar lo suyo.
--   Además: no se anota un pedido para un día que ya pasó o en que el comercio está cerrado (la web dice "ese día se completó").
--   Los pedidos sin confirmar de los últimos 7 días pasan a guardarse con la cuenta nueva.
-- Para volver atrás: 2026-12-27-reserva-segun-horario.VOLVER-ATRAS.sql
begin;

-- La misma cuenta está en motor/base.js y mi-tienda/demo.js (guardadoHasta). p_info: lo publicado (semana y cerrado_fechas).
create or replace function public.guardado_hasta(p_creado timestamptz, p_info jsonb) returns timestamptz
language plpgsql stable set search_path to '' as $$
declare
  v_minimo timestamptz := p_creado + interval '12 hours'; v_tope timestamptz := p_creado + interval '7 days';
  v_dia date := (p_creado at time zone 'America/Montevideo')::date;
  v_faltan interval := interval '3 hours'; h jsonb; v_abre timestamptz; v_abierto interval;
begin
  if jsonb_typeof(p_info->'semana') is distinct from 'array' or jsonb_array_length(p_info->'semana') <> 7
     or not jsonb_path_exists(p_info->'semana', '$[*] ? (@ != null)') then return v_minimo; end if;
  for i in 0..7 loop
    h := p_info->'semana'->extract(dow from v_dia + i)::int;
    if jsonb_typeof(h) is distinct from 'array' or coalesce(p_info->'cerrado_fechas', '[]'::jsonb) ? (v_dia + i)::text then continue; end if;
    v_abre := greatest((v_dia + i + (h->>0)::interval) at time zone 'America/Montevideo', p_creado);
    v_abierto := (v_dia + i + (h->>1)::interval) at time zone 'America/Montevideo' - v_abre;
    if v_abierto >= v_faltan then return least(v_tope, greatest(v_minimo, v_abre + v_faltan)); end if;
    if v_abierto > interval '0' then v_faltan := v_faltan - v_abierto; end if;
  end loop;
  return v_tope;
exception when others then return v_minimo; -- un horario mal escrito nunca puede frenar un pedido
end $$;

-- Queda anotado en el pedido: si después cambian el horario, lo prometido no se mueve.
alter table public.pedidos add column if not exists apartado_hasta timestamptz;
update public.pedidos o set apartado_hasta = case when o.estado = 'nuevo' and o.created_at > now() - interval '7 days'
    then public.guardado_hasta(o.created_at, c.publicado->'info') else o.created_at + interval '12 hours' end
  from public.comercios c where c.id = o.comercio_id and o.apartado_hasta is null;
create or replace function public.poner_apartado() returns trigger
language plpgsql security definer set search_path to '' as $$
declare v_info jsonb := (select publicado->'info' from public.comercios where id = new.comercio_id);
begin
  -- La web ya no ofrece esos días; esto frena una página que quedó abierta desde antes del cambio.
  if new.retiro_fecha < (now() at time zone 'America/Montevideo')::date or coalesce(v_info->'cerrado_fechas', '[]'::jsonb) ? new.retiro_fecha::text
     or (jsonb_typeof(v_info->'semana') = 'array' and jsonb_array_length(v_info->'semana') = 7 and jsonb_path_exists(v_info->'semana', '$[*] ? (@ != null)')
         and jsonb_typeof(v_info->'semana'->extract(dow from new.retiro_fecha)::int) = 'null') then
    raise exception 'DIA_COMPLETO';
  end if;
  new.apartado_hasta := public.guardado_hasta(new.created_at, v_info);
  return new;
end $$;
drop trigger if exists pedidos_poner_apartado on public.pedidos;
create trigger pedidos_poner_apartado before insert on public.pedidos for each row execute function public.poner_apartado();

create or replace function public.apartado(p_estado text, p_hasta timestamptz) returns boolean
language sql stable set search_path to '' as $$ select p_estado = 'nuevo' and p_hasta > now() $$;

-- Las tres que miran lo apartado: iguales a las de hoy, solo cambia la fecha que comparan.
create or replace function public.stock_libre(p_producto uuid, p_menos_pedido uuid default null) returns integer
language sql stable set search_path to '' as $$
  select p.stock - coalesce((
    select sum(c.n) from public.pedidos o, public.cantidades(o.items) c
    where o.comercio_id = p.comercio_id and public.apartado(o.estado, o.apartado_hasta)
      and o.id is distinct from p_menos_pedido and c.id = p.id), 0)::int
  from public.productos p where p.id = p_producto
$$;

create or replace function public.pedidos_del_dia(p_comercio uuid, p_fecha date) returns integer
language sql stable set search_path to '' as $$
  select count(*)::int from public.pedidos
  where comercio_id = p_comercio and retiro_fecha = p_fecha
    and (estado in ('confirmado', 'listo', 'entregado') or public.apartado(estado, apartado_hasta))
$$;

create or replace function public.mover_stock() returns trigger
language plpgsql security definer set search_path to '' as $$
declare r record; v_sacado jsonb := '{}'::jsonb;
begin
  -- Aviso para el Historial: estos cambios de stock ya se ven en Pedidos.
  perform set_config('pedidolisto.por_pedido', '1', true);
  if new.estado in ('confirmado', 'listo', 'entregado') and old.estado in ('nuevo', 'cancelado') and old.descontado is null then
    perform 1 from public.productos where id in (select c.id from public.cantidades(new.items) c) order by id for update;
    perform 1 from public.comercios where id = new.comercio_id for no key update;
    for r in select p.id, p.nombre, p.stock, c.n from public.cantidades(new.items) c
             join public.productos p on p.id = c.id and p.comercio_id = new.comercio_id where p.stock is not null order by p.id loop
      -- Si todavía lo tenía apartado, alcanza con que esté. Si se le venció, no puede llevarse lo que apartó otro.
      if r.n > (case when public.apartado(old.estado, old.apartado_hasta) then r.stock else public.stock_libre(r.id, new.id) end) then
        raise exception 'NO_ALCANZA' using detail = r.nombre;
      end if;
      update public.productos set stock = stock - r.n where id = r.id;
      v_sacado := v_sacado || jsonb_build_object(r.id, r.n);
    end loop;
    if v_sacado <> '{}'::jsonb then new.descontado := v_sacado; end if;
  elsif new.estado in ('cancelado', 'nuevo') and old.descontado is not null then
    perform 1 from public.productos where id::text in (select jsonb_object_keys(old.descontado)) order by id for update;
    update public.productos p set stock = p.stock + x.value::int
      from jsonb_each_text(old.descontado) x
     where p.id::text = x.key and p.comercio_id = new.comercio_id and p.stock is not null;
    new.descontado := null;
  end if;
  perform set_config('pedidolisto.por_pedido', '', true);
  return new;
end $$;

drop function if exists public.aparta(text, timestamptz);
revoke execute on function public.guardado_hasta(timestamptz, jsonb), public.poner_apartado(), public.apartado(text, timestamptz),
  public.mover_stock(), public.stock_libre(uuid, uuid), public.pedidos_del_dia(uuid, date) from public, anon, authenticated;

notify pgrst, 'reload schema';
commit;
