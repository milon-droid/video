// время двух роликов Алихана: реплики → слова → планы. NM=svet5 scripts/vo-svet.py → vo5.json
import D from './vo5.json';
type R = { dur: number; env: number[]; words: number[]; text: string }; export const V = D as unknown as Record<string, R>;
const mk = (GAP: [string, number][], q0: number) => { const AT: Record<string, number> = {}; let q = q0; for (const [i, g] of GAP) { AT[i] = q; q += V[i].dur + g; } const DUR = Math.round(q * 30) / 30;
  const w = (id: string, n: number) => AT[id] + (V[id].words[n] ?? V[id].dur), end = (id: string) => AT[id] + V[id].dur;
  const env = (T: number) => { for (const [i] of GAP) { const f = Math.floor((T - AT[i]) * 30); if (f >= 0 && f < V[i].env.length) return V[i].env[f]; } return 0; };
  const CAPS = GAP.flatMap(([id]) => { const W = V[id].text.replace(/ — /g, '\u00a0— ').split(' '), o: any[] = []; let c: any = null; W.forEach((x, i) => { const a = w(id, i); if (!c || c.w.length >= 3 || (c.w.map((y: any) => y.x).join(' ') + x).length > 19 || /[.?!:…]$/.test(c.w[c.w.length - 1].x)) { if (c) c.b = a; c = { a, b: end(id) + .15, w: [] }; o.push(c); } c.w.push({ x, a }); }); return o; });
  return { AT, DUR, FRAMES: Math.round(DUR * 30), w, end, env, CAPS, GAP }; };
const cut = (C: [string, number][], DUR: number) => C.map(([id, a], i) => ({ id, a, b: C[i + 1]?.[1] ?? DUR }));
export const B = mk([['a01', .3], ['a02', .3], ['a03', .3], ['a04', .35], ['a05', .4], ['a06', .55], ['a07', .3], ['a08', .5], ['a09', .4], ['a10', .4], ['a11', .3], ['a12', .9], ['a13', .55], ['a14', 1.7]], .1);
{ const { w, AT } = B; void 0; const e = .1, b = (i: string, n: number) => w(i, n) - e;
  (B as any).SH = cut([['hook', 0], ['disp', b('a01', 6)], ['ok', b('a01', 13)], ['al1', AT.a02 - e], ['pole', AT.a03 - e], ['zhara', b('a03', 7)], ['zal', AT.a04 - e], ['signal', b('a04', 6)], ['chasy', AT.a05 - e], ['zavis', b('a05', 4)], ['molch', b('a05', 8)], ['prov', AT.a06 - e], ['kron', b('a06', 5)], ['set1', AT.a07 - e + .15], ['pak', b('a07', 8)], ['vt', AT.a08 - e], ['tr', b('a08', 4)], ['zvon', AT.a09 - e], ['otv', b('a09', 7)], ['kask', AT.a10 - e], ['gor', b('a10', 5)], ['ny', b('a10', 8)], ['min10', b('a10', 9)], ['met', AT.a11 - e], ['ton', b('a11', 3)], ['most', b('a11', 5)], ['kry', AT.a12 - e], ['mlech', b('a12', 11)], ['svet', AT.a13 - e], ['odno', b('a13', 4)], ['oret', b('a13', 8)], ['molchit', b('a13', 13)], ['utro', AT.a14 - e], ['bud', b('a14', 5)]], B.DUR); }
export const TM = 3; // таймер, с
export const Q = mk([['q00', .5], ['q11', TM + .5], ['q12', .3], ['q13', 2.5], ['q21', TM + .5], ['q22', .3], ['q23', 2.5], ['q31', TM + .5], ['q32', .4], ['q33', .7], ['q40', 1.6]], .15);
