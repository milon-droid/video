#!/usr/bin/env python3
"""Лист раскадровки сезона 2: кадры игры (папка frames) + нарезка Бобика (bobik.png, 6 ячеек 800×1200) + подписи.
python3 board.py storyboard-ep1.json <frames_dir> <bobik.png> out.jpg"""
import json, sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

F = '/home/user/video/fonts/'
font = lambda w, s: ImageFont.truetype(F + f'Inter-{w}.otf', s)
PW, PH, TH, COLS, GAP = 360, 640, 250, 5, 16
WHO = {'Н': ('Нарратор', (170, 170, 185)), 'М': ('Мита', (255, 120, 170)), 'Б': ('Бобик', (120, 180, 255)),
       'Ж': ('Желе', (120, 230, 140)), 'К': ('Курьер', (190, 140, 255))}

def unbar(im):  # срезать чёрные полосы трейлера сверху/снизу
    g = im.convert('L'); w, h = g.size; rows = [sum(g.crop((0, y, w, y + 1)).getdata()) / w for y in range(h)]
    top = next(y for y in range(h) if rows[y] > 6); bot = next(y for y in range(h - 1, 0, -1) if rows[y] > 6)
    return im.crop((0, top, w, bot + 1)) if bot - top > h * .5 else im

def fit(d, text, w, s=30, wgt='Black'):  # шрифт под ширину плашки (урок «текст за плашкой»)
    while s > 10 and d.textlength(text, font=font(wgt, s)) > w: s -= 1
    return font(wgt, s)

def crop916(im, cx):
    im = unbar(im); w, h = im.size; cw = int(h * 9 / 16); x = int(min(max(cx * w - cw / 2, 0), w - cw))
    return im.crop((x, 0, x + cw, h)).resize((PW, PH))

def wrap(d, text, f, w):
    out, cur = [], ''
    for word in text.split():
        t = (cur + ' ' + word).strip()
        if d.textlength(t, font=f) > w and cur: out.append(cur); cur = word
        else: cur = t
    return out + [cur]

def own(text):
    im = Image.new('RGB', (PW, PH), (18, 14, 30)); d = ImageDraw.Draw(im); f = font('Bold', 26)
    y = 220
    for ln in wrap(d, text, f, PW - 50): d.text((25, y), ln, font=f, fill=(230, 220, 255)); y += 34
    return im

import os
RENDERED = os.environ.get('RENDERED') == '1'  # кадры из Remotion (S2Board1): element-NN.jpeg — свой рисунок

def main(js, fr, bob, out):
    sb = json.load(open(js)); B = Image.open(bob).convert('RGBA') if not RENDERED else Image.new('RGBA', (4800, 1200))
    cells = [B.crop((i * 800, 0, i * 800 + 800, 1200)) for i in range(6)]
    P = sb['panels']; rows = (len(P) + COLS - 1) // COLS
    W = COLS * (PW + GAP) + GAP; H = 110 + rows * (PH + TH + GAP)
    S = Image.new('RGB', (W, H), (10, 8, 16)); d = ImageDraw.Draw(S)
    d.text((GAP, 30), sb['title'], font=fit(d, sb['title'], W - 2 * GAP, 40, 'ExtraBold'), fill='white')
    for i, p in enumerate(P):
        x0 = GAP + (i % COLS) * (PW + GAP); y0 = 110 + (i // COLS) * (PH + TH + GAP)
        if p['src'] == 'split' and not RENDERED:
            im = Image.new('RGB', (PW, PH)); dd = ImageDraw.Draw(im)
            for k, (src, cx, lab) in enumerate([p['a'], p['b']]):
                half = crop916(Image.open(f"{fr}/{src}.jpg").convert('RGB'), cx).crop((PW // 4, 0, PW // 4 + PW // 2, PH))
                im.paste(half, (k * PW // 2, 0)); f = fit(dd, lab, PW // 2 - 24, 30)
                tw = dd.textlength(lab, font=f); bx = k * PW // 2 + (PW // 2 - tw) / 2
                dd.rounded_rectangle((bx - 8, PH - 120, bx + tw + 8, PH - 78), 10, fill=(255, 60, 120) if k == 0 else (60, 60, 90))
                dd.text((bx, PH - 118), lab, font=f, fill='white')
            dd.line((PW // 2, 0, PW // 2, PH), fill='white', width=4)
        elif RENDERED: im = Image.open(f'{fr}/element-{i:02d}.jpeg').convert('RGB').resize((PW, PH))
        elif p['src'] is None: im = own(p['own'])
        else:
            im = crop916(Image.open(f"{fr}/{p['src']}.jpg").convert('RGB'), p['cx'])
            if p.get('dark'): im = ImageEnhance.Brightness(im).enhance(1 - p['dark'])
        if p.get('bob') and not RENDERED:
            c, bx, sc = p['bob']; h = int(PH * sc * 1.25); w = int(h * 800 / 1200)
            ci = cells[c].resize((w, h)); im = im.convert('RGBA'); im.alpha_composite(ci, (int(bx * PW - w / 2), PH - h - 10)); im = im.convert('RGB')
        if p.get('tag') and not RENDERED:
            dd = ImageDraw.Draw(im); f = fit(dd, p['tag'], PW - 30, 22); tw = dd.textlength(p['tag'], font=f)
            dd.rounded_rectangle((PW / 2 - tw / 2 - 10, 18, PW / 2 + tw / 2 + 10, 54), 8, fill=(0, 0, 0))
            dd.text((PW / 2 - tw / 2, 22), p['tag'], font=f, fill=(255, 220, 80))
        S.paste(im, (x0, y0))
        d.text((x0, y0 + PH + 8), f"{i + 1}  ·  {p['t']}", font=font('ExtraBold', 24), fill=(255, 220, 80))
        y = y0 + PH + 42; fb, fr_ = font('Bold', 21), font('Regular', 21)
        for who, text in p['lines']:
            name, col = WHO[who]; lab = name + ': '
            ls = wrap(d, lab + text, fr_, PW - 4)
            for j, ln in enumerate(ls):
                if j == 0: d.text((x0, y), lab, font=fb, fill=col); d.text((x0 + d.textlength(lab, font=fb), y), ln[len(lab):], font=fr_, fill='white')
                else: d.text((x0, y), ln, font=fr_, fill='white')
                y += 26
            y += 6
        if y > y0 + PH + TH: print('OVERFLOW', i + 1)
    S.save(out, quality=88); print('ok', out, S.size)

main(*sys.argv[1:5])
