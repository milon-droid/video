// 2026-12-11, отзыв ep2 v7: «персонажи картонные, однотипные», «у фигур на заднем плане неестественно двигаются руки».
// 1) В одном плане (export const …) массовка (не герои) не повторяется: один и тот же Who дважды в списке людей = клон.
// 2) Фоновый Walker анфас/спиной не машет руками и ногами вбок (в kit.tsx демпфер side ? 1 : .18).
import fs from 'fs';
const HERO = new Set(['dias', 'beka', 'alik', 'alish', 'aru', 'mama', 'anchor', 'drv', 'thief', 'cond', 'kid', 'tour1', 'tour2', 'bride', 'groom', 'tamada', 'waiter']);
let bad = 0;
for (const f of fs.readdirSync('src/s2').filter(f => /^Shots.*\.tsx$/.test(f))) {
  const src = fs.readFileSync('src/s2/' + f, 'utf8');
  for (const blk of src.split(/\n(?=export const |const [A-Z]+[A-Z0-9_]*: \[Who)/)) {
    const name = (blk.match(/^(?:export )?const (\w+)/) || [])[1] || '?';
    for (const m of blk.matchAll(/\[((?:\s*\[\s*'\w+'[^\]]*\]\s*,?)+)\]/g)) {
      const ws = [...m[1].matchAll(/\[\s*'(\w+)'/g)].map(x => x[1]).filter(w => !HERO.has(w));
      const d = ws.filter((w, i) => ws.indexOf(w) !== i);
      if (ws.length >= 3 && d.length) { console.log(`ОШИБКА crowdcheck: ${f} ${name}: массовка повторяется (${[...new Set(d)].join(', ')}) — сделать всех разными`); bad++; }
    }
    // 2026-12-11: клоны и в разметке — два <Person who="wash"> в одном плане (мойщики окон v8)
    const js = [...blk.matchAll(/who="(\w+)"/g)].map(x => x[1]).filter(w => !HERO.has(w)); const dj = js.filter((w, i) => js.indexOf(w) !== i);
    if (dj.length) { console.log(`ОШИБКА crowdcheck: ${f} ${name}: два одинаковых человека в кадре (${[...new Set(dj)].join(', ')})`); bad++; }
  }
}
const kit = fs.readFileSync('src/s2/kit.tsx', 'utf8');
if (!/side \? 1 : \.18/.test(kit)) { console.log('ОШИБКА crowdcheck: Walker в kit.tsx снова машет руками/ногами вбок анфас — вернуть демпфер ws = side ? 1 : .18'); bad++; }
console.log(bad ? `crowdcheck: ${bad} ошибок` : 'crowdcheck: ok'); process.exit(bad ? 1 : 0);
