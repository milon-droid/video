// Квадратные тени (автор 2026-12-22): тень человека — силуэтом (Cast в p4v45), затемнение — краской предмета, а не прямоугольником поверх фона
import fs from 'node:fs'; const D = 'src/s2/flat/'; let bad = 0;
const OLD = new Set(['p4v42.tsx']); // планы финала до выбора новых кадров: заменяются вместе с раскадровкой
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.tsx'))) fs.readFileSync(D + f, 'utf8').split('\n').forEach((l, i) => {
  const shade = /<Shade\b/.test(l), dark = /<rect[^>]*opacity=\{dark\}/.test(l); if (!shade && !dark) return;
  if (OLD.has(f)) { console.log(`ждёт замены: ${f}:${i + 1}`); return; } bad++; console.log(`КВАДРАТНАЯ ТЕНЬ: ${f}:${i + 1} ${shade ? '<Shade> → <Cast>' : 'тёмный прямоугольник поверх фона → mix() в краску'}`); });
// таксист и водитель КамАЗа — разные люди
if (/TaxiSedan|TaxiRear/.test(fs.readFileSync(D + 'p4v45.tsx', 'utf8')) && !/who="taxd"/.test(fs.readFileSync(D + 'p4v45.tsx', 'utf8'))) { bad++; console.log('таксист без своего облика (taxd)'); }
console.log(bad ? `ошибок: ${bad}` : 'тени: ок'); process.exit(bad ? 1 : 0);
