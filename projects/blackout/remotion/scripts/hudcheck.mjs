// Плашка времени и городов (2026-12-17, разбор с.2: часы прыгали 20:11 → 20:10, города по-казахски вопреки правилу 2026-12-15).
// 1) часы в Алматы не идут назад; кадры с city — отдельная хронология (флешбек), но внутри неё тоже не назад;
// 2) в названиях городов на плашке нет казахских букв (Ә Ғ Қ Ң Ө Ұ Ү Һ І) — надписи в кадре по-русски.
const tl = process.argv[2] || './src/s2/timeline.mjs';
const m = await import(new URL('../' + tl.replace(/^\.\//, ''), import.meta.url).href);
let bad = 0; const last = {};
for (const s of m.SHOTS) { const i = s.info || {}; if (!i.clock) continue; const key = i.ff ? 'ff' + s.id : i.city || i.wave ? 'city' : i.flash ? 'fb' : 'alm'; // ff — флешфорвард (хук) // flash — рассказ Нурса (метро), своя хронология
  if (last[key] && i.clock < last[key].c) { console.log(`ОШИБКА часы назад: ${last[key].id} ${last[key].c} → ${s.id} ${i.clock}`); bad++; }
  last[key] = { c: i.clock, id: s.id };
  if (i.city && /[ӘҒҚҢӨҰҮҺІәғқңөұүһі]/.test(i.city) && !/^(БАЙҚОҢЫР|ҚАРАҒАНДЫ)$/.test(i.city)) /* автор 2026-12-18: эти два — по-казахски */ { console.log(`ОШИБКА город по-казахски: ${s.id} «${i.city}»`); bad++; } }
console.log(bad ? `hudcheck: ${bad} ошибок` : 'hudcheck: ок'); process.exit(bad ? 1 : 0);
