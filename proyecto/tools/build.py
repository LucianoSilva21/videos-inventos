#!/usr/bin/env python3
"""Genera voz + audio final + props de Remotion a partir de un guion v2.
Uso: python3 tools/build.py guiones/NNN-tema.json
Necesita: pip install kokoro-onnx soundfile numpy ; ffmpeg ; modelo Kokoro en ~/kokoro (se baja solo)."""
import json, os, re, subprocess, sys, urllib.request
import numpy as np, soundfile as sf

SR = 24000
MODEL_DIR = os.path.expanduser("~/kokoro")
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
VOICE = "em_alex"

def ensure_model():
    os.makedirs(MODEL_DIR, exist_ok=True)
    for local, remote in (("kokoro-fp32.onnx", "kokoro-v1.0.onnx"), ("voices.bin", "voices-v1.0.bin")):
        p = os.path.join(MODEL_DIR, local)
        if not os.path.exists(p) or os.path.getsize(p) < 1e6:
            urllib.request.urlretrieve(BASE + remote, p)
    return os.path.join(MODEL_DIR, "kokoro-fp32.onnx"), os.path.join(MODEL_DIR, "voices.bin")

def trim(s, thr=0.012):
    idx = np.where(np.abs(s) > thr)[0]
    s = s[idx[0]:idx[-1] + 1] if len(idx) else s
    f = int(0.012 * SR); r = np.linspace(0, 1, f, dtype=np.float32)
    s = s.copy(); s[:f] *= r; s[-f:] *= r[::-1]
    return s

def weights(words):
    out = []
    for w in words:
        n = len(re.sub(r"\W", "", w)) + 1
        if re.search(r"\d", w): n *= 3          # numeros: se dicen largos
        if re.search(r"[,;:]$", w): n += 2       # coma: respiro
        if re.search(r"[.?!]$", w): n += 3
        out.append(max(n, 2))
    return np.array(out, float)

def whoosh(n, rng):
    x = rng.normal(0, 1, n); env = np.sin(np.linspace(0, np.pi, n)) ** 2
    return x * env * 0.5

def pad(total, sr):
    t = np.arange(int(total * sr)) / sr
    chords = [(110.0, 130.81, 164.81), (87.31, 130.81, 174.61), (130.81, 164.81, 196.0), (98.0, 146.83, 196.0)]  # Am F C G
    y = np.zeros_like(t); seg = 6.0
    for i, ch in enumerate(chords * int(total / (seg * 4) + 2)):
        a, b = i * seg, (i + 1) * seg + 1.5
        m = (t >= a) & (t < b)
        if not m.any(): continue
        tt = t[m] - a; env = np.minimum(tt / 1.5, 1) * np.minimum((b - a - tt) / 1.5, 1)
        for f in ch:
            for h, g in ((1, 1), (2, .35), (3, .12)):
                y[m] += g * np.sin(2 * np.pi * f * h * t[m] + 0.3 * np.sin(2 * np.pi * 0.2 * t[m])) * env
    return y / max(np.abs(y).max(), 1e-6) * 0.5

def main(path):
    from kokoro_onnx import Kokoro
    g = json.load(open(path, encoding="utf-8"))
    name = os.path.splitext(os.path.basename(path))[0]
    root = os.path.dirname(os.path.dirname(os.path.abspath(path)))
    k = Kokoro(*ensure_model()); rng = np.random.default_rng(7)
    # estilo CONSTANTE: evita que el timbre cambie segun el largo de cada frase
    _rows = k.voices[VOICE][:, 0, :]
    VSTYLE = np.tile(_rows[50:130].mean(0, keepdims=True)[None], (510, 1, 1)).astype(np.float32)
    voice, scenes, words_out = [], [], []
    cur = 0.25; voice.append(np.zeros(int(cur * SR), dtype=np.float32))
    for sc in g["scenes"]:
        say = sc.get("say", sc["text"])
        s, _ = k.create(say, voice=VSTYLE, speed=1.0, lang="es")
        s = trim(s.astype(np.float32)); dur = len(s) / SR; pause = sc.get("pause", 0.4)
        start = cur
        ws = sc["text"].split(); wt = weights(ws); bounds = np.concatenate([[0], np.cumsum(wt) / wt.sum()]) * dur
        emph = {e.lower().strip(".,?!¿¡") for e in sc.get("emph", [])}
        for i, w in enumerate(ws):
            words_out.append({"w": w, "start": round(start + bounds[i], 3), "end": round(start + bounds[i + 1], 3),
                              "emph": w.lower().strip(".,?!¿¡") in emph})
        voice.append(s); voice.append(np.zeros(int(pause * SR), dtype=np.float32))
        cur = start + dur + pause
        scenes.append({"start": round(start - 0.0, 3), "end": round(cur, 3), "art": sc["art"], "tag": sc.get("tag", "")})
    scenes[0]["start"] = 0.0
    total = round(cur + 1.5, 3)
    v = np.concatenate(voice); v = np.concatenate([v, np.zeros(int(1.5 * SR), dtype=np.float32)])
    tmp = os.path.join(root, "out"); os.makedirs(tmp, exist_ok=True)
    sf.write(f"{tmp}/{name}-voz.wav", v, SR)
    # voz: calida (graves +, agudos suaves), comprimida, sala muy leve
    # prioridad: cero estatica. Se acepta una voz algo mas plana: corte de agudos fuerte, de-esser doble y compuerta.
    chain = ("deesser=i=0.8:m=0.7:f=0.45,deesser=i=0.6:m=0.5:f=0.6,highpass=f=85,equalizer=f=160:t=q:w=1:g=-1,"
             "lowpass=f=5400,lowpass=f=5400,lowpass=f=5400,lowpass=f=5400,"
             "agate=threshold=0.014:ratio=5:attack=3:release=60:range=0.06:detection=rms,"
             "acompressor=threshold=-21dB:ratio=2.2:attack=10:release=150:makeup=2,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=44100")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{tmp}/{name}-voz.wav", "-af", chain, f"{tmp}/{name}-voz2.wav"], check=True)
    os.makedirs(os.path.join(root, "public", "audio"), exist_ok=True)
    out = os.path.join(root, "public", "audio", f"{name}.mp3")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{tmp}/{name}-voz2.wav", "-t", str(total), "-b:a", "192k", out], check=True)
    json.dump({"scenes": scenes, "words": words_out, "audio": f"audio/{name}.mp3", "total": total},
              open(os.path.join(root, "guiones", f"{name}.props.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("ok", name, "duracion", total, "s")

if __name__ == "__main__": main(sys.argv[1])
