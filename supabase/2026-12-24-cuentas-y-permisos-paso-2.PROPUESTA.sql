-- PROPUESTA, paso 2: después de publicar la v32 y ver que se entra bien. Saca lo que quedó sin uso.
drop function public.mail_habilitado(text);
alter table public.comercios drop column dueno_email;
drop schema respaldo_v32 cascade; -- la copia para volver atrás: después de esto ya no se vuelve
