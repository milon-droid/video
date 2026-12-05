# 3-я проба рассказчика (2026-12-05): latenight ниже + казахское произношение (ударение на последний слог: Беки́, Атырау́, Алматы́) + «ноль, три» раздельно
import os, sys, json, subprocess, urllib.request
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
VID = 'aYIHaVW2uuV2iGj07rJH'
L = [('1a', 'v2', 'Мама Беки́ живёт в Атырау́.'), ('1b', 'v2', 'Мама Беки́ живёт в Атрау́.'), ('1c', 'v3', 'Мама Беки́ живёт в Атырау́.'),
     ('2a', 'v2', 'В двадцать ноль, три тьма дошла до Алматы́. Ровной линией.'), ('2b', 'v2', 'В двадцать ноль — три тьма дошла до Алматы. Ровной линией.'),
     ('2c', 'v3', 'В двадцать ноль, три тьма дошла до Алматы́. Ровной линией.'), ('3a', 'v2', 'Сам он — из Атырау́.')]
O = '/home/user/video/projects/blackout/vo/proba-nar/v3/'; os.makedirs(O + 'tmp', exist_ok=True)
for k, m, txt in L:
    f = f'{O}tmp/{k}.mp3'
    if not os.path.exists(f):
        b = {'text': txt, 'model_id': 'eleven_multilingual_v2' if m == 'v2' else 'eleven_v3', 'language_code': 'ru',
             'voice_settings': {'stability': .8 if m == 'v2' else 1.0, 'similarity_boost': .8, 'style': .05 if m == 'v2' else 0, 'use_speaker_boost': True}}
        rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VID}?output_format=mp3_44100_128', data=json.dumps(b).encode(), headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
        open(f, 'wb').write(urllib.request.urlopen(rq, timeout=180).read()); print(k, 'ok')
# собрать: оригинал и ниже на 2 полутона (rubberband, форманты сохранены)
for tag, af in [('orig', 'anull'), ('nizhe-2', 'rubberband=pitch=0.8909:formant=preserved'), ('nizhe-3', 'rubberband=pitch=0.8409:formant=preserved')]:
    fs = [f'{O}tmp/{k}.mp3' for k, _, _ in L]; n = len(fs)
    fc = ''.join(f'[{j}]aresample=44100,aformat=channel_layouts=mono,{af},loudnorm=I=-16,aresample=44100[p{j}];' for j in range(n)) + ''.join(f'anullsrc=r=44100:cl=mono,atrim=0:1.0[g{j}];' for j in range(n - 1))
    fc += ''.join(f'[p{j}]' + (f'[g{j}]' if j < n - 1 else '') for j in range(n)) + f'concat=n={2 * n - 1}:v=0:a=1'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *sum([['-i', x] for x in fs], []), '-filter_complex', fc, '-b:a', '160k', f'{O}latenight-{tag}.mp3'], check=True)
