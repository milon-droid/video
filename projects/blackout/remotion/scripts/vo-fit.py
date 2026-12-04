# v11b: подгонка озвучки под прежний тайминг (время чтения 0,6 + 0,33/слово): паузы внутри → 0,15 с, затем ускорение ≤ 1,3×
import re, json, subprocess
ROOT = '/home/user/video/projects/blackout'; D = ROOT + '/assets/vo/s1/'
src = open(ROOT + '/remotion/src/s1/timeline.mjs', encoding='utf8').read()
cap = dict(re.findall(r"^\s+(\w+): \['\w+', '(.*)'\],$", src, re.M))
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
out = {}
for k, t in cap.items():
    nw = len([w for w in re.sub(r'\(.*?\)', '', t).split() if w and w != '—']); slot = .6 + .33 * nw - .12
    a, b = D + k + '.wav', D + k + '-fit.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', 'silenceremove=stop_periods=-1:stop_duration=0.15:stop_threshold=-40dB', b], check=True)
    d = dur(b); sp = 1.0 if k in ('h0', 'h1') else min(1.3, max(1.0, d / slot))  # v13: хук не ускорять (ТЗ)
    if sp > 1.0: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', b, '-af', f'atempo={sp:.3f}', b + '.t.wav'], check=True); subprocess.run(['mv', b + '.t.wav', b], check=True)
    out[k] = round(dur(b), 2); print(k, 'слот', round(slot, 2), 'было', round(d, 2), 'скорость', round(sp, 2), '→', out[k], '!' if out[k] > slot + .05 else '')
open(ROOT + '/remotion/src/s1/vo-dur.mjs', 'w').write('// длительности озвучки после подгонки (vo-fit.py)\nexport const VO_DUR = ' + json.dumps(out) + ';\n')
