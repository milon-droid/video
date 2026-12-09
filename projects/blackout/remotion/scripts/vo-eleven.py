# v11: озвучка ElevenLabs (пользователь: «озвучка от елевенлабс, без проб сразу»). Реплики — из CAP в timeline.mjs.
import json, re, subprocess, sys, os, urllib.request
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только если пользователь сам написал про него в этом чате: ELEVEN_USER_ASKED=1')
ROOT = '/home/user/video/projects/blackout'
src = open(ROOT + '/remotion/src/s1/timeline.mjs', encoding='utf8').read()
ONLY = sys.argv[1:]
cap = dict(re.findall(r"^\s+(\w+): \['\w+', '(.*?)'\],(?:\s*//.*)?$", src, re.M))  # V7: и строки с комментарием
who = dict(re.findall(r"^\s+(\w+): \['(\w+)', '.*?'\],(?:\s*//.*)?$", src, re.M))
# голоса (2026-12-05 V7): Алихан — Kup (временно, «потом посмотрим»; Mikhail «как у Путина»). Было: Диас — Max, Бека — Jusup (кирг., позитивчик), Алихан — Mikhail, диктор — Elena (утверждена)
VOICE = {'dias': 'Uv3rf12Omd9Asyv54Bqw', 'beka': 'Bh9UAT9q8DXHyT4conoC', 'alik': 'RjY1wx8VeYo2R2WFDXfX', 'anchor': 'ScaQ3utur72x93jqMMeU', 'nar': 'aYIHaVW2uuV2iGj07rJH'}  # 2026-12-05: рассказчик — latenight («John – Deep Late Night», ~77 Гц, оригинал; пользователь: «оставь оригинал»). Было: Alexandr Vlasov  # v16: рассказчик — Alexandr Vlasov (низкий, дикторский)
SET = {'dias': (.38, .75, .45), 'beka': (.45, .75, .35), 'alik': (.6, .75, .2), 'anchor': (.7, .8, .15), 'nar': (.8, .8, .05)}  # nar 2026-12-05: «голос должен быть одинаковым на все фразы» — высокая стабильность, без стиля  # stability, similarity, style
LANG = {'b8': 'kk'}  # 2026-12-05: «Атырау?..» Беки — по-казахски, вся реплика в режиме kk (реплика = одно слово, вклейка не нужна)
MODEL = {'dias': 'eleven_v3', 'beka': 'eleven_v3', 'alik': 'eleven_v3'}  # диктор — multilingual_v2 (утверждён)
FIX = {'лёг.': 'лёк.', 'КБТУ': 'Ка-Бэ-Тэ-У', 'Бека': 'Бе́ка', 'Беки': 'Бе́ки', 'Беке': 'Бе́ке'}  # V7: «Бека», не «Бэка» (правило ударений из vo-emotions.md)  # «лёг» звучал «лёх»
out = os.environ.get('OUT', ROOT + '/assets/vo/s1/'); os.makedirs(out, exist_ok=True); durs = {}
# V7b: текст с эмоциями и ударениями — из таблицы vo-s1-v7.md (столбец «Текст для синтеза»; генерирует scripts/vo-table.py)
TAB = {}
for ln in open(ROOT + '/vo-s1-v7.md', encoding='utf8'):
    c = [x.strip() for x in ln.split('|')]
    if len(c) > 8 and re.fullmatch(r'[a-z]+\d*b?', c[3] or '') and c[1].isdigit(): TAB[c[3]] = c[7]
