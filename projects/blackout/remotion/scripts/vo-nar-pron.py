# Рассказчик V7b (2026-12-05): казахские имена без вклеек. Пользователь записал эталон слов (user-ref/nar-ref1/2.m4a → nw-*.wav).
# Каждая фраза озвучивается ЦЕЛИКОМ с разными написаниями слова; в дубле ищем участок, ближайший к эталону слова (MFCC + DTW по подпоследовательности),
# берём написание/дубль с наименьшим отличием. Голос latenight (aYIHaVW2uuV2iGj07rJH), v2, одна ровная настройка на все фразы.
import os, sys, json, subprocess, urllib.request, numpy as np, librosa
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
VID = 'aYIHaVW2uuV2iGj07rJH'; NAR_SET = {'stability': .8, 'similarity_boost': .8, 'style': .05, 'use_speaker_boost': True}
D = '/home/user/video/projects/blackout/assets/vo/s1/'; U = D + 'user-ref/'; T = D + 'nar-pron/'; os.makedirs(T, exist_ok=True)
def tts(text, f):
    if os.path.exists(f): return f
    b = json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2', 'language_code': 'ru', 'voice_settings': NAR_SET}).encode()
    open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VID}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'd', 'Content-Type': 'application/json'}), timeout=120).read()); return f
load = lambda f: librosa.load(f, sr=16000)[0]
def mf(y):
    m = librosa.feature.mfcc(y=y, sr=16000, n_mfcc=20, hop_length=160, n_fft=512)[1:]; return (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-6)
REF = {n: mf(load(U + f'nw-{n}.wav')) for n in ['2003', 'alihan', 'beka', 'atyrau', 'almaty', 'kbtu']}
def word_cost(take, n):  # лучший участок дубля под эталон слова
    X = mf(load(take)); R = REF[n]; Dm, wp = librosa.sequence.dtw(X=R, Y=X, subseq=True, metric='cosine')
    return float(Dm[-1, :].min() / R.shape[1])
def gap_after(take, a_word, b_word):  # пауза между словами (whisper) — для «ноль … три»
    from faster_whisper import WhisperModel
    global M
    try: M
    except NameError: M = WhisperModel('small', compute_type='int8')
    w = [(x.word.strip(' ,.!?…-').lower(), x.start, x.end) for s in M.transcribe(load(take), language='ru', word_timestamps=True)[0] for x in s.words]
    for i in range(len(w) - 1):
        if w[i][0].startswith(a_word[:3]) and w[i + 1][0].startswith(b_word[:2]): return w[i + 1][1] - w[i][2]
    return None
# id: [(текст для синтеза, {эталон-слово: вес})]
S = {
 'n1':  [('Девятнадцать пятьдесят восемь. Через пять минут весь Алматы погаснет.', ['almaty']), ('Девятнадцать пятьдесят восемь. Через пять минут весь Алмата погаснет.', ['almaty'])],
 'n2b': [('Сам он — из Атырау.', ['atyrau']), ('Сам он — из Атрау.', ['atyrau'])],
 'n4':  [('Алихан. Первый по GPA в КБТУ. У него всегда есть план.', ['alihan', 'kbtu']), ('Алихан. Первый по GPA в Кы-Бы-Ты-У. У него всегда есть план.', ['alihan', 'kbtu']),
         ('Алихан. Первый по джи-пи-эй в Кэ-Бэ-Тэ-У. У него всегда есть план.', ['alihan', 'kbtu'])],
 'n10': [('Мама Беки живёт в Атырау.', ['beka', 'atyrau']), ('Мама Беки живёт в Атрау.', ['beka', 'atyrau'])],
 'n11': [('В двадцать ноль... три тьма дошла до Алматы. Ровной линией.', ['2003', 'almaty']), ('В двадцать ноль... три тьма дошла до Алмата. Ровной линией.', ['2003', 'almaty'])],
}
TAKES = int(os.environ.get('TAKES', 2)); ONLY = sys.argv[1:]; res = {}
for k, vs in S.items():
    if ONLY and k not in ONLY: continue
    best = None
    for vi, (txt, ws) in enumerate(vs):
        for t in range(TAKES):
            f = tts(txt, T + f'{k}-v{vi}-t{t}.mp3'); c = sum(word_cost(f, n) for n in ws) / len(ws)
            g = gap_after(f, 'ноль', 'три') if k == 'n11' else None
            if g is not None: c += abs(g - .5) * 2  # пауза «ноль … три» ≈ 0,5 с
            print(k, vi, t, round(c, 3), f'пауза ноль-три {g:.2f}' if g is not None else '', txt)
            if best is None or c < best[0]: best = (c, f, txt)
    subprocess.run(['cp', best[1], D + k + '.mp3'], check=True); res[k] = {'file': os.path.basename(best[1]), 'text': best[2], 'cost': round(best[0], 3)}
    print('→', k, res[k])
json.dump(res, open(T + 'chosen.json', 'w'), ensure_ascii=False, indent=1)
