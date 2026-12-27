# Música y efectos de los videos

Todo es de Mixkit, bajado el 24/12/2026. No hace falta atribución. No se guarda ningún audio en este repositorio.

**Se puede:** redes sociales, YouTube, publicidad en internet y páginas web, también con fines comerciales.
**No se puede:** televisión, radio, CD o DVD, videojuegos, usar el tema solo, remezclarlo o registrarlo como propio.
Si una red marca un reclamo, reenviarlo a team@mixkit.co.

Licencia de la música (Stock Music Free License) y de los efectos (Sound Effects Free License): https://mixkit.co/license/

| Video | Tema | Autor | Descarga |
|---|---|---|---|
| Casa Merengue | This Our Year! (Happy New Year!) | Michael Ramir C. | https://mixkit.co/free-stock-music/download/927/ |
| Camomila | You're Somewhere in Between | Michael Ramir C. | https://mixkit.co/free-stock-music/download/928/ |
| República | Funkee Monkeee | Michael Ramir C. | https://mixkit.co/free-stock-music/download/1140/ |
| Amour du Chocolat | Winter Breeze | Arulo | https://mixkit.co/free-stock-music/download/207/ |
| In Her Oven | Shoot the Devil Tonight | Michael Ramir C. | https://mixkit.co/free-stock-music/download/1119/ |
| Dulce María | Stay | Mauro Urbina | https://mixkit.co/free-stock-music/download/776/ |

Efectos (iguales en los seis): 1461 Short wind swoosh, 1464 Quick swoosh accent, 168 Fast air sweep transition, 2568 Cool interface click tone, 2356 Dry pop up notification alert, 2354 Message pop alert, 1791 Cooking bell ding, 2299 Short bass hit, 645 Cinematic synth riser.

Edición: solo cortes por compás, volumen, filtro y silencios. No se repiten golpes ni se mezclan dos temas, porque la licencia permite modificar pero no remezclar.

## Cómo sigue la música a la historia (48 pulsos)

| Pulsos | Escena | Música |
|---|---|---|
| 0–4 | Gancho | Estribillo entero, sin intro |
| 4–10 | Historia | Se tapa (filtro) y se abre |
| 10–28 | Oferta, productos, precio y día | Groove; medio pulso de aire y cae el precio en el 20 |
| 28–35,2 | WhatsApp y Mi tienda | Tramo previo del tema, creciendo, con riser |
| 35,2–36 | Dedo en Confirmar | Silencio de 0,4 s |
| 36–48 | Confirmado, confetti y cierre | Caída |

`plan.py` lleva la escena a los pulsos y guarda dónde cae cada tema. `fase.py` comprueba con los bombos que la caída esté en el primer tiempo: un detector de pulso solo se corre medio pulso con facilidad. `mezcla.py` arma el sonido y `render.cjs` graba con el zoom al compás. Las rutas apuntan a la carpeta de trabajo de la sesión.

## Video largo con voz (`pedido-listo-con-voz`)

- Música: "A Happy Child", Diego Nava, Mixkit (tema 532), Mixkit Stock Music Free License, bajada el 24/12/2026. Edición: volumen, filtro grave al principio y corte al final.
- Efectos: Mixkit 1461, 1464, 1791, 2299, 2354, 2356 y 2568.
- Voz: generada con ElevenLabs (voz de su biblioteca).
