# Así nació - plantilla de video (Remotion)

Cada video se define con un JSON en `guiones/` (etapas con start/end en segundos, art, year, title, caption).

Render:

    cd proyecto && npm install
    npx remotion render src/index.jsx Invento ../videos/NNN-tema.mp4 --props=guiones/NNN-tema.json \
      --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome

Dibujos disponibles (campo `art`): draisine, velocipede, modern, both.
Cada invento nuevo necesita sus dibujos nuevos en `src/index.jsx`.
