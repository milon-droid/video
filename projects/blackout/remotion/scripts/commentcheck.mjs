// v14: ловит код, «проглоченный» комментарием // в той же строке (ошибка повторялась: v13 хук/истребитель, v14 «Go»)
import fs from 'fs';
const files = ['src/s1', 'src/s2', 'src/s3d'].flatMap(d => fs.readdirSync(d).filter(f => /\.(tsx|mjs|ts)$/.test(f)).map(f => d + '/' + f)); // 2026-12-12: и с.2 (ошибка повторилась в ShotsB2)
let bad = 0;
for (const f of files) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
  const k = l.search(/(?<![:'"`\\])\/\/(?![^'"`]*['"`]\s*[,)\]}])/); if (k < 0 || !l.slice(0, k).trim()) return; const c = l.slice(k);
  if (/(\bconst (\w+|\[[^\]]*\]) =|\blet \w+ =|\breturn \(|= (ease|lerp|clamp|handheld|noise)\(|\b[A-Za-z_][\w.]*\([^)]*[,)]|\}\)\);)/.test(c)) { bad++; console.log(`${f}:${i + 1}: код после // → ${c.slice(0, 110)}`); } });
console.log(bad ? `COMMENT: ${bad} подозрительных строк` : 'COMMENT ok'); process.exit(bad ? 1 : 0);
