# Voces de los videos: mujer y hombre
Elegidas por Luciano el 2026-12-28 (muestras 7 y 8). Son voces sintéticas, creadas desde una descripción: no copian a ninguna persona real. Modelo Qwen3-TTS (licencia Apache-2.0, permite uso comercial). `ref/` guarda la muestra que fija cada voz: no cambiarla.

## Usar
```
sh voces/preparar.sh                                                              # una vez por contenedor: ~4 min, ~10 GB de disco
~/voces/py/bin/python voces/voz.py <proy>/lines.json <proy>/voz                   # 1 a 2,5 min por video, ~5 GB de memoria, usa los 4 núcleos
```
En `lines.json` cada frase lleva `"voice": "mujer"` o `"voice": "hombre"` (`"speed"` es opcional, 1.0 por defecto, máximo 1.1). `--voz mujer|hombre` cambia todas a la vez. Con esas voces, `build.sh` de `proyecto-3d/heladera` llama solo a este generador.
No correrlo a la vez que el render 3D. Necesita estos sitios permitidos: huggingface.co, us.aws.cdn.hf.co, GitHub y PyPI.

Salida: `voz/<id>.wav` (24 kHz, mismo volumen en las dos voces), `voz/dur.json` y `voz/control.json`.

## Control automático
Cada frase se escucha con un transcriptor y se compara con la muestra. Si falla, se repite hasta 5 veces. Límites para darla por mala:
- texto entendido menor a 0,93, o distinta la última palabra (frase cortada);
- parecido con su voz menor a 0,55, o más parecida a la otra;
- tono a más de 5,5 semitonos del de la muestra (gritada o muy aguda).

Si alguna sigue mal, el programa termina con código 1. Hay que reescribir esa frase y volver a correrlo; si no se arregla, ese día no se publica. El control no juzga el acento ni la gracia: eso es de oído.
Causas comunes: frases de menos de 5 palabras, y nombres extranjeros (escribirlos como suenan).

## Guion con suspenso (estilo de la muestra 4b, el que eligió Luciano)
1. La frase 1 dice que hay algo impactante, sin decir qué: "Las primeras heladeras escondían algo mortal." Hasta 8 palabras y siempre verdadero.
2. La respuesta se guarda para la frase 5. Antes solo se dan pistas; una puede prometerlo: "Ya vas a ver cuál."
3. Las frases del medio explican rápido y dejan algo abierto: "trajo un truco: no fabrica frío... ¡saca calor!"
4. La revelación va después de una pregunta y una pausa: "¿Y si ese gas se escapaba?... Era tóxico. ¡Podía matarte!"
5. El cierre es el que toque ("elegir entre dos" o "Mandáselo a alguien que...").

La actuación sale de la puntuación: "..." hace una pausa antes de revelar, "¡!" da ímpetu (una o dos por video) y "¿?" abre la intriga.
Largo: 5 o 6 frases, 50 a 58 palabras en total. Eso da 15 a 17,5 s de voz y un video de 17 a 21 s. Si `total` pasa de 17,5 s, sacar palabras; no acelerar.
Los planos y `VO` en `mix.py` se fijan después, con `dur.json`.

En `CREDITS` de cada video: "Voz: Qwen3-TTS 0.6B Base (Qwen), licencia Apache-2.0. Voz sintética."
