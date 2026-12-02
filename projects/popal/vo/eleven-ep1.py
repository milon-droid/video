#!/usr/bin/env python3
"""ПОПАЛ с.1 — озвучка ElevenLabs v3 по паспорту голосов ep1-eleven-cast.json и таблице эмоций ep1-v10.json.
  python3 projects/popal/vo/eleven-ep1.py OUT_DIR [id id ...]   (без id — все реплики серии)
Эмоция части (emo) → тег [..] перед частью; пауза между частями — «...»; потом vo-tighten."""
import os as _os, sys as _sys
if _os.environ.get("ELEVEN_USER_ASKED") != "1":  # 2026-12-02: «брать из елевенлабс только если я сам пишу» — платные кредиты
    _sys.exit("СТОП: ElevenLabs — только если пользователь САМ написал про ElevenLabs в этом чате. По умолчанию голос — Qwen (tools/vo-qwen.py). "
              "Если просил: ELEVEN_USER_ASKED=1 python3 ...")
import json, sys, re, urllib.request, pathlib
R = pathlib.Path(__file__).parent
cast = json.load(open(R / "ep1-eleven-cast.json")); v10 = json.load(open(R / "ep1-v10.json"))["lines"]
src = open(R.parent / "remotion/src/ep1/timeline.mjs", encoding="utf-8").read()
SPK = dict(re.findall(r"(\w+): '(\w+)'", src.split("export const SPEAKER = {")[1].split("};")[0]))
CAP = dict(re.findall(r"(\w+): '([^']*)'", src.split("const CAP = {")[1].split("};")[0]))
ROLE = {"n": "nar4", "max": "bobik"}
EXTRA = {"h4a": "[whiny] Не-не-не, это кринж. [excited] Дад+еп!", "h4b": "[begging] Дай ещё прокрутку!", "h4c": "[impatient] Ну?",
         "l1a": "[triumphant] Первая победа!", "l1b": "[deadpan] Ну, почти."}
# ударения (2026-12-02: «Додеп читается как Дадеп, гУся а не гусЯ»): «+» перед гласной → знак ударения U+0301 после неё
STRESS = {"всухомятку": "всухом+ятку", "умер": "+умер", "девушки": "д+евушки", "подписке": "подп+иске", "здоровье": "здор+овье", "аура": "+аура",
  "выпадает": "выпад+ает", "сковородка": "сковор+одка", "сковородку": "сковор+одку", "девяносто": "девян+осто", "судьбы": "судьб+ы", "промахивается": "пром+ахивается",
  "кринж": "кр+инж", "прокрутку": "прокр+утку", "кукуха": "кук+уха", "щипок": "щип+ок", "победа": "поб+еда", "почти": "почт+и", "яйца": "+яйца",
  "землях": "з+емлях", "повелитель": "повел+итель", "найти": "найт+и", "привести": "привест+и", "разведчик": "разв+едчик", "короля": "корол+я",
  "демонов": "д+емонов", "вражеский": "вр+ажеский", "адский": "+адский", "доставлен": "дост+авлен", "избранный": "+избранный", "очередь": "+очередь",
  "перерождение": "перерожд+ение", "летающие": "лет+ающие", "разговаривает": "разгов+аривает", "пишите": "пиш+ите", "навстречу": "навстр+ечу",
  "курьер": "курь+ер", "гусь": "г+усь", "гуся": "г+уся", "моб": "м+об", "минус": "м+инус", "дети": "д+ети", "заняться": "зан+яться", "идиот": "иди+от",
  "одна": "одн+а", "один": "од+ин", "крути": "крут+и", "сила": "с+ила", "упал": "уп+ал", "развилка": "разв+илка", "небеса": "небес+а", "видимо": "в+идимо", "девственником": "д+евственником", "девственность": "д+евственность", "посмел": "посм+ел", "убить": "уб+ить", "моего": "моег+о", "найти": "найт+и"}
VOW = "аеёиоуыэюяАЕЁИОУЫЭЮЯ"
def stress(t):
    def fix(m):
        w = m.group(0); k = w.lower()
        if "+" in w or k not in STRESS: return w
        r = STRESS[k]; j = 1 if r[0] == "+" else 0
        return r[:j] + r[j].upper() + r[j + 1:] if w[0].isupper() else r
    t = re.sub(r"[А-Яа-яЁё+]+", fix, t)
    return re.sub(r"\+([" + VOW + "])", "\\1\u0301", t).replace("ё\u0301", "ё").replace("Ё\u0301", "Ё")
NOPAUSE = {"e1": "На том свете — очередь. Но Б+обик — избранный. Небеса, видимо, +ёбнулись.", "g1": "Сила — один, здоровье — один, аура — ноль.",
  "h2": "Меч выпадает раз из ста, сковородка — девяносто семь из ста.", "c1": "Ваш заказ пр+ибыл.", "c2": "Избранный доставлен."}
def text(i):
    l = next((x for x in v10 if x["id"] == i), None)
    if i in NOPAUSE: emo = (l["parts"][0].get("emo", "") if l and l.get("parts") else "").split(",")[0].strip(); return stress((f"[{emo}] " if emo else "") + NOPAUSE[i])
    if l is None: return stress(EXTRA[i])
    if l.get("parts"):
        out = []
        for k, p in enumerate(l["parts"]):
            emo = p.get("emo", "").split(",")[0].strip()
            out.append((f"[{emo}] " if emo and k == 0 else "") + p["t"])
        return stress(" ".join(out).replace("изз+а", "из-за"))
    return stress(l["text"])
def synth(i, out):
    who = SPK[i]; c = cast[ROLE.get(who, who)]
    if c["voice"] == "QWEN": print(i, "— Qwen, пропуск"); return
    t = c["tags"] + " " + text(i)
    b = json.dumps({"text": t, "model_id": "eleven_v3", "voice_settings": {"stability": c["stability"]}, "seed": 7}).encode()
    rq = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{c['voice']}?output_format=mp3_44100_128", data=b, headers={"xi-api-key": "proxy", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(rq, timeout=180).read()); print(i, c["voice_name"], "|", t)
    if c.get("tempo"):  # темп роли (без смены высоты)
        import subprocess, os; tmp = str(out) + ".tmp.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out), "-af", f"rubberband=tempo={c['tempo']}", tmp], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-b:a", "160k", str(out)], check=True); os.remove(tmp)
    if c.get("pitch"):  # высота голоса роли (полутоны), темп сохраняется
        import subprocess, os; tmp = str(out) + ".tmp.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out), "-af", f"rubberband=pitch={2 ** (c['pitch'] / 12):.4f}:formant=shifted", tmp], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-b:a", "160k", str(out)], check=True); os.remove(tmp)
if __name__ == "__main__":
    o = pathlib.Path(sys.argv[1]); o.mkdir(parents=True, exist_ok=True)
    for i in (sys.argv[2:] or list(SPK)): synth(i, o / f"{i}.mp3")
