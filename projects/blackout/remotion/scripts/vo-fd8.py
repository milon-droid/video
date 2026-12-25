# филлер v8: голос Qwen (vo/fd-v8-raw) → тон детям, обрезка тишины, −16 LUFS → assets/vo/fd8 + src/fd8/vo-dur.mjs
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
R = '/home/user/video/projects/blackout'; O = R + '/assets/vo/fd8/'; os.makedirs(O, exist_ok=True)
PITCH = {'d1': 1.17, 'a0': 1.12, 'u1': 1.15, 'u3': 1.15, 'm2': 1.14}; TEMPO = {'n10': 1.06, 's1': 1.05, 'n5': 1.05}
def go(k):
    f = f'{R}/vo/fd-v8-raw/{k}.wav'; w = O + k + '.wav'
    rb = f'rubberband=pitch={PITCH[k]}:formant=shifted,' if k in PITCH else (f'atempo={TEMPO[k]},' if k in TEMPO else '')
    af = f'highpass=f=70,{rb}silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.08,areverse,loudnorm=I=-16:TP=-1.5:LRA=11'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', af, '-ar', '48000', '-ac', '2', w], check=True)
    return k, round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout), 2)
L = [f[:-4] for f in sorted(os.listdir(R + '/vo/fd-v8-raw')) if f.endswith('.wav')]
with ThreadPoolExecutor(3) as ex: D = dict(ex.map(go, L))
open(R + '/remotion/src/fd8/vo-dur.mjs', 'w').write('// длительности озвучки (с), генерирует scripts/vo-fd8.py\nexport const VO_DUR = ' + json.dumps(D) + ';\n'); print(len(D), D)
