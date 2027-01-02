#!/usr/bin/env python3
"""Скачать подборку звуков BigSoundBank (bigsoundbank.com, автор Joseph Sardin) — лицензия CC0, без аккаунта.

    python3 tools/get-bsb.py            # подборка ниже → assets/sfx-library/bigsoundbank/
    python3 tools/get-bsb.py 1506 0757  # дополнительно — любые номера звуков с сайта

Перед загрузкой проверяется, что на странице звука указано «CC0»; иначе звук пропускается.
Потом пересобрать каталог: python3 tools/sfx_index.py assets/sfx-library
"""
import json, re, subprocess, sys, html
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "sfx-library" / "bigsoundbank"
UA = "Mozilla/5.0 (video-project sfx downloader)"
# номер: (короткое имя, теги для поиска)
PICK = {
 "2891": ("bird-wings-flight", "bird wings flight flap flock crows"), "2892": ("bird-wings-flight-2", "bird wings flight flap flock"),
 "3004": ("airplane-pass-1", "airplane jet pass flyby plane overhead"), "3006": ("airplane-pass-3", "airplane jet pass flyby plane overhead"), "2388": ("apartment-open-window", "city ambience apartment window traffic street night"), "2387": ("apartment-closed-window", "city ambience apartment closed window muffled traffic"), "1155": ("hot-water-mug", "pour hot water boiling kettle mug"), "0227": ("steam-hiss", "steam hiss iron vapor"), "2762": ("city-center", "city center traffic street ambience"),
 "3363": ("snow-steps-quick", "snow footsteps steps walk winter crunch"), "0208": ("snow-footstep", "snow footstep step winter crunch"), "2890": ("snow-footsteps-loop", "snow footsteps walk loop winter"),
 "0595": ("wind-foley", "wind blizzard winter outside"), "0146": ("wind-strong-tree", "wind strong storm outside"), "0154": ("wind-strong-outside", "wind strong storm blizzard"),
 "0155": ("wind-whistle-chimney", "wind whistle howl eerie"), "1714": ("wind-from-inside", "wind storm from inside room interior"),
 "0189": ("car-start-depart", "car engine start drive away departure"), "0187": ("car-arrive-stop-depart", "car arrival brake stop idle depart"), "0557": ("car-interior-start-stop", "car interior engine start stop inside"),
 "0291": ("car-engine-accel", "car engine acceleration drive"), "2369": ("tires-screech", "tires screech skid car"), "1526": ("car-door-outside", "car door open close outside"),
 "0655": ("car-door-slam-inside", "car door slam inside interior"), "1506": ("seatbelt-in", "seat belt seatbelt click buckle"), "1507": ("seatbelt-out", "seat belt seatbelt release"),
 "0656": ("seatbelt-click", "seat belt seatbelt click car"), "0757": ("glovebox", "glove box glovebox compartment car open close"), "1265": ("car-door-alarm", "car door open alarm beep chime"),
 "1021": ("car-turn-signal", "car turn signal indicator blinker hazard tick"), "3110": ("car-turn-signal-loop", "car turn signal indicator hazard loop"),
 "2205": ("ice-crack-1", "ice crack frost freeze"), "2206": ("ice-crack-2", "ice crack frost freeze"), "2207": ("ice-crack-3", "ice crack frost freeze"),
 "0218": ("heartbeat-x10", "heart beat heartbeat pulse"), "1929": ("heartbeat-slow", "heart beat heartbeat slow"), "1930": ("heartbeat-fast", "heart beat heartbeat fast panic"),
 "0457": ("ecg-60bpm", "electrocardiogram heart monitor beep hospital"), "1309": ("ecg-flatline", "electrocardiogram cardiac arrest flatline monitor beep"),
 "3255": ("whisper-man", "whisper breath voice eerie"), "2195": ("breathing-man-slow", "breath breathing man slow nose"), "1103": ("breathless-man", "breath breathing out of breath panting"),
 "0660": ("kettle-electric", "kettle electric boil kitchen"), "1786": ("crt-off", "tv television crt screen off"), "2134": ("tv-zapping", "tv static white noise zapping"),
 "3211": ("door-creak-close", "door creak creaking close"), "3205": ("door-creak-open", "door creak creaking open"), "0320": ("knock-glass", "knock glass window door"),
 "0015": ("knock-door", "knock door"), "1386": ("drops-water", "drops drip water"), "0303": ("metal-gate-creak", "metal gate creak squeak"), "0359": ("heavy-chain", "chain metal heavy"),
 "2183": ("cough-man", "cough man"), "0566": ("cassette-rewind", "cassette tape rewind stop"), "2691": ("vhs-playback", "vhs tape playback hiss"), "0193": ("coins-floor", "coins drop money"),
}
# по какому запросу звук находится в поиске сайта (страница звука нужна для проверки лицензии)
Q = {"snow": "3363 0208 2890", "wind": "0595 0146 0154 0155 1714", "car engine": "0189 0187 0557 0291 2369", "car door": "1526 0655 1265", "seat belt": "1506 1507 0656",
     "glove box": "0757", "indicator": "1021 3110", "ice crack": "2205 2206 2207", "heart": "0218 1929 1930 0457 1309", "whisper": "3255", "breathing": "2195 1103",
     "kettle": "0660", "television": "1786 2134", "creaking door": "3211 3205", "knock": "0320 0015", "dripping": "1386", "metal": "0303 0359", "cough": "2183", "tape": "0566 2691", "coin": "0193", "metro": "3040 3039 3043 2153 2967 3032 0090 0093"}
