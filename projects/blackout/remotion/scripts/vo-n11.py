# n11 (2026-12-05): «дай просто слово Алматы, Ы с акцентом (ударение), и Ы на 0,2 побольше».
# Дубли целиком «…до Алматы́…» → паузы как в утверждённом A (ноль–три ≤0,26, «три.|Тьма» 0,13) → конечное «ы» +0,2 с (rubberband, высота та же).
import os, sys, json, subprocess, urllib.request, numpy as np
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
from faster_whisper import WhisperModel
VID = 'aYIHaVW2uuV2iGj07rJH'; SET = {'stability': .8, 'similarity_boost': .8, 'style': .05, 'use_speaker_boost': True}
D = '/home/user/video/projects/blackout/assets/vo/s1/'; T = D + 'nar-fix/'; O = '/home/user/video/projects/blackout/vo/proba-nar/v7/'
# ВЫБРАН C («Алматэ́», v2): PICK=2. 2026-12-05: «по-русски Алматы читаешь» → варианты казахского: v3 language kk (как города у дикторши, «Шикарно»), написания
VARS = [('kk3', 'eleven_v3', 'kk', 'В двадцать ноль... три. Тьма дошла до Алматы. Ровной линией.'), ('kk3b', 'eleven_v3', 'kk', 'В двадцать ноль... три. Тьма дошла до Алматы. Ровной линией. '),
        ('ae', 'eleven_multilingual_v2', 'ru', 'В двадцать ноль... три. Тьма дошла до Алматэ́. Ровной линией.'), ('ru3', 'eleven_v3', 'ru', 'В двадцать ноль... три. Тьма дошла до Алматы́. Ровной линией.')]
N = len(VARS); PICK = os.environ.get('PICK')
pcm = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float)
envf = lambda a, h=160: np.array([20 * np.log10(np.sqrt((a[i:i + h] ** 2).mean()) + 1) for i in range(0, len(a) - h, h)])
def gaps(f):
    on = envf(pcm(f)) > 40; run = st = 0; out = []
    for i, x in enumerate(on):
        if not x:
            if run == 0: st = i
            run += 1
        else:
            if run >= 15 and st / 100 > .5: out.append((st / 100, run / 100))
            run = 0
    return out
def setgap(f, out, g0, gl, want):
    mid = g0 + gl / 2; cut = max(0, gl - want)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', f'[0]aformat=channel_layouts=mono,asplit[a][b];[a]atrim=0:{mid - cut / 2:.3f},asetpts=N/SR/TB[x];[b]atrim=start={mid + cut / 2:.3f},asetpts=N/SR/TB[y];[x][y]concat=n=2:v=0:a=1', '-ar', '44100', out], check=True)
M = WhisperModel('small', compute_type='int8')
def vowel(f):  # конечный гласный «Алматы»: после последней смычки «т» внутри слова, пока громкость > пик−18 дБ
    a = pcm(f); w = [(x.word.strip(' ,.!?').lower(), x.start, x.end) for s in M.transcribe((a / 32768).astype(np.float32), language='ru', word_timestamps=True)[0] for x in s.words]
    s0, s1 = next((x[1], x[2]) for x in w if x[0].startswith('алм') or 'лм' in x[0] or 'мат' in x[0] or 'мот' in x[0])  # в kk «до Алматы» слитно: «долмоты»
    e = envf(a, 80); i0, i1 = int((s0 + .5 * (s1 - s0)) / .005), int(s1 / .005)  # смычка «т» — минимум внутри второй половины слова
    dip = i0 + int(np.argmin(e[i0:i1])); st = dip
    while st < len(e) - 1 and e[st] < 52: st += 1  # начало «ы» (после взрыва «т»)
    k = st
    while k < len(e) - 1 and e[k] > 45: k += 1  # конец «ы» — громкость падает в тишину
    a_, b_ = st * .005 + .015, k * .005 - .015
    return (a_, b_) if b_ - a_ > .04 else (s1 - .12, s1 - .02)  # не нашли — последние 0,1 с слова
def stretch(f, out, a, b, add=.2):
    t = (b - a) / (b - a + add)
    fc = (f'[0]aformat=channel_layouts=mono,asplit=3[p][q][r];[p]atrim=0:{a + .01},asetpts=N/SR/TB[x];[q]atrim={a - .01}:{b + .01},asetpts=N/SR/TB,rubberband=tempo={t:.3f}:transients=smooth:window=long[v];'
          f'[r]atrim=start={b - .01},asetpts=N/SR/TB[y];[x][v]acrossfade=d=0.02[xv];[xv][y]acrossfade=d=0.02')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-filter_complex', fc, '-b:a', '160k', out], check=True)
outs = []
for i in range(N):
    tag, model, lang, TXT = VARS[i]; f = T + f'n11z-{tag}.mp3'
    if not os.path.exists(f):
        b = json.dumps({'text': TXT, 'model_id': model, 'language_code': lang, 'voice_settings': SET if model != 'eleven_v3' else {'stability': 1.0, 'similarity_boost': .8, 'style': 0, 'use_speaker_boost': True}}).encode()
        open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VID}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'd', 'Content-Type': 'application/json'}), timeout=120).read())
    G = gaps(f); (a0, al), (b0, bl) = G[0], G[1]
    setgap(f, T + 'y1.wav', b0, bl, .13); setgap(T + 'y1.wav', T + 'y2.wav', a0, al, min(al, .26))
    va, vb = vowel(T + 'y2.wav'); stretch(T + 'y2.wav', T + f'n11z-{tag}-final.mp3', va, vb); print(i, 'паузы', G[:2], 'ы', round(va, 3), round(vb, 3), round(vb - va, 3), '→ +0,2'); outs.append(T + f'n11z-{tag}-final.mp3')
if PICK is not None: subprocess.run(['cp', outs[int(PICK)], D + 'n11.mp3'], check=True); print('в ролик', outs[int(PICK)])
else:
    inp = sum([['-i', f] for f in outs], []); fc = ''.join(f'[{i}]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-17,aresample=48000,apad=pad_dur=1.2[a{i}];' for i in range(len(outs))) + ''.join(f'[a{i}]' for i in range(len(outs))) + f'concat=n={len(outs)}:v=0:a=1'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-b:a', '160k', O + 'n11-almaty-kk-A-B-C-D.mp3'], check=True); print('ok')
