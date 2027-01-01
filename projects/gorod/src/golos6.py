"""Чистая нарезка голоса v6 (правило 30.12: внутри предложения пауз нет, между предложениями ≈0,2 с): python3 golos6.py <папка дублей> <темп> id=файл.wav|id=a.wav+b.wav …
Пишет ../assets/vo/ru/<id>.wav и время слов words.json (faster_whisper). Пауза между словами одного предложения → .05 с, у запятой → .09, конец предложения → KON."""
import sys, os, re, json, subprocess, difflib, numpy as np
from faster_whisper import WhisperModel
from golos import load, SR
from lines import L
D, T = sys.argv[1], float(sys.argv[2]); O = os.path.dirname(os.path.abspath(__file__)) + '/../assets/vo/ru/'; KON = float(os.environ.get('KON', .26)); TX = {i: s for i, s, _ in L}; M = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('TH', 4)))
nz = lambda w: re.sub(r'\W', '', w.lower().replace('ё', 'е'))
def slova(x, ws):
    r = [slova_(x, ws, 1)]; r[0][2] > .93 or r.append(slova_(x, ws, 0)); return max(r, key=lambda q: q[2])
def slova_(x, ws, pr):                                                      # начало и конец каждого слова текста
    q = [w for g in M.transcribe(x[::3].copy() if 0 else np.interp(np.arange(0, len(x), 3), np.arange(len(x)), np.convolve(x, np.ones(3) / 3, 'same')).astype('f4'), language='ru', word_timestamps=True, beam_size=2, initial_prompt=' '.join(ws) if pr else None)[0] for w in g.words]
    A = [nz(w) for w in ws]; Bq = [nz(w.word) for w in q]; st = [None] * len(ws); en = [None] * len(ws)
    for tag, a, b, c, d in difflib.SequenceMatcher(None, A, Bq, False).get_opcodes():
        for k in range(a, b):
            if d > c: z = c + (k - a) * (d - c) // max(1, b - a); st[k] = q[min(d - 1, z)].start; en[k] = q[min(d - 1, max(z, c + (k + 1 - a) * (d - c) // max(1, b - a) - 1))].end
    return st, en, difflib.SequenceMatcher(None, ''.join(A), ''.join(Bq)).ratio(), ' '.join(w.word.strip() for w in q)
def tishina(x):                                                        # куски тишины внутри записи (с)
    q = SR // 200; e = np.sqrt((x[:len(x) // q * q].reshape(-1, q) ** 2).mean(1)); e = np.convolve(e, np.ones(3) / 3, 'same'); th = np.percentile(e, 95) * 10 ** (-38 / 20); on = np.where(e > th)[0]; return on[0] * q, (on[-1] + 1) * q, [(i * q, j * q) for i, j in zip(on[:-1], on[1:]) if (j - i) * q > .06 * SR]
W = json.load(open(O + 'words.json')) if os.path.exists(O + 'words.json') else {}; tot = 0
for z in sys.argv[3:]:
    k, f = z.split('='); parts = [load(f'{D}/{p}') for p in f.split('+')]; cut = []
    for p in parts: a, b, _ = tishina(p); cut.append(p[max(0, a - int(.05 * SR)):b + int(.12 * SR)])
    x = np.concatenate(sum([[c, np.zeros(int(.12 * SR), 'f4')] for c in cut], [])) if len(cut) > 1 else cut[0]; ws = TX[k].split(); st, en, r, sl = slova(x, ws); a, b, gaps = tishina(x)
    kon = [en[i] for i, w in enumerate(ws) if en[i] and re.search(r'[.!?]$', w) and i < len(ws) - 1]; zap = [en[i] for i, w in enumerate(ws) if en[i] and re.search(r'[,:]$', w)]
    y = x.copy(); keep = []; pos = max(0, a - int(.05 * SR)); mp = []; out = np.zeros(0, 'f4'); m = int(.012 * SR); lst = []
    def dob(s):
        global out
        if len(out) > m and len(s) > m: q = np.linspace(0, 1, m); out = np.concatenate([out[:-m], out[-m:] * (1 - q) + s[:m] * q, s[m:]])
        else: out = np.concatenate([out, s])
    for i, j in gaps:
        c = (i + j) / 2 / SR; near = lambda Q: any(i / SR - .28 < e < j / SR + .28 for e in Q); need = KON if near(kon) and (j - i) / SR > .10 else .10 if near(zap) else .055; need *= T; g = int(need * SR)
        if j - i <= g: 
            if not (near(kon) and (j - i) / SR > .10): continue
            h = (i + j) // 2; mp.append((pos, h, len(out))); dob(x[pos:h]); out = np.concatenate([out, np.zeros(g - (j - i), 'f4')]); pos = h; lst.append(('+', round(float(j - i) / SR, 2), round(need, 2))); continue
        mp.append((pos, i + g // 2, len(out))); dob(x[pos:i + g // 2]); pos = j - (g - g // 2); lst.append(('-', round(float(j - i) / SR, 2), round(need, 2)))
    mp.append((pos, len(x), len(out))); dob(x[pos:min(len(x), b + int(.12 * SR))])
    n1, n2 = int(.012 * SR), int(.07 * SR); out[:n1] *= np.linspace(0, 1, n1); out[-n2:] *= np.linspace(1, 0, n2)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={T}', '-ac', '2', f'{O}{k}.wav'], input=out.astype('f4').tobytes(), check=True)
    def nov(t):
        t = t * SR
        for p, q, o in mp:
            if t <= q: return max(0, o + max(t - p, 0)) / SR / T
        return len(out) / SR / T
    S_ = [nov(s) if s is not None else None for s in st]; S_[0] = 0.
    for i in range(1, len(S_)):
        if S_[i] is None or S_[i] <= S_[i - 1]: nx = next((v for v in S_[i + 1:] if v and v > S_[i - 1]), S_[i - 1] + .3); S_[i] = S_[i - 1] + min(.3, (nx - S_[i - 1]) / 2)
    W[k] = [round(float(v), 2) for v in S_]; d = len(out) / SR / T; tot += d; print(k, round(d, 2), round(r, 2), '' if r > .93 else 'СЛЫШНО: ' + sl, lst, flush=True)
json.dump(W, open(O + 'words.json', 'w')); print('речь', round(tot, 1))
