// Дорога Назарбаева (автор 2026-12-22: «в Алматы нет 6 полос… нет светофоров, знаков, тротуаров; перебегают прямо, а не на другую сторону»)
// 2+2 полосы (OSM lanes=4), элементы улицы на месте, машины не дальше второго ряда, бег — поперёк.
import fs from 'fs';
const R = f => fs.readFileSync(new URL('../src/s2/flat/' + f, import.meta.url), 'utf8'); const bad = []; const n = R('naz.tsx');
const HW = +(n.match(/HW = (\d+)/) || [])[1]; if (!(HW <= 750)) bad.push(`полудорога ${HW} см — это больше 2 полос в сторону`);
for (const k of ['mast(c, 1', 'mast(c, -1', "['zebra']", "['main'", 'stop(c', 'тротуар', 'арык']) if (!n.includes(k)) bad.push(`на улице нет элемента: ${k}`);
for (const f of ['p4v42.tsx', 'p4v45.tsx', 'p4v47.tsx']) { const s = R(f); if (/import \{[^}]*\bW3\b[^}]*\} from '\.\/persp'/.test(s)) bad.push(`${f}: старая улица на 8 полос (W3 из persp)`);
  for (const m of s.matchAll(/\[\[(-?\d+), [01]\](?:, \[(-?\d+), [01]\])*\]\.forEach/g)) { const X = [...m[0].matchAll(/\[(-?\d+), [01]\]/g)].map(q => +q[1]); if (X.filter(x => x > 0).length > 2 || X.some(x => Math.abs(x) > HW - 100)) bad.push(`${f}: рядов машин больше 2 в сторону: ${X}`); } }
if (!/runRig\(/.test(R('p4v47.tsx'))) bad.push('p4v47: бег поперёк (runRig) не используется');
// v48 (автор: «сначала близко, потом будто отходит»): расстояние КамАЗ → люди (z≈4100) от плана к плану только меньше, в кабине есть таймер замедления
{ const a = R('p4v45.tsx'), b = R('p4v46.tsx'), z6 = a.match(/TZ = lerp\((\d+), (\d+)/), st = a.match(/F07_STOP = (\d+)/), t7 = a.match(/TD = 1 \/ lerp\(1 \/ (\d+), 1 \/ F07_STOP/), s7 = st && t7 && [0, 1 / t7[1], 1 / st[1]] /* v54: F07 задан расстоянием, а не размером */, z9 = a.match(/z: (\d+) \+ p \* 330/), zp = b.match(/z: lerp\((\d+), (\d+)/);
  if (!z6 || !s7 || !z9 || !zp) bad.push('КамАЗ: не нашёл расстояния в планах'); else { for (const [w, D] of [['улица', [z6[1] - 4100, z6[2] - 4100, +t7[1], +st[1]]], ['кабина', [4100 - z9[1], 4100 - zp[1], 4100 - zp[2]]]]) if (D.some((d, i) => i && d >= D[i - 1])) bad.push(`КамАЗ отъезжает назад (${w}): ${D}`); if (+st[1] < 1000 && 4100 - z9[1] > +st[1]) console.log(`  известно: склейка улица → кабина ${st[1]} → ${4100 - z9[1]} см, ракурс меняется (автору сказано 2026-12-23)`); if (+s7[1] >= +s7[2]) bad.push('КамАЗ в F07 уменьшается'); } if (/scale\(\$\{2\.5/.test(R('p4v47.tsx'))) bad.push('КамАЗ: крупный кроп раньше общего'); }
console.log(bad.length ? '✗ roadcheck\n  ' + bad.join('\n  ') : '✓ roadcheck: 2+2 полосы, светофоры, знаки, остановка, бег поперёк, КамАЗ только ближе'); process.exit(bad.length ? 1 : 0);
