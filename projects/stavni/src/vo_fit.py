"""ElevenLabs → рабочий голос: паузы внутри реплики длиннее .34 с ужать, края обрезать, время слов пересчитать. el/*.mp3 → ru/*.wav + ru/words.json"""
import json, os, subprocess, numpy as np
P = os.path.dirname(os.path.abspath(__file__)) + '/../assets/vo'; SR = 48000; W = json.load(open(f'{P}/el/words.json')); os.makedirs(f'{P}/ru', exist_ok=True); out = {}; MX = .34; Q = 1.10
for k, v in W.items():
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{P}/el/{k}.mp3', '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').copy()
    h = SR // 100; e = np.abs(x[:len(x) // h * h]).reshape(-1, h).max(1) > .018; keep = np.ones(len(e), bool); i = np.where(e)[0]; keep[:max(i[0] - 2, 0)] = False; keep[i[-1] + 8:] = False
    for a, b in zip(i[:-1], i[1:]):
        g = b - a - 1; m = int(MX * 100)
        if g > m: keep[a + 1 + m // 2:b - (m - m // 2)] = False
    m = np.repeat(keep, h); y = []; ed = np.where(np.diff(np.r_[0, m.astype(int), 0]))[0]
    for a, b in zip(ed[::2], ed[1::2]): s = x[a:b].copy(); n = min(240, len(s) // 2); s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n); y.append(s)
    y = np.concatenate(y); c = np.r_[0, np.cumsum(keep)] / 100; ws = v['words']; ws = [w for j, w in enumerate(ws) if not (k == 't4' and w['w'] in ('девять', 'пятнадцати.'))]; out[k] = [round(float(np.interp(w['s'], np.arange(len(c)) / 100, c)) / Q, 3) for w in ws]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={Q}', f'{P}/ru/{k}.wav'], input=y.astype('f4').tobytes(), check=True)
    print(k, round(len(x) / SR, 2), '→', round(len(y) / SR, 2), end='; ')
json.dump(out, open(f'{P}/ru/words.json', 'w'))
