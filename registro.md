# Registro de videos - Así nació

MODO: publico
INSTAGRAM: habilitado (cuenta luchosilvab03, id 17841453463295184)
TIKTOK: no automatizable (TikTok rechaza el enlace de GitHub). Publicar a mano en TikTok Studio con el enlace raw de cada video.

(Para volver a privado, cambiá `MODO: publico` por `MODO: privado`.)

## Videos
- 001 | La bicicleta (v2 con voz, animaciones y jinete) | "La primera bicicleta no tenía pedales" | 2026-12-22 | publico (YouTube, Instagram) | YouTube 21otP6fk4Y0 | https://www.youtube.com/watch?v=21otP6fk4Y0 | Instagram media 17908521480609307 | gancho: afirmación sorprendente + slam | 23 s
- 002 | La rueda | "La rueda quizás no nació para viajar 🏺 #Shorts" | 2026-12-22 | publico (solo Instagram) | YouTube: NO SUBIDO, límite de Windsor de 1 subida por día en el plan gratuito (ya se usó con el 001); reintentar o subir a mano | Instagram media 18082983701443854 (is_ai_generated true) | gancho: pregunta/afirmación hipotética + slam "¿PARA VIAJAR?" | 29 s | enlace raw para TikTok/YouTube a mano: https://raw.githubusercontent.com/LucianoSilva21/videos-inventos/main/videos/002-rueda.mp4
- 003 | La luz | "Edison no inventó la bombilla 💡 #Shorts" | 2026-12-23 | publico (Instagram, YouTube) | YouTube mCPDkNMvgDk | https://www.youtube.com/watch?v=mCPDkNMvgDk | Instagram media 17958280005049544 (is_ai_generated true) | gancho: contradicción + slam "NO FUE EDISON" | 19 s | hecho a pedido de Luciano el 2026-12-23 13:30 (antes de la corrida de las 18:35); enlace raw para TikTok: https://raw.githubusercontent.com/LucianoSilva21/videos-inventos/main/videos/003-luz.mp4
- 004 | El teléfono | "La primera llamada tuvo nueve palabras" | 2026-12-23 | publico (solo Instagram) | YouTube: omitido (ya hay uno hoy, el 003) | Instagram media 17901663648421000 (is_ai_generated true) | gancho: cifra + slam "NUEVE PALABRAS", pregunta resuelta al final con la frase | 21,5 s | enlace raw para YouTube/TikTok a mano: https://raw.githubusercontent.com/LucianoSilva21/videos-inventos/main/videos/004-telefono.mp4
- 005 | La imprenta | "Cada libro se escribía a mano 📖 #Shorts" | 2026-12-24 | publico (Instagram, YouTube) | YouTube hbPv2qavMeM | https://www.youtube.com/watch?v=hbPv2qavMeM | Instagram media 18662481331025712 (is_ai_generated true) | gancho: afirmación + slam "TODO A MANO", pregunta "¿El truco?" resuelta con letras de metal sueltas; cierre con pregunta del último libro leído | 21,4 s | datos: Mainz, ~1455, ~180 Biblias (historyofinformation.com); no se usó la frase "un libro valía una casa" por no estar verificada | enlace raw para TikTok: https://raw.githubusercontent.com/LucianoSilva21/videos-inventos/main/videos/005-imprenta.mp4
- 006 | El reloj | "Los primeros relojes no tenían agujas ⏰ #Shorts" | 2026-12-25 | publico (Instagram, YouTube) | YouTube MtukYaQ2wiU | https://www.youtube.com/watch?v=MtukYaQ2wiU | Instagram media 18662046337004499 (is_ai_generated true) | gancho: contradicción + slam "SIN AGUJAS", pregunta "¿cómo marcaban la hora?" resuelta en escena 2 (campanadas); cierre con elección reloj/celular | 22 s | datos: reloj de agua en tumba de Amenhotep I ~1500 a.C. (NIST), reloj mecánico de Salisbury 1386 sin esfera ni agujas, daba la hora con campanas (Linda Hall) | enlace raw para TikTok: https://raw.githubusercontent.com/LucianoSilva21/videos-inventos/main/videos/006-reloj.mp4
- (retirado) piloto viejo mudo: YouTube cqn60e7_JKw pasado a privado; Reel viejo de Instagram 18121431478830619 sigue publicado, Luciano lo borra a mano desde la app.

## Aprendizajes
(vacío hasta tener al menos 10 videos publicados)

## Notas de Luciano (instrucciones del dueño, tienen prioridad)
- Voz de hombre, cálida y agradable, menos grave, que no se note que es un robot.
- Sin estática ni ruido sintético en la voz: se prefiere una voz más plana antes que cualquier rastro de estática (corte fuerte de agudos en tools/build.py; no relajarlo). Sin música ni efectos sintéticos.
- Más dinamismo y retención: gancho fuerte, frases cortas, cortes cada 2-4 segundos.
- Todos los videos con el formato nuevo (v2). El piloto 001 viejo fue reemplazado el 2026-12-22.

