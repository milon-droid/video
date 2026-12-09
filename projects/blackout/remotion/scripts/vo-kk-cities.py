# V7b: казахский выговор только названий городов у дикторши (пользователь: «всё нравится, кроме Атырау и Ақтөбе»):
# v3 language_code=kk голосом дикторши → вклейка вместо слов в готовых t4/t5 (границы слов — faster-whisper)
import os, sys, json, subprocess, urllib.request, numpy as np
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
from faster_whisper import WhisperModel
ANCHOR = 'ScaQ3utur72x93jqMMeU'; D = '/home/user/video/projects/blackout/assets/vo/s1/'; K = D + 'kk/'; os.makedirs(K, exist_ok=True)
def tts(text, f, voice=ANCHOR):
    if os.path.exists(f) and not os.environ.get('FORCE'): return
    b = json.dumps({'text': text, 'model_id': 'eleven_v3', 'language_code': 'kk', 'voice_settings': {'stability': .5, 'similarity_boost': .8, 'style': .15, 'use_speaker_boost': True}}).encode()
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
    open(f, 'wb').write(urllib.request.urlopen(rq, timeout=120).read())
NAR = 'txnCCHHGKmYIwrn7HfHQ'
if os.environ.get('ONLY') in (None, '', 't5', 't4'): tts('Ақтөбе... Атырау...', K + 't4-cities.mp3'); tts('Атырау', K + 't5-city.mp3')
pcm = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
M = WhisperModel('small', compute_type='int8')
words = lambda f: [(w.word.strip(' ,.!?…-').lower(), w.start, w.end) for s in M.transcribe(pcm(f), language='ru', word_timestamps=True)[0] for w in s.words]
norm = 'loudnorm=I=-16:TP=-1.5:LRA=11'
def clean(src, dst): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', 'highpass=f=70,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.05,areverse,' + norm, '-ar', '48000', '-ac', '2', dst], check=True)
def splice(base, a, b, ins, out, gap_a=.08, gap_b=.06):
    # base[0:a] + пауза + ins + пауза + base[b:]
    fc = (f'[0]atrim=0:{a:.3f},asetpts=N/SR/TB[x];[0]atrim=start={b:.3f},asetpts=N/SR/TB[y];[1]aresample=48000,aformat=channel_layouts=stereo[m];'
          f'anullsrc=r=48000:cl=stereo,atrim=0:{gap_a}[g1];anullsrc=r=48000:cl=stereo,atrim=0:{gap_b}[g2];[x][g1][m][g2][y]concat=n=5:v=0:a=1,{norm}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', base, '-i', ins, '-filter_complex', fc, '-ar', '48000', '-ac', '2', out], check=True)
# t4: «Прости́те... Обесто́чены О-ра́л, | Ақтөбе... Атырау...» — заменить всё после «Орал»
if not os.path.exists(D + 't4-ru.wav'): os.rename(D + 't4.wav', D + 't4-ru.wav')
if os.environ.get('ONLY') in (None, '', 't4'):
  w = words(D + 't4-ru.wav'); print('t4', [(x[0], round(x[1], 2)) for x in w])
  i = next(n for n, x in enumerate(w) if x[0].startswith(('акт', 'ақт', 'акч')))
  clean(K + 't4-cities.mp3', K + 't4-cities.wav'); dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', D + 't4-ru.wav'], capture_output=True, text=True).stdout)
  splice(D + 't4-ru.wav', w[i][1] - .03, dur, K + 't4-cities.wav', D + 't4.wav', gap_a=.12, gap_b=0)
if os.environ.get('ONLY') in (None, '', 't5'):
  # t5: «В | Атырау | погас свет…» — заменить слово «Атырау»
  if not os.path.exists(D + 't5-ru.wav'): os.rename(D + 't5.wav', D + 't5-ru.wav')
  w = words(D + 't5-ru.wav'); print('t5', [(x[0], round(x[1], 2)) for x in w])
  j = next(n for n, x in enumerate(w) if 'ат' in x[0] or 'тра' in x[0] or 'тыр' in x[0]); k = next(n for n, x in enumerate(w) if n > j and x[0].startswith(('пог', 'паг')))
  clean(K + 't5-city.mp3', K + 't5-city.wav'); splice(D + 't5-ru.wav', w[j][1] + (.13 if w[j][0].startswith('в') else -.02),  # «В» слилось с «Атырау» — оставляем первые 0,13 с
         w[k][1] - .03, K + 't5-city.wav', D + 't5.wav', gap_a=.02, gap_b=.06)

# рассказчик: «…из Атырау.», «…живёт в Атырау.» — последнее слово заменить
if os.environ.get('ONLY') in (None, '', 'nar'):
  tts('Атырау.', K + 'nar-city.mp3', NAR); clean(K + 'nar-city.mp3', K + 'nar-city.wav')
  for k in ('n2b', 'n10'):
    if not os.path.exists(D + k + '-ru.wav') or os.environ.get('FORCE'): os.replace(D + k + '.wav', D + k + '-ru.wav')
    w = words(D + k + '-ru.wav'); print(k, [(x[0], round(x[1], 2)) for x in w])
    j = max(n for n, x in enumerate(w) if 'тр' in x[0] or 'тыр' in x[0] or x[0].startswith('ат'))
    a = w[j][1] + (.13 if w[j][0].startswith('в') else -.02)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', D + k + '-ru.wav'], capture_output=True, text=True).stdout)
    splice(D + k + '-ru.wav', a, dur, K + 'nar-city.wav', D + k + '.wav', gap_a=.02, gap_b=0)
print('ok')
