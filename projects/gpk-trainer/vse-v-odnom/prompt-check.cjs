#!/usr/bin/env node
/*
  Сверка «промпт ↔ страница» для тренажёра «ГПП · тренажёр».
  Запуск:  node prompt-check.cjs [путь/к/index.html] [путь/к/промпту.md]
  По умолчанию — соседний index.html и ../prompts/vse-v-odnom.md.

  Пять проверок — по одной на каждую доработку промпта:
    1. Тесты: формат записей { group, name, ok }, группы и их число — как в промпте, строка «Итог: N из M PASS».
    2. Размеры: всё, на что можно нажать, — не меньше 32×32 px; исключения — только названные в промпте.
    3. Календарик в «Сроках»: от даты отсчёта до окончания срока не больше 70 дней — показан, больше — сообщение.
    4. Мелкий текст: мельче 10 px — только подпись месяца и номер дня срока в календаре, и промпт говорит то же.
    5. Статьи: каждая ссылка со страницы («ст. … ч. … п. …») дословно есть в промпте.
  Код выхода — число непройденных проверок.
*/
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const PAGE = path.resolve(process.argv[2] || path.join(__dirname, 'index.html'));
const PROMPT = path.resolve(process.argv[3] || path.join(__dirname, '..', 'prompts', 'vse-v-odnom.md'));
const prompt = fs.readFileSync(PROMPT, 'utf8');
const URL = 'file://' + PAGE;
const WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440, 1920];   // ширины из раздела «Проверка» промпта

const results = [];
function report(n, title, ok, lines) {
  results.push({ n, title, ok });
  console.log(`\n${ok ? 'PASS' : 'FAIL'} ${n}. ${title}`);
  for (const l of lines) console.log('   ' + l);
}

async function open(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 860 }, hasTouch: width < 800 });
  const logs = [];
  page.on('console', (m) => logs.push(m.text()));
  page.on('pageerror', (e) => logs.push('PAGEERROR ' + e.message));
  await page.addInitScript(() => { try { localStorage.setItem('mx-seen', '1'); localStorage.setItem('gpp-lang', 'ru'); } catch (e) {} });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  return { page, logs };
}

/* ---------- 1. Тесты ---------- */
async function checkTests(browser) {
  const sec = prompt.split(/\n(?=Проверка\n)/)[1] || '';
  const rows = [...sec.matchAll(/^- (\S+) (\d+):/gm)].map((m) => ({ group: m[1], n: +m[2] }));
  const min = +((/Не меньше (\d+)/.exec(sec) || [])[1] || 0);
  const pFormat = /\{\s*group,\s*name,\s*ok\s*\}/.test(sec);
  const pSummary = /Итог: N из M PASS/.test(sec);

  const { page, logs } = await open(browser, 1280);
  const list = await page.evaluate(() => (window.TEST_RESULTS || []).map((t) => ({
    keys: Object.keys(t).join(','), types: [typeof t.group, typeof t.name, typeof t.ok].join(','), group: t.group, name: t.name, ok: t.ok })));
  await page.close();

  const fmtOk = list.length > 0 && list.every((t) => t.keys === 'group,name,ok' && t.types === 'string,string,boolean');
  const count = {}; list.forEach((t) => { count[t.group] = (count[t.group] || 0) + 1; });
  const diff = [];
  for (const r of rows) if (count[r.group] !== r.n) diff.push(`«${r.group}»: в промпте ${r.n}, на странице ${count[r.group] || 0}`);
  for (const g of Object.keys(count)) if (!rows.some((r) => r.group === g)) diff.push(`«${g}»: на странице ${count[g]}, в промпте такой группы нет`);
  const pass = list.filter((t) => t.ok).length;
  const noLine = list.filter((t) => !logs.includes(`${t.ok ? 'PASS' : 'FAIL'} [${t.group}] ${t.name}`)).length;
  const sumLine = logs.find((l) => /^Итог: \d+ из \d+ PASS$/.test(l));
  const sumOk = sumLine === `Итог: ${pass} из ${list.length} PASS`;
  const sumRows = rows.reduce((s, r) => s + r.n, 0);

  report(1, 'Тесты: формат, группы, итог', pFormat && fmtOk && !diff.length && !noLine && pSummary && sumOk && pass === list.length && sumRows === min, [
    `промпт задаёт формат записи { group, name, ok }: ${pFormat ? 'да' : 'НЕТ'}`,
    `на странице записей ${list.length}, все в формате { group: строка, name: строка, ok: true/false }: ${fmtOk ? 'да' : 'НЕТ'}`,
    `группы промпта: ${rows.map((r) => r.group + ' ' + r.n).join(', ')} (сумма ${sumRows}, «не меньше ${min}»)`,
    `группы страницы: ${Object.entries(count).map(([g, n]) => g + ' ' + n).join(', ')}`,
    diff.length ? `расхождения (${diff.length}): ${diff.join('; ')}` : 'расхождений в группах нет',
    `строка «PASS/FAIL [группа] название» в консоли есть у ${list.length - noLine} из ${list.length}`,
    `промпт требует строку «Итог: N из M PASS»: ${pSummary ? 'да' : 'НЕТ'}; на странице: ${sumLine ? `«${sumLine}»${sumOk ? '' : ' — НЕ СХОДИТСЯ'}` : 'НЕТ'}`,
    `пройдено ${pass} из ${list.length}`
  ]);
}

