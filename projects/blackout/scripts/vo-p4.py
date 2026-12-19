# с.2 ч.4: озвучка как у ч.2 (v35) — Qwen со словарём → герои в тембр с.1 (vo-vc) → паузы ≤0,2 с → темп ×1,2, −18 LUFS
# → assets/vo/s2/<id>.wav и <id>-fit.wav, длительности дописываются в remotion/src/s2/vo-dur.mjs (остальные реплики не трогаются)
#   python3 projects/blackout/scripts/vo-p4.py vo/s2-p4-raw vo/s2-p4-vc
import json, os, re, subprocess, sys, tempfile
R = '/home/user/video/projects/blackout'; raw, vc = [R + '/' + p for p in sys.argv[1:3]]
cfg = json.load(open(R + '/' + os.environ.get('CFG', 'vo/s2-p4.json'))); HERO = {'beka', 'dias', 'alik', 'alish'}
tmp = tempfile.mkdtemp(); dur = {}
for ln in cfg['lines']:
    k = ln['id']; src = (vc if ln['role'] in HERO else raw) + f'/{k}.wav'
    if not os.path.exists(src): print('нет', src); continue
    os.makedirs(tmp + '/in', exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ar', '24000', '-ac', '1', f'{tmp}/in/{k}.wav'], check=True)
subprocess.run(['python3', '/home/user/video/tools/vo-tighten.py', tmp + '/in', '-o', tmp + '/t', '--gap', '.2', '--edge', '.03'], check=True, capture_output=True)
for ln in cfg['lines']:
    k = ln['id']; t = f'{tmp}/t/{k}.wav'
    if not os.path.exists(t): continue
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t, '-ar', '48000', '-ac', '1', f'{R}/assets/vo/s2/{k}.wav'], check=True)
    fx = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2,atempo=1.2,apad=pad_dur=0.05'
    out = f'{R}/assets/vo/s2/{k}-fit.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t, '-af', fx, '-ar', '48000', '-ac', '1', out], check=True)
    dur[k] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout), 2)
p = R + '/remotion/src/s2/vo-dur.mjs'; s = open(p).read(); d = json.loads(re.search(r'VO_DUR = (\{.*\});', s).group(1)); d.update(dur)
open(p, 'w').write(s.split('export const VO_DUR')[0] + 'export const VO_DUR = ' + json.dumps(d, ensure_ascii=False) + ';\n')
print(dur)
