// Автопроверка (2026-12-19, отзыв: «Мита огромная, толще Бобика, особенно голова»; «сковороду в МиСайд не надо»).
// 1) у каждой героини с XXX_DIM в src/s2: голова ≤ 60 % головы Бобика, плечи ≤ плеч Бобика, рост 95–110 % роста Бобика;
// 2) в планах сезона 2 (src/s2) нет сковороды: hold="pan" / panGlow / FlyPan.
import fs from 'node:fs'; import path from 'node:path';
const BOBIK = { height: 740, headW: 270, shoulderW: 290 }; // Person s=1 (замер по рендеру)
let bad = 0; const dir = 'src/s2';
for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.tsx'))) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  for (const m of src.matchAll(/export const (\w+)_DIM = \{ height: (\d+), headW: (\d+), shoulderW: (\d+) \}/g)) {
    const [, who, h, hw, sw] = m;
    const H = +h, HW = +hw, SW = +sw;
    if (HW > BOBIK.headW * .6) { console.log(`FAIL ${who}: голова ${HW} > 60% головы Бобика (${BOBIK.headW})`); bad++; }
    if (SW > BOBIK.shoulderW) { console.log(`FAIL ${who}: плечи ${SW} шире Бобика (${BOBIK.shoulderW})`); bad++; }
    if (H < BOBIK.height * .95 || H > BOBIK.height * 1.1) { console.log(`FAIL ${who}: рост ${H} вне 95–110% Бобика (${BOBIK.height})`); bad++; }
    if (!bad) console.log(`ok ${who}: рост ${H}, голова ${HW}, плечи ${SW}`);
  }
  src.split('\n').forEach((ln, i) => { if (/hold="pan"|panGlow|FlyPan/.test(ln)) { console.log(`FAIL ${f}:${i + 1}: сковорода в МиСайд`); bad++; } });
}
process.exit(bad ? 1 : 0);
