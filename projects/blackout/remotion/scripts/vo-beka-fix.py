# Бека V7b, рецепты по отзыву (2026-12-05) — vo-eleven.py эти реплики не синтезирует, только чистит (mp3 готовы здесь):
#  h1+h2: «Вы кого-нибудь ждёте?» — ОДИН дубль шёпотом, слитно; режем по словам: h1 = «Вы» [0,2] «кого-нибудь», h2 = «ждёте?» (в ролике через 0,3 после h1)
#  b10/b11: «Приятного нам аппе» — позитивно; [0,4]; «тита» — обычным тоном
#  b8: «Атырау?..» — v3 kk (казахский выговор) → speech-to-speech в голос Беки (в kk тембр был «другой»)
import os, sys, json, subprocess, urllib.request, numpy as np
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
from faster_whisper import WhisperModel
BEKA = 'Bh9UAT9q8DXHyT4conoC'; D = '/home/user/video/projects/blackout/assets/vo/s1/'; T = D + 'beka-fix/'; os.makedirs(T, exist_ok=True)
ONLY = sys.argv[1:]
def tts(text, f, lang='ru', st=0.0):
    b = json.dumps({'text': text, 'model_id': 'eleven_v3', 'language_code': lang, 'voice_settings': {'stability': st, 'similarity_boost': .75, 'style': .35, 'use_speaker_boost': True}}).encode()
    open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{BEKA}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'd', 'Content-Type': 'application/json'}), timeout=120).read()); return f
pcm = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
def voiced(f):  # доля звонких кадров: шёпот < 40 %
    a = pcm(f) * 32768; n = 1024; v = t = 0
    for i in range(0, len(a) - n, 512):
        x = a[i:i + n]
        if np.sqrt((x ** 2).mean()) < 300: continue
        t += 1; x = x - x.mean(); r = np.correlate(x, x, 'full')[n - 1:]; k = 26 + np.argmax(r[26:290]); v += r[k] > .5 * r[0]
    return v / max(t, 1)
M = None
def words(f):
    global M; M = M or WhisperModel('small', compute_type='int8')
    return [(w.word.strip(' ,.!?…-').lower(), w.start, w.end) for s in M.transcribe(pcm(f), language='ru', word_timestamps=True)[0] for w in s.words]
