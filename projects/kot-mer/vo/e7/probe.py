import os, sys, json, urllib.request
if os.environ.get("ELEVEN_USER_ASKED") != "1": sys.exit("СТОП")
V = "acrqYoDVmcpJemOxjC39"
T = ["A cat had a better career than you. And he licked his own ass at work!", "And you? You called in sick... over a PAPER CUT."]
VAR = {
 "A": dict(model_id="eleven_multilingual_v2", voice_settings={"stability": .28, "similarity_boost": .85, "style": .75, "use_speaker_boost": True, "speed": 1.15}),
 "B": dict(model_id="eleven_v3", voice_settings={"stability": .5, "similarity_boost": .85}),
 "C": dict(model_id="eleven_v3", voice_settings={"stability": .5, "similarity_boost": .85}, tag="[sarcastic, mocking] "),
}
for k, v in VAR.items():
  for i, t in enumerate(T):
    body = {"text": v.get("tag", "") + t, "model_id": v["model_id"], "voice_settings": v["voice_settings"], "seed": 7}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_128", data=json.dumps(body).encode(),
          headers={"xi-api-key": "x", "Content-Type": "application/json", "Accept": "audio/mpeg"})
    with urllib.request.urlopen(req, timeout=180) as r: open(f"e7/{k}{i}.mp3", "wb").write(r.read())
  print(k, "ok")
