"""Voz de los videos: lines.json -> voz/<id>.wav + voz/dur.json + voz/control.json
Uso: ~/voces/py/bin/python voces/voz.py <proy>/lines.json <proy>/voz [--voz mujer|hombre]
     ... --solo-control   (vuelve a medir los audios que ya existen)
Cada frase se genera con la voz fija de voces/ref/ y se controla: tiene que entenderse y sonar a esa voz.
Si una falla se repite con otra semilla. Termina con código 1 si alguna sigue mal: ese audio no se publica."""
import argparse, difflib, json, os, re, subprocess, sys, time, unicodedata
import numpy as np, soundfile as sf

AQUI = os.path.dirname(os.path.abspath(__file__)); BASE = os.environ.get('VOCES', os.path.expanduser('~/voces'))
REF = "Las primeras heladeras escondían algo mortal... Ya vas a ver qué. Antes, el frío venía en carro: ¡barras de hielo, por kilo!"
TEXTO_MIN, PARECIDO_MIN, TONO_MAX, INTENTOS = .93, .55, 5.5, 5   # TONO_MAX: semitonos de distancia con la voz de referencia

RITMO = {'mujer': 1.0, 'hombre': 1.06}   # el hombre habla más lento de fábrica: así las dos voces van al mismo ritmo

