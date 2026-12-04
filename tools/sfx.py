#!/usr/bin/env python3
"""Синтез простых звуковых эффектов по таймкодам (без внешних файлов и сервисов).

    python3 tools/sfx.py cues.json -o sfx.wav --duration 30

cues.json — список событий:
    [{"t": 0.15, "type": "step", "gain": 0.6}, {"t": 3.6, "type": "ff", "dur": 0.8}, ...]

Типы: note (freq), step, skid, beep, bloop, click, glitch, ff (перемотка вперёд), rewind,
boing, whistle (слайд), refwhistle (свисток судьи), boo (толпа освистывает), thud, bonk, drone, pop, puff, wah (грустный спуск), tick, boom,
wind, tires, hum (печка), engine, snowstep, heartbeat, murmur (речь из телевизора), tone (ровный писк), chord (аккорд-пэд: notes, attack), pluck (струна/домбра: freq), breath_in, hiss (шипение: lo, hi, pulse),
roar (рёв ракеты), jet (пролёт самолёта), rattle (дрожь стекла), tinkle (хрусталь люстры), knock (стук в дверь), siren (сирена), horn (гудок машины), crackle (огонь), debris (обломки), brush (смахнуть снег),
hum50 (гул сети 50 Гц), charge (подключение зарядки), lowbat (тройной писк), powerdown (выключение), zap (треск тока).
Всем библиотечным и синтезированным звукам автоматически добавляется «верхний слой» для динамика телефона (phone_bright).
duck — приглушение всего, кроме cue с "keep": true (звук суперсилы).
Общие параметры: t (с), gain (0..1), dur (с), pitch (множитель частоты), pan (−1..1).

Звуки из библиотеки (сначала bash tools/get-sfx.sh, найти: python3 tools/sfx-find.py "запрос"):
    {"t": 10.15, "type": "lib", "id": "oc-METLImpt_HammerAnvil_OS_01", "gain": 0.9, "rate": 1.0, "align": "sync", "offset": 0, "dur": 2}
    align: "sync" — точка синхронизации звука (момент удара) ставится ровно на t; "start" — начало звука на t.
"""
import argparse
import json
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(1)


def env(n, a=0.005, r=0.1):
    """Огибающая: быстрая атака, экспоненциальный спад."""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4))
    return e


def noise(n):
    return rng.uniform(-1, 1, n)


def lowpass(x, k):
    """Простой однополюсный ФНЧ, k in (0,1): меньше — глуше."""
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += k * (v - acc)
        y[i] = acc
    return y


def band(x, lo=0.0, hi=24000.0):
    """Быстрый полосовой фильтр через БПФ (для длинных шумов)."""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def slow(n, rate, seed):
    """Медленная случайная огибающая 0..1 (порывы)."""
    r = np.random.default_rng(seed); k = max(2, int(n / SR * rate) + 2)
    pts = r.uniform(0, 1, k); return np.interp(np.linspace(0, k - 1, n), np.arange(k), pts)


def sweep(f0, f1, dur, shape="sin", curve=1.0):
    n = int(dur * SR)
    k = np.linspace(0, 1, n) ** curve
    f = f0 + (f1 - f0) * k
    ph = 2 * np.pi * np.cumsum(f) / SR
    if shape == "saw":
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if shape == "sq":
        return np.sign(np.sin(ph))
    return np.sin(ph)


def phone_bright(x, c):
    """Верхний слой для телефона: динамик смартфона не играет ниже ~300 Гц, поэтому гул, сердце, мотор, рокот и
    глухие удары на нём пропадают. Если звук теряет на фильтре 300 Гц больше 8 дБ — добавляем его же гармоники
    (насыщение низа → полоса 300–4000 Гц), чтобы осталось слышно ≈ −7 дБ. Отключить: "bright": false; сила: "bright": 0.5..2."""
    b = c.get("bright", True)
    if b is False or len(x) < 64: return x
    full = np.sqrt(np.mean(x ** 2)) + 1e-12; hp = np.sqrt(np.mean(band(x, 300, 20000) ** 2)) + 1e-12
    if 20 * np.log10(full / hp) <= 8: return x
    low = band(x, 25, 320); pk = np.abs(low).max() or 1
    harm = band(np.tanh(low / pk * 4.0) * pk, 300, 4000)  # нечётные гармоники низа: тот же ритм и атака, но в слышимой полосе
    hr = np.sqrt(np.mean(harm ** 2)) + 1e-12; target = full * 10 ** (-7 / 20) * (b if not isinstance(b, bool) else 1.0)
    return x + harm * max(0.0, target - hp) / hr


LIB = None


