// node brand/logo-4k.mjs — из вектора brand/znak.svg: logo-4k.png 3840×3840, logo-4k-krug.png (прозрачные углы), logo.svg, avatar*.png 1080
import {createRequire} from 'node:module'; import fs from 'node:fs'; const {chromium} = createRequire('/')('playwright');
const z = fs.readFileSync('brand/znak.svg', 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><clipPath id="k"><circle cx="500" cy="500" r="499"/></clipPath><g clip-path="url(#k)"><rect width="1000" height="1000" fill="#000"/><g transform="translate(14 15) scale(${935 / 4096})">${z}</g></g></svg>`;
fs.writeFileSync('brand/logo.svg', svg);
const b = await chromium.launch();
for (const [n, f] of [[3840, 'logo-4k'], [1080, 'avatar']]) for (const t of [0, 1]) { const p = await b.newPage({viewport: {width: n, height: n}}); await p.setContent(`<style>body{margin:0;${t ? '' : 'background:#000'}}svg{display:block;width:${n}px}</style>${svg}`); await p.screenshot({path: `brand/${f}${t ? '-krug' : ''}.png`, omitBackground: !!t}); await p.close(); }
await b.close();
