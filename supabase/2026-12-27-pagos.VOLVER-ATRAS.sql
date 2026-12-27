-- Saca los pagos. Se pierden los pagos anotados: exportar antes la tabla "pagos" si hay alguno de verdad.
begin;
drop function public.cobra_con_mp(uuid), public.anotar_pago(uuid, numeric, text), public.sacar_pago(uuid), public.permiso_cobrar(uuid);
drop table public.pagos, public.cobros_cuentas;
commit;
