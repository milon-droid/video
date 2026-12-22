// Дорога Назарбаева (автор 2026-12-22: «в Алматы нет 6 полос… нет светофоров, знаков, тротуаров; перебегают прямо, а не на другую сторону»)
// 2+2 полосы (OSM lanes=4), элементы улицы на месте, машины не дальше второго ряда, бег — поперёк.
import fs from 'fs';
const R = f => fs.readFileSync(new URL('../src/s2/flat/' + f, import.meta.url), 'utf8'); const bad = []; const n = R('naz.tsx');
const HW = +(n.match(/HW = (\d+)/) || [])[1]; if (!(HW <= 750)) bad.push(`полудорога ${HW} см — это больше 2 полос в сторону`);
for (const k of ['mast(c, 1', 'mast(c, -1', "['zebra']", "['main'", 'stop(c', 'тротуар', 'арык']) if (!n.includes(k)) bad.push(`на улице нет элемента: ${k}`);
for (const f of ['p4v42.tsx', 'p4v45.tsx', 'p4v47.tsx']) { const s = R(f); if (/import \{[^}]*\bW3\b[^}]*\} from '\.\/persp'/.test(s)) bad.push(`${f}: старая улица на 8 полос (W3 из persp)`);
  for (const m of s.matchAll(/\[\[(-?\d+), [01]\](?:, \[(-?\d+), [01]\])*\]\.forEach/g)) { const X = [...m[0].matchAll(/\[(-?\d+), [01]\]/g)].map(q => +q[1]); if (X.filter(x => x > 0).length > 2 || X.some(x => Math.abs(x) > HW - 100)) bad.push(`${f}: рядов машин больше 2 в сторону: ${X}`); } }
if (!/runRig\(/.test(R('p4v47.tsx'))) bad.push('p4v47: бег поперёк (runRig) не используется');
console.log(bad.length ? '✗ roadcheck\n  ' + bad.join('\n  ') : '✓ roadcheck: 2+2 полосы, светофоры, знаки, остановка, бег поперёк'); process.exit(bad.length ? 1 : 0);
