# V7b: проба казахского выговора городов (Атырау, Ақтөбе, Орал) у дикторши: v3 c language_code=kk → перенос тембра в голос дикторши (STS)
import os, sys, json, subprocess, urllib.request
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
ANCHOR = 'ScaQ3utur72x93jqMMeU'; OUT = '/home/user/video/projects/blackout/vo/proba-kk/'; T = OUT + 'tmp/'; os.makedirs(T, exist_ok=True)
def tts(text, lang, model='eleven_v3', voice=ANCHOR, st=.5):
    b = json.dumps({'text': text, 'model_id': model, 'language_code': lang, 'voice_settings': {'stability': st, 'similarity_boost': .8, 'style': .15, 'use_speaker_boost': True}}).encode()
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
    return urllib.request.urlopen(rq, timeout=120).read()
def sts(src, dst): subprocess.run(['python3', '/home/user/video/tools/vo-eleven-sts.py', ANCHOR, src, dst], check=True, env=os.environ)
def say(name, text, lang, model='eleven_v3', conv=True):
    f = T + name + '.mp3'; open(f, 'wb').write(tts(text, lang, model))
    if conv: g = T + name + '-sts.mp3'; sts(f, g); return g
    return f
def glue(files, out, gap=.15):
    inp = sum([['-i', x] for x in files], []); n = len(files)
    fc = ''.join(f'[{j}]silenceremove=start_periods=1:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse,aresample=44100,aformat=channel_layouts=mono[p{j}];' for j in range(n))
    fc += ''.join(f'anullsrc=r=44100:cl=mono,atrim=0:{gap}[g{j}];' for j in range(n - 1)) + ''.join(f'[p{j}]' + (f'[g{j}]' if j < n - 1 else '') for j in range(n)) + f'concat=n={2 * n - 1}:v=0:a=1'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-b:a', '160k', out], check=True)
ru = say('ru', 'Прости́те... Обесто́чены...', 'ru', 'eleven_multilingual_v2', conv=False)
# A: вся фраза по-казахски
sts_a = say('A', 'Простите... Обесточены Орал, Ақтөбе... Атырау...', 'kk'); glue([sts_a], OUT + 't4-A-vsya-po-kazakhski.mp3')
# B: города кириллицей по-русски, но язык kk
b = say('B', 'Орал, Актобе... Атырау...', 'kk'); glue([ru, b], OUT + 't4-B-goroda-kk.mp3')
# C: города казахскими буквами, язык kk
c = say('C', 'Орал, Ақтөбе... Атырау...', 'kk'); glue([ru, c], OUT + 't4-C-goroda-kk-bukvy.mp3')
# t5: «В Атырау» по-казахски + русская часть
ru5 = say('ru5', 'пога́с свет. Свя́зи с го́родом нет.', 'ru', 'eleven_multilingual_v2', conv=False)
k5 = say('k5', 'В Атырау', 'kk'); glue([k5, ru5], OUT + 't5-v-atyrau-kk.mp3', .05)
print('ok')