Q.update({"airplane":"3004 3006","traffic":"2388 2387","pouring":"1155","steam":"0227","city":"2762","wings":"2891 2892"})
QUERY = {n: q for q, ns in Q.items() for n in ns.split()}
# «Уже выехал», 30.12: настоящие записи вместо синтеза
NEW = {"snoring": "0170", "toothbrush": "0718", "vibrate": "1034 0022 0023", "body fall": "2452 2453 2454", "wooden chair": "0516", "fast steps": "1318 1319", "water drop": "1384", "door opening": "1703 1702 1320", "apartment door": "1704", "door handle": "0224", "heat": "1779 1780 1781", "cicada": "3002",
       "flies": "0822", "cathode": "1783", "busy": "1610 1611", "mouth": "0352 0353 0354", "coat": "1104", "sink": "1026 1027", "yawn": "1406", "wipers": "1509 3111 3112", "rain": "1295 1297", "phone ring": "0375"}
Q.update({k: v for k, v in NEW.items() if v}); QUERY.update({n: q for q, ns in NEW.items() for n in ns.split()})
# «Eight Objects» (Иран), 2.01.2027: сирена, суда, море, вертолёты, толпа, пишмашинка, проектор, рубильник, камень
IRAN = {"siren": "3259 3411 0261 3507", "sea": "0266 0698", "helicopter": "0861 0263", "fire": "0987", "typewriter": "1065 2844", "projector": "2823", "underwater": "3430", "sonar": "1416", "camera": "2390 2394", "generator": "0115",
        "pen": "0613", "metal": "1776 0616", "explosion": "1807 1808 1023 1806", "stone": "0580 1022", "truck": "2848", "crowd": "3515 0236", "manifestation": "0108 3385", "airplane": "3005 3007 3008", "vacuum": "0721", "switch": "3061 3062 0540",
        "electric": "1092 0064", "news paper": "1251 0785 3239", "thunder": "3114 3115", "street": "0608", "industry": "0504", "shredder": "0948", "printer": "0169"}
Q.update({"ir " + k: v for k, v in IRAN.items()}); QUERY.update({n: q for q, ns in IRAN.items() for n in ns.split()})
_cache = {}
def page_link(n):
    q = QUERY.get(n, n)
    if q not in _cache: _cache[q] = get("https://bigsoundbank.com/search?q=" + q.replace(" ", "+"))
    m = re.search(rf"href='(/[^']*s{n}\.html)'", _cache[q]); return m.group(1) if m else None
def get(url, binary=False):
    r = subprocess.run(["curl", "-sS", "-L", "-m", "60", "-A", UA, url], capture_output=True)
    return r.stdout if binary else r.stdout.decode("utf-8", "ignore")
def main():
    OUT.mkdir(parents=True, exist_ok=True); meta_f = OUT / "sounds.json"
    meta = json.loads(meta_f.read_text()) if meta_f.exists() else {}
    pick = dict(PICK); pick.update({n: (f"bsb-{n}", "") for n in sys.argv[1:] if n not in pick})  # свои номера: ищутся по номеру (может не найтись — тогда добавить запрос в Q)
    for n, (name, tags) in pick.items():
        if n in meta and (OUT / meta[n].get("file", f"{n}.flac")).exists(): continue
        link = page_link(n)
        sp = get("https://bigsoundbank.com" + link) if link else ""
        if "CC0" not in sp: print(f"  {n}: лицензия не CC0 или страница не найдена — пропуск"); continue
        title = html.unescape((re.search(r"<h1[^>]*>(.*?)</h1>", sp, re.S) or [None, name])[1]); title = re.sub("<[^>]+>", "", title).strip()
        f = None
        for ext, magic in (("flac", b"fLaC"), ("ogg", b"OggS")):  # у старых звуков нет FLAC — тогда OGG
            data = get(f"https://bigsoundbank.com/UPLOAD/{ext}/{n}.{ext}", binary=True)
            if data[:4] == magic: f = OUT / f"{n}.{ext}"; f.write_bytes(data); break
        if not f: print(f"  {n}: не скачался"); continue
        meta[n] = {"name": name, "title": title, "tags": tags, "license": "CC0", "url": "https://bigsoundbank.com" + link, "file": f.name}
        print(f"  {n}: {name} — {title}")
    meta_f.write_text(json.dumps(meta, ensure_ascii=False, indent=1)); print(f"BigSoundBank: {len(meta)} звуков → {OUT}")
if __name__ == "__main__": main()
