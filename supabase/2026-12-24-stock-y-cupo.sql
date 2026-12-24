-- APLICADO en la base real el 24/12/2026 (migración "stock_y_cupo"), con el OK de Juan. Va ANTES de publicar la web y la Mi tienda nuevas:
-- las de hoy siguen andando igual con esto aplicado (no mandan el id del producto, así que no apartan ni descuentan).
-- No borra ni cambia ningún dato.
--   Al enviar      el pedido aparta lo suyo 12 horas. Si no alcanza o el día está completo, no entra.
--   Al confirmar   se descuenta. Al cancelar vuelve exactamente lo que se había descontado.
begin;

-- descontado: lo que este pedido sacó del stock, { "<id del producto>": cantidad }. Vacío = nada.
alter table public.pedidos add column if not exists retiro_fecha date;
alter table public.pedidos add column if not exists descontado jsonb;

-- Un pedido sin confirmar guarda lo suyo por 12 horas (el mismo plazo que HORAS_APARTADO en Mi tienda y en la web).
create or replace function public.aparta(p_estado text, p_creado timestamptz) returns boolean
language sql stable set search_path to '' as $$ select p_estado = 'nuevo' and p_creado > now() - interval '12 hours' $$;

-- Cantidades por producto de un pedido. Solo cuentan los renglones con id: registrar_pedido ya revisó que sean de ese comercio.
create or replace function public.cantidades(p_items jsonb) returns table (id uuid, n integer)
language sql immutable set search_path to '' as $$
  select (i->>'id')::uuid, sum((i->>'cantidad')::int)::int from jsonb_array_elements(p_items) i where i ? 'id' group by 1
$$;

-- Lo que hay menos lo apartado por otros pedidos. null = sin límite.
create or replace function public.stock_libre(p_producto uuid, p_menos_pedido uuid default null) returns integer
language sql stable set search_path to '' as $$
  select p.stock - coalesce((
    select sum(c.n) from public.pedidos o, public.cantidades(o.items) c
    where o.comercio_id = p.comercio_id and public.aparta(o.estado, o.created_at)
      and o.id is distinct from p_menos_pedido and c.id = p.id), 0)::int
  from public.productos p where p.id = p_producto
$$;

-- Tope de pedidos por día, tal como está publicado. null = sin tope.
create or replace function public.cupo_dia(p_publicado jsonb) returns integer
language sql immutable set search_path to '' as $$
  select case when p_publicado->'info'->>'cupo_dia' ~ '^[1-9][0-9]{0,3}$' then (p_publicado->'info'->>'cupo_dia')::int end
$$;
create or replace function public.pedidos_del_dia(p_comercio uuid, p_fecha date) returns integer
language sql stable set search_path to '' as $$
  select count(*)::int from public.pedidos
  where comercio_id = p_comercio and retiro_fecha = p_fecha
    and (estado in ('confirmado', 'listo', 'entregado') or public.aparta(estado, created_at))
$$;
create index if not exists pedidos_comercio_retiro on public.pedidos (comercio_id, retiro_fecha);

-- Recibir un pedido. Se agregan dos datos opcionales: el día de retiro y el pedido anterior al que reemplaza.
-- Rechazos que la web entiende: SIN_STOCK (en detail, qué falta y cuánto queda) y DIA_COMPLETO.
drop function public.registrar_pedido(text, text, text, text, jsonb, numeric, text);
create function public.registrar_pedido(p_slug text, p_cliente text, p_telefono text, p_retiro text, p_items jsonb, p_total numeric, p_nota text,
  p_retiro_fecha date default null, p_reemplaza uuid default null)
