#!/usr/bin/env bash
# Sube a main los archivos de una carpeta, si cambiaron.  Uso: guardar.sh <carpeta> <mensaje>
set -euo pipefail

[ -d "$1" ] || exit 0
git add -- "$1"
git diff --cached --quiet && exit 0
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git commit -qm "$2"
for intento in 1 2 3; do
  git pull -q --rebase origin main
  git push -q origin HEAD:main && exit 0
  sleep $((intento * 3))
done
echo "No se pudo guardar $1 en main" >&2
exit 1
