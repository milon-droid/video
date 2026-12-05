#!/usr/bin/env python3
# V7f-2 липсинк: огибающая громкости каждой реплики (30 к/с) → src/s1/vo-env.mjs. Рот открывается по слогам, в паузах закрыт.
# Запуск после vo-fit.py: python3 scripts/vo-env.py
import subprocess, json, glob, os, re, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); VO = D + '/../../assets/vo/s1'; out = {}
for f in sorted(glob.glob(VO + '/*-fit.wav')):
    k = os.path.basename(f)[:-8]
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-af', 'highpass=f=120,lowpass=f=4000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    if not len(a): continue
    hop = 16000 // 30; n = len(a) // hop + 1; w = 640
    r = np.array([np.sqrt(np.mean(a[max(0, i * hop - w // 2): i * hop + w // 2] ** 2) + 1e-12) for i in range(n)])
    db = 20 * np.log10(r); top = np.percentile(db, 95)
    m = np.clip((db - (top - 30)) / 30, 0, 1) ** 1.6  # тише −30 дБ от пиков — рот закрыт
    m = np.convolve(m, [.25, .5, .25], 'same')  # сгладить дрожь
    out[k] = [round(float(x), 2) for x in m]
open(D + '/../src/s1/vo-env.mjs', 'w').write('// огибающая голоса по кадрам 30 к/с (scripts/vo-env.py) — для липсинка\nexport const VO_ENV = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print(len(out), 'реплик')
