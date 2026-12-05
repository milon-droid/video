# 5-я проба (2026-12-05): вклейка слов дала «несуразицу» (казахские слова в 2–2,3 раза длиннее, свой тон, Алматы на 20 Гц выше).
# Новый способ: фразу ЦЕЛИКОМ читает казахский рассказчик Adi (произношение и ритм — его), потом speech-to-speech в тембр latenight.
import os, sys, json, subprocess, urllib.request
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
ADI, LATE = 'wbGUrCE6cHpRbU9idaMy', 'aYIHaVW2uuV2iGj07rJH'; O = '/home/user/video/projects/blackout/vo/proba-nar/v5/'; T = O + 'tmp/'; os.makedirs(T, exist_ok=True)
def tts(text, f, model, lang):
    if os.path.exists(f): return f
    st = {'stability': .8, 'similarity_boost': .8, 'style': .05, 'use_speaker_boost': True} if model == 'eleven_multilingual_v2' else {'stability': 1.0, 'similarity_boost': .8, 'style': 0, 'use_speaker_boost': True}
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{ADI}?output_format=mp3_44100_128', data=json.dumps({'text': text, 'model_id': model, 'language_code': lang, 'voice_settings': st}).encode(), headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
    open(f, 'wb').write(urllib.request.urlopen(rq, timeout=180).read()); print('tts', os.path.basename(f)); return f
def sts(src, out):
    if not os.path.exists(out): subprocess.run(['python3', '/home/user/video/tools/vo-eleven-sts.py', LATE, src, out, '--stability', '.7', '--similarity', '.95'], check=True, env=os.environ)
    return out
norm = 'loudnorm=I=-16:TP=-1.5:LRA=11'
def wav(src, dst): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.05,areverse', '-ar', '48000', '-ac', '1', dst], check=True); return dst
def sil(s, out): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(s), out], check=True); return out
def join(parts, out):
    open(T + 'l.txt', 'w').write(''.join(f"file '{p}'\n" for p in parts))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', T + 'l.txt', '-af', norm, '-ar', '48000', '-ac', '1', out], check=True); return out
L = [('n1', ['Девятнадцать пятьдесят восемь. Через пять минут весь Алматы погаснет.']), ('n2b', ['Сам он — из Атырау.']),
     ('n10', ['Мама Беки живёт в Атырау.']), ('n11', ['В двадцать ноль', 'три. Тьма дошла до Алматы. Ровной линией.'])]
for var, model, lang in [('v2ru', 'eleven_multilingual_v2', 'ru'), ('v3kk', 'eleven_v3', 'kk')]:
    allp = []
    for k, parts in L:
        ws = [wav(sts(tts(t, T + f'{var}-{k}-{i}.mp3', model, lang), T + f'{var}-{k}-{i}-late.mp3'), T + f'{var}-{k}-{i}.wav') for i, t in enumerate(parts)]
        if len(ws) == 2: ws = [ws[0], sil(.5, T + 'p05.wav'), ws[1]]
        allp += [join(ws, O + f'{var}-{k}.wav'), sil(1.0, T + 'g1.wav')]
    join(allp[:-1], T + f'{var}-all.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', T + f'{var}-all.wav', '-b:a', '160k', O + f'latenight-{var}.mp3'], check=True); print(var, 'ok')
