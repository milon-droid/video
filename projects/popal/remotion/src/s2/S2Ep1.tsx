// ПОПАЛ С2-1 «Милая» (2026-12-19): серия по раскадровке v5 — планы из Board1 (P), тайминг/субтитры/рот из ep1-timeline.json (s2/build-ep1.py).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, Flash, BottomShade } from '../ui/Ui';
import { P } from './Board1';
import { lerp, io, win, out } from '../anim';
import TL from './ep1-timeline.json';
const tl = TL as any;
export const S2EP1_FRAMES = Math.round(tl.dur * 30);
const NAMES: Record<string, string> = { mita: 'МИТА', slime: 'ЖЕЛЕ', courier: 'КУРЬЕР' };
// камера плана: [зум от, зум до, фокус x, фокус y]
const CAM: Record<number, [number, number, number, number]> = { 1: [1.12, 1.0, 600, 1300], 2: [1.0, 1.08, 560, 1150], 3: [1.0, 1.18, 560, 1100], 4: [1.0, 1.06, 540, 900], 5: [1.0, 1.05, 420, 700],
  6: [1.0, 1.07, 540, 1300], 7: [1.04, 1.0, 600, 1300], 8: [1.0, 1.05, 540, 900], 9: [1.0, 1.06, 540, 1300], 10: [1.0, 1.1, 700, 1200], 11: [1.0, 1.06, 540, 700], 12: [1.0, 1.08, 400, 1200],
  13: [1.0, 1.1, 560, 1200], 14: [1.0, 1.25, 600, 1000], 16: [1.0, 1.05, 500, 800], 17: [1.0, 1.04, 540, 1300], 18: [1.0, 1.35, 540, 900] };
const CAP_TOP: Record<number, number> = { 5: 1480, 11: 1480, 16: 1480, 14: 1640, 19: 380 };
const Shot: React.FC<{ n: number; a: number; b: number }> = ({ n, a, b }) => {
  const f = useCurrentFrame(), t = f / 30, T = a + t;
  const mo = (role: string) => { const v = tl.vo.find((q: any) => q.role === role && T >= q.t && T < q.t + q.d); if (!v) return undefined; return Math.min(1, (v.env[Math.floor((T - v.t) * 30)] ?? 0) * 1.1); };
  const c = CAM[n], k = Math.min(1, t / (b - a)), z = c ? lerp(c[0], c[1], io(k)) : 1;
  const shake = n === 1 && t < .5 ? Math.sin(t * 90) * 14 * (1 - t / .5) : n === 15 && t < .4 ? Math.sin(t * 80) * 18 * (1 - t / .4) : 0;
  return (<AbsoluteFill>
    <AbsoluteFill style={{ transform: `translate(${shake}px,0) scale(${z})`, transformOrigin: c ? `${c[2]}px ${c[3]}px` : '50% 50%' }}><P n={n} T={t + 1} mo={mo as any} k={k} /></AbsoluteFill>
    {n !== 1 && <Flash t={t} t0={0} dur={n === 15 || n === 16 ? .35 : .16} col={n === 14 || n === 15 ? '#ff2a3a' : n === 16 ? '#ffffff' : '#ffd0e4'} />}
  </AbsoluteFill>); };
const Overlay: React.FC = () => { const T = useCurrentFrame() / 30; const p = tl.panels.find((q: any) => T >= q.a && T < q.b) || tl.panels[0];
  return (<AbsoluteFill><BottomShade /><Captions t={T} caps={tl.caps} names={NAMES} top={CAP_TOP[p.n] ?? 1290} /></AbsoluteFill>); };
export const S2Ep1: React.FC<{ audio?: boolean }> = ({ audio = true }) => { const { width } = useVideoConfig();
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {tl.panels.map((p: any) => <Sequence key={p.n} from={Math.round(p.a * 30)} durationInFrames={Math.max(1, Math.round((p.b - p.a) * 30))}><Shot n={p.n} a={p.a} b={p.b} /></Sequence>)}
    <Overlay /></div>{audio && <Audio src={staticFile('s2ep1-mix.wav')} />}</AbsoluteFill>); };
