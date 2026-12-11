# ElevenLabs одним заходом с таймингом символов → vo/full.mp3 + vo/align.json (начало/конец каждой реплики).
import json, base64, os, sys, urllib.request
assert os.environ.get('ELEVEN_USER_ASKED') == '1'
lines = json.load(open('vo/lines.json')); voice = sys.argv[1] if len(sys.argv) > 1 else 'TX3LPaxmHKxFdv7VOQHJ'
text = ''; spans = []
for k, t in lines: s = len(text) + (1 if text else 0); text = (text + ' ' + t) if text else t; spans.append((k, s, len(text)))
body = {'text': text, 'model_id': 'eleven_multilingual_v2', 'voice_settings': {'stability': .4, 'similarity_boost': .8, 'style': .45, 'use_speaker_boost': True}}
req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps', json.dumps(body).encode(), {'xi-api-key': 'proxy-injects-real-key', 'Content-Type': 'application/json'})
r = json.loads(urllib.request.urlopen(req, timeout=300).read())
open('vo/full.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
al = r['alignment']; st, en = al['character_start_times_seconds'], al['character_end_times_seconds']
out = [{'id': k, 'text': lines[i][1], 'start': round(st[a], 3), 'end': round(en[b - 1], 3)} for i, (k, a, b) in enumerate(spans)]
json.dump(out, open('vo/align.json', 'w'), indent=1); print(len(text), 'chars'); [print(o['id'], o['start'], o['end']) for o in out]
