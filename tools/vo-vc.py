#!/usr/bin/env python3
"""Перекрасить тембр готовой озвучки в голос-образец (CosyVoice 3, voice conversion): ударения, темп и интонация
остаются от исходника (напр. Qwen со словарём ударений), тембр — от ref_wav роли. Отзыв 2026-12-15: «по ударениям мощно,
но голос поменялся».
    ~/.venvs/cosy/bin/python tools/vo-vc.py lines.json <папка с исходными wav> <папка вывода> [--only a,b]
lines.json — как у vo-qwen/vo-cosy: roles.<роль>.ref_wav (путь от корня репозитория), lines[].id/role."""
import sys, os, json, argparse
R = os.path.expanduser('~/models/cosyvoice'); sys.path += [R, R + '/third_party/Matcha-TTS']
import torch, torchaudio
from cosyvoice.cli.cosyvoice import AutoModel
ap = argparse.ArgumentParser(); ap.add_argument('lines'); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--only', default='')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
spec = json.load(open(a.lines)); only = set(filter(None, a.only.split(',')))
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
m = AutoModel(model_dir=os.path.expanduser('~/models/cosyvoice3-0.5b'))
for ln in spec['lines']:
    src = f"{a.src}/{ln['id']}.wav"
    if (only and ln['id'] not in only) or not os.path.exists(src): continue
    g = m.inference_vc(src, spec['roles'][ln['role']]['ref_wav'], stream=False)
    w = torch.cat([x['tts_speech'] for x in g], 1)
    torchaudio.save(f"{a.out}/{ln['id']}.wav", w, m.sample_rate); print(ln['id'], round(w.shape[1] / m.sample_rate, 2), flush=True)
