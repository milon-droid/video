# v11b: подгонка озвучки под прежний тайминг (время чтения 0,6 + 0,33/слово): паузы внутри → 0,15 с, затем ускорение ≤ 1,3×
import re, json, subprocess
ROOT = '/home/user/video/projects/blackout'; D = ROOT + '/assets/vo/s1/'
src = open(ROOT + '/remotion/src/s1/timeline.mjs', encoding='utf8').read()
who = dict(re.findall(r"^\s+(\w+): \['(\w+)', '.*?'\],(?:\s*//.*)?$", src, re.M))
cap = dict(re.findall(r"^\s+(\w+): \['\w+', '(.*?)'\],(?:\s*//.*)?$", src, re.M))  # V7: и строки с комментарием
import os; prev = json.loads(re.search(r'VO_DUR = (\{.*\})', open(ROOT + '/remotion/src/s1/vo-dur.mjs').read()).group(1))
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
out = {}
SLOW = {'d8': 1.12, 'd4': 1.15, 'd5': 1.15}
TIGHT = ('a13', 'd5', 'n1')  # V7e-2: «Весь | город | во тьме», «уже | два раза», «Алматы | погаснет» — паузы 0,1–0,2 с слышны
GAPCUT = {'d5': [(0.95, 1.07)]}
FAST = {'n1': 1.15, 'a13': 1.32, 'a9': 1.22, 't1': 1.15, 't2': 1.15, 't3': 1.15, 't4': 1.15, 't5': 1.15, 'n9': 1.105, 'd5': 1.2}  # V7d-2 (n9 подгоняется к 4,0 с ниже)  # V7d: «2:31 быстрее» — скорость (имя историческое)  # 2026-12-05: h2 теперь одно слово «ждёте?» — не замедлять
for k, t in cap.items():
    nw = len([w for w in re.sub(r'\(.*?\)', '', t).split() if w and w != '—']); slot = .6 + .33 * nw - .12
    a, b = D + k + '.wav', D + k + '-fit.wav'
    if not os.path.exists(a):
        if k in prev: out[k] = prev[k]
        continue
    brk = k in ('h1', 'h2', 'b10', 'b11', 'n9', 'b12', 'a5', 'n9v')  # V7d: a5 уже ускорен в пробе  # n9: пауза «…без остановки. | Встанут» — под замершую стрелку  # 2026-12-05: «Вы [0,2] кого-нибудь» — паузы заданы пользователем — паузы между кусками не резать, иначе слипается
    cut = ''.join(f"aselect='not(between(t,{x},{y}))',asetpts=N/SR/TB," for x, y in GAPCUT.get(k, []))  # V7d-2: «до „два раза подвёл“ ненужная пауза»
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', cut + ('anull' if brk else 'silenceremove=stop_periods=-1:stop_duration=0.04:stop_threshold=-36dB:stop_silence=0.02' if k in TIGHT else 'silenceremove=stop_periods=-1:stop_duration=0.15:stop_threshold=-40dB'), b], check=True)
    d = dur(b); sp = 1.0 if k in ('h0', 'h1') or k.startswith('n') else (1.0 if brk else SLOW.get(k)) or min(1.3, max(1.0, d / slot))  # v13: хук не ускорять (ТЗ); v15: h2 «жд-ёте» — медленно
    sp = FAST.get(k, sp)  # V7d-2: «всё ещё медленно» — ручная скорость, сильнее авто и для рассказчика
    if sp != 1.0: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', b, '-af', f'atempo={sp:.3f}', b + '.t.wav'], check=True); subprocess.run(['mv', b + '.t.wav', b], check=True)
   # V7d: «переходы не сходятся по шуму, интершум то есть, то нет» — dynaudnorm поднимал шум в паузах
     # V7e-2: рассказчик «с шумом, в уши бьёт» — без afftdn (водяной призвук), мягче выравнивание, де-эссер
    if who.get(k) in ('beka', 'dias', 'alik', 'nar'):  # 2026-12-05: «объедини все реплики Беки, чтобы в одной громкости»: выровнять внутри (слоги) и между репликами
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', b, '-af', ('dynaudnorm=f=200:g=9:p=0.7:m=3:s=12,deesser=i=0.6:m=0.6:f=0.45,loudnorm=I=-17:TP=-3:LRA=7,agate=threshold=0.012:ratio=4:range=0.06:attack=6:release=200' if who.get(k) == 'nar' else ('' if k == 'a5' else 'afftdn=nf=-45:nr=10,') + 'dynaudnorm=f=150:g=7:p=0.6:m=8:s=10,loudnorm=I=-17:TP=-3:LRA=4,agate=threshold=0.012:ratio=6:range=0.02:attack=4:release=160'), '-ar', '48000', '-ac', '2', b + '.l.wav'], check=True); subprocess.run(['mv', b + '.l.wav', b], check=True)
        I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', b, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
        if abs(I + 17) > .5:  # короткие реплики: однопроходный loudnorm промахивается (d7 −20,5) → добить усилением с лимитером
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', b, '-af', f'volume={-17 - I:.2f}dB,alimiter=limit=0.7:level=false', b + '.l.wav'], check=True); subprocess.run(['mv', b + '.l.wav', b], check=True)
    out[k] = round(dur(b), 2); print(k, 'слот', round(slot, 2), 'было', round(d, 2), 'скорость', round(sp, 2), '→', out[k], '!' if out[k] > slot + .05 else '')
# v14: обрыв на полуслове — режем по началу слова (faster-whisper), +0,07 с от слова: «Связи с городом н—»
CUT = {'t5': ('нет', .07)}  # V7: синтез читает «н—» как «на» — ищем любое из (нет, на, не, н)
for k, (word, keep) in CUT.items():
    import numpy as np; from faster_whisper import WhisperModel
    b = D + k + '-fit.wav'; a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', b, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
    seg, _ = WhisperModel('small', compute_type='int8').transcribe(a, language='ru', word_timestamps=True)
    w = [x for s in seg for x in s.words if x.word.strip(' ,.!?—-').lower() in (word, 'на', 'не', 'н')][-1]; tc = round(w.start + keep, 3)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', b, '-t', str(tc), '-af', 'afade=t=out:st=%.3f:d=0.02' % (tc - .02), b + '.c.wav'], check=True); subprocess.run(['mv', b + '.c.wav', b], check=True)
    out[k] = round(dur(b), 2); print(k, 'обрыв на', word, tc)
open(ROOT + '/remotion/src/s1/vo-dur.mjs', 'w').write('// длительности озвучки после подгонки (vo-fit.py)\nexport const VO_DUR = ' + json.dumps(out) + ';\n')
subprocess.run(['python3', ROOT + '/remotion/scripts/vo-t4-glitch.py'], check=True)  # V7d: эфир рвётся — после каждой подгонки
subprocess.run(['python3', ROOT + '/remotion/scripts/vo-env.py'], check=True)  # V7f-2: липсинк по огибающей голоса — после каждой подгонки
