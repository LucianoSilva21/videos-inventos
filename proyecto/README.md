# Así nació - plantilla de video (Remotion + voz Kokoro)

## Formato v2 (voz limpia con de-esser, subtitulos por palabra y camara; sin musica ni efectos sinteticos)
1. Escribir `guiones/NNN-tema.json` (ver `001-bicicleta.v2.json`): lista de `scenes` con
   `text` (lo que se lee en pantalla), `say` (opcional, como se dice: numeros en palabras), `art`, `tag` (opcional),
   `speed`, `pause`, `emph` (palabras en ambar).
2. `pip install --break-system-packages kokoro-onnx soundfile numpy`
3. `python3 tools/build.py guiones/NNN-tema.json`  -> genera `public/audio/NNN-tema.mp3` y `guiones/NNN-tema.props.json`
   (la primera vez baja el modelo de voz desde GitHub, ~400 MB).
4. `npm install` y render:
   `npx remotion render src/index.jsx Invento2 ../videos/NNN-tema.mp4 --props=guiones/NNN-tema.props.json --browser-executable=<chromium>`

Dibujos (`art`): draisine, velocipede, modern, both (en `src/art.jsx`). Cada invento nuevo necesita dibujos nuevos ahi.
