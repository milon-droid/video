# Новые реплики, начитанные Qwen → <id>-fit.wav тем же рецептом, что вся серия 2 (края ≤0,05 с, паузы ≤0,08 с, ×1,2, −20 LUFS) + длительность в vo-dur.mjs
#   python3 projects/blackout/scripts/vo-fit-new.py <папка raw> id … | id:N — N самых длинных пауз реплики сделать ровно 0,5 с (автор просил паузу) | id@имя — взять файл <имя>.wav
#   T=1 id … — мысль «про себя»: срез низа и лёгкое эхо, на 2 дБ тише
import sys, os, re, json, subprocess, numpy as np, soundfile as sf
R = '/home/user/video/projects/blackout'; raw = sys.argv[1]; VD = R + '/remotion/src/s2/vo-dur.mjs'; txt = open(VD).read(); m = re.search(r'VO_DUR = (\{.*?\})', txt, re.S); dur = json.loads(m.group(1))
def lufs(f):  # короткие реплики (<0,4 с) ebur128 не меряет — повторяем звук до 3 с
    e = subprocess.run(['ffmpeg', '-hide_banner', '-stream_loop', '9', '-i', f, '-t', '4', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
for i in sys.argv[2:]:
    i, _, src = i.partition('@'); src, _, np_ = (src or i).partition(':'); i = i.split(':')[0]; np_ = int(np_ or 0)
    a, sr = sf.read(f'{raw}/{src}.wav'); a = a if a.ndim == 1 else a.mean(1); fr = int(sr * .01)
    db = np.array([20 * np.log10(np.sqrt(np.mean(a[k:k + fr] ** 2)) + 1e-9) for k in range(0, len(a), fr)]); v = db > db.max() - 42; ix = np.where(v)[0]; keep, run = [], 0
    gaps = sorted(((b - a_, a_ + 1, b) for a_, b in zip(ix, ix[1:]) if b - a_ > 1), reverse=True)[:np_]; hold = {g[1]: g for g in gaps}  # длинные паузы
    for k in range(max(0, ix[0] - 5), min(len(db), ix[-1] + 6)):
        if k in hold: keep += [-1] * 52  # 0,6 с до ускорения ×1,2 = 0,5 с (ещё 0,07 с даёт обычный хвост)
        run = run + 1 if not v[k] else 0
        if run <= 8: keep.append(k)
    out = f'{R}/assets/vo/s2/{i}-fit.wav'; tmp = out + '.n.wav'; sf.write(tmp, np.concatenate([a[k * fr:(k + 1) * fr] if k >= 0 else np.zeros(fr) for k in keep]), sr)
    t2 = out + '.m.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'atempo=1.2' + (',highpass=f=180,aecho=0.8:0.5:60|120:0.25|0.15' if os.environ.get('T') else ''), '-ar', '48000', '-ac', '1', t2], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t2, '-af', f'volume={-20 - lufs(t2) - (2 if os.environ.get("T") else 0):.2f}dB,alimiter=limit=0.89:level=false', '-ar', '48000', out], check=True); os.remove(tmp); os.remove(t2)
    dur[i] = round(sf.info(out).duration, 2); print(i, dur[i], round(lufs(out), 1))
open(VD, 'w').write(txt[:m.start(1)] + json.dumps(dur, ensure_ascii=False) + txt[m.end(1):])
