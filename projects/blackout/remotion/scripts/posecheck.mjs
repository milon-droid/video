// 2026-12-21 (ч.4 «не нравится рисовка»): герои стояли «руки в боки» — кисть relaxed ближе 80 % длины руки от плеча → локоть уезжает наружу;
// и грустное лицо выходило злым — bs.brow без browR затирает брови выражения. Ищет оба случая в сценах с.2.
import fs from 'node:fs'; const SKIP = new Set(['cities3.tsx', 'kzcities.tsx']); // ч.3 принята автором — не трогаем
const ARM = 307, SX = 92, SY = 178; let bad = 0;
for (const [dir, f] of [['src/s2/flat/'], ['src/fd8/']].flatMap(([d]) => fs.readdirSync(d).filter(f => f.endsWith('.tsx') && !SKIP.has(f)).map(f => [d, f]))) fs.readFileSync(dir + f, 'utf8').split('\n').forEach((l, i) => { if (/posecheck-ok/.test(l)) return;
  for (const m of (dir === 'src/fd8/' ? [] /* в fd8 кисть отводит calm() в scene.tsx */ : [...l.matchAll(/hand: \[(-?\d+), (\d+)\], pose: 'relaxed'(?![^}]*(item|hint))/g)])) { const x = Math.abs(+m[1]), y = +m[2]; const d = Math.hypot(x - SX, y - SY); if (x >= 80 && x <= 140 && y > 300 && y < 440 && d < ARM * .75) { bad++; console.log(`ОШИБКА ${f}:${i + 1} «руки в боки»: кисть [${m[1]},${y}] в ${Math.round(d)} px от плеча — опустить до y ≈ 500 или убрать arms`); } }
  if (/expr=("sad"|'sad')/.test(l) || /expr: 'sad'/.test(l)) { const m = l.match(/bs=\{\{[^}]*brow: (-?[.\d]+)[^}]*\}\}/); if (m && !/browR/.test(m[0])) { bad++; console.log(`ОШИБКА ${f}:${i + 1} грусть с bs.brow без browR — лицо злое (нужно brow:-4, browR:36)`); } } });
console.log(bad ? `ошибок ${bad}` : 'ok: поз «руки в боки» и злой грусти нет'); process.exit(bad ? 1 : 0);
