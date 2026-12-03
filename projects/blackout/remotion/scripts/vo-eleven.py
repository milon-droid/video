# v11: озвучка ElevenLabs (пользователь: «озвучка от елевенлабс, без проб сразу»). Реплики — из CAP в timeline.mjs.
import json, re, subprocess, sys, os, urllib.request
ROOT = '/home/user/video/projects/blackout'
src = open(ROOT + '/remotion/src/s1/timeline.mjs', encoding='utf8').read()
cap = dict(re.findall(r"^\s+(\w+): \['\w+', '(.*)'\],$", src, re.M))
who = dict(re.findall(r"^\s+(\w+): \['(\w+)', '.*'\],$", src, re.M))
VOICE = {'dias': 'Uv3rf12Omd9Asyv54Bqw', 'beka': 'XGyi3FDBCYWBQ6vRd0FV', 'alik': 'RvcToHi9ENVDatbeYNJe', 'anchor': 'ScaQ3utur72x93jqMMeU'}
SET = {'dias': (.38, .75, .45), 'beka': (.45, .75, .35), 'alik': (.6, .75, .2), 'anchor': (.7, .8, .15)}  # stability, similarity, style
FIX = {'кейін': 'кейин', 'Сілкініс': 'Силкинис', 'паблики': 'паблики', 'Вайфай': 'Вай-фай'}
out = ROOT + '/assets/vo/s1/'; durs = {}
for k, t in cap.items():
    txt = re.sub(r'\(.*?\)', '', t).replace('{', '').replace('}', '').strip()
    for a, b in FIX.items(): txt = txt.replace(a, b)
    f = out + k + '.mp3'
    if not os.path.exists(f):
        st, si, sy = SET[who[k]]
        body = json.dumps({'text': txt, 'model_id': 'eleven_multilingual_v2', 'language_code': 'ru',
                           'voice_settings': {'stability': st, 'similarity_boost': si, 'style': sy, 'use_speaker_boost': True}}).encode()
        req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE[who[k]]}?output_format=mp3_44100_128', data=body,
                                     headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
        open(f, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
    # обрезка тишины по краям
    w = out + k + '.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '48000', '-ac', '2', w], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout)
    durs[k] = round(d, 2); print(k, who[k], durs[k], txt, flush=True)
open(ROOT + '/remotion/src/s1/vo-dur.mjs', 'w').write('// длительности озвучки ElevenLabs (с), генерирует scripts/vo-eleven.py\nexport const VO_DUR = ' + json.dumps(durs) + ';\n')
