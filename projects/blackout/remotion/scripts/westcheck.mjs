// westcheck (2026-12-12, «Запад — это западная часть Казахстана, а не Алматы. Я уже говорил»):
// «запад» в репликах/текстах серии — только про Атырау / Орал / Актобе / ЗКО (новости, радио). Сторона света внутри Алматы — ошибка.
import fs from 'fs'; import path from 'path';
const OK = /атыра|орал|актоб|зко|казахстан|новост|радио|линией|обесточ/i;
const files = []; const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(mjs|tsx|ts)$/.test(e.name)) files.push(p); });
walk('src'); let bad = 0; const RX = /на\s+запад/i; // «с запада» (угроза из западного Казахстана) — можно; «на запад/на западе» в городе — нет
const SKIP = /s3d\/|WorldTest/; // геометрия карты: подписи осей, не текст для зрителя
for (const f of files.filter(f => !SKIP.test(f))) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
  const code = l.replace(/\/\/.*$/, ''); const strs = code.match(/(['"`])(?:(?!\1).)*запад(?:(?!\1).)*\1/gi) || [];
  for (const s of strs) if (RX.test(s) && !OK.test(s)) { bad++; console.log(`✗ ${f}:${i + 1}  ${s.slice(0, 90)}`); } });
// сценарии и планы серии тоже
for (const f of fs.readdirSync('..').filter(n => /^ep\d.*scenario.*\.md$/.test(n) && !/v7/.test(n)) /* v7 — текст пользователя как есть */) fs.readFileSync('../' + f, 'utf8').split('\n').forEach((l, i) => {
  if (RX.test(l) && !OK.test(l) && !/^\s*[-*]?\s*(✗|нельзя|не )/i.test(l) && !/^#|сценарий пользователя/.test(l)) { bad++; console.log(`✗ ${f}:${i + 1}  ${l.slice(0, 90)}`); } });
console.log(bad ? `westcheck: ${bad} — «запад» = Атырау/Орал/ЗКО из новостей, не сторона Алматы` : 'westcheck: ok'); process.exit(bad ? 1 : 0);
