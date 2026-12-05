# Рассказчик V7b, правки по отзыву (2026-12-05): выбор 1B «Алмата», 2B «Атрау», 3A «КБТУ» (уже стоят, vo-nar-pron.py).
# Неверно: «Бэка/Бэки» (n2, n10), n11 («ноль … три» + Алматы), «Ни света» (n16, ударение). Варианты целиком, выбор на слух.
import os, sys, json, subprocess, urllib.request
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
VID = 'aYIHaVW2uuV2iGj07rJH'; SET = {'stability': .8, 'similarity_boost': .8, 'style': .05, 'use_speaker_boost': True}
D = '/home/user/video/projects/blackout/assets/vo/s1/'; T = D + 'nar-fix/'; os.makedirs(T, exist_ok=True); O = '/home/user/video/projects/blackout/vo/proba-nar/v7/'; os.makedirs(O, exist_ok=True)
def tts(text, f):
    if not os.path.exists(f):
        b = json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2', 'language_code': 'ru', 'voice_settings': SET}).encode()
        open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VID}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'd', 'Content-Type': 'application/json'}), timeout=120).read())
    return f
V = {'n11b': ['В двадцать ноль... три. Тьма дошла до Алмата́. Ровной линией.', 'В двадцать ноль... три. Тьма дошла до Алмата́. Ровной линией. '],  # «Алматы — ы на 0,3 тяни»: ударный конец
     'n2b3': ['Бека́. Шутит, даже когда не смешно. Готовит — только по телевизору.', 'Бе́ка. Шутит, даже когда не смешно. Готовит — только по телевизору.', 'Beка́. Шутит, даже когда не смешно. Готовит — только по телевизору.'],  # «меньше акцента на ь»
     'n2b2': ['Бьека́. Шутит, даже когда не смешно. Готовит — только по телевизору.', 'Бьека́ — шутит, даже когда не смешно. Готовит — только по телевизору.', 'Бьека́. Шутит, даже когда не смешно. Готовит — только по телевизору. '],
     'n2': ['Бьека. Шутит, даже когда не смешно. Готовит — только по телевизору.', 'Бека́. Шутит, даже когда не смешно. Готовит — только по телевизору.', 'Бьека́. Шутит, даже когда не смешно. Готовит — только по телевизору.'],
     'n10': ['Мама Бьеки живёт в Атрау.', 'Мама Беки́ живёт в Атрау.', 'Мама Бьеки́ живёт в Атрау.'],
     'n11': ['В двадцать ноль... три. Тьма дошла до Алмата. Ровной линией.', 'В двадцать — ноль... три. Тьма дошла до Алмата. Ровной линией.', 'В двадцать ноль. Три. Тьма дошла до Алмата. Ровной линией.'],
     'n5': ['Часы деда. Сорок лет безостановочно... Запомните.', 'Часы деда. Сорок лет безостановочно.\n\nЗапомните.'],
     'n16': ['Ни све́та. Ни свя́зи. Но кто-то знал, куда стучать.', 'Ни света. Ни связи. Но кто-то знал, куда стучать.']}
PICK = json.loads(os.environ.get('PICK', '{}'))  # {"n2": 0, ...} — выбор пользователя → в ролик
for k, vs in V.items():
    fs = [tts(t, T + f'{k}-{i}.mp3') for i, t in enumerate(vs)]
    if k in PICK: subprocess.run(['cp', fs[PICK[k]], D + k + '.mp3'], check=True); continue
    inp = sum([['-i', f] for f in fs], []); fc = ''.join(f'[{i}]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-17,aresample=48000,apad=pad_dur=1.2[a{i}];' for i in range(len(fs)))
    fc += ''.join(f'[a{i}]' for i in range(len(fs))) + f'concat=n={len(fs)}:v=0:a=1'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-b:a', '160k', O + f'{k}-' + '-'.join('ABC'[:len(fs)]) + '.mp3'], check=True); print(k, 'ok')

