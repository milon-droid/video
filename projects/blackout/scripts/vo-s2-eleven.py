# 2026-12-19 (автор: «голоса другие, чем в с.1; части отличаются» → выбрал «ElevenLabs: Qwen → голоса с.1»).
# Все реплики героев и рассказчика с.2 (ч.1–4): чистый Qwen со словарём ударений (raw) → ElevenLabs speech-to-speech
# в голос героя из с.1 (тот же voice_id, что в remotion/scripts/vo-eleven.py) → одна подгонка для всех частей
# (края ≤0,05 с, паузы ≤0,08 с, ×1,2) → громкость как у прежнего -fit.wav этой реплики (баланс микса не меняется).
# h2, b3 — STS ломал слова (ASR), для них прямой TTS eleven_v3 с ударениями, как в с.1 (mp3 положен в vo/s2-el/ вручную).
# Нурсултан (alish) — в с.1 его не было: чистый Qwen одним способом во всех частях. Эпизодники — без изменений.
#   ELEVEN_USER_ASKED=1 python3 projects/blackout/scripts/vo-s2-eleven.py [id ...]
import os, sys, json, re, subprocess, numpy as np, soundfile as sf
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только если пользователь сам попросил: ELEVEN_USER_ASKED=1')
R = '/home/user/video/projects/blackout'; V = R + '/vo'
VOICE = {'nar': 'aYIHaVW2uuV2iGj07rJH', 'dias': 'Uv3rf12Omd9Asyv54Bqw', 'beka': 'Bh9UAT9q8DXHyT4conoC', 'alik': 'RjY1wx8VeYo2R2WFDXfX', 'alikT': 'RjY1wx8VeYo2R2WFDXfX'}
SET = {'nar': (.8, .9), 'dias': (.45, .9), 'beka': (.45, .9), 'alik': (.55, .9), 'alikT': (.55, .9)}  # stability, similarity
# откуда брать чистый Qwen (первый найденный); n8 = рассказчик ч.4 (в p4b-raw лежал под старым id n7)
SRC = ['s2-p1-q39-raw', 's2-nar-v39-raw', 's2-p2-v35-raw', 's2-p4b-raw', 's2-p4-raw2', 's2-p4-raw']
ALIAS = {'n8': ('s2-p4b-raw', 'n7')}
out_el = V + '/s2-el'; os.makedirs(out_el, exist_ok=True)
roles = json.loads(subprocess.run(['node', '-e', "import('./timeline.mjs').then(m=>{const u=[...new Set(m.VO.map(v=>v.id))];console.log(JSON.stringify(Object.fromEntries(u.map(i=>[i,(m.CAP[i]||['?'])[0]]))))})"],
                                  cwd=R + '/remotion/src/s2', capture_output=True, text=True).stdout)
only = set(sys.argv[1:])
ids = [i for i, r in roles.items() if (r in VOICE or r == 'alish') and (not only or i in only)]

def src_of(i):
    if i in ALIAS: return f'{V}/{ALIAS[i][0]}/{ALIAS[i][1]}.wav'
    for d in SRC:
        if os.path.exists(f'{V}/{d}/{i}.wav'): return f'{V}/{d}/{i}.wav'

def lufs(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])

def fit(src, out):  # рецепт vo-fit39: края 0,05, паузы ≤0,08, ×1,2
    a, sr = sf.read(src); a = a if a.ndim == 1 else a.mean(1); fr = int(sr * .01)
    db = np.array([20 * np.log10(np.sqrt(np.mean(a[k:k + fr] ** 2)) + 1e-9) for k in range(0, len(a), fr)]); voiced = db > db.max() - 42
    idx = np.where(voiced)[0]; s0, s1 = max(0, idx[0] - 5), min(len(db), idx[-1] + 6)
    keep, run = [], 0
    for k in range(s0, s1):
        run = run + 1 if not voiced[k] else 0
        if run <= 8: keep.append(k)
    tmp = out + '.tmp.wav'; sf.write(tmp, np.concatenate([a[k * fr:(k + 1) * fr] for k in keep]), sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'atempo=1.2', '-ar', '48000', '-ac', '1', out], check=True); os.remove(tmp)

VD = R + '/remotion/src/s2/vo-dur.mjs'; txt = open(VD).read(); m = re.search(r'VO_DUR = (\{.*?\})', txt, re.S); dur = json.loads(m.group(1))
for i in ids:
    s = src_of(i); r = roles[i]
    if not s: print('НЕТ ИСХОДНИКА', i); continue
    fin = f'{R}/assets/vo/s2/{i}-fit.wav'
    old = f'{V}/s2-el/{i}-old-fit.wav'
    if os.path.exists(fin) and not os.path.exists(old): subprocess.run(['cp', fin, old])  # прежняя версия — для сравнения и громкости
    target = lufs(old) if os.path.exists(old) else -18.0
    if r in VOICE:
        mp3 = f'{out_el}/{i}.mp3'
        if not os.path.exists(mp3):
            st, sim = SET[r]
            p = subprocess.run(['python3', '/home/user/video/tools/vo-eleven-sts.py', VOICE[r], s, mp3, '--stability', str(st), '--similarity', str(sim)], capture_output=True, text=True)
            if p.returncode: print('ОШИБКА', i, p.stdout[-300:], p.stderr[-300:]); continue
        base = f'{out_el}/{i}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ar', '48000', '-ac', '1', base], check=True)
    else:
        base = s  # Нурсултан: чистый Qwen
    fit(base, fin + '.n.wav')
    g = target - lufs(fin + '.n.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', fin + '.n.wav', '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:level=false', '-ar', '48000', fin], check=True); os.remove(fin + '.n.wav')
    dur[i] = round(sf.info(fin).duration, 2); print(i, r, os.path.relpath(s, V), '→', dur[i], f'{target:.1f} LUFS', flush=True)
open(VD, 'w').write(txt[:m.start(1)] + json.dumps(dur, ensure_ascii=False) + txt[m.end(1):])
