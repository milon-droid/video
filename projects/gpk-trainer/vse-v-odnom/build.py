#!/usr/bin/env python3
"""Собирает один автономный файл index.html.

Источники:
  parts/a-head.html, parts/b-body.html, parts/c-script.html — страница;
  ../glossariy.html, ../chek-list-iska.html, ../dokazyvat.html, ../simulyator.html — данные тренажёров
  (термины, пункты иска, карточки, шаги заседания берутся оттуда, чтобы правки жили в одном месте);
  ../maskot.html — маскот Ксенон (блок между метками КСЕНОН вставляется в конец страницы);
  видео «Путь дела в суде» (720p) в двух видах — вертикальное 9:16 для телефона и горизонтальное 16:9 для монитора
  на компьютере; оба встраиваются в base64 (пережаты: CRF 23, -tune animation, звук AAC 96 кбит/с), обложки — кадр на 4,5 с.

  python3 build.py                 # обычная сборка
  python3 build.py --no-video      # быстро, без видео (для проверки вёрстки)
  python3 build.py --video путь.mp4 --video-wide путь-16x9.mp4
Если исходного ролика нет, видео и обложка берутся из уже собранного index.html.
Пережатые ролики кэшируются во временной папке (по размеру и времени изменения исходника).
"""
import json, argparse, base64, hashlib, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.dirname(HERE)
VIDEO = os.path.join(TOOLS, '..', 'gpk-put-dela', 'render', 'gpk-put-dela-720p.mp4')
VIDEO_WIDE = os.path.join(TOOLS, '..', 'gpk-put-dela', 'render', 'gpk-put-dela-720p-wide.mp4')
CACHE = os.path.join(tempfile.gettempdir(), 'gpk-embed-cache')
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


def encode(src, poster_size):
    """Видео для встраивания (меньше в 1,4–1,7 раза, на глаз не отличить) и обложка; результат кэшируется."""
    st = os.stat(src)
    key = hashlib.sha1(f'{os.path.abspath(src)}|{st.st_size}|{st.st_mtime_ns}|crf23|{poster_size}'.encode()).hexdigest()[:16]
    os.makedirs(CACHE, exist_ok=True)
    mp4, jpg = os.path.join(CACHE, key + '.mp4'), os.path.join(CACHE, key + '.jpg')
    if not (os.path.exists(mp4) and os.path.exists(jpg)):
        with tempfile.TemporaryDirectory() as tmp:
            m, j = os.path.join(tmp, 'v.mp4'), os.path.join(tmp, 'p.jpg')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation',
                            '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', m], check=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '4.5', '-i', m, '-frames:v', '1', '-vf', f'scale={poster_size}',
                            '-q:v', '5', j], check=True)
            shutil.move(m, mp4); shutil.move(j, jpg)
    with open(mp4, 'rb') as f:
        v = base64.b64encode(f.read()).decode()
    with open(jpg, 'rb') as f:
        p = base64.b64encode(f.read()).decode()
    return v, p


def media(video_path, wide_path, no_video):
    """(видео 9:16, обложка 9:16, видео 16:9, обложка 16:9) в base64."""
    if no_video:
        return '__VIDEO_B64__', '', '__VIDEO_W_B64__', ''
    old = read(OUT) if os.path.exists(OUT) else ''
    def from_old(vid, attr):
        v = re.search(r'<script type="text/plain" id="%s">([^<]*)</script>' % vid, old)
        p = re.search(r'%s="data:image/jpeg;base64,([^"]*)"' % attr, old)
        if v and p and len(v.group(1)) > 1000:
            print(f'Видео {vid} взято из прошлой сборки index.html')
            return v.group(1), p.group(1)
        sys.exit(f'Нет видео {vid}: укажите путь к ролику или соберите с --no-video')
    tall = encode(video_path, '540:960') if video_path and os.path.exists(video_path) else from_old('vdata', 'data-poster-tall')
    wide = encode(wide_path, '960:540') if wide_path and os.path.exists(wide_path) else from_old('vdataw', 'data-poster-wide')
    return tall + wide


def load_kk(path):
    """Словарь ru → kk: строки «русский<TAB>казахский», # — комментарий. Ключи с {0} — шаблоны (числа, даты, статьи)."""
    kk = {}
    if not os.path.exists(path):
        return kk
    for no, line in enumerate(read(path).splitlines(), 1):
        if not line.strip() or line.startswith('#'):
            continue
        if line.count('\t') != 1:
            sys.exit(f'i18n/kk.tsv:{no}: нужна ровно одна табуляция')
        ru, k = (' '.join(x.split()) for x in line.split('\t'))
        if not ru or not k:
            sys.exit(f'i18n/kk.tsv:{no}: пустая половина')
        if ru in kk and kk[ru] != k:
            sys.exit(f'i18n/kk.tsv:{no}: «{ru}» переведено дважды по-разному')
        if re.findall(r'\{\d+\}', ru) and sorted(re.findall(r'\{\d+\}', ru)) != sorted(re.findall(r'\{\d+\}', k)):
            sys.exit(f'i18n/kk.tsv:{no}: метки {{0}} не совпадают')
        kk[ru] = k
    clash = [r for r, k in kk.items() if k in kk and kk[k] != k and k != r]
    if clash:
        sys.exit(f'i18n/kk.tsv: перевод совпадает с другим русским ключом: {clash[:5]}')
    return kk


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--video', default=VIDEO)
    ap.add_argument('--video-wide', default=VIDEO_WIDE)
    ap.add_argument('--no-video', action='store_true')
    a = ap.parse_args()

    page = ''.join(read(os.path.join(HERE, 'parts', n)) for n in ('a-head.html', 'b-body.html', 'b2-i18n.html', 'c-script.html'))
    kk = load_kk(os.path.join(HERE, 'i18n', 'kk.tsv'))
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
        '/*@KK@*/{}': json.dumps(kk, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'),
    }
    if 'презентац' in data['/*@PROOF_DATA@*/'] + data['/*@TERMS@*/']:
        sys.exit('В данных осталось упоминание презентации — уберите его в исходном тренажёре')
    for key, val in data.items():
        if key not in page:
            sys.exit(f'В шаблоне нет метки {key}')
        page = page.replace(key, val)

    v, p, vw, pw = media(a.video, a.video_wide, a.no_video)
    page = (page.replace('__POSTER_B64__', p).replace('__VIDEO_B64__', v)
                .replace('__POSTER_W_B64__', pw).replace('__VIDEO_W_B64__', vw))
    left = re.findall(r'__[A-Z_]+__|/\*@[A-Z_]+@\*/', page)
    if left and not a.no_video:
        sys.exit(f'Остались метки: {sorted(set(left))}')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(page)
    print(f'index.html: {os.path.getsize(OUT) / 1e6:.2f} МБ (видео 9:16 {len(v) / 1e6:.2f} + 16:9 {len(vw) / 1e6:.2f} МБ base64, '
          f'обложки {len(p) / 1e3:.0f} + {len(pw) / 1e3:.0f} КБ)')


if __name__ == '__main__':
    main()
