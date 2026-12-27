-- Vuelve la reserva a 12 horas corridas.
begin;
create or replace function public.aparta(p_estado text, p_creado timestamptz) returns boolean
language sql stable set search_path to '' as $$ select p_estado = 'nuevo' and p_creado > now() - interval '12 hours' $$;

create or replace function public.stock_libre(p_producto uuid, p_menos_pedido uuid default null) returns integer
language sql stable set search_path to '' as $$
  select p.stock - coalesce((
    select sum(c.n) from public.pedidos o, public.cantidades(o.items) c
    where o.comercio_id = p.comercio_id and public.aparta(o.estado, o.created_at)
      and o.id is distinct from p_menos_pedido and c.id = p.id), 0)::int
  from public.productos p where p.id = p_producto
$$;

create or replace function public.pedidos_del_dia(p_comercio uuid, p_fecha date) returns integer
language sql stable set search_path to '' as $$
  select count(*)::int from public.pedidos
  where comercio_id = p_comercio and retiro_fecha = p_fecha
    and (estado in ('confirmado', 'listo', 'entregado') or public.aparta(estado, created_at))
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
      if r.n > (case when public.aparta(old.estado, old.created_at) then r.stock else public.stock_libre(r.id, new.id) end) then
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

drop trigger if exists pedidos_poner_apartado on public.pedidos;
drop function if exists public.poner_apartado(), public.apartado(text, timestamptz), public.guardado_hasta(timestamptz, jsonb);
alter table public.pedidos drop column if exists apartado_hasta;
revoke execute on function public.aparta(text, timestamptz), public.mover_stock(), public.stock_libre(uuid, uuid), public.pedidos_del_dia(uuid, date) from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
