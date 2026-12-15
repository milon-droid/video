// Статическая проверка текста в плашках (2026-12-13): в src/fd нет сырого <text> (только FT из ftext.tsx), у каждого FT/T есть mw.
import fs from 'node:fs'; import path from 'node:path';
const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ['src/fd']; let bad = 0;
// аргумент — папка или отдельный файл (с.2 v16: новые файлы src/s2/flat проверяются по одному)
const list = (d) => fs.statSync(d).isFile() ? [[path.dirname(d), path.basename(d)]] : fs.readdirSync(d).filter(f => f.endsWith('.tsx') && f !== 'ftext.tsx').map(f => [d, f]);
for (const a of dirs) for (const [d, f] of list(a)) { const s = fs.readFileSync(path.join(d, f), 'utf8');
  s.split('\n').forEach((l, i) => { if (/<text[\s>]/.test(l)) { console.log(`ОШИБКА ${d}/${f}:${i + 1} сырой <text> — через FT с mw`); bad++; }
    for (const m of l.matchAll(/<(FT|T) [^>]*/g)) if (!/\bmw=/.test(m[0])) { console.log(`ОШИБКА ${d}/${f}:${i + 1} ${m[1]} без mw`); bad++; } }); }
// слои (2026-12-13): надписи на плоскости — только plane() внутри els, не <OnPlane> поверх Scene3 (иначе текст доски ложится на людей)
for (const a of dirs) for (const [d, f] of list(a).filter(([, f]) => f !== 'classroom.tsx')) fs.readFileSync(path.join(d, f), 'utf8').split('\n').forEach((l, i) => {
  if (/<OnPlane|Sign cam=/.test(l)) { console.log(`ОШИБКА ${d}/${f}:${i + 1} рисунок поверх сцены (OnPlane) — через plane() в els`); process.exitCode = 1; } });
console.log(bad || process.exitCode ? 'есть ошибки' : 'текст в плашках и надписи сцены: ок'); if (bad) process.exitCode = 1;
