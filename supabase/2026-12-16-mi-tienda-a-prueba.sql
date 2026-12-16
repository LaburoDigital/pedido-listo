-- Mi tienda a prueba de errores y olvidos (16/12/2026). Migración "mi_tienda_a_prueba". Solo agrega: no borra ni cambia datos.
-- 1) equipo: el dueño suma o saca empleados por mail; puede_editar() los incluye. Solo el dueño (o admin) maneja el equipo.
-- 2) mail_habilitado(): antes de mandar el link, Mi tienda avisa si ese mail no tiene tienda (mail mal escrito o no dado de alta).
-- 3) Papelera: productos.borrado_at. Lo borrado no se publica y se borra de verdad a los 30 días (al publicar).
-- 4) cambios: registro de cada cambio (quién, qué, antes y después) para deshacerlo con deshacer_cambio().
-- 5) Versión anterior: publicar() guarda lo que estaba publicado; volver_publicacion() lo intercambia.

-- 1) Equipo
create table if not exists public.equipo (
  comercio_id uuid not null references public.comercios(id) on delete cascade,
  email text not null check (email = lower(email) and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  agregado_por text not null default public.mi_email(),
  created_at timestamptz not null default now(),
  primary key (comercio_id, email)
);
alter table public.equipo enable row level security;

create or replace function public.es_dueno(p_comercio uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select public.es_admin() or exists (
    select 1 from public.comercios c
    where c.id = p_comercio and lower(c.dueno_email) = public.mi_email() and public.mi_email() <> '')
$$;

create or replace function public.puede_editar(p_comercio uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select public.es_dueno(p_comercio) or exists (
    select 1 from public.equipo e
    where e.comercio_id = p_comercio and e.email = public.mi_email() and public.mi_email() <> '')
$$;

create policy "ver equipo de mi comercio" on public.equipo for select to authenticated using (public.puede_editar(comercio_id));
create policy "dueño suma al equipo" on public.equipo for insert to authenticated with check (public.es_dueno(comercio_id));
create policy "dueño saca del equipo" on public.equipo for delete to authenticated using (public.es_dueno(comercio_id));
grant select, insert, delete on public.equipo to authenticated;
revoke all on function public.es_dueno(uuid) from public, anon;
grant execute on function public.es_dueno(uuid) to authenticated;

-- 2) ¿Ese mail puede entrar?
create or replace function public.mail_habilitado(p_email text) returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.admins where lower(email) = lower(trim(p_email)))
      or exists (select 1 from public.comercios where lower(dueno_email) = lower(trim(p_email)))
      or exists (select 1 from public.equipo where email = lower(trim(p_email)))
$$;
grant execute on function public.mail_habilitado(text) to anon, authenticated;

-- 3) Papelera
alter table public.productos add column if not exists borrado_at timestamptz;

-- 5) Versión anterior
alter table public.comercios add column if not exists publicado_anterior jsonb;
alter table public.comercios add column if not exists publicado_anterior_at timestamptz;

