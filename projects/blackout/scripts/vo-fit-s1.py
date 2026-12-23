# Новые реплики серии 1 → <id>-fit.wav РОВНО прежней длины (VO_DUR), громкость −17 LUFS: таймлайн серии не сдвигается. python3 scripts/vo-fit-s1.py <raw> id…
import sys, re, json, subprocess, numpy as np, soundfile as sf
R = '/home/user/video/projects/blackout'; raw = sys.argv[1]; D = json.loads(re.search(r'VO_DUR = (\{.*?\})', open(R + '/remotion/src/s1/vo-dur.mjs').read(), re.S).group(1))
for i in sys.argv[2:]:
    a, sr = sf.read(f'{raw}/{i}.wav'); a = a if a.ndim == 1 else a.mean(1); fr = int(sr * .01); db = np.array([20 * np.log10(np.sqrt(np.mean(a[k:k + fr] ** 2)) + 1e-9) for k in range(0, len(a), fr)]); v = db > db.max() - 50; ix = np.where(v)[0]
    keep, run = [], 0
    for k in range(max(0, ix[0] - 4), min(len(db), ix[-1] + 6)):
        run = run + 1 if not v[k] else 0
        if run <= 12: keep.append(k)
    b = np.concatenate([a[k * fr:(k + 1) * fr] for k in keep]); T = D[i]; sp = len(b) / sr / T; print(i, 'сырая', round(len(b) / sr, 2), 'нужно', T, 'темп', round(sp, 2), 'ВНИМАНИЕ темп' if not .85 < sp < 1.35 else '')
    sp = min(1.35, max(.93, sp)); out = f'{R}/assets/vo/s1/{i}-fit.wav'; sf.write('/tmp/_f.wav', b, sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_f.wav', '-af', f'atempo={sp:.4f},apad=whole_dur={T}', '-ar', '48000', '-ac', '1', '/tmp/_g.wav'], check=True)
    e = subprocess.run(['ffmpeg', '-hide_banner', '-stream_loop', '9', '-i', '/tmp/_g.wav', '-t', '5', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_g.wav', '-af', f'volume={-17 - I:.2f}dB,alimiter=limit=0.8:level=false', '-ar', '48000', out], check=True); print('  →', round(sf.info(out).duration, 2))
