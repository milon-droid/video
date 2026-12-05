// Лист превью: node sheet.mjs scene.html out.png t1 t2 ... (SCALE env, по умолчанию .3)
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire('/home/user/video/')('playwright');
const [scene, out, ...ts] = process.argv.slice(2); const S = +(process.env.SCALE || .3); const CROP = process.env.CROP; // "x,y,w,h"
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); }); pg.on('pageerror', e => console.log('pageerror:', e.message));
await pg.goto('file://' + path.resolve(scene)); await pg.evaluate(() => window.READY);
const shots = [];
for (const t of ts) { await pg.evaluate(t => window.renderFrame(t), +t);
  const clip = CROP ? (([x, y, w, h]) => ({ x, y, width: w, height: h }))(CROP.split(',').map(Number)) : undefined;
  shots.push((await pg.screenshot({ clip })).toString('base64')); }
const [cw, ch] = CROP ? CROP.split(',').map(Number).slice(2) : [1080, 1920]; const W = Math.round(cw * S), H = Math.round(ch * S); const cols = Math.min(ts.length, +(process.env.COLS || 5));
const html = `<body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(${cols},${W}px);gap:4px">${shots.map((s, i) => `<div style="position:relative"><img src="data:image/png;base64,${s}" width=${W} height=${H} style="display:block"><b style="position:absolute;left:4px;top:2px;font:14px sans-serif;background:#ff0;padding:1px 3px">${ts[i]}</b></div>`).join('')}</body>`;
const p2 = await b.newPage({ viewport: { width: cols * (W + 4), height: 100 } }); await p2.setContent(html); await p2.screenshot({ path: out, fullPage: true }); await b.close();
