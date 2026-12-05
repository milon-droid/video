# 4-я проба рассказчика (2026-12-05): latenight оригинал (v2) + казахские слова вклейкой, как у дикторши (v3 kk тем же голосом);
# «ноль» [0,5 с] «три» — два куска. Пользователь: «Бэка, Атырау — Ы тянет, У с акцентом, Алматы — Ы тянет»
import os, sys, json, subprocess, urllib.request, numpy as np
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
from faster_whisper import WhisperModel
VID = 'aYIHaVW2uuV2iGj07rJH'; O = '/home/user/video/projects/blackout/vo/proba-nar/v4/'; T = O + 'tmp/'; os.makedirs(T, exist_ok=True)
def tts(text, f, kk=False):
    if os.path.exists(f): return
    b = {'text': text, 'model_id': 'eleven_v3' if kk else 'eleven_multilingual_v2', 'language_code': 'kk' if kk else 'ru',
         'voice_settings': {'stability': .5, 'similarity_boost': .9, 'style': 0, 'use_speaker_boost': True} if kk else {'stability': .8, 'similarity_boost': .8, 'style': .05, 'use_speaker_boost': True}}
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VID}?output_format=mp3_44100_128', data=json.dumps(b).encode(), headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
    open(f, 'wb').write(urllib.request.urlopen(rq, timeout=180).read()); print('tts', os.path.basename(f))
norm = 'loudnorm=I=-16:TP=-1.5:LRA=11'
def wav(src, dst, trim=True):
    af = 'highpass=f=60,' + ('silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04,areverse,' if trim else '') + norm
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ar', '48000', '-ac', '1', dst], check=True); return dst
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
M = WhisperModel('small', compute_type='int8')
pcm = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
words = lambda f: [(w.word.strip(' ,.!?…-—').lower(), w.start, w.end) for s in M.transcribe(pcm(f), language='ru', word_timestamps=True)[0] for w in s.words]
def cut(f, a, b, out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'atrim={a:.3f}:{b:.3f},asetpts=N/SR/TB', out], check=True); return out
def sil(s, out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r=48000:cl=mono', '-t', f'{s}', out], check=True); return out
def join(parts, out):  # части + loudnorm; короткий кроссфейд не нужен — стыки по паузам между словами
    open(T + 'list.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + 'list.txt', '-af', norm, '-ar', '48000', '-ac', '1', out], check=True); return out
# казахские слова (голос тот же, v3 kk)
KK = {'атырау': 'Атырау.', 'алматы': 'Алматы', 'беки': 'Беки'}
for k, t in KK.items(): tts(t, T + f'kk-{k}.mp3', kk=True); wav(T + f'kk-{k}.mp3', T + f'kk-{k}.wav')
def swap(base, out, keys):
    """заменить в base слова из keys казахскими (границы — whisper)"""
    w = words(base); print(os.path.basename(out), [(x[0], round(x[1], 2), round(x[2], 2)) for x in w]); parts, t, n = [], 0., 0
    for i, (wd, a, b) in enumerate(w):
        k = next((k for k in keys if wd.startswith(k[:3]) or k[2:5] in wd or (k == 'атырау' and (wd.startswith(('ат', 'ват', 'во')) or any(x in wd for x in ('трау', 'троу', 'рау', 'рао'))))), None)
        if not k: continue
        a2 = a + (.1 if wd.startswith(('в', 'во')) and k == 'атырау' else 0)  # «вАтырау» слилось — оставить «в»
        b2 = w[i + 1][1] - .02 if i + 1 < len(w) else dur(base)
        parts += [cut(base, t, a2, T + f'{n}.wav'), sil(.03, T + f'{n}g.wav'), T + f'kk-{k}.wav', sil(.05 if i + 1 < len(w) else 0, T + f'{n}h.wav')]; t = b2; n += 1
    if t < dur(base): parts.append(cut(base, t, dur(base), T + f'{n}.wav'))
    return join(parts, out)
L = [('n1', 'Девятнадцать пятьдесят восемь. Через пять минут весь Алматы погаснет.', ['алматы']),
     ('n2b', 'Сам он — из Атырау.', ['атырау']), ('n10', 'Мама Беки живёт в Атырау.', ['беки', 'атырау'])]
outs = []
for k, txt, keys in L: tts(txt, T + k + '.mp3'); outs.append(swap(wav(T + k + '.mp3', T + k + '-ru.wav'), O + k + '.wav', keys))
# n11: «В двадцать ноль» [0,5 с] «три тьма дошла до Алматы. Ровной линией.»
tts('В двадцать ноль', T + 'n11a.mp3'); tts('три. Тьма дошла до Алматы. Ровной линией.', T + 'n11b.mp3')
b = swap(wav(T + 'n11b.mp3', T + 'n11b-ru.wav'), T + 'n11b-kk.wav', ['алматы'])
outs.append(join([wav(T + 'n11a.mp3', T + 'n11a.wav'), sil(.5, T + 'p05.wav'), b], O + 'n11.wav'))
allp = []
for i, f in enumerate(outs): allp += [f] + ([sil(1.0, T + f'gap{i}.wav')] if i < len(outs) - 1 else [])
join(allp, T + 'all.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', T + 'all.wav', '-b:a', '160k', O + 'latenight-kk.mp3'], check=True); print('ok')
