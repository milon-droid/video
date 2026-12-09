# Пробы реплик ElevenLabs по списку (V7d): python3 scripts/vo-probe.py <папка> id|голос|модель|st,si,sy|текст ...  (по 1 дублю на аргумент, имя id-N)
import json, os, sys, urllib.request
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только если пользователь сам написал про него в этом чате: ELEVEN_USER_ASKED=1')
V = {'dias': 'Uv3rf12Omd9Asyv54Bqw', 'beka': 'Bh9UAT9q8DXHyT4conoC', 'alik': 'RjY1wx8VeYo2R2WFDXfX', 'nar': 'aYIHaVW2uuV2iGj07rJH'}
out = sys.argv[1]; os.makedirs(out, exist_ok=True); n = {}
for a in sys.argv[2:]:
    pr = a.split('|'); k, who, model, s, text = pr[:5]; prev = pr[5] if len(pr) > 5 else None; st, si, sy = map(float, s.split(','))  # 6-е поле — previous_text (тот же голос, что у предыдущей фразы)
    b = json.dumps({'text': text, 'model_id': model, 'language_code': 'ru', 'voice_settings': {'stability': st, 'similarity_boost': si, 'style': sy, 'use_speaker_boost': True}, **({'previous_text': prev} if prev else {})}).encode()
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{V[who]}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
    i = n[k] = n.get(k, -1) + 1; open(f'{out}/{k}-{i}.mp3', 'wb').write(urllib.request.urlopen(rq, timeout=120).read()); print(k, i, len(text))
