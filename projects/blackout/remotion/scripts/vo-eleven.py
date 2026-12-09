# v11: озвучка ElevenLabs (пользователь: «озвучка от елевенлабс, без проб сразу»). Реплики — из CAP в timeline.mjs.
import json, re, subprocess, sys, os, urllib.request
ROOT = '/home/user/video/projects/blackout'
src = open(ROOT + '/remotion/src/s1/timeline.mjs', encoding='utf8').read()
ONLY = sys.argv[1:]
cap = dict(re.findall(r"^\s+(\w+): \['\w+', '(.*)'\],$", src, re.M))
who = dict(re.findall(r"^\s+(\w+): \['(\w+)', '.*'\],$", src, re.M))
# голоса (2026-12-04): Диас — Max, Бека — Jusup (кирг., позитивчик), Алихан — Mikhail, диктор — Elena (утверждена)
VOICE = {'dias': 'Uv3rf12Omd9Asyv54Bqw', 'beka': 'Bh9UAT9q8DXHyT4conoC', 'alik': 'RvcToHi9ENVDatbeYNJe', 'anchor': 'ScaQ3utur72x93jqMMeU', 'nar': 'txnCCHHGKmYIwrn7HfHQ'}  # v16: рассказчик — Alexandr Vlasov (низкий, дикторский)
SET = {'dias': (.38, .75, .45), 'beka': (.45, .75, .35), 'alik': (.6, .75, .2), 'anchor': (.7, .8, .15), 'nar': (.55, .8, .3)}  # stability, similarity, style
MODEL = {'dias': 'eleven_v3', 'beka': 'eleven_v3', 'alik': 'eleven_v3'}  # диктор — multilingual_v2 (утверждён)
FIX = {'лёг.': 'лёк.', 'КБТУ': 'Ка-Бэ-Тэ-У'}  # «лёг» звучал «лёх»
out = ROOT + '/assets/vo/s1/'; durs = {}
# v11b: текст с эмоциями и ударениями — из таблицы vo-emotions.md (последний столбец)
TAB = {}
for ln in open(ROOT + '/vo-emotions.md', encoding='utf8'):
    c = [x.strip() for x in ln.split('|')]
    if len(c) > 6 and re.fullmatch(r'[a-z]\d+', c[1] or ''): TAB[c[1]] = c[5]
TAB['t4'] = 'Простите... Обесто́чены О-ра́л, Актюбе... Атырау...'
VOICE['beka'] = os.environ.get('BEKA', VOICE['beka'])
for k, t in cap.items():
    if ONLY and who[k] not in ONLY and k not in ONLY: 
        w = out + k + '.wav'
        if os.path.exists(w): durs[k] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout), 2)
        continue
    txt = TAB.get(k) or re.sub(r'\(.*?\)', '', t).replace('{', '').replace('}', '').strip()
    for a, b in FIX.items(): txt = txt.replace(a, b)
    f = out + k + '.mp3'
    if os.environ.get('FORCE') or not os.path.exists(f):
        st, si, sy = SET[who[k]]
        model = MODEL.get(who[k], 'eleven_multilingual_v2'); st = (0.0 if who[k] == 'beka' else 0.5) if model == 'eleven_v3' else st
        body = json.dumps({'text': txt, 'model_id': model, 'language_code': 'ru',
                           'voice_settings': {'stability': st, 'similarity_boost': si, 'style': sy, 'use_speaker_boost': True}}).encode()
        req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE[who[k]]}?output_format=mp3_44100_128', data=body,
                                     headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
        open(f, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
    # обрезка тишины по краям
    w = out + k + '.wav'
    den = 'afftdn=nf=-25:nr=18,' if who[k] == 'alik' else 'afftdn=nf=-40:nr=8,'  # v11b: у Алихана шум в голосе
    af = f'highpass=f=70,{den}silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.08,areverse,{"equalizer=f=3000:t=q:w=1.2:g=5,acompressor=threshold=-22dB:ratio=3:attack=5:release=80," if who[k] == "alik" else ""}loudnorm=I={-13 if who[k] == "alik" else -14 if who[k] == "beka" else -16}:TP=-1.5:LRA=11'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', af, '-ar', '48000', '-ac', '2', w], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout)
    durs[k] = round(d, 2); print(k, who[k], durs[k], txt, flush=True)
open(ROOT + '/remotion/src/s1/vo-dur.mjs', 'w').write('// длительности озвучки ElevenLabs (с), генерирует scripts/vo-eleven.py\nexport const VO_DUR = ' + json.dumps(durs) + ';\n')
