"""Время каждого слова по записи: python3 words.py ru → assets/vo/ru/words.json (+ сверка услышанного с текстом)"""
import difflib, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); LG = sys.argv[1]; VO = f'{H}/../assets/vo/{LG}'; sys.path.insert(0, H)
from lines import L
if LG == 'kz': from lines_kz import L
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[2] if len(sys.argv) > 2 else 'small', device='cpu', compute_type='int8', cpu_threads=2); n = lambda w: re.sub(r'\W', '', w.lower().replace('ё', 'е')); O = {}
from math import gcd
import soundfile as sf
from scipy.signal import resample_poly
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None                  # только эти реплики, остальные — из готового файла
if ONLY: O = json.load(open(f'{VO}/words.json'))
def wav(f): x, r = sf.read(f, dtype='float32'); x = x if x.ndim == 1 else x.mean(1); g = gcd(r, 16000); return resample_poly(x, 16000 // g, r // g).astype('float32')     # массивом: чтение файла в whisper сломано
for i, s, _ in L:
    if ONLY and i not in ONLY: continue
    q = [w for g in m.transcribe(wav(f'{VO}/{i}.wav'), language=LG if LG == 'ru' else 'kk', word_timestamps=True, beam_size=2)[0] for w in g.words]; ws = s.split(); A = [n(w) for w in ws]; B = [n(w.word) for w in q]; st = [None] * len(ws)
    for tag, a, b, c, d in difflib.SequenceMatcher(None, A, B, False).get_opcodes():
        for k in range(a, b):
            if d > c: st[k] = q[min(d - 1, c + (k - a) * (d - c) // max(1, b - a))].start + (.0 if tag == 'equal' else .02 * (k - a))
    st[0] = 0.
    for k in range(1, len(st)):
        if st[k] is None or st[k] <= st[k - 1]: nx = next((x for x in st[k + 1:] if x and x > st[k - 1]), st[k - 1] + .4); st[k] = st[k - 1] + min(.4, (nx - st[k - 1]) / 2)
    O[i] = [round(float(x), 2) for x in st]; r = difflib.SequenceMatcher(None, ''.join(A), ''.join(B)).ratio(); print(i, round(r, 2), '' if r > .93 else 'СЛЫШНО: ' + ' '.join(w.word.strip() for w in q), flush=True)
json.dump(O, open(f'{VO}/words.json', 'w'))