returns uuid language plpgsql security definer set search_path to '' as $$
declare
  v_comercio uuid; v_publicado jsonb; v_id uuid; v_items jsonb; v_faltan jsonb;
  v_cliente text := left(coalesce(p_cliente, ''), 80);
  v_telefono text := left(regexp_replace(coalesce(p_telefono, ''), '[^0-9+]', '', 'g'), 20);
  v_retiro text := left(coalesce(p_retiro, ''), 80);
  v_nota text := left(coalesce(p_nota, ''), 500);
  v_total numeric := case when p_total between 0 and 10000000 then p_total end;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or length(p_items::text) > 20000 then
    raise exception 'Pedido inválido';
  end if;
  if jsonb_array_length(p_items) not between 1 and 60 then raise exception 'Pedido inválido'; end if;
  if exists (select 1 from jsonb_array_elements(p_items) x where jsonb_typeof(x) <> 'object' or coalesce(trim(x->>'nombre'), '') = '') then
    raise exception 'Pedido inválido';
  end if;
  -- Orden de los bloqueos: primero el pedido y después el comercio, igual que al confirmar. Así nunca se traban entre sí.
  if p_reemplaza is not null then perform 1 from public.pedidos where id = p_reemplaza for update; end if;
  -- "for no key update": los pedidos de un mismo comercio pasan de a uno. El segundo espera y ve lo que dejó el primero.
  select id, publicado into v_comercio, v_publicado from public.comercios where slug = p_slug and publicado is not null for no key update;
  if v_comercio is null then raise exception 'Comercio no encontrado'; end if;

  -- El id queda solo si es un producto de este comercio; ahí la cantidad tiene que ser un número de verdad.
  if exists (select 1 from jsonb_array_elements(p_items) x join public.productos p on p.id::text = x->>'id' and p.comercio_id = v_comercio
             where coalesce(x->>'cantidad', '1') !~ '^[1-9][0-9]{0,3}$') then
    raise exception 'Pedido inválido';
  end if;
  select jsonb_agg(jsonb_build_object(
           'cantidad', left(coalesce(x->>'cantidad', '1'), 10),
           'nombre', left(x->>'nombre', 120),
           'opciones', left(coalesce(x->>'opciones', ''), 600))
           || case when p.id is null then '{}'::jsonb else jsonb_build_object('id', p.id) end order by n)
    into v_items from jsonb_array_elements(p_items) with ordinality as t(x, n)
    left join public.productos p on p.id::text = x->>'id' and p.comercio_id = v_comercio;

  -- El mismo pedido dos veces en 30 minutos se anota una sola.
  select id into v_id from public.pedidos
   where comercio_id = v_comercio and created_at > now() - interval '30 minutes' and estado = 'nuevo'
     and cliente = v_cliente and telefono = v_telefono and retiro = v_retiro and nota = v_nota
     and items = v_items and total is not distinct from v_total
   limit 1;
  if v_id is not null then return v_id; end if;

  if (select count(*) from public.pedidos where comercio_id = v_comercio and created_at > now() - interval '10 minutes') >= 40 then
    raise exception 'Demasiados pedidos seguidos, probá en un rato';
  end if;

  -- El cliente corrigió su pedido: el anterior suelta lo que tenía. Si el nuevo no entra, esto también se deshace.
  if p_reemplaza is not null then
    update public.pedidos set estado = 'cancelado', nota = left('Lo cambió por otro pedido. ' || nota, 500)
     where id = p_reemplaza and comercio_id = v_comercio and estado = 'nuevo';
  end if;

  if p_retiro_fecha is not null and public.pedidos_del_dia(v_comercio, p_retiro_fecha) >= public.cupo_dia(v_publicado) then
    raise exception 'DIA_COMPLETO';
  end if;
  select jsonb_agg(jsonb_build_object('id', f.id, 'nombre', f.nombre, 'quedan', greatest(f.libre, 0))) into v_faltan
    from (select p.id, p.nombre, c.n, public.stock_libre(p.id) libre
            from public.cantidades(v_items) c join public.productos p on p.id = c.id where p.stock is not null) f
   where f.n > f.libre;
  if v_faltan is not null then raise exception 'SIN_STOCK' using detail = v_faltan::text; end if;

  insert into public.pedidos (comercio_id, cliente, telefono, retiro, retiro_fecha, items, total, nota)
  values (v_comercio, v_cliente, v_telefono, v_retiro, p_retiro_fecha, v_items, v_total, v_nota)
  returning id into v_id;
  return v_id;
end $$;

-- Descontar al confirmar y devolver al cancelar (o al volver a "sin confirmar").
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
drop trigger if exists pedidos_mover_stock on public.pedidos;
create trigger pedidos_mover_stock before update of estado on public.pedidos for each row execute function public.mover_stock();

-- El − y + de Mi tienda suma o resta sobre lo que hay, no pisa con el número que veía ese celular.
-- Corre con los permisos de quien lo toca (security invoker): solo su comercio.
create or replace function public.ajustar_stock(p_producto uuid, p_cambio integer) returns integer
language sql security invoker set search_path to '' as $$
  update public.productos set stock = greatest(0, stock + p_cambio) where id = p_producto and stock is not null returning stock
$$;

-- La web muestra lo que queda libre y no ofrece los días completos.
create or replace function public.web_comercio(p_slug text) returns jsonb
language sql stable security definer set search_path to '' as $$
  select c.publicado
    || jsonb_build_object('publicado_at', c.publicado_at)
    || jsonb_build_object('info', coalesce(c.publicado->'info', '{}'::jsonb) || jsonb_build_object('dias_completos', coalesce((
         select jsonb_agg(d.retiro_fecha order by d.retiro_fecha) from (
           select distinct o.retiro_fecha from public.pedidos o
            where o.comercio_id = c.id and o.retiro_fecha >= current_date - 1 and public.cupo_dia(c.publicado) is not null) d
          where public.pedidos_del_dia(c.id, d.retiro_fecha) >= public.cupo_dia(c.publicado)), '[]'::jsonb)))
    || jsonb_build_object('productos', coalesce((
         select jsonb_agg(
           case when p.id is null then e
                else e || jsonb_build_object('stock', case when p.stock is not null then greatest(0, public.stock_libre(p.id)) end) end
           order by o)
         from jsonb_array_elements(c.publicado->'productos') with ordinality as x(e, o)
         left join public.productos p on p.id = (x.e->>'id')::uuid and p.comercio_id = c.id
       ), '[]'::jsonb))
  from public.comercios c where c.slug = p_slug and c.publicado is not null
