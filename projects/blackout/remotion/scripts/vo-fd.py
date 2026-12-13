# Озвучка филлера «Одна галочка» (ElevenLabs). Пользователь, 2026-12-13: «с озвучкой дай, елевенлабс, у нас голоса есть у Диаса
# и нарратора, Диаса молодого … немного молодым голос сделать, более детским». Реплики — CAP в src/fd/timeline.mjs.
# Детские голоса (суффикс K у персонажа): тот же взрослый голос + подъём тона rubberband (форманты сдвигаются → звучит младше).
import json, re, subprocess, sys, os, urllib.request
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только если пользователь сам написал про него в этом чате: ELEVEN_USER_ASKED=1')
ROOT = '/home/user/video/projects/blackout'
src = open(ROOT + '/remotion/src/fd/timeline.mjs', encoding='utf8').read()
cap = {k: (w, t) for k, w, t in re.findall(r"^\s+(\w+): \['(\w+)', '(.*?)'\],", src, re.M)}
ONLY = sys.argv[1:]
# голоса: Диас — Max (сериал), рассказчик — John Deep Late Night (сериал). Остальные — новые, только для филлера.
V = {'dias': 'Uv3rf12Omd9Asyv54Bqw', 'nar': 'aYIHaVW2uuV2iGj07rJH', 'aru': 'dVRDrbP5ULGXB94se4KZ',  # Alina — Youthful
     'teach': 'ELWVgJ5Mo9lF5Tha9ahW', 'timur': 'g1G73EpCIdK4HUyDiLYF', 'nur': 'kwajW3Xh5svCeKU5ky2S'}  # Arina, Egor, Dmitry
BASE = lambda w: re.sub(r'[KP]$', '', w)
PITCH = {'diasK': 1.17, 'aruK': 1.12, 'nurK': 1.15, 'timur': 1.14}  # детство (7 класс): ≈ +2…+3 полутона
# текст для синтеза: теги эмоций eleven_v3 + ударения. Рассказчик — multilingual_v2 без тегов (утверждено в с.1).
TXT = {
  'a0': '[whispers] Он почти решил.',
  't1': 'Это Нурсулта́н. Приехал из Узбекиста́на.',
  'm2': '[mocking] «Ты лучше всех»! [laughs] Кто этот лох, а?!',
  'd1': '[scared, quietly] Не моё.',
  'u1': '[calm, firm] Моё.',
  'u3': '[tired smile] Забей. Мне не привыка́ть.',
  'u2': '[laughing] Иди, то́рмоз!',
  'a1': '[surprised, happy] Диас?! Ты тоже здесь?!',
  'd2': '[quietly, determined] В этот раз — дойду́.',
}
out = ROOT + '/assets/vo/fd/'; os.makedirs(out, exist_ok=True); durs = {}
def tts(voice, text, model, st, si, sy):
    b = json.dumps({'text': text, 'model_id': model, 'language_code': 'ru', 'voice_settings': {'stability': st, 'similarity_boost': si, 'style': sy, 'use_speaker_boost': True}}).encode()
    rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'dummy', 'Content-Type': 'application/json'})
    return urllib.request.urlopen(rq, timeout=120).read()
for k, (who, t) in cap.items():
    w = out + k + '.wav'; f = out + k + '.mp3'
    if (not ONLY or k in ONLY or who in ONLY) and (os.environ.get('FORCE') or not os.path.exists(f)):
        plain = t.replace('{', '').replace('}', '')
        if who == 'nar': data = tts(V['nar'], plain.replace('КБТУ', 'Ка-Бэ-Тэ-У'), 'eleven_multilingual_v2', .8, .8, .05)
        else: data = tts(V[BASE(who)], TXT.get(k, plain), 'eleven_v3', .5, .75, .4)
        open(f, 'wb').write(data)
    if not os.path.exists(f): continue
    p = PITCH.get(who); rb = f'rubberband=pitch={p}:formant=shifted,' if p else ''
    af = (f'highpass=f=70,afftdn=nf=-40:nr=8,{rb}silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.05,areverse,'
          f'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.08,areverse,loudnorm=I=-16:TP=-1.5:LRA=11')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', af, '-ar', '48000', '-ac', '2', w], check=True)
    durs[k] = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout), 2)
    print(k, who, durs[k], flush=True)
open(ROOT + '/remotion/src/fd/vo-dur.mjs', 'w').write('// длительности озвучки ElevenLabs (с), генерирует scripts/vo-fd.py\nexport const VO_DUR = ' + json.dumps(durs) + ';\n')
