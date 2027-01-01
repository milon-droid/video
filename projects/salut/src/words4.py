"""Время каждого слова: выравнивание букв текста по записи (wav2vec2 + CTC), точнее Whisper. words4.py <папка голоса>"""
import json, os, re, subprocess, sys, numpy as np, torch, torchaudio
from huggingface_hub import hf_hub_download
from transformers import Wav2Vec2ForCTC
H = os.path.dirname(os.path.abspath(__file__)); VO = f'{H}/../assets/vo/{sys.argv[1]}'; sys.path.insert(0, H); torch.set_num_threads(3)
from lines import L
N = 'jonatasgrosman/wav2vec2-large-xlsr-53-russian'; m = Wav2Vec2ForCTC.from_pretrained(N).eval(); V = json.load(open(hf_hub_download(N, 'vocab.json'))); CH = {}
n = lambda w: ''.join(c for c in CH.get(re.sub(r'\W', '', w), w.lower()) if c in V and c.isalpha()); O = {}
for i, s in L:
    if not os.path.exists(f'{VO}/z_{i}.wav'): continue
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{VO}/z_{i}.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, 'f4'); x = (x - x.mean()) / (x.std() + 1e-7)
    with torch.inference_mode(): e = m(torch.tensor(x)[None]).logits.log_softmax(-1)
    ws = s.split(); T = [n(w) for w in ws]; F = [V[c] for w in T for c in w]; a, sc = torchaudio.functional.forced_align(e, torch.tensor([F]), blank=V.get('<pad>', 0)); sp = torchaudio.functional.merge_tokens(a[0], sc[0].exp(), blank=V.get('<pad>', 0)); k = len(x) / 16000 / e.shape[1]; p = 0; st = []
    for w in T: st.append(round(max(0, sp[p].start * k - .03), 2) if w else st[-1]); p += len(w)
    st[0] = 0.; O[i] = st; print(i, round(float(np.mean([q.score for q in sp])), 2), st, flush=True)
json.dump(O, open(f'{VO}/words.json', 'w'))
