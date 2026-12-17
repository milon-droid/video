// Руки «крест-накрест через тело» (2026-12-17, разбор с.2 §11): в риге arms[0] — левое плечо (экран слева), arms[1] — правое.
// Ловит пары, где первая кисть явно справа (x > 40), а вторая слева (x < −40). Запуск: node scripts/armside.mjs [файлы]
import fs from 'node:fs'; import path from 'node:path';
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['src/s2', 'src/s2/flat'].flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.tsx')).map(f => path.join(d, f)));
const re = /arms=\{\[\{ hand: \[(-?[\d.]+), [^\]]+\][^}]*\}, \{ hand: \[(-?[\d.]+), /g; let bad = 0;
for (const f of files) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { for (const m of l.matchAll(re)) if (+m[1] > 40 && +m[2] < -40) { console.log(`ОШИБКА ${f}:${i + 1} руки перепутаны (arms[0] справа, arms[1] слева) — рука идёт через тело`); bad++; } });
console.log(bad ? `armside: ${bad}` : 'armside: ок'); process.exit(bad ? 1 : 0);
