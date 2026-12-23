// Живая вставка рисунка в серию: <Vst f="K3A" a={24.33} b={25.33} /> — часы идут, лёгкий наезд; ход p 0→1 (ручка, огонёк, фары)
import React from 'react'; import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { KINO1, setT1 } from '../s2/flat/kino'; import { KINO2A, setT2 } from '../s2/flat/kino2'; import { KINO3, setT3 } from '../s2/flat/kino3'; import { KINO4, setT4 } from '../s2/flat/kino4'; import { KINO5, setT5 } from '../s2/flat/kino5'; import { KINO6, setT6 } from '../s2/flat/kino6'; import { KINO7, setT7 } from '../s2/flat/kino7'; import { KINO8, setT8 } from '../s2/flat/kino8'; import { KINO10, setT10 } from '../s2/flat/kino10'; import { KINO9, setT9 } from '../s2/flat/kino9'; import { setT9b } from '../s2/flat/kino9b';
export const ALL: Record<string, React.FC> = { ...KINO1, ...KINO2A, ...KINO3, ...KINO4, ...KINO5, ...KINO6, ...KINO7, ...KINO8, ...KINO9, ...KINO10 };
export const setAll = (t: number, p: number) => [setT1, setT2, setT3, setT4, setT5, setT6, setT7, setT8, setT9, setT9b, setT10].forEach(f => f(t, p));
const SHAKE = new Set(['K3A', 'Z08']);
export const In: React.FC<{ f: string; dur: number }> = ({ f, dur }) => { const q = useCurrentFrame() / useVideoConfig().fps, k = Math.min(1, q / dur); setAll(1.3001 + q, Math.min(.9999, k)); const C = ALL[f] as any;
  const s = SHAKE.has(f) ? 1 : 0; return <AbsoluteFill style={{ background: '#000', transform: `translate(${s * Math.sin(q * 47) * 5}px,${s * Math.sin(q * 61) * 7}px) scale(${1.02 + .06 * k})` }}>{C({ key: q })}</AbsoluteFill>; };
export const Vst: React.FC<{ f: string; a: number; b: number }> = ({ f, a, b }) => { const { fps } = useVideoConfig(); const n = Math.round(a * fps), m = Math.round(b * fps); return <Sequence from={n} durationInFrames={m - n}><In f={f} dur={(m - n) / fps} /></Sequence>; };
/** Одобрено автором 2026-12-23: стоят в сериях всегда (под часами и субтитрами). [рисунок, с, по] */
export const INS1: [string, number, number][] = [['C03', 80.97, 81.97]];
export const INS2: [string, number, number][] = [['E04', 29.5, 30.4], ['D11', 41, 41.7]];
export const Ins: React.FC<{ L: [string, number, number][] }> = ({ L }) => <>{L.map(([f, a, b]) => <Vst key={f} f={f} a={a} b={b} />)}</>;
