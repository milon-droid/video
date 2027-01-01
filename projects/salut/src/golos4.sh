#!/bin/bash
# v4: запись → один лёгкий темп (не быстрее 1,2, чтобы голос не мялся) → паузы ≤ .34 → время слов. bash golos4.sh
cd "$(dirname "$0")"; V=../assets/vo/v4; python3 lines.py
python3 - <<'P' | xargs -P 4 -I{} bash -c "{}"
import wave, json, sys; sys.path.insert(0, '.')
from lines import L
Q = [[i, s] for i, s in L if i[0] in 'vkmn']; json.dump(Q, open('../assets/vo/v4/lines_v.json', 'w'), ensure_ascii=False, indent=0)
for i, s in Q: f = f'../assets/vo/v4/{i}.wav'; w = wave.open(f); d = w.getnframes() / w.getframerate(); k = min(1.2, max(1.06, 18 * d / len(s))); print(f'ffmpeg -v error -y -i {f} -af atempo={k:.3f} ../assets/vo/v4/z_{i}.wav')
P
python3 uzhat.py $V .34; ~/.venvs/qwentts/bin/python words4.py v4 | cut -c1-60
