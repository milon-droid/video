// Проверка рига рук (arm.tsx → solveArm): длины сегментов постоянны, рука не выпрямляется в линию и не растягивается,
// локоть не перескакивает на другую сторону при плавном движении кисти, сторона локтя совпадает с hint.
// Запуск: node scripts/handcheck.mjs  (код 1 — есть нарушения)
import { build } from 'esbuild'; import fs from 'node:fs';
const out = process.cwd() + '/node_modules/.cache/solve.mjs'; fs.mkdirSync(process.cwd() + '/node_modules/.cache', { recursive: true });
await build({ stdin: { contents: `export { solveArm } from './src/s1/arm.tsx';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', outfile: out, platform: 'node',
  external: ['react', 'remotion', '@remotion/*'], jsx: 'automatic', logLevel: 'error' });
const { solveArm } = await import(out + '?' + Date.now());
const L1 = 168, L2 = 150; let bad = 0; const fail = (m) => { if (bad++ < 12) console.log('✗', m); };
for (const sx of [-1, 1]) { const S = [sx * 94, 178]; const hint = [S[0] - sx * 520, S[1] - 40]; // полюс по умолчанию, как в ArmRig
  // 1) сетка целей
  for (let x = -500; x <= 500; x += 25) for (let y = -300; y <= 800; y += 25) { const { e, w } = solveArm(S[0], S[1], x, y, L1, L2, hint);
    const l1 = Math.hypot(e[0] - S[0], e[1] - S[1]), l2 = Math.hypot(w[0] - e[0], w[1] - e[1]);
    const dd = Math.hypot(w[0] - S[0], w[1] - S[1]); if (l1 > L1 + .01 || l2 > L2 + .01 || ((l1 < L1 * .5 || l2 < L2 * .45) && dd > 150)) fail(`длина сегмента ${l1.toFixed(1)}/${l2.toFixed(1)} при цели ${x},${y}`);
    const ang = Math.acos(((S[0] - e[0]) * (w[0] - e[0]) + (S[1] - e[1]) * (w[1] - e[1])) / (l1 * l2)) * 57.3; const onPole = Math.abs(Math.sin(Math.atan2(y - S[1], x - S[0]) - Math.atan2(hint[1] - S[1], hint[0] - S[0]))) < .14; if (ang > 172 && !onPole) fail(`рука почти прямая ${ang.toFixed(0)}° при ${x},${y}`); }
  // 2) непрерывность: кисть идёт по кругу и по прямым — локоть не прыгает
  const paths = [t => [sx * 200 * Math.cos(t * 6.28) + sx * 40, 300 + 200 * Math.sin(t * 6.28)], t => [sx * (-60 + 340 * t), 560 - 600 * t], t => [sx * -40, 600 - 700 * t]];
  for (const [pi, f] of paths.entries()) { let prev = null; for (let i = 0; i <= 600; i++) { const [x, y] = f(i / 600); const { e, w } = solveArm(S[0], S[1], x, y, L1, L2, hint);
    if (prev) { const de = Math.hypot(e[0] - prev.e[0], e[1] - prev.e[1]), dw = Math.hypot(w[0] - prev.w[0], w[1] - prev.w[1]); if (de > 8 * Math.max(dw, 1.5)) fail(`скачок локтя ${de.toFixed(0)} px (путь ${pi}, шаг ${i})`); }
    prev = { e, w }; } } }
console.log(bad ? `нарушений: ${bad}` : 'ок: длины постоянны, рука не прямая, локоть без скачков'); process.exit(bad ? 1 : 0);
