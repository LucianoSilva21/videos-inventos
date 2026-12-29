#!/bin/sh
# sh voces/preparar.sh  — instala el generador de voz en ~/voces (unos 11 GB de disco). Se puede repetir sin problema.
set -e
D=${VOCES:-$HOME/voces}; mkdir -p "$D/modelo/speech_tokenizer" "$D/oido"
[ -x "$D/py/bin/python" ] || python3 -m venv "$D/py"
"$D/py/bin/pip" -q install torch==2.16.0 torchaudio==2.11.1 qwen-tts==0.1.1 sherpa-onnx==2.0.4 soundfile==0.14.0
B=https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base/resolve/5d83992436eae1d760afd27aff78a71d676296fc
for f in config.json generation_config.json merges.txt vocab.json preprocessor_config.json tokenizer_config.json \
  speech_tokenizer/config.json speech_tokenizer/preprocessor_config.json speech_tokenizer/model.safetensors model.safetensors; do
  [ -s "$D/modelo/$f" ] || { curl -sSfL --retry 4 -o "$D/modelo/$f.parte" "$B/$f"; mv "$D/modelo/$f.parte" "$D/modelo/$f"; }
done
G=https://github.com/k2-fsa/sherpa-onnx/releases/download
[ -s "$D/oido/small-tokens.txt" ] || curl -sSfL --retry 4 "$G/asr-models/sherpa-onnx-whisper-small.tar.bz2" | tar xj -C "$D/oido" --strip-components=1
[ -s "$D/oido/hablante.onnx" ] || { curl -sSfL --retry 4 -o "$D/oido/h.parte" "$G/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx"; mv "$D/oido/h.parte" "$D/oido/hablante.onnx"; }
echo "voces listas en $D"
