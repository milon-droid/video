#!/usr/bin/env python3
"""ПОПАЛ с.1 — озвучка ElevenLabs v3 по паспорту голосов ep1-eleven-cast.json и таблице эмоций ep1-v10.json.
  python3 projects/popal/vo/eleven-ep1.py OUT_DIR [id id ...]   (без id — все реплики серии)
Эмоция части (emo) → тег [..] перед частью; пауза между частями — «...»; потом vo-tighten."""
import json, sys, re, urllib.request, pathlib
R = pathlib.Path(__file__).parent
cast = json.load(open(R / "ep1-eleven-cast.json")); v10 = json.load(open(R / "ep1-v10.json"))["lines"]
src = open(R.parent / "remotion/src/ep1/timeline.mjs", encoding="utf-8").read()
SPK = dict(re.findall(r"(\w+): '(\w+)'", src.split("export const SPEAKER = {")[1].split("};")[0]))
CAP = dict(re.findall(r"(\w+): '([^']*)'", src.split("const CAP = {")[1].split("};")[0]))
ROLE = {"n": "nar4", "max": "bobik"}
EXTRA = {"h4a": "[whiny] Не-не-не, это кринж. [excited] Додеп!", "h4b": "[begging] Дай ещё прокрутку!", "h4c": "[impatient] Ну?",
         "l1a": "[triumphant] Первая победа!", "l1b": "[deadpan] Ну, почти."}
def text(i):
    l = next((x for x in v10 if x["id"] == i), None)
    if l is None: return EXTRA[i]
    if l.get("parts"):
        out = []
        for p in l["parts"]:
            emo = p.get("emo", "").split(",")[0].strip()
            out.append((f"[{emo}] " if emo else "") + p["t"] + (" ..." if p.get("pause", 0) >= .3 else ""))
        return " ".join(out).replace("+", "").replace("изза", "из-за")
    return l["text"].replace("+", "")
def synth(i, out):
    who = SPK[i]; c = cast[ROLE.get(who, who)]
    t = c["tags"] + " " + text(i)
    b = json.dumps({"text": t, "model_id": "eleven_v3", "voice_settings": {"stability": c["stability"]}, "seed": 7}).encode()
    rq = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{c['voice']}?output_format=mp3_44100_128", data=b, headers={"xi-api-key": "proxy", "Content-Type": "application/json"})
    open(out, "wb").write(urllib.request.urlopen(rq, timeout=180).read()); print(i, c["voice_name"], "|", t)
if __name__ == "__main__":
    o = pathlib.Path(sys.argv[1]); o.mkdir(parents=True, exist_ok=True)
    for i in (sys.argv[2:] or list(SPK)): synth(i, o / f"{i}.mp3")
