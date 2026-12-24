-- PROPUESTA, paso 2: después de publicar la v32 y ver que se entra bien. Saca lo que quedó sin uso.
drop function public.mail_habilitado(text);
alter table public.comercios drop column dueno_email;
