/** Свои буквы «Қызыл қағаз» (не шрифт): высота 700, толщина 150. Хвостик Қ — продолжение ножки с косым срезом. */
const T = 150, st = (d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${T}"/>`, pl = (d) => `<path d="${d}" fill="currentColor"/>`;
export const ARM = 'M174 350 L322 0 H492 L344 350 L494 704 V862 L366 908 V804 Z';
export const G = {
  'Қ': [498, `<rect width="${T}" height="700" fill="var(--stem,currentColor)"/>` + pl(ARM)],
  'Ы': [614, st('M75 0 V625 H214 A137 137 0 0 0 214 351 H75') + st('M539 0 V700')],
  'З': [420, st('M10 75 H208 A134 134 0 0 1 208 343 H108') + st('M108 351 H208 A137 137 0 0 1 208 625 H10')],
  'Л': [474, pl('M96 0 H474 V700 H324 V138 H234 L222 500 Q214 700 40 700 H0 V562 H22 Q74 562 80 470 Z')],
  'А': [500, `<path fill-rule="evenodd" fill="currentColor" d="M0 700 L150 0 H350 L500 700 H344 L320 572 H180 L156 700 Z M206 440 H294 L256 214 H244 Z"/>`],
  'Ғ': [452, pl('M70 0 H452 V138 H220 V292 H400 V420 H220 V700 H70 V420 H0 V292 H70 Z')]};
export const word = (s, gap = 34) => { let x = 0; const g = [...s].map((c) => { const k = c === 'А' ? -14 : 0, r = `<g transform="translate(${x + k} 0)">${G[c][1]}</g>`; x += G[c][0] + gap + 2 * k; return r; }).join(''); return {w: x - gap, g}; };
/** две строки одной ширины */
export const stack = (lead = 170, first) => { const a = word('ҚЫЗЫЛ'), b = word('ҚАҒАЗ'), k = a.w / b.w; return {w: a.w, h: 700 + lead + 700 * k + 208 * k, g: `<g ${first ? `style="--stem:${first}"` : ''}>${a.g}</g><g transform="translate(0 ${700 + lead}) scale(${k})">${b.g}</g>`}; };
