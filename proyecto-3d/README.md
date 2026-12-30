# Videos 3D (estilo Lemo-Opuscar, Color-Coded Mechanism)
Formato principal desde el 2026-12-28. Probado en la nube: el render de 19 s tarda ~2,5 minutos. Ejemplos completos: `heladera/` (EL MODELO A SEGUIR: el motor está separado en `base.js` y `film.js` tiene solo lo propio del tema), `avion/` y `ascensor/`.

## Preparar
```
git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar /tmp/lemo
sh /tmp/lemo/plugin/skills/lemo-opuscar/scripts/setup.sh deps voice      # deja la biblioteca en ~/lemo-opuscar (~400 MB)
cd ~/lemo-opuscar && uv pip install -q --python .venv/bin/python imageio-ffmpeg && sh tools/fetch.sh instruments vsco2ce && sh tools/fetch.sh instruments vcsl
```
Chromium ya está en el entorno. `LEMO_ANGLE=swiftshader` es obligatorio (sin GPU). El aviso "missing ffmpeg7+" lo resuelve `build.sh`.
Leer `~/lemo-opuscar/styles/precise-mechanism/STYLE.md` antes de dibujar.

## Hacer un video nuevo
1. `cp -r heladera NNN-tema`, borrar `voz/` y escribir `lines.json` (`"voice": "mujer"` u `"hombre"`, ver `voces/README.md`, con su guion con suspenso; 5 o 6 frases, 15 a 17,5 s de voz en total; el video dura 17 a 21 s). Nombres extranjeros escritos como suenan ("Rait", "Dumón"); en pantalla, bien escritos.
2. Voz: `~/voces/py/bin/python voces/voz.py <proy>/lines.json <proy>/voz` (antes, una vez, `sh voces/preparar.sh`). Tiene que terminar en "todo bien". Plan B, si no se puede instalar: voz ef_dora con `cd ~/lemo-opuscar && .venv/bin/python core/tts/tts.py <proy>/lines.json <proy>/voz`. `dur.json` da las duraciones: con eso se fijan los planos.
3. `film.js`: reemplazar el modelo, los planos (`SHOTS`), la cámara, los textos (`SUBS`, `overlay`) y los eventos (`EV`). No tocar `base.js`: trae `add`, `box`, `cyl`, `sph`, `rod` (barra entre dos puntos), `pipe` (caño con recorrido), `man` (maniquí con `pose`), `setCam(azimut, elevación, distancia, x, y, z, corrimiento x, corrimiento y)`, `front` (teñido), `shake`, `run`, y corta el dibujo en y=1292 para dejar limpios los subtítulos. Medidas reales en metros. A una distancia d entran unos 780 px entre título y subtítulo: d = 4516 * alto_en_metros / 780.
4. Cuadros de prueba: `sh hoja.sh <proy> /tmp/h.jpg 0 0.6 1.2 ...` y MIRARLOS con Read. Repetir hasta que cada plano se entienda sin leer.
5. `mix.py`: ajustar `DUR`, `VO` (inicio de cada frase), la música a los planos y los efectos a los eventos.
6. Controles: `node control.mjs ~/lemo-opuscar <proy> 0 1` tiene que dar 0 fallas (texto dentro del área segura y subtítulos sobre fondo limpio).
7. `sh build.sh <salida.mp4>`: rehace voz si falta, sonido, render y mezcla final (-14 LUFS).

## Reglas de imagen
- Fondo de color oscuro y liso, piezas claras: resalta más que el fondo crema del ascensor. Cambiar el color de fondo según el tema (también en `index.html`).
- Color = función: amarillo la energía, verde lo que transmite, violeta lo que controla, rojo la pieza protagonista. Lo demás, neutro.
- Un personaje maniquí en peligro o en acción en el primer segundo. El movimiento arranca antes de 0,3 s.
- Cambiar el estado de algo cuando la voz lo nombra (en la heladera, las gotas se vuelven verdes al decir "tóxico").
- La escena del gancho dura al menos 2,5 s: en ese tramo cambia la acción, no el plano. Después, un cambio de plano o de acción cada 2 s. Al menos un plano cercano de la pieza clave funcionando de verdad.
- Títulos arriba (y 250 a 470), dibujo entre 480 y 1285, subtítulos en 1345. Nada importante a menos de 150 px de los costados.
- El cierre alterna "elegir entre dos" y "Mandáselo a alguien que...", dicho por la voz y escrito en pantalla.
- Los últimos 0,5 s vuelven al primer cuadro (bucle).
- Sin caras de personas reales, marcas ni logos.
- `FACTS.md` con las fuentes y qué se simplificó; `CREDITS` con las licencias.