/* ---------- 2. Размеры всего, на что можно нажать ---------- */
const STATES = [
  ['страница', null],
  ['доказывание и заседание начаты', () => { document.getElementById('pf-go').click(); const d = document.querySelector('#pf-card [data-d="free"]'); if (d) d.click(); document.getElementById('sim-go').click(); }],
  ['меню Ксенона', () => window.Mascot.el.pet.click()],
  ['Ксенон · объяснить термин', () => document.querySelector('.mx-menu [data-act="term"]').click()],
  ['Ксенон · подсказка', () => { document.querySelector('.mx-menu [data-act="back"]').click(); document.querySelector('.mx-menu [data-act="hint"]').click(); }],
  ['Ксенон · проверь меня', () => { window.Mascot.el.pet.click(); document.querySelector('.mx-menu [data-act="quiz"]').click(); }]
];
function measure() {
  const W = innerWidth;
  const vis = (el) => { const s = getComputedStyle(el), q = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && q.width > 0 && q.height > 0 && !el.closest('[hidden]'); };
  const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const out = { bad: {}, allowed: {}, inline: 0, total: 0 };
  for (const el of document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=menuitem], [role=tab]')) {
    const t = el.matches('input[type=checkbox], input[type=radio]') ? (el.closest('label') || el) : el;
    if (!vis(t)) continue;
    if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li')) { out.inline++; continue; }  // ссылка внутри строки текста
    out.total++;
    const q = t.getBoundingClientRect(), w = Math.round(q.width), h = Math.round(q.height);
    if (w >= 32 && h >= 32) continue;
    let why = '';
    if (el.id === 'vSeek' && h >= 22) why = 'полоса перемотки: 22 px в высоту';
    else if (el.matches('.vbtn') && W <= 320 && w >= 27 && h >= 27) why = 'кнопка в кадре видео на 320 px: от 27 px';
    const text = (el.getAttribute('aria-label') || el.textContent || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 22);
    const k = `${name(el)}${/[.#]/.test(name(el)) ? '' : ` «${text}»`} · высота ${h}`, b = why ? out.allowed : out.bad;   // ширина зависит от текста — вид считаю по элементу и высоте
    b[k] = b[k] || { n: 0, text, why, w0: w, w1: w };
    b[k].n++; b[k].w0 = Math.min(b[k].w0, w); b[k].w1 = Math.max(b[k].w1, w);
  }
  return out;
}
async function checkSizes(browser) {
  const bad = {}, allowed = {}, lines = [];
  let total = 0, inline = 0;
  for (const w of WIDTHS) {
    const { page } = await open(browser, w);
    for (const [label, act] of STATES) {
      if (act) { try { await page.evaluate(act); } catch (e) { lines.push(`${w}px: не открылось «${label}»: ${e.message.split('\n')[0]}`); continue; } await page.waitForTimeout(350); }
      const r = await page.evaluate(measure);
      total += r.total; inline = Math.max(inline, r.inline);
      const merge = (all, k, v, place) => { const a = (all[k] = all[k] || { ...v, where: new Set() }); a.w0 = Math.min(a.w0, v.w0); a.w1 = Math.max(a.w1, v.w1); a.where.add(place); };
      for (const [k, v] of Object.entries(r.bad)) merge(bad, k, v, `${w}px ${label}`);
      for (const [k, v] of Object.entries(r.allowed)) merge(allowed, k, v, `${w}px`);
    }
    await page.close();
  }
  const short = (s) => { const a = [...s]; return a.length > 3 ? `${a.slice(0, 3).join(', ')} и ещё ${a.length - 3}` : a.join(', '); };
  report(2, 'Всё, на что можно нажать, — от 32×32 px', !Object.keys(bad).length, [
    `ширины: ${WIDTHS.join(', ')} px; состояния: ${STATES.map((s) => s[0]).join(' · ')}; измерено элементов: ${total}`,
    Object.keys(bad).length ? `меньше 32 px (${Object.keys(bad).length} видов):` : 'меньше 32 px — нет',
    ...Object.entries(bad).map(([k, v]) => `  ✗ ${k}, ширина ${v.w0 === v.w1 ? v.w0 : v.w0 + '–' + v.w1}${/«/.test(k) ? '' : ` «${v.text}»`} — ${short(v.where)}`),
    'разрешённые исключения:',
    ...Object.entries(allowed).map(([k, v]) => `  ✓ ${k}, ширина ${v.w0 === v.w1 ? v.w0 : v.w0 + '–' + v.w1} «${v.text}» — ${v.why} (${short(v.where)})`),
    `ссылок внутри строки текста (не кнопки): ${inline}`,
    ...lines
  ]);
}

