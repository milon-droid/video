# Новые реплики ElevenLabs (тот же голос/настройки, что vo11) → vo/add/<id>.wav + vo/add/<id>.json (слова с таймингом)
import json, base64, os, sys, subprocess, urllib.request
assert os.environ.get('ELEVEN_USER_ASKED') == '1'
voice = 'TX3LPaxmHKxFdv7VOQHJ'
for arg in sys.argv[1:]:
    k, text = arg.split('=', 1)
    body = {'text': text, 'model_id': 'eleven_multilingual_v2', 'voice_settings': {'stability': .4, 'similarity_boost': .8, 'style': .45, 'use_speaker_boost': True}}
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps', json.dumps(body).encode(), {'xi-api-key': 'proxy-injects-real-key', 'Content-Type': 'application/json'})
    r = json.loads(urllib.request.urlopen(req, timeout=120).read())
    open(f'assets/vo/add/{k}.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'assets/vo/add/{k}.mp3', '-ar', '48000', '-ac', '1', f'assets/vo/add/{k}.wav'], check=True)
    al = r['alignment']; ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    words, cur = [], None
    for c, s, e in zip(ch, st, en):
        if c == ' ':
            if cur: words.append(cur); cur = None
        elif cur: cur[0] += c; cur[2] = e
        else: cur = [c, s, e]
    if cur: words.append(cur)
    json.dump({'id': k, 'text': text, 'words': words, 'dur': en[-1]}, open(f'assets/vo/add/{k}.json', 'w'))
    print(k, round(en[-1], 2), words)