- Voz fija: ef_dora (estilo constante, vel 0.96, EQ calida, sin WORLD). Aprobada por Luciano como 'muy buen inicio'; todavia busca una voz mas calida/amigable. No cambiar la cadena de audio.
- Animaciones (pedido de Luciano 2026-12-22): cada video debe captar atencion desde el primer segundo. Usar el campo `slam` en el guion (texto grande que golpea la pantalla; ej. "SIN\nPEDALES") en la escena 1 y en 1 o 2 escenas mas (maximo 2 lineas, texto corto en mayusculas). El render ya incluye golpe de zoom, destello, sacudida en cada corte, suelo y lineas de velocidad en movimiento. Mantener la voz ef_dora con velocidad 0.96 (no cambiarla: una voz mas lenta delata que no es humana).
- Arte (2026-12-22): las bicicletas ahora son dibujos con jinete animado (piernas por cinematica inversa, polvo, sombra, suelo en movimiento). Para inventos nuevos, dibujar en art.jsx con el mismo estilo (sombras, degradados, jinete o accion animada) usando CY/SC/GROUND de art.jsx; el slam va arriba (top 40) y el arte arranca debajo de y~370.

- Semana (22-28 dic): un video por dia, mismo estilo (voz ef_dora, slam, jinete/accion animada). Orden: la rueda, la luz, el telefono, la imprenta, el reloj, la brujula, el avion. Aprendizajes: comparar retencion y vistas del 001 a las 48 h antes de decidir cambios.
- Instagram (2026-12-22): publicar con is_ai_generated true (etiqueta de contenido hecho con IA), aunque el paso 11 del prompt diga false. Un video nuevo por dia, un invento distinto cada vez, siempre a las 18:35 (Uruguay), para poder analizar la semana completa.
- Ajustes 2026-12-23 (Luciano): (1) sin barra de progreso abajo; (2) animaciones centradas (ya en el codigo); (3) videos de 20 s (objetivo 18-22 s, maximo 23,5 s: build.py lo exige); (4) Instagram es la prioridad: publicar primero en Instagram y despues en YouTube, 1 video por dia en YouTube (limite de Windsor), sin reintentar mas de 1 vez; (5) los temas salen de inventos.md (lista de Luciano, en orden); (6) retener en el primer segundo: ver "Gancho 1 segundo" abajo.
- Gancho 1 segundo: la escena 1 dura max 2 s y trae un `slam` de 1 a 3 palabras con la afirmacion mas chocante o una contradiccion o cifra (ej. "SIN PEDALES"); la voz arranca en el segundo 0; la frase 1 tiene como maximo 8 palabras; abrir una pregunta que solo se responde en la ultima escena; cortes visuales cada 2 s; la ultima escena cierra el bucle volviendo a la idea del gancho y termina con una pregunta concreta facil de responder en comentarios.
- YouTube (2026-12-23, Luciano): maximo 1 video por dia en YouTube. Antes de subir, mirar el registro: si ya hay un video subido a YouTube con la fecha de hoy (Uruguay), NO intentar subir y anotar "YouTube: omitido (ya hay uno hoy)" con el enlace raw para subir a mano. Hoy 2026-12-23 el cupo ya se uso con el 003 (la luz): la corrida de las 18:35 publica solo en Instagram.
- Reglas de viralidad (2026-12-23, investigacion + datos propios; probar de a una variable por video):
  1. Duracion objetivo 15-18 s (la gente mira ~7-8 s sin importar el largo: mas corto = mayor % visto).
  2. Dos ganchos: uno en 0-2 s (afirmacion que contradice lo que se cree, o cifra) y un SEGUNDO gancho hacia el 40-50% del video ("pero eso no fue lo peor...") porque ahi se cae la audiencia.
  3. Lo mejor del video en los primeros 7 s; el final cierra el bucle (vuelve al gancho) para favorecer el re-visionado.
  4. Pedir una accion minima y concreta (elegir entre dos opciones en una palabra, o "mandaselo a alguien que...") en vez de preguntas abiertas: hoy hay 0 comentarios/compartidos.
  5. Formatos de historia que funcionan: "lo que te contaron mal de X" (mito vs. realidad), "lo que X inventó y creemos que inventamos nosotros", cifras raras, "antes de X pasaba Y". Priorizar el angulo de sorpresa y el cercano a Uruguay/Latinoamerica cuando sea verificable.
  6. Publicar a la misma hora (18:35) una semana para comparar; probar otra hora recien despues.