def lib_sound(c):
    """Загрузить звук из assets/sfx-library через ffmpeg (моно 48 кГц), со сдвигом по точке синхронизации."""
    global LIB
    import subprocess
    from pathlib import Path
    root = Path(__file__).resolve().parent.parent / "assets" / "sfx-library"
    if LIB is None:
        LIB = {s["id"]: s for s in json.loads((root / "index.json").read_text())}
    s = LIB.get(c["id"])
    if s is None:
        raise ValueError(f"нет звука в библиотеке: {c['id']} (python3 tools/sfx-find.py)")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(root / s["file"]), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    if c.get("offset"):  # начать звук не с начала (длинные атмосферы), с плавным входом 50 мс
        x = x[int(c["offset"] * SR):].copy(); x[:int(.05 * SR)] *= np.linspace(0, 1, int(.05 * SR))[:len(x)]
    if c.get("fin"):  # плавный вход за fin секунд (нарастающий гул)
        k = min(len(x), int(c["fin"] * SR)); x = x.copy(); x[:k] *= np.linspace(0, 1, k) ** 1.5
    rate = c.get("rate", 1.0)
    if rate != 1.0:
        x = np.interp(np.arange(0, len(x), rate), np.arange(len(x)), x)
    if c.get("dur"):
        n = int(c["dur"] * SR); x = x[:n] * np.minimum(1, np.linspace(1, 0, len(x[:n])) * 12)
    shift = (s.get("sync") or 0) / rate if c.get("align", "sync") == "sync" else 0
    return x, shift


