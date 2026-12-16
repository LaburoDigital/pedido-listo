-- Ya aplicado en Supabase (proyecto fjowekoomfgugxygsdfz) el 16/12/2026 como migración "pedidos_y_encargo_hasta".
-- 1) productos.encargo_hasta: fecha límite de encargo (fiestas). publicar() ahora la incluye en lo publicado.
-- 2) pedidos: registro de cada pedido que sale por la web. RLS: solo el dueño (puede_editar) ve/cambia/borra; nadie inserta directo.
-- 3) registrar_pedido(): RPC para anon, con validación y tope de 40 pedidos cada 10 min por comercio.
alter table public.productos add column if not exists encargo_hasta date;

create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  comercio_id uuid not null references public.comercios(id) on delete cascade,
  cliente text not null default '', telefono text not null default '', retiro text not null default '',
  items jsonb not null default '[]'::jsonb, total numeric, nota text not null default '',
  estado text not null default 'nuevo' check (estado in ('nuevo','listo','entregado')),
  created_at timestamptz not null default now()
);
create index if not exists pedidos_comercio_fecha on public.pedidos (comercio_id, created_at desc);
alter table public.pedidos enable row level security;
create policy "ver pedidos de mi comercio" on public.pedidos for select to authenticated using (public.puede_editar(comercio_id));
create policy "cambiar pedidos de mi comercio" on public.pedidos for update to authenticated using (public.puede_editar(comercio_id)) with check (public.puede_editar(comercio_id));
create policy "borrar pedidos de mi comercio" on public.pedidos for delete to authenticated using (public.puede_editar(comercio_id));
-- registrar_pedido(p_slug, p_cliente, p_telefono, p_retiro, p_items, p_total, p_nota) returns uuid: security definer,
-- grant execute a anon y authenticated. Ver la definición completa en Supabase (Database > Functions).
-- publicar(): igual que antes + 'encargo_hasta' en cada producto del snapshot.
