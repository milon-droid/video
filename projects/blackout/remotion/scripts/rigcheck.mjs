// Автопроверка по коду сцен (2026-12-17, ошибки из разбора с.2: «рука тянется резиной к поручню», «девочка стоит поверх рук Беки»).
// 1) РЕЗИНА: цель кисти hand:[x,y] дальше, чем достаёт рука (плечо ±94,178; плечо 168 + предплечье 150 = 318) — риг обрежет,
//    а предмет/поручень останется там, куда «тянулась» кисть. Берутся числа и концы lerp(a, b, …).
// 2) ПЕРЕКРЫТИЕ: <Fig …> с числовыми x/y/s, нарисованный ПОЗЖЕ (поверх), закрывает торсом кисть персонажа, нарисованного раньше.
// Запуск: node scripts/rigcheck.mjs [файлы…]  (по умолчанию src/s2/**/*.tsx), код 1 — есть нарушения. Исключение: // rigcheck-ok в строке.
import fs from 'node:fs'; import path from 'node:path';
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.tsx') ? [path.join(d, e.name)] : []);
const files = process.argv.length > 2 ? process.argv.slice(2) : walk('src/s2');
// риг сам дотягивает до ~370 (опущенная рука [96,545] — норма); дальше кисть отстаёт от цели, предмет «отрывается»
const REACH = 420; let bad = 0; const out = [];
const vals = s => { s = s.trim(); if (/^-?\d+(\.\d+)?$/.test(s)) return [+s]; const m = s.match(/^lerp\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,/); return m ? [+m[1], +m[2]] : null; };
const split2 = s => { let d = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; else if (c === ',' && d === 0) return [s.slice(0, i), s.slice(i + 1)]; } return null; };
const grab = (src, i) => { let d = 0; for (let j = i; j < src.length; j++) { if (src[j] === '[') d++; else if (src[j] === ']' && --d === 0) return src.slice(i + 1, j); } return ''; };
// только сцены, которые реально стоят в ролике: имена из карты кадров src/s2/S2.tsx (старые версии сцен не проверяем)
const USED = new Set([...fs.readFileSync('src/s2/S2.tsx', 'utf8').matchAll(/\b[A-Z]\w*\.([A-Z]\w*)\b/g)].map(m => m[1]));
const unused = (src, i) => { const h = src.lastIndexOf('\nexport const ', i); if (h < 0) return false; const n = src.slice(h + 14).match(/^\w+/)[0]; return process.argv.length <= 2 && !USED.has(n) && /^[A-Z]/.test(n); };
for (const f of files) { const src = fs.readFileSync(f, 'utf8'); const lines = src.split('\n');
  const lineOf = i => src.slice(0, i).split('\n').length;
  // 1) резина
  for (const m of src.matchAll(/hand:\s*\[/g)) { const ln = lineOf(m.index); if (/rigcheck-ok|CloseArm/.test(lines[ln - 1]) || unused(src, m.index)) continue;
    const spec = src.slice(m.index, src.indexOf('}', m.index)); if (!/item|'fist'|phone_grip|pinch/.test(spec)) continue; // пустая открытая ладонь (машет) может быть прямой
    const p = split2(grab(src, m.index + m[0].length - 1)); if (!p) continue; const X = vals(p[0]), Y = vals(p[1]); if (!X || !Y) continue;
    for (const x of X) for (const y of Y) { const d = Math.min(Math.hypot(x - 79, y - 178), Math.hypot(x + 79, y - 178));
      // опущенные руки (карманы, вдоль тела) не держат предметов — считаем только поднятые
      if (d > REACH && y < 300) { bad++; out.push(`РЕЗИНА ${f}:${ln} кисть [${x}, ${y}] — до плеча ${d.toFixed(0)} > ${REACH.toFixed(0)}`); } } }
  // 2) перекрытие: Fig с числами, порядок в файле = порядок рисования внутри одного компонента
  const comps = src.split(/\nexport const /);
  let off = 0; for (const c of comps) { const figs = [];
    for (const m of c.matchAll(/<Fig\b([^>]*?)\/>/gs)) { const a = m[1]; const num = k => { const r = a.match(new RegExp(`\\b${k}=\\{(-?[\\d.]+)\\}`)); return r ? +r[1] : null; };
      const x = num('x'), y = num('y'), s = num('s'), who = (a.match(/who="(\w+)"/) || [])[1]; if (x == null || y == null || s == null) continue;
      let hands = [[-90, 545], [90, 545]]; const am = a.indexOf('arms={['); if (am >= 0) { const arr = grab(a, am + 6); const hs = [...arr.matchAll(/hand:\s*\[/g)].map(h => split2(grab(arr, h.index + h[0].length - 1))).filter(Boolean).map(p => [vals(p[0]), vals(p[1])]).filter(([X, Y]) => X && Y).map(([X, Y]) => [X[0], Y[0]]); if (hs.length) hands = hs; }
      figs.push({ who, x, y, s, hands, ln: lineOf(off + m.index), skip: /rigcheck-ok/.test(a) || unused(src, off + m.index) }); }
    figs.forEach((A, i) => figs.slice(i + 1).forEach(B => { if (A.skip || B.skip || A.who === B.who) return; if (B.s < A.s * .8) return; // дальний план за ближним не считаем
      for (const [hx, hy] of A.hands) { const px = A.x + hx * A.s, py = A.y - 1000 * A.s + hy * A.s; // кисть A на экране
        const tx0 = B.x - 125 * B.s, tx1 = B.x + 125 * B.s, ty0 = B.y - 1000 * B.s + 200 * B.s, ty1 = B.y - 1000 * B.s + 620 * B.s; // торс B
        if (px > tx0 && px < tx1 && py > ty0 && py < ty1) { bad++; out.push(`ПЕРЕКРЫТИЕ ${f}:${B.ln} ${B.who} (рисуется позже) закрывает кисть ${A.who} (стр. ${A.ln}) в точке ${px.toFixed(0)},${py.toFixed(0)}`); } } }));
    off += c.length + '\nexport const '.length; } }
out.slice(0, 40).forEach(l => console.log('✗', l)); console.log(bad ? `нарушений: ${bad}` : 'ок: кисти в досягаемости, чужие торсы кисти не закрывают'); process.exit(bad ? 1 : 0);
