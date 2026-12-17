// factcheck: факты серии, которые автор уже поправлял (2026-12-17).
// 1) год рождения героев — ровесники 2007–2009 (Нурс «96 года» — ошибка);
// 2) в автобусе Алматы нет наличных: ни «автомата для денег», ни купюр у валидатора; валидатор без связи — «НЕТ СВЯЗИ»;
// 3) в блэкаут в автобусе не горит потолочный свет (плафоны #e8f4ff);
// 4) хук (Hook в case.tsx) не показывает Нурсултана (hideAlish).
import fs from 'fs';
const R = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const err = [];
const ex = R('src/s2/flat/ep2extra.tsx');
for (const m of ex.matchAll(/\b\d\d\.\d\d\.(19\d\d|20\d\d)\b/g)) { const y = +m[1]; if (y < 2007 || y > 2009) if (!/17\.12\.2026/.test(m[0])) err.push(`ep2extra: дата ${m[0]} — герои 2007–2009 г.р.`); }
const v = R('src/s2/flat/v24.tsx');
const bi = v.slice(v.indexOf('const BusInside'), v.indexOf('const Validator'));
if (/#e8f4ff/i.test(bi)) err.push('BusInside: горит потолочный свет (#e8f4ff) — в блэкаут свет выключен');
const vd = v.slice(v.indexOf('const Validator'), v.indexOf('export const BusIn'));
if (!/НЕТ СВЯЗИ/.test(vd)) err.push('Validator: нет надписи «НЕТ СВЯЗИ»');
if (/налич|купюр|cash/i.test(vd)) err.push('Validator: в автобусах Алматы наличные не принимают');
const cs = R('src/s2/flat/case.tsx');
if (!/hideAlish/.test(cs)) err.push('case.tsx Hook: в хуке не показывать Нурсултана (hideAlish)');
if (err.length) { console.log('factcheck: ОШИБКА\n' + err.join('\n')); process.exit(1); }
console.log('factcheck: ок');
