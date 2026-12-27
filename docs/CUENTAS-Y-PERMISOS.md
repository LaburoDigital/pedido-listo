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
| Con cuenta: ver o tocar otro comercio, subirse el permiso, crear cuentas o comercios | Copia local | Rechazado (124 pruebas) |
| **Crear la cuenta de otra persona, quedar adentro y esperar a que entre a otro comercio** | Copia local | **Entraba. Arreglado** |
| Usar una sesión después de sacarla o cambiar la contraseña | Copia local | Seguía hasta 1 hora. Arreglado: se corta en el momento |

La copia local tiene 19 de las 23 funciones idénticas a las reales; las otras 4 no están en el repo.

**Falta:** repetir los ataques con cuenta en el Supabase real. En el panel de Supabase: cerrar el registro (hoy está abierto; una cuenta suelta no ve nada), mínimo de 8 en la contraseña (la pantalla ya lo pide, el servidor todavía no) y límite de intentos. El límite por IP ya viene; bajarlo en Authentication > Rate Limits. El aviso de contraseñas filtradas es de plan pago.

## Para ponerlo en marcha, en este orden
1. `supabase/2026-12-24-cuentas-y-permisos.PROPUESTA.sql` en la base real. Es todo o nada y guarda una copia de lo que toca. Para volver: `…VOLVER-ATRAS.sql` (probado: deja la base igual que antes).
2. Subir la función `clave`.
3. El administrador se pone una contraseña (Supabase > Authentication > Users > su mail > Send password recovery).
4. Publicar la v32 y probar entrar.
5. En Supabase > Authentication > Sign In / Providers, apagar **Allow new users to sign up**.
6. `supabase/2026-12-24-cuentas-y-permisos-paso-2.PROPUESTA.sql`: borra lo que quedó sin uso.
