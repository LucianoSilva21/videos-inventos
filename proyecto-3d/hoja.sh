#!/bin/sh
# hoja.sh <proyecto> <salida.jpg> t...
P=$1; O=$2; shift 2; cd ~/lemo-opuscar; export LEMO_ANGLE=swiftshader; D=$(mktemp -d)
node core/render/still.mjs $P "$@" --size 1080x1920 --q "pr=1" --out $D 2>&1 | grep -iE 'error|warn' | head -8
f=; for t in "$@"; do f="$f $D/t_$t.jpg"; done; .venv/bin/python core/render/sheet.py $O $f --cols 6 --w 330
