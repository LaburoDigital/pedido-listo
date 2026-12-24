-- PROPUESTA: todavía no está en la base real. Va antes de publicar la v32.
-- Cada cuenta es una fila de "equipo" con su rol. Los permisos los hace cumplir la base, no la pantalla.
--   dueno:     todo (productos, precios, publicar, pedidos, sumar encargados y mostrador)
--   encargado: pedidos y cuántos quedan
--   mostrador: ver, confirmar y entregar pedidos (no cancela)
-- Los administradores (tabla admins) pueden todo en todos los comercios. Las cuentas de dueño las da solo un administrador.

-- 1) Una sola lista de cuentas
alter table public.equipo add column rol text not null default 'encargado' check (rol in ('dueno', 'encargado', 'mostrador'));
insert into public.equipo (comercio_id, email, rol, agregado_por)
  select c.id, lower(c.dueno_email), 'dueno', 'sistema' from public.comercios c
  where not exists (select 1 from public.admins a where lower(a.email) = lower(c.dueno_email))
  on conflict (comercio_id, email) do update set rol = 'dueno';
alter table public.comercios alter column dueno_email drop not null; -- se borra en el paso 2, después de publicar

-- 2) Quién es quién
create function public.mi_rol(p_comercio uuid) returns text
language sql stable security definer set search_path to '' as $$
  select case when public.es_admin() then 'dueno' else (
    select e.rol from public.equipo e
    where e.comercio_id = p_comercio and e.email = public.mi_email() and public.mi_email() <> '') end
$$;
revoke all on function public.mi_rol(uuid) from public, anon;
grant execute on function public.mi_rol(uuid) to authenticated, service_role;

-- Editar el catálogo, subir fotos y publicar: solo dueños (las reglas que ya usan puede_editar no se tocan)
create or replace function public.puede_editar(p_comercio uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select coalesce(public.mi_rol(p_comercio) = 'dueno', false)
$$;

-- 3) Qué ve y qué cambia cada uno
alter policy "ver mis comercios" on public.comercios using (public.mi_rol(id) is not null);
alter policy "ver productos" on public.productos using (public.mi_rol(comercio_id) is not null);
alter policy "ver pedidos de mi comercio" on public.pedidos using (public.mi_rol(comercio_id) is not null);
alter policy "cambiar pedidos de mi comercio" on public.pedidos
  using (public.mi_rol(comercio_id) in ('dueno', 'encargado') or (public.mi_rol(comercio_id) = 'mostrador' and estado <> 'cancelado'))
  with check (public.mi_rol(comercio_id) in ('dueno', 'encargado') or (public.mi_rol(comercio_id) = 'mostrador' and estado <> 'cancelado'));
alter policy "ver cambios de mi comercio" on public.cambios
  using (public.puede_editar(comercio_id) or (public.mi_rol(comercio_id) = 'encargado' and quien = public.mi_email()));

-- Un dueño maneja encargados y mostrador; a otro dueño (o a sí mismo) lo cambia solo un administrador
alter policy "ver equipo de mi comercio" on public.equipo using (public.puede_editar(comercio_id) or email = public.mi_email());
alter policy "dueño suma al equipo" on public.equipo
  with check (public.puede_editar(comercio_id) and (rol <> 'dueno' or public.es_admin()));
alter policy "dueño saca del equipo" on public.equipo
  using (public.puede_editar(comercio_id) and (rol <> 'dueno' or public.es_admin()));
create policy "dueño cambia permisos" on public.equipo for update to authenticated
  using (public.puede_editar(comercio_id) and (rol <> 'dueno' or public.es_admin()))
  with check (public.puede_editar(comercio_id) and (rol <> 'dueno' or public.es_admin()));
revoke insert, update on public.equipo from authenticated;
grant insert (comercio_id, email, rol), update (rol) on public.equipo to authenticated;
drop function public.es_dueno(uuid);

-- 4) Stock: también el encargado, sin abrirle el resto del producto
create or replace function public.ajustar_stock(p_producto uuid, p_cambio integer) returns integer
language sql security definer set search_path to '' as $$
  update public.productos set stock = greatest(0, stock + p_cambio)
  where id = p_producto and stock is not null and public.mi_rol(comercio_id) in ('dueno', 'encargado') returning stock
