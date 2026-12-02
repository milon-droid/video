# Акценты без нового синтеза: паузы перед панчлайнами, ударные слова громче/выше/протяжнее, пауза под вставку MK.
# fin/*.wav + words.json → vo-full.wav + ../remotion/src/timeline.json. Запуск: python3 accent.py
import json, subprocess, tempfile, os
import numpy as np, soundfile as sf

D = os.path.dirname(os.path.abspath(__file__)); SR = 44100
W = json.load(open(f'{D}/words.json'))
OLD = {l['id']: l['t'] for l in json.load(open(f'{D}/timeline-orig.json'))['lines']}
# (слово, n-е вхождение): {pause: с перед словом, db, st: полутона, k: растяжка}
ACC = {
  'h1': {('better', 0): dict(db=3, st=2), ('career', 0): dict(db=2, st=1), ('you.', 0): dict(db=2, st=-1, k=1.1), ('and', 0): dict(pause=.22), ('ass', 0): dict(db=4, st=2, k=1.2)},
  'h2': {('fucking', 0): dict(db=2, k=1.12), ('years', 0): dict(db=1, st=-1)},
  'h3': {('meanwhile', 0): dict(k=1.1, st=1), ('starting', 0): dict(pause=.12, db=1), ('monday', 0): dict(db=3, st=2, k=1.15), ('2019', 0): dict(pause=.1, db=2, k=1.1)},
  's1': {('moose', 0): dict(db=2, st=2, k=1.15), ('zero', 0): dict(pause=.28, db=4, st=2, k=1.2), ('decent', 0): dict(db=1, st=-1)},
  's2': {('legend', 0): dict(st=-1, k=1.1), ('they', 0): dict(pause=.2), ('kitten', 0): dict(db=4, st=3, k=1.25)},
  's3': {('office', 0): dict(st=2, db=2), ('adorable', 0): dict(db=3, st=2, k=1.15), ('world', 0): dict(db=3, st=2, k=1.1), ('your', 0): dict(pause=.4, db=2), ('mom', 0): dict(db=3, st=-1, k=1.15), ("won't", 0): dict(db=2)},
  's4': {('attacked', 0): dict(db=2), ('bad', 0): dict(pause=.15, db=4, st=-2, k=1.25), ('he', 0): dict(pause=.25), ('survived', 0): dict(db=2, st=2, k=1.1), ('work', 0): dict(db=2, st=1),
         ('you', 0): dict(pause=.4, db=2), ('paper', 0): dict(db=3, st=2, k=1.15), ('cut', 0): dict(db=3, st=1, k=1.2)},
  's5': {('plot', 0): dict(db=3, st=2), ('twist', 0): dict(db=3, st=2, k=1.1), ('exist', 0): dict(db=4, st=2, k=1.15), ('fake', 0): dict(db=4, st=3, k=1.2),
         ('you', 0): dict(pause=.4, db=2), ('real', 0): dict(db=4, st=2, k=1.2), ('6', 0): dict(db=2, st=1, k=1.1), ('months', 0): dict(db=2, st=-1, k=1.15)},
  's6': {('they', 0): dict(pause=.45), ('another', 0): dict(db=3, st=2, k=1.15), ('cat', 0): dict(db=2, st=-1, k=1.15)},
  's7': {('ass', 0): dict(db=3, st=1, k=1.1), ('or', 0): dict(pause=.4), ("don't", 0): dict(db=3, st=-2, k=1.25), ('cat', 0): dict(db=2, st=2)},
}
EXTRA = {'s6': 3.2}  # доп. пауза перед репликой (вставка MORTAL KOMBAT после «six months»)

def fx(seg, st=0, k=1, db=0):
  if st == 0 and k == 1: return seg * 10 ** (db / 20)
  with tempfile.TemporaryDirectory() as td:
    sf.write(f'{td}/a.wav', seg, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{td}/a.wav', '-af', f'rubberband=pitch={2 ** (st / 12):.5f}:tempo={1 / k:.5f}:transients=smooth:formant=preserved', f'{td}/b.wav'], check=True)
    out, _ = sf.read(f'{td}/b.wav')
  return out * 10 ** (db / 20)

def fade(x, n=200):
  n = min(n, len(x) // 2); x = x.copy()
  if n: x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
  return x

full = []; lines = []; cur = 0.0; prev_old_end = None
for lid in W:
  a, _ = sf.read(f'{D}/fin/{lid}.wav'); words = W[lid]
  if prev_old_end is not None: cur += max(.25, OLD[lid] - prev_old_end) + EXTRA.get(lid, 0)
  ops = ACC.get(lid, {}); seen = {}; pieces = []; nw = []; pos = 0; t = 0.0
  for w, s, e in words:
    key = str(w).lower().strip('.,?!"'); kk = (key, seen.get(key, 0)); seen[key] = seen.get(key, 0) + 1
    o = ops.get(kk) or ops.get((str(w).lower(), kk[1])) or {}
    i0, i1 = int(s * SR), int(e * SR)
    if i0 > pos: pieces.append(a[pos:i0]); t += (i0 - pos) / SR
    if o.get('pause'): pieces.append(np.zeros(int(o['pause'] * SR))); t += o['pause']
    seg = a[i0:i1]
    if o and any(o.get(x) for x in ('st', 'k', 'db')): seg = fade(fx(seg, o.get('st', 0), o.get('k', 1), o.get('db', 0)), 120)
    ws = t; pieces.append(seg); t += len(seg) / SR; nw.append([w, round(cur + ws, 3), round(cur + t, 3)]); pos = i1
  pieces.append(a[pos:]); t += (len(a) - pos) / SR
  y = np.concatenate(pieces); lines.append({'id': lid, 't': round(cur, 3), 'words': nw})
  full.append((cur, y)); prev_old_end = OLD[lid] + len(a) / SR; cur += len(y) / SR

end = cur + 1.2; out = np.zeros(int(end * SR))
for st, y in full: i = int(st * SR); out[i:i + len(y)] += y
pk = np.abs(out).max(); out = out / pk * .89 if pk > .89 else out
sf.write(f'{D}/vo-full.wav', out, SR)
json.dump({'lines': lines, 'end': round(end, 2)}, open(f'{D}/../remotion/src/timeline.json', 'w'), ensure_ascii=False, indent=0)
print('end', round(end, 2)); [print(l['id'], l['t']) for l in lines]
