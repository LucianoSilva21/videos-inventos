# Registro de videos - Así nació

MODO: publico
INSTAGRAM: habilitado (cuenta luchosilvab03, id 17841453463295184)
TIKTOK: no automatizable (TikTok rechaza el enlace de GitHub). Publicar a mano en TikTok Studio con el enlace raw de cada video.

(Para volver a privado, cambiá `MODO: publico` por `MODO: privado`.)

## Videos
- 001 | La bicicleta (v2 con voz, animaciones y jinete) | "La primera bicicleta no tenía pedales" | 2026-12-22 | publico (YouTube, Instagram) | YouTube 21otP6fk4Y0 | https://www.youtube.com/watch?v=21otP6fk4Y0 | Instagram media 17908521480609307 | gancho: afirmación sorprendente + slam | 23 s
- 002 | La rueda | "La rueda quizás no nació para viajar 🏺 #Shorts" | 2026-12-22 | publico (solo Instagram) | YouTube: NO SUBIDO, límite de Windsor de 1 subida por día en el plan gratuito (ya se usó con el 001); reintentar o subir a mano | Instagram media 18082983701443854 (is_ai_generated true) | gancho: pregunta/afirmación hipotética + slam "¿PARA VIAJAR?" | 29 s | enlace raw para TikTok/YouTube a mano: https://raw.githubusercontent.com/LucianoSilva21/videos-inventos/main/videos/002-rueda.mp4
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
