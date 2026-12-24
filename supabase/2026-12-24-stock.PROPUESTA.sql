-- PROPUESTA, NO APLICADA. Probada en una base local.
-- Apartar lo pedido 12 h, descontar al confirmar, devolver al cancelar y poner un tope de pedidos por día.
alter table public.pedidos add column if not exists retiro_fecha date, add column if not exists descontado boolean not null default false;

-- Lo que hay menos lo apartado por pedidos sin confirmar de las últimas 12 h.
create or replace function public.stock_libre(p_producto uuid) returns integer
language sql stable security definer set search_path to '' as $$
  select p.stock - coalesce((
    select sum((i->>'cantidad')::int) from public.pedidos o, jsonb_array_elements(o.items) i
    where o.comercio_id = p.comercio_id and o.estado = 'nuevo' and o.created_at > now() - interval '12 hours'
      and i->>'id' = p.id::text), 0)::int
  from public.productos p where p.id = p_producto
$$;
revoke all on function public.stock_libre(uuid) from public;

-- Va adentro de registrar_pedido, después de validar y antes del insert (que además guarda el id en cada item y retiro_fecha).
create or replace function public.apartar(p_comercio uuid, p_items jsonb, p_fecha date) returns void
language plpgsql security definer set search_path to '' as $$
declare r record; v_libre int; v_cupo int;
begin
  -- Los pedidos del mismo comercio pasan de a uno: el segundo espera y ve lo que dejó el primero.
  select (publicado->'info'->>'cupo_dia')::int into v_cupo from public.comercios where id = p_comercio for update;
  if v_cupo is not null and p_fecha is not null and (
    select count(*) from public.pedidos where comercio_id = p_comercio and retiro_fecha = p_fecha and estado <> 'cancelado'
      and (estado <> 'nuevo' or created_at > now() - interval '12 hours')) >= v_cupo then
    raise exception 'DIA_COMPLETO';
  end if;
  for r in select p.id, p.nombre, sum((i->>'cantidad')::int) n from jsonb_array_elements(p_items) i
           join public.productos p on p.id::text = i->>'id' and p.comercio_id = p_comercio
           where p.stock is not null group by p.id, p.nombre loop
    v_libre := public.stock_libre(r.id);
    if r.n < 1 or r.n > v_libre then raise exception 'SIN_STOCK|%|%', r.nombre, greatest(v_libre, 0); end if;
  end loop;
end $$;
revoke all on function public.apartar(uuid, jsonb, date) from public;

create or replace function public.mover_stock() returns trigger
language plpgsql security definer set search_path to '' as $$
declare r record; v_falta text;
begin
  if new.estado in ('confirmado', 'listo', 'entregado') and not old.descontado then
    for r in select p.id, p.nombre, sum((i->>'cantidad')::int) n from jsonb_array_elements(new.items) i
             join public.productos p on p.id::text = i->>'id' and p.comercio_id = new.comercio_id
             where p.stock is not null group by p.id, p.nombre order by p.id loop
      update public.productos set stock = stock - r.n where id = r.id and stock >= r.n;
      if not found then raise exception 'Ya no alcanza: %', r.nombre; end if;
    end loop;
    new.descontado := true;
  elsif new.estado in ('cancelado', 'nuevo') and old.descontado then
    update public.productos p set stock = p.stock + x.n
      from (select i->>'id' id, sum((i->>'cantidad')::int) n from jsonb_array_elements(new.items) i group by 1) x
      where p.id::text = x.id and p.comercio_id = new.comercio_id and p.stock is not null;
    new.descontado := false;
  end if;
  return new;
end $$;
drop trigger if exists pedidos_mover_stock on public.pedidos;
create trigger pedidos_mover_stock before update of estado on public.pedidos for each row execute function public.mover_stock();

-- El − y + de Mi tienda suma o resta sobre lo que hay, no pisa con el número que tenía ese celular.
-- security invoker: valen los permisos de siempre.
create or replace function public.ajustar_stock(p_producto uuid, p_cambio integer) returns integer
language sql security invoker set search_path to '' as $$
  update public.productos set stock = greatest(0, stock + p_cambio) where id = p_producto and stock is not null returning stock
$$;
