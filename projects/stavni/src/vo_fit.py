"""ElevenLabs → рабочий голос: паузы внутри реплики длиннее .34 с ужать, края обрезать, время слов пересчитать. el/*.mp3 → ru/*.wav + ru/words.json"""
import json, os, subprocess, numpy as np
P = os.path.dirname(os.path.abspath(__file__)) + '/../assets/vo'; SR = 48000; W = json.load(open(f'{P}/el/words.json')); os.makedirs(f'{P}/ru', exist_ok=True); out = {}; MX = .34; Q = 1.21
for k, v in W.items():
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{P}/el/{k}.mp3', '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').copy()
    h = SR // 100; e = np.abs(x[:len(x) // h * h]).reshape(-1, h).max(1) > .018; keep = np.ones(len(e), bool); i = np.where(e)[0]; keep[:max(i[0] - 2, 0)] = False; keep[i[-1] + 8:] = False
    for a, b in zip(i[:-1], i[1:]):
        g = b - a - 1; m = int((.16 if k == 'm0' else MX) * 100)
        if g > m: keep[a + 1 + m // 2:b - (m - m // 2)] = False
    m = np.repeat(keep, h); y = []; ed = np.where(np.diff(np.r_[0, m.astype(int), 0]))[0]
    for a, b in zip(ed[::2], ed[1::2]): s = x[a:b].copy(); n = min(240, len(s) // 2); s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n); y.append(s)
    y = np.concatenate(y); c = np.r_[0, np.cumsum(keep)] / 100; ws = v['words']; ws = [w for j, w in enumerate(ws) if not (k == 't4' and w['w'] in ('девять', 'пятнадцати.'))]; out[k] = [round(float(np.interp(w['s'], np.arange(len(c)) / 100, c)) / Q, 3) for w in ws]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={Q}', f'{P}/ru/{k}.wav'], input=y.astype('f4').tobytes(), check=True)
    print(k, round(len(x) / SR, 2), '→', round(len(y) / SR, 2), end='; ')

# v3: куски готовых реплик и настоящие слова Ноя и Элли (русский звук сцены)
def cut(src, dst, a, b, ws):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', src, '-ac', '1', '-ar', str(SR), '-af', f'afade=t=in:d=0.03,afade=t=out:st={b - a - .06:.3f}:d=0.06', f'{P}/ru/{dst}.wav'], check=True); out[dst] = [round(w - a, 3) for w in ws]
o2, o3 = out['o2'], out['o3']; cut(f'{P}/ru/o2.wav', 'o2x', 0, o2[4] - .10, o2[:4]); cut(f'{P}/ru/o3.wav', 'o3x', o3[3] - .06, 99, o3[3:]) if 0 else cut(f'{P}/ru/o3.wav', 'o3x', o3[3] - .06, o3[-1] + .62, o3[3:])
s1 = out['s1']; os.replace(f'{P}/ru/s1.wav', f'{P}/ru/s1_.wav'); cut(f'{P}/ru/s1_.wav', 's1', s1[2] - .05, s1[-1] + .55, s1[2:])
F = f'{P}/../ref/klipy/yt_a.wav'
cut(F, 'fs1', 38.2, 45.75, [38.4, 39.1, 39.3, 39.6, 40.4, 40.7, 42.1, 42.5, 43.0, 43.2, 43.5, 43.6, 44.0, 44.2, 44.5, 44.9]); cut(F, 'fs2', 48.05, 51.55, [48.2, 48.5, 49.0, 49.4, 49.6, 49.9, 50.8]); cut(F, 'fs3', 57.85, 61.0, [58.0, 58.5, 58.7, 60.2])
json.dump(out, open(f'{P}/ru/words.json', 'w'))
