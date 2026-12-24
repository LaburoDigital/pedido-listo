# Cuentas y permisos de Mi tienda (v32, en rama)

Se entra con mail y contraseña. Nadie se registra solo.

| Quién | Qué puede |
|---|---|
| Administrador (Pedido Listo) | Crear comercios y cuentas, y todo en todos |
| Dueño o dueña | Todo en su comercio, y crear encargados y mostrador |
| Encargado o encargada | Pedidos y cuántos quedan. No cambia precios ni publica |
| Mostrador | Ve los pedidos, los confirma y los entrega. No cancela |

- Las cuentas son filas de la tabla `equipo` (comercio, mail, rol). La base hace cumplir los permisos con `mi_rol()`: esconder botones es solo comodidad.
- La función `clave` (`supabase/functions/clave`) hace la contraseña. Se ve una vez; al entrar, la persona elige la suya. Antes de hacerla le pregunta a la base (`permiso_clave`).
- Olvidó la contraseña: el dueño le hace otra a su gente; Pedido Listo, a los dueños. El administrador la cambia por mail desde Cuenta > Cambiar mi contraseña.
- Un dueño no puede cambiarle la contraseña a alguien que también entra a otro comercio.
- Hacer otra contraseña no cierra las sesiones abiertas. Si se perdió un celular, sacar esa cuenta corta el acceso enseguida.
- Muestra: `/mi-tienda/?demo&entrar&admin`.

## Para ponerlo en marcha, en este orden
1. `supabase/2026-12-24-cuentas-y-permisos.PROPUESTA.sql` en la base real.
2. Subir la función `clave`.
3. El administrador se pone una contraseña (Supabase > Authentication > Users > su mail > Send password recovery).
4. Publicar la v32 y probar entrar.
5. En Supabase > Authentication > Sign In / Providers, apagar **Allow new users to sign up**.
6. `supabase/2026-12-24-cuentas-y-permisos-paso-2.PROPUESTA.sql`: borra lo que quedó sin uso.
