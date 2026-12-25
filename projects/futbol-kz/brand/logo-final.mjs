// node brand/logo-final.mjs — аватар «Қызыл қағаз» (шака Роналдиньо + карточка судьи, без надписей): avatar.png 1080, avatar-krug.png с прозрачными углами, logo-v5.png — показ
import {createRequire} from 'node:module'; import fs from 'node:fs'; const {chromium} = createRequire('/')('playwright');
const im = `data:image/png;base64,${fs.readFileSync('brand/v3/src-final.png').toString('base64')}`;
const svg = (k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${k ? '<clipPath id="k"><circle cx="500" cy="500" r="499"/></clipPath>' : ''}<g ${k ? 'clip-path="url(#k)"' : ''}><rect width="1000" height="1000" fill="#000"/><image href="${im}" x="2" y="-3" width="935" height="935" transform="translate(12 18)"/></g></svg>`;
const b = await chromium.launch();
const shot = async (html, w, h, f, t) => { const p = await b.newPage({viewport: {width: w, height: h}}); await p.setContent(`<style>body{margin:0}svg{display:block}</style>${html}`); await p.waitForTimeout(300); await p.screenshot({path: f, omitBackground: t}); await p.close(); };
const s = (n) => svg(1).replace('<svg ', `<svg width="${n}" height="${n}" `);
await shot('<div style="background:#000">' + s(1080) + '</div>', 1080, 1080, 'brand/avatar.png');
await shot(s(1080), 1080, 1080, 'brand/avatar-krug.png', true);
await shot(`<div style="background:#1d1b18;height:1280px;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly">${s(900)}<div style="display:flex;gap:60px;align-items:center">${s(180)}${s(96)}${s(48)}</div></div>`, 1080, 1280, 'brand/logo-v5.png');
await b.close();
