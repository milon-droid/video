"""Побуквенная сверка готовой озвучки: какие буквы слышно на самом деле (без словаря, съеденное не дописывает).
~/.venvs/qwentts/bin/python tools/bukvy.py <lines.json> <папка wav> [приставка, напр. z_]   строка ниже 0.93 — переслушать"""
import sys, os, json, re, difflib; sys.path.insert(0, os.path.expanduser('~/models/rus/meter'))
import numpy as np, soundfile as sf, torch, meter2 as M
from huggingface_hub import hf_hub_download
L = json.load(open(sys.argv[1]))['lines']; D, X = sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else ''; m = M.load_ctc(); m = m[0] if isinstance(m, tuple) else m; V = {v: k for k, v in json.load(open(hf_hub_download(M.CTC_NAME, 'vocab.json'))).items()}; n = lambda x: re.sub('[^а-я]', '', x.lower().replace('ё', 'е'))
for l in L:
    y, sr = sf.read(f"{D}/{X}{l['id']}.wav", dtype='float32'); y = y.mean(1) if y.ndim > 1 else y
    with torch.inference_mode(): ids = m(torch.tensor(M._Models.proc(np.asarray(M.to16k(y, sr)), sampling_rate=16000).input_values[0])[None].float()).logits[0].argmax(-1).tolist()
    s = ''.join(V[i] for k, i in enumerate(ids) if (k == 0 or ids[k - 1] != i) and len(V[i]) == 1).replace('|', ' '); r = difflib.SequenceMatcher(None, n(l.get('say', l['text']).replace('+', '')), n(s), False).ratio(); print(l['id'], round(len(y) / sr, 2), round(r, 3), '' if r > .93 else '←', s)
