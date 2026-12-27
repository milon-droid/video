# прогрев: голос (vo/progrev-raw) → обрезка тишины, −16 LUFS → assets/vo/pg + src/pg/lines.mjs [кто, текст, длина]. Нет записи — длина по тексту.
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
R = '/home/user/video/projects/blackout'; O = R + '/assets/vo/pg/'; os.makedirs(O, exist_ok=True)
TEMPO = {}; WHO = {'al': 'alik'}
def go(l):
    k = l['id']; f = f'{R}/vo/progrev-raw/{k}.wav'; w = O + k + '.wav'; who = WHO.get(l['role'], l['role'])
    if not os.path.exists(f): return k, [who, l['text'], round(.35 + .062 * len(l['text']), 2), 0]
    if not os.path.exists(w) or os.path.getmtime(w) < os.path.getmtime(f):
        rb = f'atempo={TEMPO[k]},' if k in TEMPO else ''
        af = f'highpass=f=70,{rb}silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.08,areverse,loudnorm=I=-16:TP=-1.5:LRA=11'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', af, '-ar', '48000', '-ac', '2', w], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout)
    return k, [who, l['text'], round(d, 2), 1]
L = json.load(open(R + '/vo/progrev.json'))['lines']
with ThreadPoolExecutor(3) as ex: D = dict(ex.map(go, L))
open(R + '/remotion/src/pg/lines.mjs', 'w').write('// реплики прогрева: [кто, текст, длина, записано]; генерирует scripts/vo-pg.py\nexport const LINES = ' + json.dumps(D, ensure_ascii=False, indent=0) + ';\n')
print('записано', sum(v[3] for v in D.values()), 'из', len(D)); import collections
c = collections.Counter(); [c.update({k[0]: v[2]}) for k, v in D.items()]; print({k: round(v) for k, v in c.items()})
