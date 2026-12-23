# с.3: vo/s3-raw/*.wav → assets/vo/s3/<id>-fit.wav (края 0,05 с, паузы ≤ 0,28 с, темп, −17 LUFS), длительности и огибающие губ.
# python3 scripts/vo-fit3.py — берёт всё, что уже синтезировано
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..'); RAW, OUT = R + '/vo/s3-raw/', R + '/assets/vo/s3/'; os.makedirs(OUT, exist_ok=True)
role = {l['id']: l['role'] for l in json.load(open(R + '/vo/s3.json'))['lines']}
SP = {'nar': 1.12, 'beka': 1.12, 'dias': 1.1, 'alik': 1.1, 'alish': 1.12, 'kidc': 1.0, 'cred1': 1.0, 'cred2': 1.05}; ONE = {'b1': 1.18, 'aj': 1.14, 'b2': 1.16, 'e3': 1.15, 'n6': 1.15}
def vad(a, sr):
    fr = int(sr * .01); db = np.array([20 * np.log10(np.sqrt(np.mean(a[k:k + fr] ** 2)) + 1e-9) for k in range(0, len(a), fr)]); return fr, db > db.max() - 40
def fit(k, a, sr, sp):
    fr, v = vad(a, sr); ix = np.where(v)[0]; keep, run = [], 0
    for i in range(max(0, ix[0] - 5), min(len(v), ix[-1] + 7)):
        run = 0 if v[i] else run + 1
        if run <= 28: keep.append(i)
    b = np.concatenate([a[i * fr:(i + 1) * fr] for i in keep]); t = OUT + k + '-t.wav'; o = OUT + k + '-fit.wav'; sf.write(t, b, sr)
    ff = lambda *x: subprocess.run(['ffmpeg', '-v', 'error', '-y', *x], check=True); ff('-i', t, '-af', f'atempo={sp},highpass=f=70,deesser=i=0.4,aresample=48000', '-ac', '1', o)
    # громкость по голосовым кускам: −17 LUFS (короткие реплики ebur128 не меряет — берём средний уровень речи)
    x, s = sf.read(o); f2, w = vad(x, s); m = np.repeat(w, f2)[:len(x)]; g = 10 ** (-17.5 / 20) / np.sqrt(np.mean(x[:len(m)][m] ** 2)); x = np.tanh(x * g / .8) * .8; sf.write(o, x, s); os.remove(t); return round(len(x) / s, 2)
D = {}
for k, r in role.items():
    p = RAW + k + '.wav'
    if not os.path.exists(p): continue
    a, sr = sf.read(p); a = a if a.ndim == 1 else a.mean(1); sp = ONE.get(k, SP[r])
    if k in ('c123', 'c678'):  # счёт: три слова → три файла, по самым длинным паузам
        fr, v = vad(a, sr); ix = np.where(v)[0]; g = np.diff(ix); c = sorted(np.argsort(g)[-2:]); parts = np.split(ix, [c[0] + 1, c[1] + 1])
        for n, q in zip('123' if k == 'c123' else '678', parts): D['c' + n] = fit('c' + n, a[max(0, (q[0] - 5) * fr):(q[-1] + 9) * fr], sr, 1.0)
    else: D[k] = fit(k, a, sr, sp)
E = {}
for k in D:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', OUT + k + '-fit.wav', '-ac', '1', '-ar', '16000', '-af', 'highpass=f=120,lowpass=f=4000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); h = 16000 // 30
    r = np.array([np.sqrt(np.mean(a[max(0, i * h - 320): i * h + 320] ** 2) + 1e-12) for i in range(len(a) // h + 1)]); db = 20 * np.log10(r); m = np.clip((db - np.percentile(db, 95) + 30) / 30, 0, 1) ** 1.6; E[k] = [round(float(x), 2) for x in np.convolve(m, [.25, .5, .25], 'same')]
open(R + '/remotion/src/s3/vo-dur.mjs', 'w').write('// scripts/vo-fit3.py\nexport const VO_DUR = ' + json.dumps(D) + ';\n'); open(R + '/remotion/src/s3/vo-env.mjs', 'w').write('// огибающая голоса 30 к/с — губы\nexport const VO_ENV = ' + json.dumps(E, separators=(',', ':')) + ';\n')
print(len(D), 'реплик', round(sum(D.values()), 1), 'с;', ' '.join(f'{k}={v}' for k, v in D.items())); print('нет:', [k for k in role if k not in D and k not in ('c123', 'c678')])
