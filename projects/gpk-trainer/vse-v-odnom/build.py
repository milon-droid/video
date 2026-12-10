#!/usr/bin/env python3
"""Собирает один автономный файл index.html.

Источники:
  parts/a-head.html, parts/b-body.html, parts/c-script.html — страница;
  ../glossariy.html, ../chek-list-iska.html, ../dokazyvat.html, ../simulyator.html — данные тренажёров
  (термины, пункты иска, карточки, шаги заседания берутся оттуда, чтобы правки жили в одном месте);
  ../maskot.html — маскот Ксенон (блок между метками КСЕНОН вставляется в конец страницы);
  видео «Путь дела в суде» (720p) — встраивается в base64, обложка — кадр на 4,5 с.

  python3 build.py                 # обычная сборка
  python3 build.py --no-video      # быстро, без видео (для проверки вёрстки)
  python3 build.py --video путь.mp4
Если исходного ролика нет, видео и обложка берутся из уже собранного index.html.
"""
import argparse, base64, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.dirname(HERE)
VIDEO = os.path.join(TOOLS, '..', 'gpk-put-dela', 'render', 'gpk-put-dela-720p.mp4')
OUT = os.path.join(HERE, 'index.html')
WARN = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
        'stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5M12 18h.01"/></svg>')


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def block(src, start, end_re, name):
    """Кусок кода от строки start до первой строки, совпавшей с end_re (включительно)."""
    i = src.find(start)
    if i < 0:
        sys.exit(f'Не найдено начало блока {name}: {start!r}')
    m = re.compile(end_re, re.M).search(src, i)
    if not m:
        sys.exit(f'Не найден конец блока {name}')
    return src[i:m.end()]


def tag(src, pattern, name):
    m = re.search(pattern, src, re.S)
    if not m:
        sys.exit(f'Не найден фрагмент {name}')
    return m.group(0)


def media(video_path, no_video):
    if no_video:
        return '__VIDEO_B64__', ''
    if video_path and os.path.exists(video_path):
        with tempfile.TemporaryDirectory() as tmp:
            mp4, jpg = os.path.join(tmp, 'v.mp4'), os.path.join(tmp, 'p.jpg')
            # картинка как есть, звук — AAC 96 кбит/с: файл меньше, на слух разницы нет
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video_path, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k',
                            '-movflags', '+faststart', mp4], check=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '4.5', '-i', mp4, '-frames:v', '1', '-vf', 'scale=540:960',
                            '-q:v', '5', jpg], check=True)
            with open(mp4, 'rb') as f:
                v = base64.b64encode(f.read()).decode()
            with open(jpg, 'rb') as f:
                p = base64.b64encode(f.read()).decode()
            return v, p
    if os.path.exists(OUT):  # ролика нет — берём из прошлой сборки
        old = read(OUT)
        v = re.search(r'<script type="text/plain" id="vdata">([^<]*)</script>', old)
        p = re.search(r'poster="data:image/jpeg;base64,([^"]*)"', old)
        if v and p and len(v.group(1)) > 1000:
            print('Видео взято из прошлой сборки index.html')
            return v.group(1), p.group(1)
    sys.exit('Нет видео: укажите --video путь.mp4 или соберите с --no-video')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--video', default=VIDEO)
    ap.add_argument('--no-video', action='store_true')
    a = ap.parse_args()

    page = ''.join(read(os.path.join(HERE, 'parts', n)) for n in ('a-head.html', 'b-body.html', 'c-script.html'))
    glo = read(os.path.join(TOOLS, 'glossariy.html'))
    chk = read(os.path.join(TOOLS, 'chek-list-iska.html'))
    dok = read(os.path.join(TOOLS, 'dokazyvat.html'))
    sim = read(os.path.join(TOOLS, 'simulyator.html'))
    mxs = read(os.path.join(TOOLS, 'maskot.html'))
    a0, z0 = mxs.find('<!-- КСЕНОН: начало'), mxs.find('<!-- КСЕНОН: конец -->')
    if a0 < 0 or z0 < 0:
        sys.exit('В maskot.html не найден блок Ксенона')

    data = {
        '/*@TERMS@*/': block(glo, 'const TERMS = [', r'^  \];$', 'TERMS'),
        '/*@ITEMS@*/': block(chk, 'const ITEMS = [', r'^  \];$', 'ITEMS') + '\n  '
                       + block(chk, 'function status(', r'^  \}$', 'status'),
        '/*@PROOF_DATA@*/': block(dok, 'const BASES = {', r'^  const mistakes = .*$', 'BASES..mistakes'),
        '/*@SIM_DATA@*/': block(sim, 'const STEPS = [', r'^    return g;\n  \}$', 'STEPS..makeGame'),
        '__PF_RULE__': tag(dok, r'<p class="rule">.*?</p>', 'rule'),
        '__SIM_CASE__': tag(sim, r'<p class="case">.*?</p>', 'case'),
        '__WARN_ICON__': WARN,
        '<!--@MASCOT@-->': mxs[a0:z0 + len('<!-- КСЕНОН: конец -->')],
    }
    if 'презентац' in data['/*@PROOF_DATA@*/'] + data['/*@TERMS@*/']:
        sys.exit('В данных осталось упоминание презентации — уберите его в исходном тренажёре')
    for key, val in data.items():
        if key not in page:
            sys.exit(f'В шаблоне нет метки {key}')
        page = page.replace(key, val)

    v, p = media(a.video, a.no_video)
    page = page.replace('__POSTER_B64__', p).replace('__VIDEO_B64__', v)
    left = re.findall(r'__[A-Z_]+__|/\*@[A-Z_]+@\*/', page)
    if left and not a.no_video:
        sys.exit(f'Остались метки: {sorted(set(left))}')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(page)
    print(f'index.html: {os.path.getsize(OUT) / 1e6:.2f} МБ (видео {len(v) / 1e6:.2f} МБ base64, обложка {len(p) / 1e3:.0f} КБ)')


if __name__ == '__main__':
    main()
