# V7b: проба нового рассказчика — «глубокий низкий, будто джазовый»; тон одинаковый во всех фразах (высокая стабильность, без тегов);
# Алматы/Атырау/КБТУ/Алихан — без знаков ударения и без вклеек
import os, sys, json, subprocess, urllib.request
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
V0 = {'prince-nur': 'gJEfHTTiifXEDmO687lC', 'alex-t': 'tVMeJ1ODl31s5JrEseFK', 'andrey': 'BSHXGMo79997FXiMWBpt', 'adi-kz': 'wbGUrCE6cHpRbU9idaMy'}
# 2-я проба (2026-12-05): «прошу низкий — даёшь высокие». Отбор по замеру высоты образцов (F0), а не по описанию
V = {'mystery-63hz': 'd1YGmoZ35cLrWzsQ4MUR', 'andrey-75hz': 'YVzZgJXzmJLOqP7aJOnD', 'john-77hz': '9mzS0DU8EPXG0Pt2VkVF', 'arthur-82hz': 'iYMRkaJMA0qIuY9moBHL', 'latenight-68hz': 'aYIHaVW2uuV2iGj07rJH'}
L = ['Алихан. Первый по GPA в КБТУ. У него всегда есть план.', 'В двадцать ноль три тьма дошла до Алматы. Ровной линией.', 'Мама Беки живёт в Атырау.']
O = '/home/user/video/projects/blackout/vo/proba-nar/'; os.makedirs(O + 'tmp', exist_ok=True)
for name, vid in V.items():
    fs = []
    for i, txt in enumerate(L):
        f = f'{O}tmp/{name}-{i}.mp3'
        if not os.path.exists(f):
            b = json.dumps({'text': txt, 'model_id': 'eleven_multilingual_v2', 'language_code': 'ru', 'voice_settings': {'stability': .8, 'similarity_boost': .8, 'style': .05, 'use_speaker_boost': True}}).encode()
            rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
            open(f, 'wb').write(urllib.request.urlopen(rq, timeout=120).read())
        fs.append(f)
    inp = sum([['-i', x] for x in fs], []); n = len(fs)
    fc = ''.join(f'[{j}]aresample=44100,aformat=channel_layouts=mono,loudnorm=I=-16,aresample=44100[p{j}];' for j in range(n)) + ''.join(f'anullsrc=r=44100:cl=mono,atrim=0:0.7[g{j}];' for j in range(n - 1))
    fc += ''.join(f'[p{j}]' + (f'[g{j}]' if j < n - 1 else '') for j in range(n)) + f'concat=n={2 * n - 1}:v=0:a=1'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-b:a', '160k', f'{O}rasskazchik-{name}.mp3'], check=True); print(name, 'ok')