/* ---------- 3. Календарик ---------- */
async function checkCalendar(browser) {
  const sec = prompt.split(/\n(?=04 Сроки)/)[1] || '';
  const rule = (/[^\n]*Календарик[^\n]*/.exec(sec) || [''])[0];
  const pRule = /не больше 70 дней/.test(rule);
  const { page } = await open(browser, 390);
  const cases = [['2026-12-04', 10, true], ['2026-12-06', 63, true], ['2026-12-02', 70, true], ['2026-12-02', 71, false]];
  const lines = [`правило в промпте: «${rule.replace(/^[-\s]+/, '').slice(0, 150)}${rule.length > 150 ? '…' : ''}»`, `промпт говорит, как считать («не больше 70 дней» от даты отсчёта до окончания): ${pRule ? 'да' : 'НЕТ'}`];
  let ok = pRule;
  const wd = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  for (const [d, n, want] of cases) {
    const r = await page.evaluate(([d, n]) => {
      const f = document.getElementById('cal-form');
      document.getElementById('cal-start').value = d; document.getElementById('cal-days').value = n;
      f.querySelector('input[name="type"][value="cal"]').checked = true;
      f.dispatchEvent(new Event('input', { bubbles: true }));
      const res = document.getElementById('cal-res');
      return { cal: !!res.querySelector('.cal'), rows: res.querySelectorAll('.cal .d').length / 7, msg: /до 10 недель/.test(res.textContent), end: (res.querySelector('.cal-big') || {}).textContent || '' };
    }, [d, n]);
    const [y, m, dd] = d.split('-').map(Number), start = new Date(y, m - 1, dd);
    const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const em = /(\d{1,2}) ([а-я]+) (\d{4})/.exec(r.end), end = em ? new Date(+em[3], MON.indexOf(em[2]), +em[1]) : null;
    const span = end ? Math.round((end - start) / 864e5) : NaN;
    const good = r.cal === want && r.msg === !want;
    ok = ok && good;
    lines.push(`${good ? '✓' : '✗'} ${n} календарных от ${wd[start.getDay()]} ${dd.toString().padStart(2, '0')}.${String(m).padStart(2, '0')}.${y} → окончание ${r.end.trim()} (${span} дн. от отсчёта): ${r.cal ? `календарик, ${r.rows} нед. в сетке` : r.msg ? 'сообщение «до 10 недель»' : 'ничего'}; нужно — ${want ? 'календарик' : 'сообщение'}`);
  }
  await page.close();
  report(3, 'Календарик: до 70 дней от отсчёта — показан, дольше — сообщение', ok, lines);
}

