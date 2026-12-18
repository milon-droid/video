# 2026-12-18 v39: подгонка чистого Qwen по рецепту v35 — тишина по краям ≤0,05 с, паузы внутри ≤0,08 с, темп ×1,2 → assets/vo/s2/<id>-fit.wav,
# длительности → src/s2/vo-dur.mjs.  python3 vo-fit39.py <папка raw> id1 id2 ...
import sys, json, re, subprocess, numpy as np, soundfile as sf
ROOT = '/home/user/video/projects/blackout'; src, ids = sys.argv[1], sys.argv[2:]
VD = ROOT + '/remotion/src/s2/vo-dur.mjs'; txt = open(VD).read(); m = re.search(r'VO_DUR = (\{.*?\})', txt, re.S); dur = json.loads(m.group(1))
for i in ids:
    a, sr = sf.read(f'{src}/{i}.wav'); a = a if a.ndim == 1 else a.mean(1); fr = int(sr * .01)
    db = np.array([20 * np.log10(np.sqrt(np.mean(a[k:k + fr] ** 2)) + 1e-9) for k in range(0, len(a), fr)]); voiced = db > db.max() - 42
    idx = np.where(voiced)[0]; s0, s1 = max(0, idx[0] - 5), min(len(db), idx[-1] + 6)  # края 0,05 с
    keep, run = [], 0
    for k in range(s0, s1):
        run = run + 1 if not voiced[k] else 0
        if run <= 8: keep.append(k)  # пауза внутри ≤ 0,08 с
    b = np.concatenate([a[k * fr:(k + 1) * fr] for k in keep]); tmp = f'/tmp/fit39-{i}.wav'; sf.write(tmp, b, sr)
    out = f'{ROOT}/assets/vo/s2/{i}-fit.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'atempo=1.2', '-ar', '48000', out], check=True)
    d = round(sf.info(out).duration, 2); print(i, round(len(a) / sr, 2), '→', d); dur[i] = d
open(VD, 'w').write(txt[:m.start(1)] + json.dumps(dur, ensure_ascii=False) + txt[m.end(1):])
