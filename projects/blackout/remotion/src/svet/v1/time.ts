// время выпуска 1: реплики → слова → планы. D — scripts/vo-svet.py
import D from './vo.json';
type R = { dur: number; env: number[]; words: number[]; text: string }; const V = D as unknown as Record<string, R>;
const GAP: Record<string, number> = { e1: .95, e2: .3, e3: 1.35, e4: .5, e5: 1.35, e6: .3, e7: .4, e8: .3, e9: 2.1 }; // после реплики
export const AT: Record<string, number> = {}; let q = .1; for (const i of Object.keys(GAP)) { AT[i] = q; q += V[i].dur + GAP[i]; } export const DUR = Math.round(q * 30) / 30, FRAMES = Math.round(q * 30);
export const VO = Object.keys(GAP).map(id => ({ id, a: AT[id], b: AT[id] + V[id].dur }));
/** начало n-го слова реплики, секунды ролика */
export const w = (id: string, n: number) => AT[id] + (V[id].words[n] ?? V[id].dur);
export const env = (T: number) => { const v = VO.find(x => T >= x.a && T < x.b); return v ? V[v.id].env[Math.floor((T - v.a) * 30)] ?? 0 : 0; }, say = (T: number) => VO.some(x => T >= x.a && T < x.b - .05);
const e = (id: string) => AT[id] + V[id].dur;
// [план, начало, вход]: emi — помеха импульса, zoom — пролёт, whip — рывок вбок, cut
export const CUTS: [string, number, string][] = [['S01', 0, 'cut'], ['S02', w('e1', 5) - .05, 'zoom'], ['S03', e('e1') + .05, 'emi'], ['S04', AT.e2 - .12, 'emi'], ['S05', w('e2', 5) - .08, 'zoom'], ['S06', w('e2', 7) - .06, 'cut'], ['S07', AT.e3 - .1, 'whip'], ['S08', w('e3', 7) - .22, 'zoom'], ['S09', e('e3') + .12, 'cut'],
['S10', AT.e4 - .08, 'emi'], ['S11', w('e4', 1) - .06, 'zoom'], ['S12', w('e4', 5) - .06, 'whip'], ['S13', w('e4', 10) - .06, 'cut'], ['S14', AT.e5 - .1, 'emi'], ['S15', w('e5', 9) - .08, 'zoom'], ['S16', w('e5', 15) - .08, 'cut'], ['S17', e('e5') + .1, 'whip'], ['S18', AT.e6 - .08, 'emi'], ['S19', w('e6', 4) - .08, 'zoom'], ['S19b', w('e6', 8) - .08, 'zoom'], ['S20', w('e6', 11) - .06, 'emi'], ['S21', w('e6', 14) - .08, 'whip'], ['S22', w('e6', 19) - .08, 'zoom'],
['S23', AT.e7 - .1, 'emi'], ['S24', w('e7', 5) - .08, 'zoom'], ['S25', w('e7', 11) - .06, 'cut'], ['S26', AT.e8 - .1, 'emi'], ['S27a', AT.e9 - .1, 'emi'], ['S27', w('e9', 8) - .08, 'zoom'], ['S28', e('e9') + .4, 'emi']];
export const SHOTS = CUTS.map(([id, a, k], i) => ({ id, a: Math.round(a * 30) / 30, b: Math.round((CUTS[i + 1]?.[1] ?? DUR) * 30) / 30, k }));
/** субтитры: до 3 слов и 20 знаков */
export const CAPS = VO.flatMap(({ id, b }) => { const W = V[id].text.split(' ').filter(x => x !== '—'), out: { a: number; b: number; words: { x: string; a: number }[] }[] = []; let c: any = null; W.forEach((x, i) => { const a = w(id, i); if (!c || c.words.length >= 3 || (c.words.map((y: any) => y.x).join(' ') + ' ' + x).length > 20 || /[.?!]$/.test(c.words[c.words.length - 1].x)) { if (c) c.b = a; c = { a, b: b + .12, words: [] }; out.push(c); } c.words.push({ x, a }); }); return out; });