$$;

-- El stock se ve al instante, sin publicar: cambiarlo no deja la tienda con "Cambios sin publicar".
create or replace function public.marcar_cambio_producto() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if tg_op = 'UPDATE' then
    new.updated_at = now();
    if to_jsonb(new) - 'stock' - 'updated_at' = to_jsonb(old) - 'stock' - 'updated_at' then return new; end if;
  end if;
  update public.comercios set cambios_at = now()
  where id = coalesce(new.comercio_id, old.comercio_id);
  return coalesce(new, old);
end $$;

-- Historial: igual que antes, sin anotar lo que descuenta o devuelve un pedido.
create or replace function public.anotar_cambio_producto() returns trigger
language plpgsql security definer set search_path to '' as $$
declare a jsonb; d jsonb; acc text;
begin
  if current_setting('pedidolisto.por_pedido', true) = '1' then return null; end if;
  d := to_jsonb(new) - 'updated_at';
  if tg_op = 'INSERT' then
    acc := 'crear';
  else
    a := to_jsonb(old) - 'updated_at';
    if (a - 'orden') = (d - 'orden') then return null; end if;
    acc := case
      when current_setting('pedidolisto.deshaciendo', true) = '1' then 'deshacer'
      when old.borrado_at is null and new.borrado_at is not null then 'borrar'
      when old.borrado_at is not null and new.borrado_at is null then 'recuperar'
      else 'editar' end;
  end if;
  insert into public.cambios (comercio_id, quien, tabla, fila, accion, antes, despues)
  values (new.comercio_id, public.mi_email(), 'productos', new.id, acc, a, d);
  return null;
end $$;

-- Deshacer: igual que antes, pero el stock no vuelve al número viejo (en el medio pudo haber ventas).
-- Se deshace la diferencia: si ese cambio sumó 5, resta 5.
create or replace function public.deshacer_cambio(p_cambio bigint) returns void
language plpgsql security definer set search_path to '' as $$
declare c public.cambios; v public.productos; v_antes int; v_despues int;
begin
  select * into c from public.cambios where id = p_cambio;
  if c.id is null or not public.puede_editar(c.comercio_id) then raise exception 'No encontramos ese cambio'; end if;
  if c.deshecho_at is not null then raise exception 'Ese cambio ya se deshizo'; end if;
  perform set_config('pedidolisto.deshaciendo', '1', true);
  if c.tabla = 'comercios' then
    update public.comercios set borrador = c.antes where id = c.comercio_id;
  elsif c.accion = 'crear' then
    update public.productos set borrado_at = now() where id = c.fila and comercio_id = c.comercio_id;
  else
    v := jsonb_populate_record(null::public.productos, c.antes);
    v_antes := (c.antes->>'stock')::int; v_despues := (c.despues->>'stock')::int;
    update public.productos p set
      nombre = v.nombre, categoria = v.categoria, descripcion_corta = v.descripcion_corta,
      descripcion_larga = v.descripcion_larga, precio = v.precio, precio_anterior = v.precio_anterior,
      etiqueta = v.etiqueta, imagen_url = v.imagen_url, destacado = v.destacado, oferta = v.oferta,
      disponible = v.disponible, opciones = v.opciones, encargo_hasta = v.encargo_hasta,
      stock = case when v_antes is not distinct from v_despues then p.stock
                   when v_antes is null or v_despues is null or p.stock is null then v_antes
                   else greatest(0, p.stock + v_antes - v_despues) end,
      borrado_at = v.borrado_at
    where p.id = c.fila and p.comercio_id = c.comercio_id;
    if not found then raise exception 'Ese producto ya no existe (pasaron más de 30 días en la papelera)'; end if;
  end if;
  perform set_config('pedidolisto.deshaciendo', '', true);
  update public.cambios set deshecho_at = now() where id = c.id;
end $$;

-- Permisos: la web solo recibe pedidos y lee lo publicado; lo demás es interno.
revoke execute on function public.registrar_pedido(text, text, text, text, jsonb, numeric, text, date, uuid) from public;
grant execute on function public.registrar_pedido(text, text, text, text, jsonb, numeric, text, date, uuid) to anon, authenticated;
revoke execute on function public.mover_stock(), public.stock_libre(uuid, uuid), public.pedidos_del_dia(uuid, date),
  public.cantidades(jsonb), public.cupo_dia(jsonb), public.aparta(text, timestamptz) from public, anon, authenticated;
revoke execute on function public.ajustar_stock(uuid, integer) from public, anon;
grant execute on function public.ajustar_stock(uuid, integer) to authenticated;

notify pgrst, 'reload schema';
commit;
