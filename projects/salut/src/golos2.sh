#!/bin/bash
# v1/<id>.wav → темп ≈16 знаков/с → паузы ≤.34 → время слов
cd "$(dirname "$0")"; V=../assets/vo/v1; PY=~/.venvs/qwentts/bin/python
python3 - <<'P' | xargs -P 4 -I{} bash -c "{}"
import wave, os, sys; sys.path.insert(0, '.')
from lines import L
for i, s in L:
    f = f'../assets/vo/v1/{i}.wav'
    if not os.path.exists(f): print('echo НЕТ', i); continue
    w = wave.open(f); d = w.getnframes() / w.getframerate(); k = min(1.26, max(1., 16.3 * d / len(s) * .96)); print(f'ffmpeg -v error -y -i {f} -af atempo={k:.3f} ../assets/vo/v1/z_{i}.wav')
P
python3 uzhat.py $V .34; $PY words4.py v1 | cut -c1-60
