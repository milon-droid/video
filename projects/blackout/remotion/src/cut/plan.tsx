// Живая вставка рисунка в серию: <Vst f="K3A" a={24.33} b={25.33} /> — часы идут, лёгкий наезд; ход p 0→1 (ручка, огонёк, фары)
import React from 'react'; import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { KINO1, setT1 } from '../s2/flat/kino'; import { KINO2A, setT2 } from '../s2/flat/kino2'; import { KINO3, setT3 } from '../s2/flat/kino3'; import { KINO4, setT4 } from '../s2/flat/kino4'; import { KINO5, setT5 } from '../s2/flat/kino5'; import { KINO6, setT6 } from '../s2/flat/kino6'; import { KINO7, setT7 } from '../s2/flat/kino7'; import { KINO8, setT8 } from '../s2/flat/kino8'; import { KINO10, setT10 } from '../s2/flat/kino10'; import { KINO11, setT11 } from '../s2/flat/kino11'; import { KINO12, setT12 } from '../s2/flat/kino12'; import { SHOT, VO_AT } from '../s2/timeline.mjs'; import { KINO9, setT9 } from '../s2/flat/kino9'; import { setT9b } from '../s2/flat/kino9b';
export const ALL: Record<string, React.FC> = { ...KINO1, ...KINO2A, ...KINO3, ...KINO4, ...KINO5, ...KINO6, ...KINO7, ...KINO8, ...KINO9, ...KINO10, ...KINO11, ...KINO12 };
export const setAll = (t: number, p: number) => [setT1, setT2, setT3, setT4, setT5, setT6, setT7, setT8, setT9, setT9b, setT10, setT11, setT12].forEach(f => f(t, p));
const SHAKE = new Set(['K3A', 'Z08']);
export const In: React.FC<{ f: string; dur: number; flat?: boolean }> = ({ f, dur, flat }) => { const q = useCurrentFrame() / useVideoConfig().fps, k = Math.min(1, q / dur); setAll(1.3001 + q, Math.min(.9999, k)); const C = ALL[f] as any;
  const s = SHAKE.has(f) ? 1 : 0; return <AbsoluteFill style={{ background: '#000', transform: `translate(${s * Math.sin(q * 47) * 5}px,${s * Math.sin(q * 61) * 7}px) scale(${flat ? 1 : 1.02 + .06 * k})` }}>{C({ key: q })}</AbsoluteFill>; };
export const Vst: React.FC<{ f: string; a: number; b: number }> = ({ f, a, b }) => { const { fps } = useVideoConfig(); const n = Math.round(a * fps), m = Math.round(b * fps); return <Sequence from={n} durationInFrames={m - n}><In f={f} dur={(m - n) / fps} /></Sequence>; };
/** Одобрено автором 2026-12-23: стоят в сериях всегда (под часами и субтитрами). [рисунок, с, по] */
export const INS1: [string, number, number][] = [['C03', 80.97, 81.97], ['C02', 126.4, 127.77], ['B24', 164.8, 165.6], ['C11', 171.4, 172.47]];
// с.2 — привязка к планам: [рисунок, план, с, по] (сдвиги внутри плана; минус — от конца; 99 — до конца)
// 2026-12-23, пятый отзыв: «убери кадры, что я не утверждал» — сняты J81, J3B, J90, J124; лампа L103 и светофор J104 — «убрать»; N46 (с.1) — «нет»
// v52: «И сразу сюда?» — вдвоём (V119); «Из тоннеля за две минуты?» — Алихан отдельно, как в v50 (N119V); дальше сплит глаз (v52.tsx Eyes52)
const LIE5 = VO_AT('a5') - .06 - (SHOT as any).lie.a;
export const I2: [string, string, number, number][] = [['V115', 'tag', 1.9, 3.9], ['E04', 'mdark', .97, 1.87], ['V119', 'lie', 0, LIE5], ['N119V', 'lie', LIE5, 99], ['D11', 'decide', .97, 1.67], ['V6B', 'stairs', 4.47, 99], ['Z31', 'kzTur', 0, .63], ['V7B', 'cross', 0, .55], ['V7A', 'cross', .55, 1.6], ['K10A', 'kidtalk', 0, .73]];
export const INS2: [string, number, number][] = I2.map(([f, s, a, b]) => { const q = (SHOT as any)[s]; return [f, a < 0 ? q.b + a : q.a + a, Math.min(q.b, q.a + b)]; });
export const Ins: React.FC<{ L: [string, number, number][] }> = ({ L }) => <>{L.filter(([f]) => ALL[f]).map(([f, a, b]) => <Vst key={f} f={f} a={a} b={b} />)}</>;
