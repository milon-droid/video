// Проверка доработок 12 и 13 через форму, как студент.
// node demo-check.cjs [index.html]  → код выхода = число неверных ответов
const { chromium } = require('playwright');
const path = require('path');
const file = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, 'index.html'));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.addInitScript(() => { localStorage.setItem('mx-seen', '1'); localStorage.setItem('gpp-lang', 'ru'); });
  await p.goto(file, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1000);
  let bad = 0;
  // Проблема 1: калькулятор
  const CAL = [['2026-12-01', 10, 'пт, 11 декабря 2026'], ['2026-12-03', 1, 'пт, 4 декабря 2026'], ['2026-12-02', 3, 'пн, 7 декабря 2026']];
  for (const [start, n, want] of CAL) {
    const got = await p.evaluate(([start, n]) => {
      const f = document.querySelector('#cal-form'); const r = f.querySelector('input[name="type"][value="cal"]');
      r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
      const s = document.querySelector('#cal-start'), d = document.querySelector('#cal-days');
      s.value = start; d.value = n; d.dispatchEvent(new Event('input', { bubbles: true }));
      return document.querySelector('#cal-res .cal-big').textContent.trim().replace(/\s+/g, ' ');
    }, [start, n]);
    const ok = got.includes(want);
    console.log(`Срок: ${start.split('-').reverse().join('.')} + ${n} кал. дн. → ${got} → ${ok ? 'верно' : 'НЕВЕРНО, нужно ' + want}`);
    if (!ok) bad++;
  }
  // Проблема 2: подсудность
  const RD = [['minor', true, 'несовершеннолетних'], ['corporate', true, 'экономический'], ['other', true, 'Военный суд']];
  for (const [kind, mil, want] of RD) {
    const got = await p.evaluate(([kind, mil]) => {
      const f = document.querySelector('#rd-form');
      f.querySelector(`input[name="kind"][value="${kind}"]`).checked = true;
      f.querySelector('input[name="military"]').checked = mil;
      f.dispatchEvent(new Event('change', { bubbles: true }));
      const h = document.querySelector('#rd-res h3, #rd-res .court, #rd-res b');
      return (h ? h.textContent : document.querySelector('#rd-res').textContent).trim().replace(/\s+/g, ' ').slice(0, 90);
    }, [kind, mil]);
    const label = { minor: 'спор о правах ребёнка', corporate: 'корпоративный спор', other: 'иной спор' }[kind];
    const ok = got.includes(want);
    console.log(`Суд: ${label} + сторона-военный → ${got} → ${ok ? 'верно' : 'НЕВЕРНО, нужно: ' + want}`);
    if (!ok) bad++;
  }
  const t = await p.evaluate(() => window.TEST_SUMMARY);
  console.log(`Итог по форме: ${6 - bad} из 6 верно; встроенные тесты: ${t.pass} из ${t.total}`);
  await b.close(); process.exit(bad);
})();