$$;
create function public.poner_stock(p_producto uuid, p_stock integer) returns boolean
language plpgsql security definer set search_path to '' as $$
begin
  update public.productos set stock = p_stock where id = p_producto and public.mi_rol(comercio_id) in ('dueno', 'encargado');
  if not found then raise exception 'permission denied: stock'; end if;
  return true;
end $$;
revoke all on function public.poner_stock(uuid, integer) from public, anon;
grant execute on function public.poner_stock(uuid, integer) to authenticated, service_role;

-- Deshacer: el dueño todo; el encargado solo lo suyo y solo si fue stock
create or replace function public.deshacer_cambio(p_cambio bigint) returns void
language plpgsql security definer set search_path to '' as $$
declare c public.cambios; v public.productos; v_antes int; v_despues int;
begin
  select * into c from public.cambios where id = p_cambio;
  if c.id is null or not (public.puede_editar(c.comercio_id) or coalesce(
       public.mi_rol(c.comercio_id) = 'encargado' and c.quien = public.mi_email() and c.tabla = 'productos'
       and (c.antes - 'stock') = (c.despues - 'stock'), false))
  then raise exception 'No encontramos ese cambio'; end if;
  if c.deshecho_at is not null then raise exception 'Ese cambio ya se deshizo'; end if;
  perform set_config('pedidolisto.deshaciendo', '1', true);
  if not public.puede_editar(c.comercio_id) then
    v_antes := (c.antes->>'stock')::int; v_despues := (c.despues->>'stock')::int;
    update public.productos p set stock = case when v_antes is null or v_despues is null or p.stock is null then v_antes
      else greatest(0, p.stock + v_antes - v_despues) end
    where p.id = c.fila and p.comercio_id = c.comercio_id;
  elsif c.tabla = 'comercios' then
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

-- 5) Crear un comercio ya no pide el mail: la cuenta se crea aparte, como todas
drop function public.crear_comercio(text, text, text, text);
create function public.crear_comercio(p_slug text, p_nombre text, p_web_url text default null) returns uuid
language plpgsql security definer set search_path to '' as $$
declare nuevo uuid;
begin
  if not public.es_admin() then raise exception 'Solo el administrador puede crear comercios'; end if;
  insert into public.comercios (slug, nombre, web_url, borrador)
  values (lower(p_slug), p_nombre, p_web_url, jsonb_build_object('nombre', p_nombre)) returning id into nuevo;
  return nuevo;
end $$;
revoke all on function public.crear_comercio(text, text, text) from public, anon;
grant execute on function public.crear_comercio(text, text, text) to authenticated, service_role;

-- 6) Contraseñas: la función "clave" pregunta acá antes de crear o cambiar una.
--   si: se puede · otra: se puede, pero también entra a otro comercio · ajena: ya tiene cuenta en un comercio de otro dueño · no
create function public.permiso_clave(p_comercio uuid, p_email text) returns text
language plpgsql stable security definer set search_path to '' as $$
declare v_mail text := lower(trim(p_email)); v_rol text;
begin
  select e.rol into v_rol from public.equipo e where e.comercio_id = p_comercio and e.email = v_mail;
  if v_rol is null or not public.puede_editar(p_comercio) then return 'no'; end if;
  if exists (select 1 from public.admins a where lower(a.email) = v_mail) then return 'no'; end if;
  if not public.es_admin() then
    if v_rol = 'dueno' then return 'no'; end if;
    if exists (select 1 from public.equipo e where e.email = v_mail and e.comercio_id <> p_comercio
               and (e.rol = 'dueno' or not public.puede_editar(e.comercio_id))) then return 'ajena'; end if;
  end if;
  return case when exists (select 1 from public.equipo e where e.email = v_mail and e.comercio_id <> p_comercio) then 'otra' else 'si' end;
end $$;
revoke all on function public.permiso_clave(uuid, text) from public, anon;
grant execute on function public.permiso_clave(uuid, text) to authenticated;

create function public.id_de_cuenta(p_email text) returns uuid
language sql stable security definer set search_path to '' as $$
  select id from auth.users where lower(email) = lower(trim(p_email)) limit 1
$$;
revoke all on function public.id_de_cuenta(text) from public, anon, authenticated;
grant execute on function public.id_de_cuenta(text) to service_role;
