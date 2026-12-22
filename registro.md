# Registro de videos - Así nació

MODO: publico
INSTAGRAM: habilitado (cuenta luchosilvab03, id 17841453463295184)
TIKTOK: no automatizable (TikTok rechaza el enlace de GitHub). Publicar a mano en TikTok Studio con el enlace raw de cada video.

(Para volver a privado, cambiá `MODO: publico` por `MODO: privado`.)

## Videos
- 001 | La bicicleta | "La primera bicicleta no tenía pedales" | 2026-12-21 | publico (YouTube, Instagram) | id cqn60e7_JKw | https://www.youtube.com/watch?v=cqn60e7_JKw | gancho: afirmación sorprendente | 26 s

## Aprendizajes
(vacío hasta tener al menos 10 videos publicados)

## Notas de Luciano (instrucciones del dueño, tienen prioridad)
- Voz de hombre, cálida y agradable, menos grave, que no se note que es un robot.
- Sin estática ni ruido sintético en la voz: se prefiere una voz más plana antes que cualquier rastro de estática (corte fuerte de agudos en tools/build.py; no relajarlo). Sin música ni efectos sintéticos.
- Más dinamismo y retención: gancho fuerte, frases cortas, cortes cada 2-4 segundos.
- Todos los videos con el formato nuevo (v2). El piloto 001 viejo sigue público hasta que Luciano decida reemplazarlo.

- Voz fija: ef_dora (estilo constante, vel 0.96, EQ calida, sin WORLD). Aprobada por Luciano como 'muy buen inicio'; todavia busca una voz mas calida/amigable. No cambiar la cadena de audio.
- Animaciones (pedido de Luciano 2026-12-22): cada video debe captar atencion desde el primer segundo. Usar el campo `slam` en el guion (texto grande que golpea la pantalla; ej. "SIN\nPEDALES") en la escena 1 y en 1 o 2 escenas mas (maximo 2 lineas, texto corto en mayusculas). El render ya incluye golpe de zoom, destello, sacudida en cada corte, suelo y lineas de velocidad en movimiento. Mantener la voz ef_dora con velocidad 0.96 (no cambiarla: una voz mas lenta delata que no es humana).
- Arte (2026-12-22): las bicicletas ahora son dibujos con jinete animado (piernas por cinematica inversa, polvo, sombra, suelo en movimiento). Para inventos nuevos, dibujar en art.jsx con el mismo estilo (sombras, degradados, jinete o accion animada) usando CY/SC/GROUND de art.jsx; el slam va arriba (top 40) y el arte arranca debajo de y~370.
