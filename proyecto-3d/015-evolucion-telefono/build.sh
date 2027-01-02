#!/bin/sh
# sh build.sh <salida.mp4>  — rehace el reel. LIB = biblioteca Lemo-Opuscar (setup.sh deps voice)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}; PY="$LIB/.venv/bin/python"; OUT=${1:-$HERE/out/final.mp4}
case "$(ffmpeg -version | sed -n '1s/^ffmpeg version n\{0,1\}\([0-9]*\).*/\1/p')" in [1-6]) mkdir -p "$HERE/out/bin"; ln -sf "$("$PY" -c 'import glob,os,imageio_ffmpeg as i;print(glob.glob(os.path.dirname(i.__file__)+"/binaries/ffmpeg-*")[0])')" "$HERE/out/bin/ffmpeg"; PATH="$HERE/out/bin:$PATH"; export PATH;; esac
cd "$LIB"; mkdir -p "$HERE/out"
# voces "mujer" y "hombre": voces/voz.py, que además las controla (si una falla, corta acá). ef_dora: Kokoro.
if [ ! -f "$HERE/voz/dur.json" ] || grep -q '"ok": false' "$HERE/voz/control.json" 2>/dev/null; then
  if grep -qE '"voice": *"(mujer|hombre)"' "$HERE/lines.json"; then "${VOCES:-$HOME/voces}/py/bin/python" "$HERE/../../voces/voz.py" "$HERE/lines.json" "$HERE/voz"
  else "$PY" core/tts/tts.py "$HERE/lines.json" "$HERE/voz"; fi
fi
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
[ -n "$SOLO_AUDIO" ] || node core/render/video.mjs "$HERE" --fps 24 --workers 2 --size 1080x1920 --out "$HERE/out/video.mp4"
LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$OUT" 24 0