/* ---------- 4. Мелкий текст ---------- */
async function checkTinyText(browser) {
  const eights = prompt.match(/[^\n.]*\b8 px[^\n]*/g) || [];
  const dm = /дата в клетке календаря — (\d+) px/.exec(prompt), pDate = dm ? +dm[1] : null;
  const pOk = eights.length > 0 && eights.every((s) => /подпись месяца/.test(s) && /номер дня срока/.test(s)) && !/номера дней в клетках календаря — 8 px/.test(prompt) && pDate >= 10;
  const tiny = {}, size = {};
  for (const w of [320, 1280]) {
    const { page } = await open(browser, w);
    const r = await page.evaluate(() => {
      const f = document.getElementById('cal-form');
      document.getElementById('cal-start').value = '2026-11-27'; document.getElementById('cal-days').value = 10;   // в сетке есть 1 декабря — значит, есть подпись месяца
      f.querySelector('input[name="type"][value="cal"]').checked = true;
      f.dispatchEvent(new Event('input', { bubbles: true }));
      const vis = (el) => { const s = getComputedStyle(el), q = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && q.width > 0 && !el.closest('[hidden]'); };
      const name = (el) => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : '') + (el.closest('.cal') && !el.matches('.cal') ? ' в календаре' : '');
      const tiny = {};
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) {
        const el = n.parentElement; if (!n.textContent.trim() || !el || el.closest('script, style, svg') || !vis(el)) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize); if (fs >= 10) continue;
        const k = `${name(el)} ${fs}px`; tiny[k] = tiny[k] || { n: 0, text: n.textContent.trim().slice(0, 10) }; tiny[k].n++;
      }
      const fsOf = (sel) => { const el = document.querySelector(sel); return el ? parseFloat(getComputedStyle(el).fontSize) : null; };
      return { tiny, date: fsOf('#cal-res .cal .d'), month: fsOf('#cal-res .cal small'), counter: fsOf('#cal-res .cal em') };
    });
    Object.assign(tiny, Object.fromEntries(Object.entries(r.tiny).map(([k, v]) => [`${k} (${w}px)`, v])));
    size[w] = r;
    await page.close();
  }
  const only = Object.keys(tiny).every((k) => /^(small|em) в календаре/.test(k));
  const dateOk = Object.values(size).every((r) => r.date >= 10 && r.date === pDate);
  report(4, 'Мелкий текст: 8 px — только подпись месяца и номер дня срока', pOk && only && dateOk, [
    `в промпте про 8 px: ${eights.map((s) => `«${s.trim().replace(/^- /, '')}»`).join(' / ') || '—'}`,
    `промпт называет те же элементы, что на странице (8 px — подпись месяца и номер дня срока): ${pOk ? 'да' : 'НЕТ'}; размер даты в промпте: ${pDate ? pDate + ' px' : 'не указан'}`,
    ...[320, 1280].map((w) => `на странице ${w}px: дата в клетке ${size[w].date} px, подпись месяца ${size[w].month} px, номер дня срока ${size[w].counter} px`),
    `весь текст мельче 10 px: ${Object.entries(tiny).map(([k, v]) => `${k} «${v.text}» ×${v.n}`).join('; ') || 'нет'}`,
    `мельче 10 px только подпись месяца и номер дня срока: ${only ? 'да' : 'НЕТ'}`
  ]);
}

/* ---------- 5. Статьи ---------- */
const ITEM = String.raw`\d+(?:\s*[–-]\s*\d+)?`;
const LIST = String.raw`${ITEM}(?:(?:\s*,\s*|\s+и\s+)${ITEM})*`;
function expand(list) {
  return list.split(/\s*,\s*|\s+и\s+/).flatMap((x) => {
    const m = /^(\d+)\s*[–-]\s*(\d+)$/.exec(x.trim());
    if (!m) return [x.trim()];
    const a = +m[1], b = +m[2];
    return b > a && b - a < 20 ? Array.from({ length: b - a + 1 }, (_, i) => String(a + i)) : [`${a}-${b}`];   // «п. 6-1» — это номер, не диапазон
  });
}
/* Ссылки «ст. 27 ч. 2, 3», «ч. 3–4 ст. 76», «ст. 152 ч. 1 п. 5», «ст. 153 ГК РК» → «ст. 27 ч. 2», «ст. 27 ч. 3», …
   attach: «ч. 2 п. 1» без статьи относится к последней названной статье (так устроен список пунктов иска в промпте) */
