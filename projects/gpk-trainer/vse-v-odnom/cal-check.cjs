// Калькулятор сроков через форму, как его проверил бы студент: дата, число, вид — и что показала страница.
// node cal-check.cjs [index.html] [ru|kk]. Код выхода — число неверных ответов (0 — всё верно).
// Ожидаемые даты — по ст. 122 ч. 2 и ст. 123 ч. 2–4 ГПК РК и праздникам РК (Закон «О праздниках в РК», ред. на 01.07.2026).
const path = require('path');
const { chromium } = require('playwright');
const file = path.resolve(process.argv[2] || path.join(__dirname, 'index.html'));
const lang = process.argv[3] || 'ru';
const CASES = [
  // дата отсчёта, число, вид, что должно получиться по закону
  ['2026-12-06', 10, 'cal', 'чт, 17 декабря 2026', '16.12 — День Независимости'],
  ['2026-12-11', 5, 'cal', 'чт, 17 декабря 2026', 'сегодня + 5, конец снова на 16.12'],
  ['2026-12-14', 5, 'work', 'вт, 22 декабря 2026', '16.12 не рабочий день'],
  ['2026-12-30', 3, 'cal', 'вт, 5 января 2027', '02.01 — суббота-праздник, 04.01 — выходной за него'],
  ['2026-03-20', 1, 'work', 'чт, 26 марта 2026', 'Наурыз 23.03 и выходные за 21–22.03 — 24 и 25.03'],
  ['2026-01-31', 1, 'month', 'пн, 2 марта 2026', '31 февраля нет → сб 28.02 → пн 02.03'],
  ['2026-12-11', 1, 'month', 'пн, 11 января 2027', 'сегодня + 1 месяц'],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((l) => { localStorage.setItem('mx-seen', '1'); localStorage.setItem('gpp-lang', l); }, lang);
  await p.goto('file://' + file, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(800);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('#cal-form').scrollIntoView(); });
  await p.waitForTimeout(400);
  let ok = 0;
  for (const [start, n, type, want, why] of CASES) {
    const got = await p.evaluate(([start, n, type]) => {
      const f = document.querySelector('#cal-form');
      const r = f.querySelector(`input[name="type"][value="${type}"]`);
      if (!r) return null;
      r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
      const s = document.querySelector('#cal-start'), d = document.querySelector('#cal-days');
      s.value = start; d.value = n; d.dispatchEvent(new Event('input', { bubbles: true }));
      const big = document.querySelector('#cal-res .cal-big');
      return big ? big.textContent.trim() : document.querySelector('#cal-res').textContent.trim();
    }, [start, n, type]);
    await p.waitForTimeout(150);
    const unit = { cal: 'календ.', work: 'рабоч.', month: 'мес.' }[type];
    const line = `${start.split('-').reverse().join('.')} + ${n} ${unit} → ${got == null ? 'нет вида «Месяцы»' : got}`;
    const pass = lang === 'ru' ? got === want : got != null;
    if (pass) ok++;
    console.log(`${pass ? 'ВЕРНО ' : 'НЕВЕРНО'} ${line}${pass ? '' : `  (нужно: ${want}; ${why})`}`);
  }
  // кнопка частого срока «1 месяц — апелляционная жалоба»
  const pre = await p.evaluate(() => {
    const btn = [...document.querySelectorAll('#cal-form .pre')].find((x) => x.dataset.type === 'month');
    if (!btn) return null;
    btn.click();
    const f = document.querySelector('#cal-form');
    return { text: btn.textContent.trim(), type: f.type.value, n: document.querySelector('#cal-days').value, lbl: document.querySelector('#cal-n-lbl')?.textContent };
  });
  console.log('Кнопка месяца:', pre ? JSON.stringify(pre) : 'нет');
  const note = await p.evaluate(() => [...document.querySelectorAll('#cal-res p')].map((x) => x.textContent.trim()).filter((t) => /Курбан|праздн|мерек|Құрбан/i.test(t)));
  console.log('Заметка под результатом:', note.length ? note.join(' | ') : 'нет');
  const sum = await p.evaluate(() => window.TEST_SUMMARY);
  console.log(`Итог по форме: ${ok} из ${CASES.length}; тесты страницы: ${sum ? sum.pass + ' из ' + sum.total : '—'}; ошибки JS: ${errs.length ? errs.join('; ') : 'нет'}`);
  await b.close();
  process.exitCode = CASES.length - ok;
})();
