# MIKE: голос Qwen (vo/q1/<id>.wav) → vo-full.wav + timeline.json (слова сценария с временами по faster-whisper).
# Паузы между репликами короткие (читка быстрая), перед s6 — окно под вставку-файтинг.
# ~/.venvs/qwentts/bin/python projects/mike/vo/assemble.py
import json, os, re, difflib
import numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel

D = os.path.dirname(os.path.abspath(__file__)); import sys
Q = f'{D}/' + (sys.argv[1] if len(sys.argv) > 1 else 'q1'); SR = 44100
lines = json.load(open(f'{Q}/lines.json'))['lines']
GAP = {'s1': .25, 's2': .22, 's3': .22, 's4': .22, 's5': .22, 's6': .22, 's7': .22, 's8': .2, 's9': .22, 's10': .4, 's11': .45, 'c1': .35, 'c2': .3}
m = WhisperModel('small.en', device='cpu', compute_type='int8')
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())

full, TL, words_out, cur = [], [], {}, 0.0
for ln in lines:
  y, _ = librosa.load(f"{Q}/{ln['id']}.wav", sr=SR, mono=True)
  y16 = librosa.resample(y, orig_sr=SR, target_sr=16000)
  segs, _ = m.transcribe(y16, language='en', word_timestamps=True, initial_prompt=ln['text'])
  rec = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
  print(ln['id'], ' '.join(r[0] for r in rec))
  sw = ln['text'].replace('"', '').split()
  a = [norm(w) for w in sw]; b = [norm(r[0]) for r in rec]
  tm = [None] * len(sw)
  for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
    for k in range(blk.size): tm[blk.a + k] = (rec[blk.b + k][1], rec[blk.b + k][2])
  # пропуски — интерполяция между соседями
  dur = len(y) / SR
  for i in range(len(sw)):
    if tm[i] is None:
      p = next((tm[j][1] for j in range(i - 1, -1, -1) if tm[j]), 0.0)
      n = next((tm[j][0] for j in range(i + 1, len(sw)) if tm[j]), dur)
      k = sum(1 for j in range(i, len(sw)) if tm[j] is None and all(tm[q] is None for q in range(i, j + 1)))
      step = (n - p) / max(1, k); tm[i] = (p, p + step)
  if TL: cur += GAP.get(ln['id'], .35)
  wl = [[w, round(cur + s, 3), round(cur + e, 3)] for w, (s, e) in zip(sw, tm)]
  TL.append({'id': ln['id'], 't': round(cur, 3), 'words': wl}); words_out[ln['id']] = [[w, round(s, 3), round(e, 3)] for w, (s, e) in zip(sw, tm)]
  full.append((cur, y)); cur += dur

end = cur + 1.0; out = np.zeros(int(end * SR))
for st, y in full: i = int(st * SR); out[i:i + len(y)] += y
out = out / max(1e-9, np.abs(out).max()) * .89
sf.write(f'{D}/vo-full.wav', out, SR)
json.dump({'lines': TL, 'end': round(end, 2)}, open(f'{D}/../remotion/src/timeline.json', 'w'), ensure_ascii=False, indent=0)
json.dump(words_out, open(f'{D}/words.json', 'w'), ensure_ascii=False)
print('end', round(end, 2)); [print(l['id'], l['t']) for l in TL]