function refs(text, attach) {
  const map = new Map();
  const chunkRe = new RegExp(String.raw`(?:(?:ст|ч|п|гл)\.\s*${LIST}\s*)+(?:ГПК|ГК)?`, 'g');
  let ctx = null;
  for (const m of text.matchAll(chunkRe)) {
    const chunk = m[0], law = /(?:^|[^П])ГК$/.test(chunk) ? 'ГК ' : '';
    const g = {};
    for (const [, kw, list] of chunk.matchAll(new RegExp(String.raw`(ст|ч|п|гл)\.\s*(${LIST})`, 'g'))) g[kw] = (g[kw] || []).concat(expand(list));
    const add = (k) => { if (!map.has(k)) map.set(k, text.slice(Math.max(0, m.index - 70), m.index + chunk.length + 10).replace(/\s+/g, ' ')); };
    (g['гл'] || []).forEach((x) => add(`гл. ${x}`));
    let arts = g['ст'];
    if (!arts) { if (!attach || !ctx || !g['ч']) continue; arts = [ctx]; } else if (!law) ctx = arts[arts.length - 1];
    for (const a of arts) for (const c of g['ч'] || [null]) for (const q of g['п'] || [null]) add(`${law}ст. ${a}${c ? ' ч. ' + c : ''}${q ? ' п. ' + q : ''}`);
  }
  return map;
}
async function checkArticles(browser) {
  let src = fs.readFileSync(PAGE, 'utf8');
  src = src.replace(/[A-Za-z0-9+/=]{400,}/g, '')                // видео в base64
    .replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[\s;{}(),])\/\/[^\n]*/g, '$1');               // комментарии в коде — не текст страницы
  const { page } = await open(browser, 1280);
  const dom = await page.evaluate(() => {                   // текст, собранный скриптом («ст. 148 ч. 2 п. 1»); все переключатели иска включены
    ['rep', 'pretrial', 'peace'].forEach((n) => { const el = document.querySelector(`#ck-form input[name="${n}"]`); if (el && !el.checked) el.click(); });
    const parts = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) if (!n.parentElement.closest('script, style')) parts.push(n.textContent);
    return parts.join('\n');
  });
  await page.close();
  const pageRefs = new Map([...refs(src, false), ...refs(dom, false)]);
  const promptRefs = refs(prompt, true);
  const missing = [...pageRefs.keys()].filter((k) => !promptRefs.has(k));
  const unused = [...promptRefs.keys()].filter((k) => !pageRefs.has(k));
  report(5, 'Статьи: каждая ссылка со страницы есть в промпте', missing.length === 0, [
    `ссылок на странице: ${pageRefs.size}, в промпте: ${promptRefs.size}`,
    missing.length ? `есть на странице, нет в промпте (${missing.length}):` : 'всё, что есть на странице, названо в промпте',
    ...missing.map((k) => `  ✗ ${k} — «…${pageRefs.get(k).trim()}…»`),
    `для сведения: в промпте, но не найдено на странице — ${unused.length ? unused.join('; ') : 'нет'}`
  ]);
}

(async () => {
  console.log(`Страница: ${PAGE}\nПромпт:   ${PROMPT}`);
  const browser = await chromium.launch();
  try {
    await checkTests(browser);
    await checkSizes(browser);
    await checkCalendar(browser);
    await checkTinyText(browser);
    await checkArticles(browser);
  } finally { await browser.close(); }
  const bad = results.filter((r) => !r.ok);
  console.log(`\nИтог: ${results.length - bad.length} из ${results.length} проверок PASS${bad.length ? ' · не прошли: ' + bad.map((r) => r.n).join(', ') : ''}`);
  process.exit(bad.length);
})();
