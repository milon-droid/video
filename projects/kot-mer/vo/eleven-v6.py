# ElevenLabs, ОДИН нарратор (Obsidian) на весь ролик: multilingual v2 + сшивка (previous/next_text) + фиксированный seed,
# без тегов эмоций (в v3 теги меняли голос). Только по просьбе пользователя: ELEVEN_USER_ASKED=1.
# python3 eleven-v6.py q4/lines.json out_dir [--only h1,s4,c1]
import os, sys, json, argparse, urllib.request
if os.environ.get("ELEVEN_USER_ASKED") != "1": sys.exit("СТОП: ElevenLabs только по просьбе пользователя (ELEVEN_USER_ASKED=1)")
ap = argparse.ArgumentParser(); ap.add_argument("lines"); ap.add_argument("out"); ap.add_argument("--only"); a = ap.parse_args()
VOICE = "acrqYoDVmcpJemOxjC39"  # Obsidian — тот же нарратор, что в v2
SET = {"stability": .6, "similarity_boost": .9, "style": .3, "use_speaker_boost": True, "speed": 1.12}
L = json.load(open(a.lines))["lines"]; os.makedirs(a.out, exist_ok=True)
txt = [l["text"] for l in L]
for i, l in enumerate(L):
  if a.only and l["id"] not in a.only.split(","): continue
  body = {"text": l["text"], "model_id": "eleven_multilingual_v2", "voice_settings": SET, "seed": 7,
          "previous_text": " ".join(txt[max(0, i - 2):i]) or None, "next_text": txt[i + 1] if i + 1 < len(txt) else None}
  req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128", data=json.dumps(body).encode(),
                               headers={"xi-api-key": "proxy-injects-real-key", "Content-Type": "application/json", "Accept": "audio/mpeg"})
  with urllib.request.urlopen(req, timeout=180) as r: open(f"{a.out}/{l['id']}.mp3", "wb").write(r.read())
  print(l["id"], len(l["text"]), "симв.")