def gen(c):
    ty, p = c["type"], c.get("pitch", 1.0)
    d = c.get("dur")
    if ty == "note":  # нота с тембром маримбы: {"type": "note", "freq": 659.25}
        d = d or 0.6
        n = int(d * SR); t = np.arange(n) / SR; f = c.get("freq", 440.0) * p
        x = np.sin(2 * np.pi * f * t) + 0.28 * np.sin(2 * np.pi * 4.0 * f * t) * np.exp(-t * 30) + 0.12 * np.sin(2 * np.pi * 10 * f * t) * np.exp(-t * 60)
        return x * np.minimum(1, t / 0.002) * np.exp(-t * 6.5)
    if ty == "scratch":  # зажёванная пластинка: быстрый спуск высоты «вжжик» + шорох иглы
        d = d or 0.5
        n = int(d * SR); t = np.arange(n) / SR; f = 900 * p * np.exp(-t * 7) + 60
        ph = 2 * np.pi * np.cumsum(f) / SR; x = 0.6 * np.sign(np.sin(ph)) * 0.5 + 0.5 * np.sin(ph * 2.01)
        x = x * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t)) + 0.25 * band(noise(n), 1500, 6000)
        return x * np.minimum(1, t / 0.004) * np.exp(-t * 4)
    if ty == "step":
        n = int(0.09 * SR)
        x = lowpass(noise(n), 0.08) * 3 + 0.6 * sweep(120 * p, 60 * p, 0.09)
        return x * env(n, 0.002, 0.03)
    if ty == "tick":
        n = int(0.03 * SR)
        return sweep(2400 * p, 1800 * p, 0.03) * env(n, 0.0005, 0.008)
    if ty == "skid":
        d = d or 0.45
        n = int(d * SR)
        x = noise(n)
        x = x - lowpass(x, 0.25)  # ВЧ-шум
        x = x * (0.6 + 0.4 * sweep(9, 3, d)) * np.linspace(1, 0, n) ** 0.7
        return x * 0.7 + 0.25 * sweep(900 * p, 500 * p, d, "saw") * np.linspace(1, 0, n)
    if ty == "beep":
        n = int(0.16 * SR)
        x = sweep(1320 * p, 1320 * p, 0.08, "sq")
        x = np.concatenate([x, sweep(1760 * p, 1760 * p, 0.08, "sq")])
        return lowpass(x, 0.3) * env(n, 0.002, 0.12)
    if ty == "bloop":
        d = d or 0.18
        n = int(d * SR)
        return sweep(300 * p, 1200 * p, d, curve=0.5) * env(n, 0.003, d * 0.6)
    if ty == "click":
        n = int(0.06 * SR)
        x = sweep(3000 * p, 900 * p, 0.06) * env(n, 0.0005, 0.012) + 0.6 * noise(n) * env(n, 0.0005, 0.004)
        return x
    if ty == "glitch":
        d = d or 0.2
        n = int(d * SR)
        x = np.zeros(n)
        pos = 0
        while pos < n:
            ln = int(rng.uniform(0.008, 0.03) * SR)
            f = rng.uniform(200, 2500) * p
            seg = sweep(f, f * rng.uniform(.5, 2), ln / SR, "sq") * rng.uniform(.3, 1)
            if rng.random() < .4:
                seg = noise(ln) * .8
            m = min(len(seg), n - pos)
            x[pos:pos + m] = seg[:m]
            pos += ln
        return np.round(x * 4) / 4 * 0.7  # «биткраш»
    if ty in ("ff", "rewind"):
        d = d or 0.6
        n = int(d * SR)
        up = ty == "ff"
        f0, f1 = (300, 2400) if up else (2200, 200)
        tone = sweep(f0 * p, f1 * p, d, "saw", curve=1.6 if up else 0.6)
        wob = 1 + 0.35 * np.sin(2 * np.pi * np.cumsum(np.linspace(18, 40, n)) / SR)
        x = lowpass(tone * wob, 0.25) * 0.6 + 0.3 * (noise(n) - lowpass(noise(n), 0.2))
        e = np.minimum(1, np.linspace(0, 1, n) * 6) * np.minimum(1, np.linspace(1, 0, n) * 4)
        return x * e
    if ty == "boing":
        d = d or 0.35
        n = int(d * SR)
        f = 220 * p * (1 + 0.6 * np.exp(-np.arange(n) / SR * 10) * np.sin(2 * np.pi * 14 * np.arange(n) / SR))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR)
        return x * env(n, 0.003, d * 0.5)
    if ty == "boo":  # толпа освистывает: десятки голосов «у-у-у» 100–260 Гц с вибрато и сползанием вниз, форманта «у»
        d = d or 1.8
        n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
        for k in range(40):
            f0 = rng.uniform(100, 260) * p; vib = 1 + .02 * np.sin(2 * np.pi * rng.uniform(4, 7) * t + rng.uniform(0, 6))
            f = f0 * vib * (1 - .12 * t / d); ph = 2 * np.pi * np.cumsum(f) / SR
            x += (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)) * np.minimum(1, t / rng.uniform(.05, .3))
        x = band(x + 3 * noise(n) * .05, 150, 1200)
        return x / (np.abs(x).max() or 1) * np.minimum(1, t / .15) * np.minimum(1, (d - t) / .4)
    if ty == "refwhistle":  # свисток судьи: два близких тона ~3 кГц с трелью шарика (АМ ~32 Гц)
        d = d or 0.8
        n = int(d * SR); t = np.arange(n) / SR
        x = (np.sin(2 * np.pi * 3050 * p * t) + .6 * np.sin(2 * np.pi * 3190 * p * t)) * (0.65 + 0.35 * np.sin(2 * np.pi * 32 * t)) + .08 * noise(n)
        return x / np.abs(x).max() * np.minimum(1, t / .015) * np.minimum(1, (d - t) / .05) * .6
    if ty == "whistle":
        d = d or 1.0
        n = int(d * SR)
        x = sweep(2400 * p, 700 * p, d, curve=1.3) * (0.7 + 0.3 * np.linspace(0, 1, n))
        return x * np.minimum(1, np.linspace(0, 1, n) * 5) * 0.5
    if ty in ("thud", "boom"):
        d = d or (0.6 if ty == "thud" else 1.2)
        n = int(d * SR)
        x = sweep(110 * p, 38 * p, d, curve=0.4) + 0.9 * lowpass(noise(n), 0.03) * 4
        return np.tanh(x * 1.6) * env(n, 0.002, d * 0.3)
    if ty == "bonk":
        n = int(0.25 * SR)
        x = sweep(500 * p, 180 * p, 0.25, curve=0.5) + 0.4 * sweep(1100 * p, 400 * p, 0.25)
        return x * env(n, 0.001, 0.07)
    if ty == "drone":
        d = d or 3.0
        n = int(d * SR)
        t = np.arange(n) / SR
        x = np.sin(2 * np.pi * 55 * p * t) + 0.5 * np.sin(2 * np.pi * 82.5 * p * t + np.sin(t * 2)) + 0.3 * lowpass(noise(n), 0.01) * 6
        e = np.minimum(1, t / c.get("attack", 0.8)) ** 1.5 * np.minimum(1, (d - t) / c.get("release", 0.3))  # attack: нарастание (гул)
        return x * e * 0.35
    if ty == "pop":
        n = int(0.12 * SR)
        return sweep(900 * p, 250 * p, 0.12, curve=0.4) * env(n, 0.001, 0.03) + 0.4 * noise(n) * env(n, 0.0005, 0.01)
    if ty == "puff":
        d = d or 0.5
        n = int(d * SR)
        x = lowpass(noise(n), 0.12) * 2.5
        return x * np.sin(np.linspace(0, np.pi, n)) ** 1.5 * 0.6
    if ty == "wah":
        d = d or 0.5
        n = int(d * SR)
        x = sweep(700 * p, 240 * p, d, "saw", curve=0.8)
        x = lowpass(x, 0.18) * (1 + 0.4 * np.sin(2 * np.pi * 7 * np.arange(n) / SR))
        return x * np.minimum(1, np.linspace(0, 1, n) * 20) * np.linspace(1, .4, n)
    # ── длинные фоны и бытовые шумы (синтез, CC0 по определению) ──
    if ty in ("wind", "tires", "hum", "engine"):
        d = d or 5.0
        n = int(d * SR); t = np.arange(n) / SR; nz = noise(n)
        e = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
        if ty == "wind":
            g = slow(n, 0.7, int(p * 100) % 999)
            x = band(nz, 150 * p, 900 * p) * (0.35 + 0.9 * g) + 0.4 * band(nz, 900, 2500) * g ** 2
            return x / (np.abs(x).max() or 1) * e
        if ty == "tires":
            x = band(nz, 300, 4000) * (0.8 + 0.2 * slow(n, 3, 5)) + 0.5 * band(nz, 40, 160)
            return x / (np.abs(x).max() or 1) * e * 0.8
        if ty == "hum":
            x = 0.5 * band(nz, 60, 500) + 0.25 * np.sin(2 * np.pi * 100 * p * t) + 0.1 * np.sin(2 * np.pi * 200 * p * t)
            return x / (np.abs(x).max() or 1) * e * 0.6
        f = 32 * p * (1 + 0.04 * np.sin(2 * np.pi * 0.7 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sign(np.sin(3 * ph)) * 0.3 + 0.4 * band(nz, 30, 300)
        return np.tanh(x * 1.2) / 1.6 * e
    if ty == "pluck":  # щипок струны (домбра), Карплус–Стронг: {"type": "pluck", "freq": 146.8, "dur": 1.2}
        d = d or 1.2
        n = int(d * SR); f = c.get("freq", 146.8) * p; N = max(2, int(SR / f)); buf = rng.uniform(-1, 1, N) * 0.9; out = np.empty(n); k = c.get("damp", 0.996)
        for i in range(n):
            out[i] = buf[i % N]; buf[i % N] = k * 0.5 * (buf[i % N] + buf[(i + 1) % N])
        out = out - band(out, 0, 90) * 0.0
        return out * np.minimum(1, np.arange(n) / 30) * np.minimum(1, (n - np.arange(n)) / (0.05 * SR))
    if ty == "roar":  # рёв ракеты/реактивной струи: шумовая полоса + рокот + потрескивание, "dur", "dist" 0..1 (дальше — глуше)
        d = d or 3.0
        n = int(d * SR); t = np.arange(n) / SR; nz = noise(n); dist = c.get("dist", 0.3)
        x = band(nz, 60 * p, 900 * p) * (0.7 + 0.3 * slow(n, 4, 3)) + (1 - dist) * 0.6 * band(nz, 900, 5000) * slow(n, 9, 4)
        cr = (rng.uniform(0, 1, n) > 0.9993).astype(float); x = x + (1 - dist) * 0.8 * band(np.convolve(cr, np.exp(-np.arange(200) / 30), "same"), 400, 6000)
        e = np.minimum(1, t / c.get("attack", 0.8)) * np.minimum(1, (d - t) / 0.3)
        return x / (np.abs(x).max() or 1) * e
    if ty == "jet":  # пролёт реактивного самолёта низко над головой (Блэкаут): нарастание, «доплер» вниз, рокот, хвост: {"type": "jet", "dur": 4.5, "peak": 0.45}
        d = d or 4.5
        n = int(d * SR); t = np.arange(n) / SR; pk = c.get("peak", 0.45) * d; nz = noise(n)
        near = 1 / (1 + ((t - pk) / (0.18 * d)) ** 2)  # близость к слушателю
        dop = np.where(t < pk, 1.18, 0.82) * p  # до пролёта выше, после — ниже
        dop = np.convolve(dop, np.ones(int(0.25 * SR)) / int(0.25 * SR), "same")
        hiss = band(nz, 1200 * dop.mean(), 7000) * near ** 1.5
        body = band(nz, 70, 700) * near ** 0.8 * (0.8 + 0.2 * slow(n, 6, 11))
        whine = np.sin(2 * np.pi * np.cumsum(2600 * dop) / SR) * 0.06 * near ** 3
        rumble = np.sin(2 * np.pi * np.cumsum(38 * dop) / SR) * 0.5 * near
        x = 1.1 * body + 0.7 * hiss + whine + rumble
        cr = (rng.uniform(0, 1, n) > 0.9992).astype(float); x += 0.5 * near * band(np.convolve(cr, np.exp(-np.arange(300) / 40), "same"), 300, 4000)  # треск струи
        return np.tanh(x / (np.abs(x).max() or 1) * 1.6) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.6)
    if ty == "rattle":  # дрожь оконного стекла и посуды: частые мелкие стуки с дребезгом: {"type": "rattle", "dur": 1.2}
        d = d or 1.2
        n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
        for k in np.cumsum(rng.uniform(0.012, 0.045, int(d / 0.012))):
            i = int(k * SR)
            if i >= n - 2000: break
            m = 1800; tt = np.arange(m) / SR; f = rng.uniform(1800, 4200) * p
            x[i:i + m] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90) * rng.uniform(.3, 1) + band(noise(m), 2000, 8000) * np.exp(-tt * 300) * .4
        return x / (np.abs(x).max() or 1) * np.exp(-t / d * 1.2) * np.minimum(1, t / .05)
    if ty == "tinkle":  # хрусталь люстры: случайные высокие колокольчики: {"type": "tinkle", "dur": 2.0}
        d = d or 2.0
        n = int(d * SR); x = np.zeros(n)
        for k in np.sort(rng.uniform(0, d * 0.8, 14)):
            i = int(k * SR); m = min(n - i, int(1.2 * SR)); tt = np.arange(m) / SR; f = rng.uniform(2400, 5200) * p
            x[i:i + m] += (np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * rng.uniform(5, 9)) * rng.uniform(.3, 1)
        return x / (np.abs(x).max() or 1) * 0.8
    if ty == "siren":  # европейская сирена «та-ту» вдалеке: {"type": "siren", "dur": 3, "dist": 0.6}
        d = d or 3.0
        n = int(d * SR); t = np.arange(n) / SR; dist = c.get("dist", 0.6)
        f = np.where((t * 1.3) % 1 < 0.5, 440.0, 585.0) * p; f = np.convolve(f, np.ones(400) / 400, "same")
        ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)
        x = band(x, 300, 4000 * (1 - dist * 0.6)) + 0.15 * dist * band(noise(n), 200, 1200)
        return x / (np.abs(x).max() or 1) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4) * (1 - 0.5 * dist)
    if ty == "horn":  # автомобильный гудок: {"type": "horn", "dur": 0.5}
        d = d or 0.5
        n = int(d * SR); t = np.arange(n) / SR
        x = sum(np.sign(np.sin(2 * np.pi * fq * p * t)) for fq in (415, 495)) * 0.5
        return band(x, 200, 3500) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.05) * 0.6
    if ty == "knock":  # стук костяшками в деревянную дверь: глухой удар + резонанс полотна: {"type": "knock"}
        n = int(0.35 * SR); t = np.arange(n) / SR
        body = sum(a * np.sin(2 * np.pi * fq * p * t) * np.exp(-t * dk) for fq, a, dk in ((110, 1.0, 22), (190, .7, 30), (340, .4, 45), (620, .25, 70)))
        click = band(noise(n), 800, 5000) * np.exp(-t * 260) * 0.8
        return np.tanh((body + click) * 1.4)
    if ty == "crackle":  # треск огня: редкие сухие щелчки разной силы + шипящая подложка
        d = d or 3.0
        n = int(d * SR); t = np.arange(n) / SR; imp = (rng.uniform(0, 1, n) > 0.9985) * rng.uniform(.2, 1, n)
        x = band(np.convolve(imp, np.exp(-np.arange(300) / 40) * np.sin(np.arange(300) * .9), "same"), 800, 9000) + 0.15 * band(noise(n), 2000, 8000)
        return x / (np.abs(x).max() or 1) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .4)
    if ty == "debris":  # сыплющиеся обломки/камни/грунт после удара: частые щелчки, которые редеют, "dur", "size" (крупнее — ниже)
        d = d or 1.6
        n = int(d * SR); t = np.arange(n) / SR; dens = np.exp(-t * 3.5 / d * 1.6); sz = c.get("size", 1.0)
        imp = (rng.uniform(0, 1, n) < 0.004 * dens) * rng.uniform(.2, 1, n)
        x = band(np.convolve(imp, np.exp(-np.arange(600) / (60 * sz)) * np.sin(np.arange(600) * (.35 / sz)), "same"), 250 / sz, 7000) + 0.3 * band(noise(n), 300, 3000) * dens ** 2
        return x / (np.abs(x).max() or 1)
    if ty == "brush":  # смахнуть снег/пыль ладонью: шорох с огибающей мазка, "strokes": число мазков
        d = d or 1.2
        n = int(d * SR); t = np.arange(n) / SR; k = c.get("strokes", 3); stroke = np.abs(np.sin(np.pi * k * t / d)) ** 1.5  # не «env»: так называется общая функция огибающей
        x = band(noise(n), 1500 * p, 9000) * stroke + 0.4 * band(rng.uniform(0, 1, n) > 0.97, 2000, 8000) * stroke
        return x / (np.abs(x).max() or 1)
    if ty == "hiss":  # шипение (клапан, газ, иней): {"type": "hiss", "dur": 1.5, "lo": 2500, "hi": 9000, "pulse": 0}
        d = d or 1.5
        n = int(d * SR); t = np.arange(n) / SR; x = band(noise(n), c.get("lo", 2500) * p, c.get("hi", 9000) * p)
        if c.get("pulse"): x = x * (0.55 + 0.45 * np.sin(2 * np.pi * c["pulse"] * t))
        x = x * np.minimum(1, t / c.get("attack", .05)) * np.minimum(1, (d - t) / max(.05, c.get("release", .4)))
        return x / (np.abs(x).max() or 1)
    if ty == "breath_in":  # резкий вдох: шум с ростом высоты
        d = d or 0.7
        n = int(d * SR); t = np.arange(n) / SR; x = band(noise(n), 700 * p, 5000 * p) * np.sin(np.linspace(0, np.pi, n)) ** .6 * (0.4 + 0.6 * t / d)
        return x / (np.abs(x).max() or 1)
    if ty == "tone":  # ровный писк (кардиомонитор): {"type": "tone", "freq": 1000, "dur": 1}
        d = d or 1.0
        n = int(d * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * c.get("freq", 1000) * p * t) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .03) * 0.5
    if ty == "chord":  # нарастающий аккорд-пэд: {"type": "chord", "notes": [57, 60, 64], "dur": 4, "attack": 2}
        d = d or 4.0
        n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
        for i, m in enumerate(c.get("notes", [57, 60, 64])):
            f = 440 * 2 ** ((m - 69) / 12) * p
            for det in (-.004, .004): x += 2 * ((t * f * (1 + det) + i * .13) % 1) - 1
        x = band(x, 60, 2200 if c.get("warm") else 1500)
        att = c.get("attack", 2.0); e = np.minimum(1, t / att) ** 2 * np.minimum(1, (d - t) / 0.8)
        return x / (np.abs(x).max() or 1) * e
    if ty == "murmur":  # неразборчивая речь за стеной / из телевизора
        d = d or 5.0
        n = int(d * SR); t = np.arange(n) / SR
        syl = slow(n, 9, 7) ** 2 * (0.4 + 0.6 * slow(n, 0.8, 8))
        x = band(noise(n), 250 * p, 2600 * p) * syl + 0.3 * np.sin(2 * np.pi * (140 + 30 * slow(n, 3, 9)) * t) * syl
        return x / (np.abs(x).max() or 1) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .3)
    if ty == "snowstep":
        n = int(0.22 * SR); t = np.arange(n) / SR
        crunch = band(noise(n), 1500, 7000) * (rng.uniform(0, 1, n) > 0.55)
        x = crunch * np.exp(-t * 18) + 0.6 * band(noise(n), 100, 600) * np.exp(-t * 30)
        return x / (np.abs(x).max() or 1)
    if ty == "heartbeat":
        n = int(0.7 * SR); t = np.arange(n) / SR
        b = lambda t0: np.sin(2 * np.pi * 50 * p * (t - t0)) * np.exp(-np.maximum(t - t0, 0) * 18) * (t >= t0)
        return np.tanh((b(0) + 0.7 * b(0.24)) * 1.5)
    # ── электричество («ҚУАТ»): свои звуки, не похожие на фирменные звуки телефонов ──
    if ty == "hum50":  # гул сети 50 Гц с гармониками и лёгким дребезгом: {"type": "hum50", "dur": 2, "attack": .15}
        d = d or 2.0
        n = int(d * SR); t = np.arange(n) / SR; f = 50 * p
        x = sum(a_ * np.sin(2 * np.pi * f * k * t + k) for k, a_ in ((1, 1.0), (2, .55), (3, .45), (4, .2), (6, .12)))
        x = np.tanh(x * 1.8) + 0.08 * band(noise(n), 2000, 6000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 100 * p * t)))
        e = np.minimum(1, t / c.get("attack", .15)) * np.minimum(1, (d - t) / max(.05, c.get("release", .25)))
        return x / (np.abs(x).max() or 1) * e * 0.6
    if ty == "charge":  # «подключение»: короткий щелчок + восходящая квинта с пузырьком: {"type": "charge"}
        n = int(0.42 * SR); t = np.arange(n) / SR
        tone = lambda f0, t0, ln: np.sin(2 * np.pi * f0 * p * (t - t0) * (1 + 0.04 * np.clip((t - t0) / ln, 0, 1))) * np.exp(-np.maximum(t - t0, 0) * 9) * (t >= t0) * np.minimum(1, np.maximum(t - t0, 0) / .004)
        x = tone(659.3, 0.02, .2) * .7 + tone(987.8, 0.11, .3) * .8 + tone(1975.5, 0.11, .3) * .15
        clickx = noise(n) * np.exp(-t * 300) * 0.5
        return x + clickx
    if ty == "lowbat":  # тройной писк «низкий заряд»: {"type": "lowbat"}
        n = int(0.5 * SR); t = np.arange(n) / SR; x = np.zeros(n)
        for i in range(3):
            t0 = i * 0.16; m = (t >= t0) & (t < t0 + .1)
            x[m] = np.sign(np.sin(2 * np.pi * 1180 * p * (t[m] - t0))) * np.minimum(1, (t0 + .1 - t[m]) / .01)
        return lowpass(x, 0.35) * 0.55
    if ty == "powerdown":  # «выключение»: тон падает 700 → 40 Гц, щелчок и глухой удар: {"type": "powerdown", "dur": 1.1}
        d = d or 1.1
        n = int(d * SR); t = np.arange(n) / SR
        f = 40 * p + (700 - 40) * p * (1 - t / d) ** 2.2
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - t / d) ** .6 + 0.35 * np.sign(np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)) * (1 - t / d) ** 2 * 0.4
        i_ = int(d * .82 * SR); x[i_:] += np.exp(-np.arange(n - i_) / SR * 40) * np.sin(2 * np.pi * 55 * np.arange(n - i_) / SR) * 1.2
        return np.tanh(x * 1.3) * np.minimum(1, t / .01)
    if ty == "zap":  # электрический треск: {"type": "zap", "dur": .6}
        d = d or 0.6
        n = int(d * SR); t = np.arange(n) / SR
        pulses = (rng.uniform(0, 1, n) > 0.985).astype(float) * rng.uniform(.3, 1, n)
        x = band(pulses + 0.25 * noise(n), 900, 9000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 100 * t)))
        x = x + 0.3 * np.tanh(np.sin(2 * np.pi * 50 * p * t) * 4) * 0.5
        return x / (np.abs(x).max() or 1) * np.minimum(1, t / .005) * np.minimum(1, (d - t) / .08)
    raise ValueError(f"неизвестный тип звука: {ty}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cues")
    ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--duration", type=float, required=True)
    ap.add_argument("--no-norm", action="store_true", help="не нормализовать громкость (для сравнения дорожек между собой)")
    ap.add_argument("--stems", help="папка: сохранить голос и фон отдельно (после приглушения) — для tools/vo-balance.py")
    ap.add_argument("--voice-margin", type=float, default=10, help="автоприглушение: голос громче фона на столько дБ (0 — выключить)")
    a = ap.parse_args()
    cues = json.load(open(a.cues, encoding="utf-8"))
    n = int(a.duration * SR)
    mix = np.zeros((n, 2)); keep = np.zeros((n, 2)); voice = np.zeros((n, 2)); nod = np.zeros((n, 2))
    # {"type": "duck", "t": 24.6, "dur": 7, "db": -30, "ramp": 0.2, "lp": 500} — «звук силы»: всё, кроме cue с "keep": true,
    # уходит в глухой фильтр и на −30 дБ за ramp секунд, в конце возвращается разом
    ducks = [c for c in cues if c["type"] == "duck"]; cues = [c for c in cues if c["type"] != "duck"]
    for c in cues:
        shift = 0
        if c["type"] == "lib":
            x, shift = lib_sound(c)
            x = phone_bright(x, c) * c.get("gain", 0.7)
        elif c["type"] == "file":  # любой звуковой файл (озвучка, музыка): {"type": "file", "path": "...", "t": 1.0, "from"?: с, "dur"?: с}
            import subprocess
            from pathlib import Path
            fp = Path(c["path"]); fp = fp if fp.is_absolute() else Path(__file__).resolve().parent.parent / fp
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(fp), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
            x = np.frombuffer(raw, dtype=np.float32).astype(np.float64) * c.get("gain", 1.0)
            if c.get("from"): x = x[int(c["from"] * SR):]  # начать файл не с начала
            if c.get("dur"):  # обрезать с короткими затуханиями
                x = x[:int(c["dur"] * SR)].copy()
                fi = min(len(x) // 2, int(c.get("fin", 0.05) * SR)); fo = min(len(x) // 2, int(c.get("fout", 0.05) * SR))  # "fin"/"fout" — плавные входы/выходы музыки (с)
                if fi: x[:fi] *= np.linspace(0, 1, fi)
                if fo: x[-fo:] *= np.linspace(1, 0, fo)
            if c.get("stop"):  # «зажёванная пластинка»: последние stop с играются с замедлением до нуля (тон и темп падают)
                L = int(c["stop"] * SR); head, tail = x[:-L], x[-L:] if L < len(x) else (x[:0], x)
                sp = np.linspace(1, .05, L * 2) ** 1.6; pos = np.cumsum(sp); pos = pos[pos < len(tail) - 1]
                y = np.interp(pos, np.arange(len(tail)), tail) * np.linspace(1, 0, len(pos)) ** .5
                x = np.concatenate([head, y])
        else:
            x = phone_bright(gen(c), c) * c.get("gain", 0.7)
        i = int((c["t"] - shift) * SR)
        if i < 0:
            x, i = x[-i:], 0
        if i >= n:
            continue
        x = x[: n - i]
        pan = c.get("pan", 0.0)
        is_vo = c.get("voice", c["type"] == "file" and "/vo/" in c.get("path", ""))  # голос: не уходит в «звук силы», по нему приглушается фон
        dst = voice if is_vo else keep if c.get("keep") else nod if c.get("noduck") else mix  # "noduck": не приглушать под голосом (музыка-событие: победа)
        dst[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2) * 1.414
        dst[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2) * 1.414
    if ducks:
        env = np.ones(n); wet = np.zeros(n)
        for dk in ducks:
            i0, i1, r = int(dk["t"] * SR), int((dk["t"] + dk["dur"]) * SR), max(1, int(dk.get("ramp", .2) * SR)); i0 = max(0, i0); i1 = min(n, i1)
            ramp = np.minimum(1, np.arange(i1 - i0) / r); env[i0:i1] = np.minimum(env[i0:i1], 1 - ramp); wet[i0:i1] = np.maximum(wet[i0:i1], ramp * 10 ** (dk.get("db", -30) / 20))
            lp = dk.get("lp", 500)
        lowp = np.stack([band(mix[:, ch], 0, lp) for ch in range(2)], 1)
        mix = mix * env[:, None] + lowp * wet[:, None]
    mix = mix + keep
    if a.voice_margin > 0 and np.abs(voice).max() > 0:  # автоприглушение фона под голосом (sidechain): фон тише голоса на voice_margin дБ
        hop = SR // 100; m = n // hop
        rms = lambda x: np.sqrt(np.mean(x[:m * hop].mean(1).reshape(m, hop) ** 2, 1) + 1e-12)
        vdb, bdb = 20 * np.log10(rms(voice)), 20 * np.log10(rms(mix))
        sm = lambda x, k: np.convolve(x, np.ones(k) / k, "same")
        vs = sm(vdb, 10); hold = np.array([vs[max(0, i - 25):i + 25].max() for i in range(m)])  # уровень речи с удержанием 0,5 с — паузы между словами не «душат» фон
        speak = hold > hold.max() - 30
        bdb = sm(bdb, 30); off = 3.0  # речь в среднем тише своих пиков; 3 дБ подобрано на 3 проектах: голос выходит на +10…15 дБ над фоном
        red = np.clip(np.where(speak, (hold - off - a.voice_margin) - bdb, 0), -14, 0)  # только убавлять, не больше −14 дБ
        att = np.minimum.accumulate  # быстрее вниз (атака), медленнее вверх (отпускание)
        g = red.copy()
        for i in range(1, m): g[i] = min(red[i], g[i - 1] + 0.12)  # отпускание ≈ 12 дБ/с
        for i in range(m - 2, -1, -1): g[i] = min(g[i], g[i + 1] + 0.6)  # атака заранее ≈ 50 мс
        gain = np.repeat(10 ** (g / 20), hop); gain = np.concatenate([gain, np.full(n - len(gain), gain[-1] if len(gain) else 1)])
        mix = mix * gain[:, None]
    mix = mix + nod
    if a.stems:
        sd = __import__("pathlib").Path(a.stems); sd.mkdir(parents=True, exist_ok=True)
        for nm, buf in (("voice", voice), ("bg", mix)):
            with wave.open(str(sd / f"{nm}.wav"), "wb") as w2: w2.setnchannels(2); w2.setsampwidth(2); w2.setframerate(SR); w2.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes())
    mix = mix + voice
    if not a.no_norm:
        peak = np.abs(mix).max() or 1
        mix = mix / peak * 0.89
    mix = np.clip(mix, -1, 1)
    pcm = (mix * 32767).astype(np.int16)
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"{len(cues)} звуков → {a.out} ({a.duration:.1f} с)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
