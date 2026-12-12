// Пользователь (2026-12-12): «Нурсултана внешность поменяй, а то будет похож на Беку». Проверка: главные герои не похожи друг на друга
// (кожа + причёска + головной убор + цвет одежды). Варианты одного героя (diasK/diasP = dias) не сравниваются.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../src/s1/rig.tsx', import.meta.url), 'utf8');
const L = {}; for (const m of src.matchAll(/^\s+(\w+): \{ (?:kid: true, uni: '\w+', )?skin: '(#\w+)'.*$/gm)) { const o = {}; for (const k of ['skin', 'top', 'hair', 'style', 'hat', 'hairAs']) { const r = m[0].match(new RegExp(k + ": '([^']+)'")); o[k] = r ? r[1] : ''; } o.fem = /fem: true/.test(m[0]); o.kid = /kid: true/.test(m[0]) && /uni: '/.test(m[0]); L[m[1]] = o; }
const HERO = { dias: 'dias', diasK: 'dias', diasP: 'dias', beka: 'beka', alik: 'alik', aru: 'aru', aruK: 'aru', aruP: 'aru', alish: 'nur', nurK: 'nur', nurP: 'nur', timur: 'timur', mama: 'mama' };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
let bad = 0; const ks = Object.keys(HERO).filter(k => L[k]);
for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const a = L[ks[i]], b = L[ks[j]]; if (HERO[ks[i]] === HERO[ks[j]] || a.fem !== b.fem) continue;
  const hs = (o, k) => o.style === 'buzz' || k === 'beka' ? 'short' : o.style || o.hairAs || k; // у Беки своя, но короткая тёмная — издалека как «ёжик»
  const same = [dist(a.skin, b.skin) < 40, hs(a, ks[i]) === hs(b, ks[j]), a.hat === b.hat, dist(a.top, b.top) < 90].filter(Boolean).length;
  if (same >= 3 && a.hat === b.hat) /* разный головной убор — сильное отличие */ { bad++; console.log(`ПОХОЖИ: ${ks[i]} и ${ks[j]} (кожа, причёска, шапка, одежда)`); } }
// 2026-12-12 «их в школьной форме надо показать, еще мелкими, а то уже взрослые будто»: школьники (…K, …Kb, k1–k6, timur) — kid + uni
for (const k of Object.keys(L)) if (/^(\w+K|\w+Kb|k\d|timur)$/.test(k) && !L[k].kid) { bad++; console.log(`ШКОЛЬНИК ВЗРОСЛЫЙ: ${k} — нужен kid: true и uni (форма)`); }
console.log(bad ? `lookcheck: ${bad} пар похожих героев` : 'lookcheck: ok'); process.exit(bad ? 1 : 0);
