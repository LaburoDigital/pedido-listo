-- Vuelve la base a como estaba antes de cuentas y permisos (sirve hasta correr el paso 2).
-- No toca productos, pedidos ni datos cargados después. Las cuentas quedan, pero todos los de "equipo" vuelven a poder lo mismo.
-- La web y Mi tienda publicadas antes de la v32 siguen andando.
begin;
drop trigger equipo_borrar_cuenta on public.equipo;
drop policy "dueño cambia permisos" on public.equipo;
drop function public.crear_comercio(text, text, text);
do $$
declare f record; r text;
begin
  set local check_function_bodies = off;
  for f in select * from respaldo_v32.funciones loop
    execute f.def;
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f.firma);
    foreach r in array coalesce(f.roles, '{}') loop execute format('grant execute on function %s to %I', f.firma, r); end loop;
  end loop;
  for f in select * from respaldo_v32.reglas loop
    execute format('alter policy %I on public.%I %s %s', f.regla, f.tabla,
      case when f.qual is not null then 'using (' || f.qual || ')' else '' end,
      case when f.with_check is not null then 'with check (' || f.with_check || ')' else '' end);
  end loop;
end $$;
drop function public.poner_stock(uuid, integer), public.permiso_clave(uuid, text), public.id_de_cuenta(text),
  public.cerrar_sesiones(uuid), public.borrar_cuenta_sola(), public.se_puede_sumar(uuid, text), public.mi_rol(uuid), public.sesion_viva();
-- Los dueños con cuenta propia vuelven a comercios.dueno_email
update public.comercios c set dueno_email = coalesce(
  (select e.email from public.equipo e where e.comercio_id = c.id and e.rol = 'dueno' order by e.email limit 1),
  c.dueno_email, (select min(a.email) from public.admins a));
alter table public.comercios alter column dueno_email set not null;
revoke insert, update on public.equipo from authenticated;
revoke insert (comercio_id, email, rol), update (rol) on public.equipo from authenticated;
alter table public.equipo drop column rol;
grant insert, update on public.equipo to authenticated;
drop schema respaldo_v32 cascade;
commit;
