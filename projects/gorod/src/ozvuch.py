"""Озвучка без ошибок ударения: python ozvuch.py <разметка.txt> <образец.wav> <текст образца> <папка> <дублей> [id,id]
Модель грузится один раз (bf16). Каждый дубль судит детектор ударений; из чистых берётся самый ровный по тону (эмоции пользователь не хочет)."""
import sys, os, re, json, time, numpy as np, soundfile as sf, torch
sys.path.insert(0, os.path.expanduser('~/models/rus/meter')); os.environ['METER2_HEAD'] = os.path.expanduser('~/models/rus/meter/head.pt')
from meter2 import judge, marked_index
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(int(os.environ.get('VO_THREADS', 2))); F, REF, RT, O, N = sys.argv[1:6]; ONLY = sys.argv[6].split(',') if len(sys.argv) > 6 else None; os.makedirs(O, exist_ok=True)
L = dict(l.rstrip('\n').split(' ', 1) for l in open(F)); T = Qwen3TTSModel.from_pretrained(os.path.expanduser('~/models/rus'), device_map='cpu', dtype=torch.bfloat16); P = T.create_voice_clone_prompt(ref_audio=REF, ref_text=RT)
def ton(y, sr):
    fr = int(sr * .04); o = []
    for i in range(0, len(y) - fr, fr // 2):
        x = y[i:i + fr] - y[i:i + fr].mean()
        if np.sqrt((x ** 2).mean()) < .02: continue
        a = np.correlate(x, x, 'full')[fr - 1:]; lo, hi = sr // 350, sr // 60; k = lo + int(np.argmax(a[lo:hi]))
        if a[k] > .4 * a[0]: o.append(12 * np.log2(sr / k / 100))
    return float(np.percentile(o, 92) - np.percentile(o, 8)) if len(o) > 5 else 99.
for i in ONLY or L:
    m = L[i]
    for k in range(int(N)):
        f = f'{O}/{i}.{k}.wav'
        if os.path.exists(f): continue
        t = time.time(); w, sr = T.generate_voice_clone(text=m, language='Russian', voice_clone_prompt=P, max_new_tokens=int(len(m) * 1.6) + 40); y = np.asarray(w[0], 'f4'); ws = re.findall(r'[А-Яа-яЁё\u0301]+(?:-[А-Яа-яЁё\u0301]+)*', m); bad = []; no = 0
        for q, r in zip(ws, judge(y, sr, m)):
            e = marked_index(q)
            if r['best'] is None: no += 1; continue
            if e is not None and len(r['vowel_scores']) > 1 and r['best'] != e: bad.append([q, r['best'] + 1, round(r['margin'], 2)])
        sf.write(f, y, sr); d = dict(id=i, k=k, d=round(len(y) / sr, 2), ton=round(ton(y, sr), 1), bad=bad, no=no); open(f'{O}/sud.jsonl', 'a').write(json.dumps(d, ensure_ascii=False) + '\n'); print(json.dumps(d, ensure_ascii=False), round(time.time() - t, 1), 'с', flush=True)
