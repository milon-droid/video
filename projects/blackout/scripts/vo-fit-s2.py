# с.2: готовые реплики assets/vo/s2/<id>.wav → <id>-fit.wav (тишина по краям обрезана, 48 кГц моно, −18 LUFS);
# мысли «про себя» (alikT) — тише, с лёгким эхом и срезом низа; длительности → remotion/src/s2/vo-dur.mjs
import json, subprocess, os, re, sys
R = '/home/user/video/projects/blackout'; D = R + '/assets/vo/s2/'
cap = open(R + '/remotion/src/s2/timeline.mjs', encoding='utf8').read()
who = dict(re.findall(r"^\s+(\w+): \['(\w+)', ", cap, re.M))
dur = {}
for f in sorted(os.listdir(D)):
    if not f.endswith('.wav') or f.endswith('-fit.wav'): continue
    k = f[:-4]; out = D + k + '-fit.wav'
    fx = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2'
    fx += ',atempo=1.15' if k.startswith('rc') else ',atempo=1.1'  # v20: «слишком медленно» — темп ×1,1 (рекап ×1,15: хук + заставка ≤ 10 с)
    if who.get(k) == 'alikT': fx += ',highpass=f=180,aecho=0.8:0.5:60|120:0.25|0.15,volume=-2dB'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', D + f, '-af', fx + ',apad=pad_dur=0.05', '-ar', '48000', '-ac', '1', out], check=True)
    dur[k] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout), 2)
open(R + '/remotion/src/s2/vo-dur.mjs', 'w').write('// длительности реплик с.2 (scripts/vo-fit-s2.py)\nexport const VO_DUR = ' + json.dumps(dur) + ';\n')
print(len(dur), dur)
