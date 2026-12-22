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
PITCH = 0.96  # <1 = voz un poco mas grave y calida

def ensure_model():
    os.makedirs(MODEL_DIR, exist_ok=True)
    for local, remote in (("kokoro.onnx", "kokoro-v1.0.int8.onnx"), ("voices.bin", "voices-v1.0.bin")):
        p = os.path.join(MODEL_DIR, local)
        if not os.path.exists(p) or os.path.getsize(p) < 1e6:
            urllib.request.urlretrieve(BASE + remote, p)
    return os.path.join(MODEL_DIR, "kokoro.onnx"), os.path.join(MODEL_DIR, "voices.bin")

def trim(s, thr=0.012):
    idx = np.where(np.abs(s) > thr)[0]
    return s[idx[0]:idx[-1] + 1] if len(idx) else s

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
    voice, scenes, words_out = [], [], []
    cur = 0.25; voice.append(np.zeros(int(cur * SR), dtype=np.float32))
    for sc in g["scenes"]:
        say = sc.get("say", sc["text"])
        s, _ = k.create(say, voice=VOICE, speed=sc.get("speed", 1.0), lang="es")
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
    chain = (f"asetrate={int(SR*PITCH)},aresample={SR},atempo={1/PITCH:.4f},highpass=f=75,equalizer=f=170:t=q:w=1:g=3,"
             "equalizer=f=320:t=q:w=1.2:g=-1.5,equalizer=f=2800:t=q:w=1.2:g=1.5,equalizer=f=6500:t=q:w=1:g=-3.5,"
             "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,aecho=0.8:0.3:40:0.10,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=44100")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{tmp}/{name}-voz.wav", "-af", chain, f"{tmp}/{name}-voz2.wav"], check=True)
    # musica de fondo suave + whoosh en cada corte de escena
    sr = 44100; n = int(total * sr); bed = pad(total, sr)[:n] * 0.5
    for sc in scenes:
        i = int(max(sc["start"] - 0.12, 0) * sr); w = whoosh(int(0.42 * sr), rng); e = min(i + len(w), n); bed[i:e] += w[:e - i] * 0.35
    sf.write(f"{tmp}/{name}-bed.wav", bed.astype(np.float32), sr)
    os.makedirs(os.path.join(root, "public", "audio"), exist_ok=True)
    out = os.path.join(root, "public", "audio", f"{name}.mp3")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{tmp}/{name}-voz2.wav", "-i", f"{tmp}/{name}-bed.wav", "-filter_complex",
        "[1:a]highpass=f=60,lowpass=f=5500,volume=0.10[b];[0:a]volume=1.0[v];[v][b]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95",
        "-t", str(total), "-b:a", "160k", out], check=True)
    json.dump({"scenes": scenes, "words": words_out, "audio": f"audio/{name}.mp3", "total": total},
              open(os.path.join(root, "guiones", f"{name}.props.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("ok", name, "duracion", total, "s")

if __name__ == "__main__": main(sys.argv[1])