UNI = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split()
DEC = 'x x x treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split()
CEN = 'x ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split()
def numero(n):
    if n < 30: return UNI[n]
    if n < 100: return DEC[n // 10] + (' y ' + UNI[n % 10] if n % 10 else '')
    if n == 100: return 'cien'
    if n < 1000: return CEN[n // 100] + (' ' + numero(n % 100) if n % 100 else '')
    if n < 1000000: return ('' if n < 2000 else numero(n // 1000) + ' ') + 'mil' + (' ' + numero(n % 1000) if n % 1000 else '')
    return str(n)
def limpio(t):
    t = t.replace('%', ' por ciento')
    t = re.sub(r'(?<=\d)[. ](?=\d{3}\b)', '', t); t = re.sub(r'\d+', lambda m: numero(int(m[0])), t)
    t = ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if not unicodedata.combining(c))
    return re.sub(r'[^a-z]', '', re.sub(r'\bun\b|\buna\b', 'uno', t))

def tono(x, sr):
    """Altura mediana de la voz en Hz, por autocorrelación."""
    n = int(.05 * sr); a, b = int(sr / 400), int(sr / 70); v = []; techo = np.sqrt((x ** 2).mean())
    for i in range(0, len(x) - n, int(.015 * sr)):
        y = x[i:i + n] - x[i:i + n].mean()
        if np.sqrt((y ** 2).mean()) < .5 * techo: continue
        r = np.fft.irfft(abs(np.fft.rfft(y, 2 * n)) ** 2)[:n] / np.linspace(1, .05, n); r /= r[0] + 1e-9; z = r[a:b]; m = z.max()
        if m < .55: continue
        k = next(j for j in range(1, len(z) - 1) if z[j] >= .88 * m and z[j] >= z[j - 1] and z[j] >= z[j + 1]) if (z[1:-1] >= .88 * m).any() and ((z[1:-1] >= .88 * m) & (z[1:-1] >= z[:-2]) & (z[1:-1] >= z[2:])).any() else int(z.argmax())
        v.append(sr / (a + k))
    return float(np.median(v)) if v else 0.

class Oido:
    def __init__(s):
        import sherpa_onnx as so
        d = f'{BASE}/oido/'
        s.asr = so.OfflineRecognizer.from_whisper(encoder=d + 'small-encoder.int8.onnx', decoder=d + 'small-decoder.int8.onnx', tokens=d + 'small-tokens.txt', language='es', num_threads=4)
        s.emb = so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=d + 'hablante.onnx', num_threads=4))
        w = {v: sf.read(f'{AQUI}/ref/{v}.wav', dtype='float32') for v in ('mujer', 'hombre')}
        s.refs = {v: s.huella(*a) for v, a in w.items()}; s.tonos = {v: tono(*a) for v, a in w.items()}
    def huella(s, x, sr):
        t = s.emb.create_stream(); t.accept_waveform(sr, x); t.input_finished(); e = np.array(s.emb.compute(t)); return e / np.linalg.norm(e)
    def medir(s, x, sr, texto, voz):
        t = s.asr.create_stream(); t.accept_waveform(sr, np.concatenate([x, np.zeros(sr // 2, 'float32')])); s.asr.decode_stream(t); oyo = t.result.text.strip()
        h = s.huella(x, sr); p = {v: float(h @ r) for v, r in s.refs.items()}; otra = 'hombre' if voz == 'mujer' else 'mujer'
        tx = difflib.SequenceMatcher(None, limpio(texto), limpio(oyo), autojunk=False).ratio()
        fin = limpio(texto)[-5:] == limpio(oyo)[-5:]; hz = tono(x, sr); st = 12 * np.log2(hz / s.tonos[voz]) if hz else 99.
        nota = tx + p[voz] + .3 * fin - .05 * max(0, abs(st) - 3)   # para quedarse con el mejor intento
        return dict(ok=bool(tx >= TEXTO_MIN and fin and p[voz] >= PARECIDO_MIN and p[voz] > p[otra] and abs(st) <= TONO_MAX),
                    texto=round(tx, 2), final=bool(fin), parecido=round(p[voz], 2), otra=round(p[otra], 2), tono=round(st, 1), nota=round(nota, 2), oyo=oyo)

def recortar(x, sr):
    """Saca el silencio de las puntas y acorta las pausas internas a 0,38 s como mucho."""
    h = int(.01 * sr); n = len(x) // h; e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); q = e < .02 * np.percentile(e, 95)
    on = np.where(~q)[0]; ini, fin = max(0, on[0] - 2), min(n, on[-1] + 7); keep = []; i = ini
    while i < fin:
        j = i
        while j < fin and q[j] == q[i]: j += 1
        keep += list(range(i, i + 19)) + list(range(j - 19, j)) if q[i] and j - i > 38 else list(range(i, j)); i = j
    y = []; ant = None; r = np.linspace(0, 1, h, dtype='float32')
    for k in keep:
        b = x[k * h:(k + 1) * h].copy()
        if ant is not None and k != ant + 1: b *= r; y[-1] = y[-1] * r[::-1]
        y.append(b); ant = k
    y[0] = y[0] * r; y[-1] = y[-1] * r[::-1]; return np.concatenate(y)

def tempo(x, sr, t):
    if t == 1: return x
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'atempo={t}', '-f', 'f32le', '-'], input=x.astype('float32').tobytes(), stdout=subprocess.PIPE, check=True)
    return np.frombuffer(r.stdout, 'float32').copy()

def main():
    a = argparse.ArgumentParser(); a.add_argument('lines'); a.add_argument('salida'); a.add_argument('--voz', choices=['mujer', 'hombre']); a.add_argument('--solo-control', action='store_true'); a = a.parse_args()
    L = json.load(open(a.lines)); os.makedirs(a.salida, exist_ok=True); m = None; dur, ctl = {}, {}
    for l in L:
        l['voice'] = a.voz or l.get('voice')
        if l['voice'] not in ('mujer', 'hombre'): sys.exit(f"{l['id']}: voice tiene que ser mujer u hombre, no {l['voice']}")
    oido = Oido()
    if not a.solo_control:
        import torch
        from qwen_tts import Qwen3TTSModel
        torch.set_num_threads(4); m = Qwen3TTSModel.from_pretrained(f'{BASE}/modelo', device_map='cpu', dtype=torch.bfloat16, attn_implementation='sdpa')
        guia = {v: m.create_voice_clone_prompt(ref_audio=f'{AQUI}/ref/{v}.wav', ref_text=REF) for v in {l['voice'] for l in L}}
    for n, l in enumerate(L):
        f = f"{a.salida}/{l['id']}.wav"; mejor = None; t0 = time.time()
        for k in range(1 if a.solo_control else INTENTOS):
            if a.solo_control: x, sr = sf.read(f, dtype='float32')
            else:
                torch.manual_seed(100 * n + k)
                w, sr = m.generate_voice_clone(text=l['text'], language='Spanish', voice_clone_prompt=guia[l['voice']], max_new_tokens=60 + 2 * len(l['text']))
                x = tempo(recortar(w[0].astype('float32'), sr), sr, round(RITMO[l['voice']] * l.get('speed', 1.0), 3)); x *= .08 / np.sqrt((x ** 2).mean()); x *= min(1, .97 / abs(x).max())
            c = oido.medir(x, sr, l['text'], l['voice']); c['intento'] = k + 1
            if mejor is None or (c['ok'], c['nota']) > (mejor[0]['ok'], mejor[0]['nota']): mejor = (c, x)
            if c['ok']: break
        c, x = mejor; dur[l['id']] = round(len(x) / sr, 3); ctl[l['id']] = c
        if not a.solo_control: sf.write(f, x, sr, subtype='PCM_16')
        print(l['id'], 'BIEN' if c['ok'] else 'FALLA', f"{dur[l['id']]:.2f} s", f"texto {c['texto']} final {'si' if c['final'] else 'NO'} parecido {c['parecido']} (otra {c['otra']}) tono {c['tono']:+} intento {c['intento']}, {time.time() - t0:.0f} s |", c['oyo'], flush=True)
    json.dump(dur, open(f'{a.salida}/dur.json', 'w'), indent=1); json.dump(ctl, open(f'{a.salida}/control.json', 'w'), indent=1, ensure_ascii=False)
    malas = [i for i, c in ctl.items() if not c['ok']]; print(f'total {sum(dur.values()):.1f} s de voz |', 'FALLAN ' + ' '.join(malas) if malas else 'todo bien'); sys.exit(bool(malas))
if __name__ == '__main__': main()
