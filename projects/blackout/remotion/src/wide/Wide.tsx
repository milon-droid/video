// «Блэкаут», горизонталь 1920×1080: одна серия. Сцена — Stage + камера плана (cam.ts); часы, карта, субтитры — на весь широкий кадр.
import React from 'react'; import { AbsoluteFill, useCurrentFrame } from 'remotion'; import { Stage } from './Stage'; import { C1, C2, CI, CAPL, Cam, Panel } from './cam';
import * as M1 from '../s1/S1'; import * as M2 from '../s2/S2'; import { Captions } from '../s1/ui'; import { INS1, INS2 } from '../cut/plan';
import { SHOTS as SH1, CAPS as CP1 } from '../s1/timeline.mjs'; import { SHOTS as SH2, CAPS as CP2 } from '../s2/timeline.mjs';
const NOSH = ['title', 'end', 'cta', 'black', 'white', 'hook'];
export const Wide: React.FC<{ ep: number }> = ({ ep }) => { const T = useCurrentFrame() / 30; const S: any[] = ep === 1 ? SH1 as any : SH2 as any; const cur = S.find(s => T >= s.a - 1e-6 && T < s.b - 1e-6) || S[S.length - 1];
  const ins = (ep === 1 ? INS1 : INS2).find(([, a, b]) => T >= Math.round(a * 30) / 30 - 1e-6 && T < Math.round(b * 30) / 30 - 1e-6); const q = (ins && CI[ins[0]]) || (ep === 1 ? C1 : C2)[cur.id] || [.85, 540, 960];
  const r = typeof q === 'function' ? q({ t: T - cur.a, dur: cur.b - cur.a }) : q; const L: Panel[] = Array.isArray(r[0]) || typeof r[0] === 'object' ? r as Panel[] : [{ d: [0, 0, 1920, 1080], c: r as Cam }]; const Ov: any = ep === 1 ? M1.Overlay : M2.Overlay;
  return <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
    {L.map(({ d, c: [z, x, y] }, i) => <div key={i} style={{ position: 'absolute', left: d[0], top: d[1], width: d[2], height: d[3], overflow: 'hidden' }}><div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${d[2] / 2 - x * z}px,${d[3] / 2 - y * z}px) scale(${z})`, transformOrigin: '0 0' }}><Stage ep={ep} /></div></div>)}
    {!NOSH.includes(cur.id) && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 400, background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.55))' }} />}
    <div style={{ position: 'absolute', left: 0, top: -70, width: 1920, height: 1220 }}><Ov wide /></div>
    <div style={{ position: 'absolute', left: CAPL.has(ins && CI[ins[0]] ? ins[0] : cur.id) ? -20 : 420, top: 930, width: 1080, height: 0 }}><Captions t={T} caps={(ep === 1 ? CP1 : CP2) as any} top={0} small={false} /></div>
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,.5) 100%)' }} />
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: .07, mixBlendMode: 'overlay' }}><filter id="grW"><feTurbulence type="fractalNoise" baseFrequency=".9" seed={Math.floor(T * 24) % 50} numOctaves={2} /></filter><rect width={1920} height={1080} filter="url(#grW)" /></svg>
  </AbsoluteFill>; };
