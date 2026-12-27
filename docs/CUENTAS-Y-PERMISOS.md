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
- Hacer otra contraseña cierra las sesiones abiertas en el momento. Sirve si se perdió un celular.
- Quien ya entra a un comercio de otro dueño, solo lo suma Pedido Listo, y siempre con contraseña nueva.
- Al sacar a alguien de su último comercio, su cuenta se borra.
- Muestra: `/mi-tienda/?demo&entrar&admin`.

## Revisión de seguridad (27/12)
| Ataque | Dónde | Resultado |
|---|---|---|
| Leer, cambiar o borrar sin cuenta (6 tablas) y llamar funciones internas | Supabase real | Rechazado |
| Ver el esquema, la lista de cuentas o de fotos sin cuenta | Supabase real | Rechazado o vacío |
| Con cuenta: ver o tocar otro comercio, subirse el permiso, crear cuentas o comercios | Copia local | Rechazado (125 pruebas) |
| **Crear la cuenta de otra persona, quedar adentro y esperar a que entre a otro comercio** | Copia local | **Entraba. Arreglado** |
| Usar una sesión después de sacarla o cambiar la contraseña | Copia local | Seguía hasta 1 hora. Arreglado: se corta en el momento |

La copia local tiene 19 de las 23 funciones idénticas a las reales; las otras 4 no están en el repo.

**27/12, en el Supabase real:** aplicados el SQL y la función `clave`. Un ensayo que se deshizo solo repitió los ataques con las seis clases de cuenta (extraño, dueña de otro comercio, mostrador, encargada, dueña, administrador): cada una vio y tocó solo lo suyo, y Caja x12 descontó 12 y los devolvió. Productos y comercios quedaron idénticos a antes.

**Falta:** crear la primera cuenta de verdad con la función (hasta ahora solo se probó que rechaza a extraños). En el panel de Supabase: cerrar el registro, mínimo de 8 en la contraseña. El aviso de contraseñas filtradas es de plan pago.

**Mientras no se publique la v32:** Mi tienda sigue entrando con el link por mail, y crear un comercio desde ahí no anda.

## Para ponerlo en marcha, en este orden
1. Hecho: `supabase/2026-12-24-cuentas-y-permisos.sql`. Guardó una copia en `respaldo_v32`. Para volver: `…VOLVER-ATRAS.sql` (probado en local).
2. Hecho: función `clave`.
3. Publicar la v32.
4. El administrador se pone una contraseña: Supabase > Authentication > Users > su mail > Send password recovery. Tiene que ser después de publicar: la versión anterior no tiene la pantalla para elegirla.
5. En Supabase > Authentication > Sign In / Providers, apagar **Allow new users to sign up**.
6. `supabase/2026-12-24-cuentas-y-permisos-paso-2.PROPUESTA.sql`: borra lo que quedó sin uso.
