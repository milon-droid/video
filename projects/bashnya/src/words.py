"""Время каждого слова по записи: python3 words.py ru → assets/vo/ru/words.json (+ сверка услышанного с текстом)"""
import subprocess, numpy as np, difflib, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); LG = sys.argv[1]; VO = f'{H}/../assets/vo/{LG}'; sys.path.insert(0, H)
from lines import L
if LG == 'kz': pass
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[2] if len(sys.argv) > 2 else 'small', device='cpu', compute_type='int8', cpu_threads=2); n = lambda w: re.sub(r'\W', '', w.lower().replace('ё', 'е')); O = {}
for i, s, _ in L:
    q = [w for g in m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{VO}/{i}.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'f4'), language=LG if LG == 'ru' else 'kk', word_timestamps=True, beam_size=2)[0] for w in g.words]; ws = s.split(); A = [n(w) for w in ws]; B = [n(w.word) for w in q]; st = [None] * len(ws)
    for tag, a, b, c, d in difflib.SequenceMatcher(None, A, B, False).get_opcodes():
        for k in range(a, b):
            if d > c: st[k] = q[min(d - 1, c + (k - a) * (d - c) // max(1, b - a))].start + (.0 if tag == 'equal' else .02 * (k - a))
    st[0] = 0.
    for k in range(1, len(st)):
        if st[k] is None or st[k] <= st[k - 1]: nx = next((x for x in st[k + 1:] if x and x > st[k - 1]), st[k - 1] + .4); st[k] = st[k - 1] + min(.4, (nx - st[k - 1]) / 2)
    O[i] = [round(float(x), 2) for x in st]; r = difflib.SequenceMatcher(None, ''.join(A), ''.join(B)).ratio(); print(i, round(r, 2), '' if r > .93 else 'СЛЫШНО: ' + ' '.join(w.word.strip() for w in q), flush=True)
json.dump(O, open(f'{VO}/words.json', 'w'))