VOICE['beka'] = os.environ.get('BEKA', VOICE['beka']); VOICE['alik'] = os.environ.get('ALIK', VOICE['alik'])
USED = set(subprocess.run(['node', '-e', "import('./timeline.mjs').then(m=>console.log(m.VO.map(v=>v.id).join(' ')))"], cwd=ROOT + '/remotion/src/s1', capture_output=True, text=True).stdout.split())
for k, t in cap.items():
    if USED and k not in USED: continue  # V7b: реплики, которых нет в ролике (n13–n15), не синтезировать — не тратить кредиты
    if ONLY and who[k] not in ONLY and k not in ONLY: 
        w = out + k + '.wav'
        if os.path.exists(w): durs[k] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout), 2)
        continue
    plain = re.sub(r'\(.*?\)', '', t).replace('{', '').replace('}', '').strip()
    norm = lambda x: re.sub(r'[^а-яёa-z]', '', re.sub(r'\[.*?\]', '', x).replace('\u0301', '').lower())
    tb = TAB.get(k); tags = ''.join(re.findall(r'\[[^\]]*\]\s*', (tb or '').split(']')[0] + ']')) if tb and tb.startswith('[') else ''
    txt = tb if tb and norm(tb) == norm(plain) else (tags + plain)  # V7: устаревший текст в таблице — берём только эмоцию, текст из ролика
    txt = tb or txt  # V7b: таблица — главный источник (ударения, эмоции, обрывы)
    if MODEL.get(who[k], 'eleven_multilingual_v2') != 'eleven_v3': txt = re.sub(r'\[[^\]]*\]\s*', '', txt)  # теги эмоций понимает только v3, v2 читает их вслух
    if who[k] == 'nar': txt = txt.replace('\u0301', '')  # 2026-12-05: рассказчику знаки ударения не ставить — растягивает гласные; FIX (Ка-Бэ-Тэ-У, Бе́ки) — не для него
    else:
        for a, b in FIX.items(): txt = txt.replace(a, b)
    f = out + k + '.mp3'
    RECIPE = ('h1', 'h2', 'b10', 'b11', 'b8', 'a11', 'd7', 'n1', 'n2b', 'n4', 'n10', 'n11', 'n2', 'n5', 'n16', 'd9', 'b12', 'n9', 'a5', 'n9v')  # V7d: a5 = new-v7d/a5-0-fast, b12 = b12-2-fast  # V7c: d9/b12/n9 — дубли new-v7c/*-0.mp3  # n*: vo-nar-pron.py (казахские имена, выбор пользователя на слух)  # 2026-12-05: эти реплики Беки делает scripts/vo-beka-fix.py (шёпот одним дублем, паузы, kk→свой тембр)
    if (os.environ.get('FORCE') and k not in RECIPE) or not os.path.exists(f):
        st, si, sy = SET[who[k]]
        model = MODEL.get(who[k], 'eleven_multilingual_v2'); st = (0.0 if who[k] == 'beka' else 0.5) if model == 'eleven_v3' else st
        def tts(text, model=model, st=st):
            b = json.dumps({'text': text, 'model_id': model, 'language_code': LANG.get(k, 'ru'), 'voice_settings': {'stability': st, 'similarity_boost': si, 'style': sy, 'use_speaker_boost': True}}).encode()
            rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE[who[k]]}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
            return urllib.request.urlopen(rq, timeout=120).read()
        parts = [p.strip() for p in txt.split('//')]
        if k == 't4':  # Актобе (2026-12-04, утверждено): v3 произносит «Актюбе» → перенос тембра в голос дикторши (speech-to-speech)
            open(f + '.v3.mp3', 'wb').write(tts(re.sub(r'\[[^\]]*\]\s*', '', txt), 'eleven_v3', .5))
            subprocess.run(['python3', '/home/user/video/tools/vo-eleven-sts.py', VOICE['anchor'], f + '.v3.mp3', f], check=True, env={**os.environ})
        elif len(parts) > 1:  # обрыв: куски отдельно, склейка с паузой 0,3 / 0,25 с
            fs = []
            for j, ptxt in enumerate(parts): fj = f'{f}.{j}.mp3'; open(fj, 'wb').write(tts(ptxt)); fs.append(fj)
            gap = .3 if len(parts) == 2 else .25; inp = sum([['-i', x] for x in fs], []); n = len(fs)
            fc = ''.join(f'[{j}]silenceremove=start_periods=1:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse,aresample=44100,aformat=channel_layouts=mono[p{j}];' for j in range(n))
            fc += ''.join(f'anullsrc=r=44100:cl=mono,atrim=0:{gap}[g{j}];' for j in range(n - 1)) + ''.join(f'[p{j}]' + (f'[g{j}]' if j < n - 1 else '') for j in range(n)) + f'concat=n={2 * n - 1}:v=0:a=1'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-b:a', '128k', f], check=True)
        else: open(f, 'wb').write(tts(txt))
    # обрезка тишины по краям
    w = out + k + '.wav'
    den = '' if k == 'a5' else 'afftdn=nf=-25:nr=18,' if who[k] == 'alik' else 'afftdn=nf=-40:nr=8,'  # v11b: у Алихана шум в голосе; V7f-2: a5 — чистый дубль, шумоподавление съедало «с» в «с запада»
    af = f'highpass=f=70,{den}silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.08,areverse,{"equalizer=f=3000:t=q:w=1.2:g=5,acompressor=threshold=-22dB:ratio=3:attack=5:release=80," if who[k] == "alik" else ""}loudnorm=I={-13 if who[k] == "alik" else -14 if who[k] == "beka" else -16}:TP=-1.5:LRA=11'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', af, '-ar', '48000', '-ac', '2', w], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout)
    durs[k] = round(d, 2); print(k, who[k], durs[k], txt, '(таблица устарела)' if tb and txt != tb else '', flush=True)
os.environ.get('NODUR') or open(ROOT + '/remotion/src/s1/vo-dur.mjs', 'w').write('// длительности озвучки ElevenLabs (с), генерирует scripts/vo-eleven.py\nexport const VO_DUR = ' + json.dumps(durs) + ';\n')