def cut(f, a, b, out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'atrim={max(a, 0):.3f}:{b:.3f},asetpts=N/SR/TB,afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse', '-ar', '44100', '-ac', '1', out], check=True); return out
def sil(s, out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(s), out], check=True); return out
def join(parts, out):
    open(T + 'l.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + 'l.txt', '-b:a', '160k', out], check=True); return out
if not ONLY or 'h1' in ONLY:
    best = None
    for i in range(3):  # до 3 дублей: нужен шёпот и 3 распознанных слова
        f = T + f'h-{i}.mp3'
        if not os.path.exists(f): tts('[whispers] Вы кого-нибудь ждёте?', f)
        w = words(f); w = [w[0], (' '.join(x[0] for x in w[1:-1]), w[1][1], w[-2][2]), w[-1]] if len(w) >= 3 else w; vc = voiced(f); print('дубль', i, round(vc, 2), [x[0] for x in w])
        if len(w) == 3 and (best is None or vc < best[1]): best = (f, vc, w)
        if best and best[1] < .4: break
    f, _, w = best
    # тег [whispers] у этого голоса шёпота не даёт (9 дублей, 60–90 % звонких) → настоящий шёпот обработкой (tools/whisperize.py, ~4 %)
    subprocess.run(['python3', '/home/user/video/tools/whisperize.py', f, T + 'h-wh.wav'], check=True); f = T + 'h-wh.wav'
    (_, a0, b0), (_, a1, b1), (_, a2, b2) = w; e = lambda x: x + .04
    join([cut(f, a0 - .03, min(e(b0), a1), T + 'w0.wav'), sil(.2, T + 's02.wav'), cut(f, a1 - .02, min(e(b1), a2), T + 'w1.wav')], D + 'h1.mp3')
    join([cut(f, a2 - .02, e(b2) + .15, T + 'w2.wav')], D + 'h2.mp3')
if not ONLY or 'b10' in ONLY:
    if not os.path.exists(T + 'b10.mp3'): tts('[cheerful, positive] Приятного нам аппе...', T + 'b10.mp3')
    subprocess.run(['cp', T + 'b10.mp3', D + 'b10.mp3'], check=True)
    # «тита» отдельно звучала «не его голосом» → вырезаем из целой фразы обычным тоном (тот же голос, stability 0, как все реплики Беки)
    f = T + 'b11-full.mp3'
    if not os.path.exists(f): tts('Приятного нам аппетита.', f)
    w = words(f); a, b = next((x[1], x[2]) for x in w if x[0].startswith('апп'))
    e = pcm(f); hop = 80; env = np.array([np.sqrt((e[i:i + hop] ** 2).mean()) for i in range(0, len(e) - hop, hop)])  # 5 мс
    lo, hi = int((a + .35 * (b - a)) * 200), int((a + .6 * (b - a)) * 200); sp = (lo + int(np.argmin(env[lo:hi]))) / 200  # смычка «т» в «аппе|тита»
    print('аппетита', round(a, 2), round(b, 2), 'разрез', sp)
    join([cut(f, sp - .01, b + .25, T + 'tita.wav')], D + 'b11.mp3')
if not ONLY or 'b8' in ONLY:
    src = T + 'b8-kk.mp3'
    if not os.path.exists(src): tts('[shocked, breathless] Атырау?..', src, 'kk')
    subprocess.run(['cp', src, D + 'b8.mp3'], check=True)  # пользователь: «Атырау лучше верни как было» — чистый kk, без переноса тембра
print('ok')
# 2026-12-05 (итог): синтез и обработка не дали нужного («тита ужасно», «тихий голос — пиздец») → ПОЛЬЗОВАТЕЛЬ ЗАПИСАЛ ИНТОНАЦИЮ САМ,
# голос Беки — speech-to-speech поверх его записи (user-ref/ref-*.wav → sts-*.mp3). Тайминги — по огибающей sts-файлов.
if 'user' in ONLY:
    U = D + 'user-ref/'
    for k, src, a, b in [('h1', 'sts-h.mp3', .15, 1.75), ('h2', 'sts-h.mp3', 2.55, 3.62), ('b10', 'sts-b10.mp3', 0, 2.41), ('b11', 'sts-b11.mp3', .1, 1.16)]:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', U + src, '-af', f'atrim={a}:{b},asetpts=N/SR/TB,afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse', '-b:a', '160k', D + k + '.mp3'], check=True)
    B8 = os.environ.get('B8')  # какой из 3 дублей «Атырау» выбрал пользователь
    if B8: subprocess.run(['cp', U + f'sts-b8-{B8}.mp3', D + 'b8.mp3'], check=True)
    print('user ok')
# 2026-12-05 (финал): «я дал запись, чтобы он понял, как озвучить, а он вставил мой голос» → запись пользователя = ЭТАЛОН,
# голос — собственный синтез Беки: scripts/vo-match-ref.py делает 4 дубля и берёт ближайший по паузам и мелодии. h2 и b11 убраны (фраза целиком).
if 'match' in ONLY:
    U = D + 'user-ref/'
    for k, ref, txt in [('h1', 'ref-h.wav', '[quietly, scared] Вы... кого-нибудь... ждёте?'), ('b10', 'ref-b1011.wav', '[cheerful] Приятного нам аппе... [normal tone] тита.')]:
        subprocess.run(['python3', os.path.dirname(os.path.abspath(__file__)) + '/vo-match-ref.py', BEKA, U + ref, txt, U + f'm-{k}.mp3', '4'], check=True, env=os.environ)
        subprocess.run(['cp', U + f'm-{k}.mp3', D + k + '.mp3'], check=True)
# 2026-12-05: «на тита ещё 0,2 с паузы» — в b10 (дубль m-b10 = take3) пауза «аппе… | тита» 2,22–2,62 с: вставить 0,2 с тишины в её середину (слово не режется)
# «на начальную шёпот» — голос Беки шептать не умеет (23 дубля, 70–90 % звонких) → шёпот голосом Diego (pqKhcs5nbXnVICHGV1oI, шепчущий из библиотеки;
# у шёпота нет высоты голоса — подмена почти не слышна), 4 дубля, ближайший к эталону: user-ref/w-h1.mp3
if 'final' in ONLY:
    U = D + 'user-ref/'
    subprocess.run(['cp', U + 'w-h1.mp3', D + 'h1.mp3'], check=True)  # w3-h1.take0: ближе всех к шёпот-эталону пользователя ref-hw.wav (ref-261205c)
    subprocess.run(['cp', U + 'w-a11.mp3', D + 'a11.mp3'], check=True)  # «Соседи так не стучат» — тоже Diego (пользователь: «с Диего обе реплики, где тишина»), take2: 11 % звонких
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', U + 'm-b10.mp3', '-filter_complex', '[0]asplit[a][b];[a]atrim=0:2.42,asetpts=N/SR/TB[x];[b]atrim=start=2.42,asetpts=N/SR/TB[y];anullsrc=r=44100:cl=mono,atrim=0:0.2[g];[x]aformat=channel_layouts=mono[x1];[y]aformat=channel_layouts=mono[y1];[x1][g][y1]concat=n=3:v=0:a=1', '-b:a', '160k', D + 'b10.mp3'], check=True)
    # Диас «Кто это?..» (d7): голос Max шепчет наполовину (42–83 % звонких) → шепчущий Zayn (D5TZi5xGzBoJjBT4GONI), 0 % звонких; другой, чем у Беки (Diego)
    subprocess.run(['cp', U + 'w-d7.mp3', D + 'd7.mp3'], check=True)
    print('final ok')
