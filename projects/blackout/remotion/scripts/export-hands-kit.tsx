// Пакет для генерации кистей (ChatGPT и др.): SVG кадров «без кистей» и «текущие кисти» + реквизит сериала отдельно.
// Сборка: npx esbuild scripts/export-hands-kit.tsx --bundle --platform=node --jsx=automatic --loader:.mjs=js --outfile=/tmp/kit.cjs && node /tmp/kit.cjs <out>
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'fs';
import path from 'path';
import { RigDefs, lightOf, Person, LOOKS } from '../src/s1/rig';
import { HandVCtx, Item, Watch, ItemKind } from '../src/s1/arm';
import { ROWS_A, ROWS_B, Row, watchCloseKit } from '../src/s1/HandTest';

const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const PUB = path.resolve('public');
const inline = (svg: string) => svg.replace(/href="([^"]*hands\/[^"]+\.png)"/g, (_, h) => {
  const f = path.join(PUB, h.replace(/^.*?hands\//, 'hands/')); return `href="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"`; });
const EXTRA: (Row & { key: string })[] = [
  { key: 'c2_thumbs_up_beka', foc: [110, 250], zoom: 1.9, lbl: 'большой палец вверх', who: 'beka', y0: 100, arms: [{ hand: [-90, 545], pose: 'relaxed' }, { hand: [120, 250], pose: 'thumbs_up', hint: [1, .6] }] },
  { key: 'c3_hip_rest_alik', foc: [-110, 460], zoom: 1.9, lbl: 'рука на поясе', who: 'alik', y0: 100, arms: [{ hand: [-150, 470], pose: 'hip_rest', hint: [-1, -.3] }, { hand: [96, 545], pose: 'relaxed' }] },
  { key: 'c5_paper_beka', foc: [-20, 380], zoom: 1.7, lbl: 'край листа', who: 'beka', y0: 100, arms: [{ hand: [-40, 340], pose: 'paper_grip', item: 'paper' }, { hand: [96, 545], pose: 'relaxed' }] },
  { key: 'c6_bowl_beka', foc: [-20, 350], zoom: 1.9, lbl: 'ладонь под миской', who: 'beka', y0: 100, arms: [{ hand: [-40, 380], pose: 'bowl_support', item: 'bowl' }, { hand: [96, 545], pose: 'relaxed' }] },
];
const NAMES_A = ['p1_beka_phone', 'p2_alik_watch_look', 'c1_watch_tap_close', 'c4_remote_beka'];
const NAMES_B = ['p3_alik_tv_point', 'p4_dias_smooth_start', 'p5_dias_smooth_end', 'p6_dias_chest_wave', 'p7_beka_cup'];
const rows: (Row & { key: string })[] = [...ROWS_A.map((r, i) => ({ ...r, key: NAMES_A[i] })), ...ROWS_B.map((r, i) => ({ ...r, key: NAMES_B[i] })), ...EXTRA];
const W = 540, H = 460;
const scene = (r: Row, v: number) => {
  const vb = r.foc ? `${r.foc[0] - W / 2 / (r.zoom ?? 2)} ${r.foc[1] - H / 2 / (r.zoom ?? 2)} ${W / (r.zoom ?? 2)} ${H / (r.zoom ?? 2)}` : `-270 ${r.y0 ?? 60} ${W} ${H}`;
  return renderToStaticMarkup(<HandVCtx.Provider value={v}><svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" width={W * 2} height={H * 2} viewBox={vb}>
    <RigDefs /><rect x={-3000} y={-3000} width={6000} height={6000} fill="#EDE6DA" />
    {r.close ? r.close('k' + v) : <Person who={r.who} x={0} y={0} s={.92} t={0} hx={r.hx ?? 0} expr={r.expr} arms={r.arms} />}</svg></HandVCtx.Provider>); };
for (const r of rows) {
  if (r.key.startsWith('c1')) r.close = (id: string) => watchCloseKit(id.replace(/k(\d)/, (_, v) => 'k' + (v === '0' ? '5' : v)));
  fs.writeFileSync(path.join(OUT, `${r.key}__no_hands.svg`), scene(r, 0));
  fs.writeFileSync(path.join(OUT, `${r.key}__current_v5.svg`), inline(scene(r, 5)));
  fs.writeFileSync(path.join(OUT, `${r.key}__props_only.svg`), scene(r, 50));
}
// реквизит сериала отдельно (единицы k=1 = масштаб кисти с ладонью 62 ед.; в кадре k ≈ 0.85–1.1 на общем плане, ≈ 6.2 на крупном)
const lt = lightOf({});
const props: [string, React.ReactNode][] = [...(['phone', 'phoneScreen', 'remote', 'cup', 'paper', 'bowl'] as ItemKind[]).map(k => [k, <Item kind={k} k={1} lt={lt} />] as [string, React.ReactNode]),
  ['watch_smart_beka', <Watch kind="smart" r={18} k={1} face={1} />], ['watch_classic_alik', <Watch kind="classic" r={18} k={1} face={1} />]];
for (const [n, el] of props) fs.writeFileSync(path.join(OUT, `prop_${n}.svg`), renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={400} height={400} viewBox="-100 -100 200 200">
  <rect x={-100} y={-100} width={200} height={200} fill="#EDE6DA" /><line x1={-100} x2={100} y1={0} y2={0} stroke="red" strokeWidth={.3} /><line y1={-100} y2={100} x1={0} x2={0} stroke="red" strokeWidth={.3} />{el}</svg>));
fs.writeFileSync(path.join(OUT, 'looks.json'), JSON.stringify(Object.fromEntries(['beka', 'alik', 'dias'].map(w => [w, { skin: (LOOKS as any)[w].skin, sleeve: (LOOKS as any)[w].top }])), null, 1));
console.log('ok', rows.length, 'кадров');
