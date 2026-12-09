# ВЫБРАН C (вклейка), PICK=2. n1 (2026-12-05): «начальное Алматы замени конечным — бери Алматы из того, что выбрали» (n11 C: «Алматэ́», v2, «ы» +0,2 с).
# A, B — фраза целиком с «Алматэ́» + «ы» +0,2; C — вклейка слова «Алматы» из выбранного n11 в текущий n1 (для сравнения).
import os, sys, json, subprocess, urllib.request, numpy as np
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
src = open(os.path.dirname(os.path.abspath(__file__)) + '/vo-n11.py').read().split('outs = []')[0]; g = {}; exec(src, g)
D, T, O, SET, VID, M, pcm = g['D'], g['T'], g['O'], g['SET'], g['VID'], g['M'], g['pcm']
TXT = 'Девятнадцать пятьдесят восемь. Через пять минут весь Алматэ́ погаснет.'; PICK = os.environ.get('PICK')
outs = []
for i in range(2):
    f = T + f'n1y-{i}.mp3'
    if not os.path.exists(f):
        b = json.dumps({'text': TXT, 'model_id': 'eleven_multilingual_v2', 'language_code': 'ru', 'voice_settings': SET}).encode()
        open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VID}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'd', 'Content-Type': 'application/json'}), timeout=120).read())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ar', '44100', '-ac', '1', T + 'n1y.wav'], check=True)
    va, vb = g['vowel'](T + 'n1y.wav'); g['stretch'](T + 'n1y.wav', T + f'n1y-{i}-final.mp3', va, vb); print(i, 'ы', round(va, 3), round(vb, 3)); outs.append(T + f'n1y-{i}-final.mp3')
# C: вклейка
def word(f):
    a = pcm(f); w = [(x.word.strip(' ,.!?').lower(), x.start, x.end) for s in M.transcribe((a / 32768).astype(np.float32), language='ru', word_timestamps=True)[0] for x in s.words]
    i = next(n for n, x in enumerate(w) if 'лм' in x[0] or 'мат' in x[0] or 'мот' in x[0]); return w, i
w11, j = word(D + 'n11.mp3'); a11, b11 = w11[j][1], w11[j][2] - .02  # строго до конца слова: дальше пауза «.» (иначе лишняя пауза перед «погаснет»)
if w11[j][0].startswith('до'): a11 += .12  # «доалмоте» слитно — без «до»
w1, k = word(T + 'n1-cur.mp3') if os.path.exists(T + 'n1-cur.mp3') else (subprocess.run(['cp', D + 'old-v7/../n1.mp3', T + 'n1-cur.mp3']), word(T + 'n1-cur.mp3'))[1]
a1, b1 = w1[k][1], w1[k + 1][1] - .02
def fric_end(f, t):  # конец шипящего «сь» в «весь» рядом с t (whisper ставит границу рано и съедает «сь»)
    a = pcm(f); last = None
    for i in range(int((t - .15) * 16000), int((t + .2) * 16000), 80):
        x = a[i:i + 320]; S = np.abs(np.fft.rfft(x * np.hanning(len(x)))); fr = np.fft.rfftfreq(len(x), 1 / 16000)
        if S[fr > 3500].sum() / (S.sum() + 1e-9) > .5 and 20 * np.log10(np.sqrt((x ** 2).mean()) + 1) > 50: last = i / 16000
    return last + .015 if last else t
a1 = fric_end(T + 'n1-cur.mp3', a1)
fc = (f'[0]aformat=channel_layouts=mono,aresample=44100,asplit[p][q];[p]atrim=0:{a1:.3f},asetpts=N/SR/TB[x];[q]atrim=start={b1:.3f},asetpts=N/SR/TB[y];'
      f'[1]aformat=channel_layouts=mono,aresample=44100,atrim={a11:.3f}:{b11:.3f},asetpts=N/SR/TB[m];[x][m]acrossfade=d=0.015[xm];[xm][y]acrossfade=d=0.015')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', T + 'n1-cur.mp3', '-i', D + 'n11.mp3', '-filter_complex', fc, '-b:a', '160k', T + 'n1-splice.mp3'], check=True); outs.append(T + 'n1-splice.mp3')
print('вклейка: из n11', round(a11, 2), round(b11, 2), 'в n1', round(a1, 2), round(b1, 2))
if PICK is not None: subprocess.run(['cp', outs[int(PICK)], D + 'n1.mp3'], check=True); print('в ролик', outs[int(PICK)])
else:
    inp = sum([['-i', f] for f in outs], []); fc = ''.join(f'[{i}]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-17,aresample=48000,apad=pad_dur=1.2[a{i}];' for i in range(len(outs))) + ''.join(f'[a{i}]' for i in range(len(outs))) + f'concat=n={len(outs)}:v=0:a=1'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-b:a', '160k', O + 'n1-almaty-A-B-C.mp3'], check=True); print('ok')
