// Обложка паспорта РК -> ui/passport.svg и ui/passport.png. Герб — настоящий SVG (Wikimedia, общественное достояние), вёрстка обложки — из «Блэкаута» (ep2extra.tsx), сверена с фото.
import fs from 'fs'; import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const D = new URL('..', import.meta.url).pathname, em = fs.readFileSync(D + '../blackout/remotion/public/kz/emblem.svg').toString('base64');
const T = (y, z, w, s, L) => `<text x="506" y="${y}" text-anchor="middle" font-family="Montserrat" font-weight="${w}" font-size="${z}" ${L ? `textLength="${L}" lengthAdjust="spacingAndGlyphs"` : 'letter-spacing="14"'} fill="url(#g)">${s}</text>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 1408" width="1000" height="1408"><defs>
<linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#23b1cf"/><stop offset=".55" stop-color="#1396b6"/><stop offset="1" stop-color="#0b7898"/></linearGradient>
<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="150" y1="100" x2="850" y2="1300"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".5" stop-color="#e2b64e"/><stop offset="1" stop-color="#f7d98a"/></linearGradient>
<filter id="gold" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .95 0 0 0 0 .79 0 0 0 0 .40 .6 .9 .1 0 -.25"/></filter>
<filter id="skin" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="3" seed="4"/><feDiffuseLighting surfaceScale="1.5" lighting-color="#fff"><feDistantLight azimuth="225" elevation="62"/></feDiffuseLighting></filter></defs>
<rect width="1000" height="1408" rx="52" fill="url(#c)"/><rect width="1000" height="1408" rx="52" filter="url(#skin)" style="mix-blend-mode:soft-light" opacity=".7" clip-path="inset(0 round 52px)"/><rect width="46" height="1408" rx="22" fill="#075a74" opacity=".55"/><rect x="50" width="4" height="1408" fill="#7fdcf0" opacity=".35"/>
${T(196, 60, 800, 'ҚАЗАҚСТАН РЕСПУБЛИКАСЫ', 800)}${T(272, 46, 700, 'REPUBLIC OF KAZAKHSTAN', 700)}
<image xlink:href="data:image/svg+xml;base64,${em}" x="216" y="372" width="580" height="580" filter="url(#gold)"/>
${T(1096, 92, 800, 'ПАСПОРТ')}${T(1188, 58, 700, 'PASSPORT')}
<g transform="translate(506 1290)" stroke="url(#g)" stroke-width="9" fill="none"><rect x="-54" y="-35" width="108" height="70" rx="7"/><circle r="20"/><path d="M-54 0H-20M20 0H54"/></g></svg>`;
fs.writeFileSync(D + 'ui/passport.svg', svg);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 1408 } });
fs.writeFileSync(D + 'render/_pp.html', `<style>@font-face{font-family:Montserrat;src:url(file://${D}../../fonts/Montserrat-VF.ttf);font-weight:100 900}body{margin:0;background:transparent}</style>${svg}`);
await p.goto('file://' + D + 'render/_pp.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600); await p.screenshot({ path: D + 'ui/passport.png', omitBackground: true }); await b.close();
