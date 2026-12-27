-- PROPUESTA: no está en la base real. Va después de cuentas y permisos (usa mi_rol).
-- La plata va directo a la cuenta del comercio. Acá solo se anota qué se cobró. No se guardan datos de tarjetas.
begin;
set local lock_timeout = '5s';

create table public.pagos (
  id uuid primary key default gen_random_uuid(),
  comercio_id uuid not null references public.comercios (id) on delete cascade,
  pedido_id uuid not null references public.pedidos (id) on delete cascade,
  monto numeric(10, 2) not null check (monto > 0),
  medio text not null check (medio in ('efectivo', 'transferencia', 'otro', 'mercadopago')),
  -- esperando: link mandado · pagado · devuelto · revisar: Mercado Pago avisó algo que no coincide · anulado: se reemplazó por otro link
  estado text not null check (estado in ('esperando', 'pagado', 'devuelto', 'revisar', 'anulado')),
  link text,
  mp_preferencia text,
  mp_pago text unique,
  prueba boolean not null default false,
  quien text,
  created_at timestamptz not null default now(),
  pagado_at timestamptz
);
create index pagos_comercio on public.pagos (comercio_id);
create index pagos_pedido on public.pagos (pedido_id);
create unique index pagos_un_link on public.pagos (pedido_id) where estado = 'esperando';
alter table public.pagos enable row level security;
revoke all on public.pagos from public, anon, authenticated;
grant select on public.pagos to authenticated;
grant all on public.pagos to service_role;
create policy "ver pagos de mi comercio" on public.pagos for select to authenticated using (public.mi_rol(comercio_id) is not null);

-- La clave de Mercado Pago de cada comercio. Solo la lee la función "cobrar": ni el dueño ni un administrador, desde la app.
create table public.cobros_cuentas (
  comercio_id uuid primary key references public.comercios (id) on delete cascade,
  token text not null,
  firma text not null, -- clave secreta de los avisos de Mercado Pago
  prueba boolean not null default true
);
alter table public.cobros_cuentas enable row level security;
revoke all on public.cobros_cuentas from public, anon, authenticated;
grant all on public.cobros_cuentas to service_role;
grant select on public.pedidos, public.comercios to service_role; -- los lee la función "cobrar"

create function public.cobra_con_mp(p_comercio uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select coalesce(public.mi_rol(p_comercio) in ('dueno', 'encargado'), false)
    and exists (select 1 from public.cobros_cuentas c where c.comercio_id = p_comercio)
$$;

-- "Ya me pagó": efectivo, transferencia u otro. Lo puede anotar cualquiera del comercio.
create function public.anotar_pago(p_pedido uuid, p_monto numeric, p_medio text) returns uuid
language plpgsql security definer set search_path to '' as $$
declare v_comercio uuid; v_id uuid;
begin
  select comercio_id into v_comercio from public.pedidos where id = p_pedido and estado in ('confirmado', 'listo', 'entregado');
  if v_comercio is null or public.mi_rol(v_comercio) is null then raise exception 'No encontramos ese pedido'; end if;
  if p_medio not in ('efectivo', 'transferencia', 'otro') then raise exception 'Ese medio no se anota a mano'; end if;
  insert into public.pagos (comercio_id, pedido_id, monto, medio, estado, quien, pagado_at)
  values (v_comercio, p_pedido, p_monto, p_medio, 'pagado', public.mi_email(), now()) returning id into v_id;
  return v_id;
end $$;

-- Lo anotado a mano se puede sacar: el dueño y el encargado siempre, el mostrador solo lo suyo. Lo de Mercado Pago, nadie.
create function public.sacar_pago(p_pago uuid) returns void
language plpgsql security definer set search_path to '' as $$
begin
  delete from public.pagos where id = p_pago and medio <> 'mercadopago'
    and (public.mi_rol(comercio_id) in ('dueno', 'encargado') or (public.mi_rol(comercio_id) = 'mostrador' and quien = public.mi_email()));
  if not found then raise exception 'Ese pago no se puede sacar'; end if;
end $$;

-- La función "cobrar" pregunta acá antes de hacer un link
create function public.permiso_cobrar(p_pedido uuid) returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from public.pedidos p where p.id = p_pedido and p.estado in ('confirmado', 'listo')
    and public.mi_rol(p.comercio_id) in ('dueno', 'encargado'))
$$;

revoke all on function public.cobra_con_mp(uuid), public.anotar_pago(uuid, numeric, text), public.sacar_pago(uuid), public.permiso_cobrar(uuid) from public, anon;
grant execute on function public.cobra_con_mp(uuid), public.anotar_pago(uuid, numeric, text), public.sacar_pago(uuid), public.permiso_cobrar(uuid) to authenticated;
commit;
