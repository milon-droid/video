# v11: озвучка ElevenLabs (пользователь: «озвучка от елевенлабс, без проб сразу»). Реплики — из CAP в timeline.mjs.
import json, re, subprocess, sys, os, urllib.request
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только если пользователь сам написал про него в этом чате: ELEVEN_USER_ASKED=1')
ROOT = '/home/user/video/projects/blackout'
src = open(ROOT + '/remotion/src/s1/timeline.mjs', encoding='utf8').read()
ONLY = sys.argv[1:]
cap = dict(re.findall(r"^\s+(\w+): \['\w+', '(.*?)'\],(?:\s*//.*)?$", src, re.M))  # V7: и строки с комментарием
who = dict(re.findall(r"^\s+(\w+): \['(\w+)', '.*?'\],(?:\s*//.*)?$", src, re.M))
# голоса (2026-12-05 V7): Алихан — Kup (временно, «потом посмотрим»; Mikhail «как у Путина»). Было: Диас — Max, Бека — Jusup (кирг., позитивчик), Алихан — Mikhail, диктор — Elena (утверждена)
VOICE = {'dias': 'Uv3rf12Omd9Asyv54Bqw', 'beka': 'Bh9UAT9q8DXHyT4conoC', 'alik': 'RjY1wx8VeYo2R2WFDXfX', 'anchor': 'ScaQ3utur72x93jqMMeU', 'nar': 'txnCCHHGKmYIwrn7HfHQ'}  # v16: рассказчик — Alexandr Vlasov (низкий, дикторский)
SET = {'dias': (.38, .75, .45), 'beka': (.45, .75, .35), 'alik': (.6, .75, .2), 'anchor': (.7, .8, .15), 'nar': (.55, .8, .3)}  # stability, similarity, style
MODEL = {'dias': 'eleven_v3', 'beka': 'eleven_v3', 'alik': 'eleven_v3'}  # диктор — multilingual_v2 (утверждён)
FIX = {'лёг.': 'лёк.', 'КБТУ': 'Ка-Бэ-Тэ-У', 'Бека': 'Бе́ка', 'Беки': 'Бе́ки', 'Беке': 'Бе́ке'}  # V7: «Бека», не «Бэка» (правило ударений из vo-emotions.md)  # «лёг» звучал «лёх»
out = os.environ.get('OUT', ROOT + '/assets/vo/s1/'); os.makedirs(out, exist_ok=True); durs = {}
# v11b: текст с эмоциями и ударениями — из таблицы vo-emotions.md (последний столбец)
TAB = {}
for ln in open(ROOT + '/vo-emotions.md', encoding='utf8'):
    c = [x.strip() for x in ln.split('|')]
    if len(c) > 6 and re.fullmatch(r'[a-z]\d+', c[1] or ''): TAB[c[1]] = c[5]
TAB['t4'] = 'Простите... Обесто́чены О-ра́л, Актюбе... Атырау...'
VOICE['beka'] = os.environ.get('BEKA', VOICE['beka']); VOICE['alik'] = os.environ.get('ALIK', VOICE['alik'])
for k, t in cap.items():
    if ONLY and who[k] not in ONLY and k not in ONLY: 
        w = out + k + '.wav'
        if os.path.exists(w): durs[k] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout), 2)
        continue
    plain = re.sub(r'\(.*?\)', '', t).replace('{', '').replace('}', '').strip()
    norm = lambda x: re.sub(r'[^а-яёa-z]', '', re.sub(r'\[.*?\]', '', x).replace('\u0301', '').lower())
    tb = TAB.get(k); tags = ''.join(re.findall(r'\[[^\]]*\]\s*', (tb or '').split(']')[0] + ']')) if tb and tb.startswith('[') else ''
    txt = tb if tb and norm(tb) == norm(plain) else (tags + plain)  # V7: устаревший текст в таблице — берём только эмоцию, текст из ролика
    if k == 't4': txt = tb  # ручная поправка произношения (Актюбе, О-ра́л)
    if MODEL.get(who[k], 'eleven_multilingual_v2') != 'eleven_v3': txt = re.sub(r'\[[^\]]*\]\s*', '', txt)  # теги эмоций понимает только v3, v2 читает их вслух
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
    durs[k] = round(d, 2); print(k, who[k], durs[k], txt, '(таблица устарела)' if tb and txt != tb else '', flush=True)
os.environ.get('NODUR') or open(ROOT + '/remotion/src/s1/vo-dur.mjs', 'w').write('// длительности озвучки ElevenLabs (с), генерирует scripts/vo-eleven.py\nexport const VO_DUR = ' + json.dumps(durs) + ';\n')