# «перед Запомните дай 0,5 с паузы»: в выбранном дубле n5 удлинить уже существующую паузу перед последним словом до 0,5 с (тишиной, слово не режется)
def stretch_last_gap(f, out, want=.5):
    import numpy as np
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float)
    env = np.array([20 * np.log10(np.sqrt((a[i:i + 160] ** 2).mean()) + 1) for i in range(0, len(a) - 160, 160)]); on = env > 40; gaps, run, st = [], 0, 0
    for i, x in enumerate(on):
        if not x:
            if run == 0: st = i
            run += 1
        else:
            if run >= 6 and st > 5: gaps.append((st / 100, run / 100))
            run = 0
    g0, gl = gaps[-1]; add = max(0, want - gl); mid = g0 + gl / 2
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', f'[0]aformat=channel_layouts=mono,asplit[a][b];[a]atrim=0:{mid:.3f},asetpts=N/SR/TB[x];[b]atrim=start={mid:.3f},asetpts=N/SR/TB[y];anullsrc=r=44100:cl=mono,atrim=0:{add:.3f}[g];[x][g][y]concat=n=3:v=0:a=1', '-b:a', '160k', out], check=True)
    return gl, add
if 'n5' in PICK: print('n5 пауза было/добавлено', stretch_last_gap(T + f"n5-{PICK['n5']}.mp3", D + 'n5.mp3'))

# n11 выбран A, «паузу поменьше на 0,2»: в дубле A пауза «ноль…три» всего 0,26 с, длинная (0,53) — «три. | Тьма»; укорачиваем её (тишину, не звук)
def shrink_gap(f, out, after=.6, cut=.4):  # 2026-12-05: «0,2 поменьше ещё» — всего −0,4 (0,53 → 0,13)
    import numpy as np
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float)
    env = np.array([20 * np.log10(np.sqrt((a[i:i + 160] ** 2).mean()) + 1) for i in range(0, len(a) - 160, 160)]); on = env > 40; run, st = 0, 0
    for i, x in enumerate(on):
        if not x:
            if run == 0: st = i
            run += 1
        else:
            if run >= 20 and st / 100 > after: break
            run = 0
    g0, gl = st / 100, run / 100; mid = g0 + gl / 2
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', f'[0]aformat=channel_layouts=mono,asplit[a][b];[a]atrim=0:{mid - cut / 2:.3f},asetpts=N/SR/TB[x];[b]atrim=start={mid + cut / 2:.3f},asetpts=N/SR/TB[y];[x][y]concat=n=2:v=0:a=1', '-b:a', '160k', out], check=True)
    return g0, gl
if 'n11' in PICK: print('n11 пауза (начало, длина) → минус 0,2:', shrink_gap(T + f"n11-{PICK['n11']}.mp3", D + 'n11.mp3'))

# «Алматы — ы на 0,3 тяни» (вариант обработкой): в n11 (A) конечный гласный «Алмата» 2,645–2,735 с растянуть на +0,3 (rubberband, высота та же)
def stretch_vowel(f, out, a=2.645, b=2.735, add=.3):
    t = (b - a) / (b - a + add)
    fc = (f'[0]aformat=channel_layouts=mono,asplit=3[p][q][r];[p]atrim=0:{a + .01},asetpts=N/SR/TB[x];[q]atrim={a - .01}:{b + .01},asetpts=N/SR/TB,rubberband=tempo={t:.3f}:transients=smooth:window=long[v];'
          f'[r]atrim=start={b - .01},asetpts=N/SR/TB[y];[x][v]acrossfade=d=0.02[xv];[xv][y]acrossfade=d=0.02')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', fc, '-b:a', '160k', out], check=True)
if os.environ.get('VOWEL'): stretch_vowel(D + 'n11.mp3', T + 'n11-vowel.mp3'); print('vowel ok')
# V7c (2026-12-05): «Готовит только по телевизору убирай» — n2 = «Бе́ка» (n2b3-1) до конца «смешно.» (пауза 2,52–2,84 с, режем в тишине на 2,68)
if os.environ.get('N2CUT'):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', T + 'n2b3-1.mp3', '-af', 'atrim=0:2.68,afade=t=out:st=2.6:d=0.08', '-b:a', '160k', D + 'n2.mp3'], check=True); print('n2 cut ok')
