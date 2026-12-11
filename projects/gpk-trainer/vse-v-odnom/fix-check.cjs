// Проверка доработок 2 и 3 через интерфейс, как это делает студент.
// node fix-check.cjs [путь к index.html]  → код выхода = число неверных ответов
const { chromium } = require('playwright');
const path = require('path');
const file = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, 'index.html'));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.addInitScript(() => { localStorage.setItem('mx-seen', '1'); localStorage.setItem('gpp-lang', 'ru'); });
  await p.goto(file, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(800);
  let bad = 0;
  // Доработка 2: квиз «вслепую» — нажимать Б, В, А, Б, В, А, Б, В, не читая вопросов, 10 попыток
  const scores = [];
  for (let run = 0; run < 10; run++) {
    scores.push(await p.evaluate(() => {
      const box = document.querySelector('#qz-card'), L = 'БВАБВАБВ';
      if (document.querySelector('#qz-again')) document.querySelector('#qz-again').click();
      for (let k = 0; k < 8; k++) {
        const btn = [...box.querySelectorAll('.opt')].find((o) => o.querySelector('i').textContent === L[k]);
        btn.click(); document.querySelector('#qz-next').click();
      }
      return +box.querySelector('.qz-res .big').firstChild.textContent;
    }));
  }
  const all8 = scores.every((s) => s === 8);
  console.log(`Квиз вслепую Б-В-А-Б-В-А-Б-В, 10 попыток: ${scores.join(', ')} → ${all8 ? 'НЕВЕРНО: 8 из 8 без знаний' : 'верно: шаблон букв не работает'}`);
  if (all8) bad++;
  // Доработка 3: поиск в глоссарии по номеру статьи
  const cases = [['76', ['Преюдиция']], ['ст. 60', ['Представитель']], ['ст. 40', ['Отвод']], ['126', ['Продление срока', 'Восстановление срока']], ['гл. 3', ['Подсудность']], ['статья 47', ['Истец', 'Ответчик']]];
  for (const [q, want] of cases) {
    const got = await p.evaluate((q) => { const el = document.querySelector('#gl-q'); el.value = q; el.dispatchEvent(new Event('input', { bubbles: true }));
      return [...document.querySelectorAll('#gl-grid .term h3')].map((h) => h.textContent); }, q);
    const ok = got.length === want.length && want.every((w) => got.includes(w));
    console.log(`Глоссарий «${q}» → ${got.length ? got.join(', ') : 'ничего не нашлось'} → ${ok ? 'верно' : 'НЕВЕРНО, нужно: ' + want.join(', ')}`);
    if (!ok) bad++;
  }
  console.log(`Итог: ${7 - bad} из 7 верно`);
  await b.close();
  process.exit(bad);
})();