-- 4) Registro de cambios
create table if not exists public.cambios (
  id bigint generated always as identity primary key,
  comercio_id uuid not null references public.comercios(id) on delete cascade,
  quien text not null default '',
  tabla text not null check (tabla in ('productos', 'comercios')),
  fila uuid not null,
  accion text not null,
  antes jsonb,
  despues jsonb,
  deshecho_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists cambios_comercio_fecha on public.cambios (comercio_id, id desc);
alter table public.cambios enable row level security;
create policy "ver cambios de mi comercio" on public.cambios for select to authenticated using (public.puede_editar(comercio_id));
grant select on public.cambios to authenticated;

create or replace function public.anotar_cambio_producto() returns trigger
language plpgsql security definer set search_path to '' as $$
declare a jsonb; d jsonb; acc text;
begin
  d := to_jsonb(new) - 'updated_at';
  if tg_op = 'INSERT' then
    acc := 'crear';
  else
    a := to_jsonb(old) - 'updated_at';
    -- reordenar no se anota (es mucho ruido y se deshace moviendo de nuevo)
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
drop trigger if exists productos_anotar on public.productos;
create trigger productos_anotar after insert or update on public.productos
  for each row execute function public.anotar_cambio_producto();

create or replace function public.anotar_cambio_comercio() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  if new.borrador is distinct from old.borrador then
    insert into public.cambios (comercio_id, quien, tabla, fila, accion, antes, despues)
    values (new.id, public.mi_email(), 'comercios', new.id,
            case when current_setting('pedidolisto.deshaciendo', true) = '1' then 'deshacer' else 'info' end,
            old.borrador, new.borrador);
  end if;
  return null;
end $$;
drop trigger if exists comercios_anotar on public.comercios;
create trigger comercios_anotar after update on public.comercios
  for each row execute function public.anotar_cambio_comercio();

create or replace function public.deshacer_cambio(p_cambio bigint) returns void
language plpgsql security definer set search_path to '' as $$
declare c public.cambios; v public.productos;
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
    update public.productos p set
      nombre = v.nombre, categoria = v.categoria, descripcion_corta = v.descripcion_corta,
      descripcion_larga = v.descripcion_larga, precio = v.precio, precio_anterior = v.precio_anterior,
      etiqueta = v.etiqueta, imagen_url = v.imagen_url, destacado = v.destacado, oferta = v.oferta,
      disponible = v.disponible, opciones = v.opciones, stock = v.stock, encargo_hasta = v.encargo_hasta,
      borrado_at = v.borrado_at
    where p.id = c.fila and p.comercio_id = c.comercio_id;
    if not found then raise exception 'Ese producto ya no existe (pasaron más de 30 días en la papelera)'; end if;
  end if;
  perform set_config('pedidolisto.deshaciendo', '', true);
  update public.cambios set deshecho_at = now() where id = c.id;
end $$;
revoke all on function public.deshacer_cambio(bigint) from public, anon;
grant execute on function public.deshacer_cambio(bigint) to authenticated;

-- publicar(): igual que antes, pero sin lo que está en la papelera, guardando la versión anterior y limpiando lo viejo.
create or replace function public.publicar(p_comercio uuid) returns timestamptz
language plpgsql security definer set search_path to '' as $$
declare t timestamptz := now();
begin
  if not public.puede_editar(p_comercio) then
    raise exception 'No tenés permiso para publicar este comercio';
  end if;
  delete from public.productos where comercio_id = p_comercio and borrado_at < now() - interval '30 days';
  delete from public.cambios where comercio_id = p_comercio and created_at < now() - interval '60 days';
  update public.comercios c set
    publicado_anterior = c.publicado,
    publicado_anterior_at = c.publicado_at,
    publicado = jsonb_build_object(
      'info', c.borrador,
      'productos', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', p.id, 'nombre', p.nombre, 'categoria', p.categoria,
          'descripcion_corta', p.descripcion_corta, 'descripcion_larga', p.descripcion_larga,
          'precio', p.precio, 'precio_anterior', p.precio_anterior, 'etiqueta', p.etiqueta,
          'imagen_url', p.imagen_url, 'destacado', p.destacado, 'oferta', p.oferta,
          'orden', p.orden, 'opciones', p.opciones, 'stock', p.stock, 'encargo_hasta', p.encargo_hasta
        ) order by p.orden, p.nombre)
        from public.productos p
        where p.comercio_id = c.id and p.disponible and p.nombre <> '' and p.borrado_at is null
      ), '[]'::jsonb)
    ),
    publicado_at = t
  where c.id = p_comercio;
  return t;
end $$;

-- Volver a lo que estaba publicado antes (y, tocándolo de nuevo, a lo último).
create or replace function public.volver_publicacion(p_comercio uuid) returns timestamptz
language plpgsql security definer set search_path to '' as $$
declare c public.comercios;
begin
  if not public.puede_editar(p_comercio) then raise exception 'No tenés permiso para publicar este comercio'; end if;
  select * into c from public.comercios where id = p_comercio;
  if c.publicado_anterior is null then raise exception 'Todavía no hay una versión anterior'; end if;
  update public.comercios set
    publicado = c.publicado_anterior, publicado_at = c.publicado_anterior_at,
    publicado_anterior = c.publicado, publicado_anterior_at = c.publicado_at
  where id = p_comercio;
  return c.publicado_anterior_at;
end $$;
revoke all on function public.volver_publicacion(uuid) from public, anon;
grant execute on function public.volver_publicacion(uuid) to authenticated;
