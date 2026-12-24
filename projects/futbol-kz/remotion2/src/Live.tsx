// Живые врезки поверх минутных M1–M7: фото/клип во весь кадр + плашка + субтитры (время и файлы — live4.json)
import React from 'react';
import L from './live4.json';
import {Flash, Stage, Subs, UI, useT} from './k';
import {On, Tx} from './m';
import {Clip, Sh, Still} from './n';
type I = {a: number; b: number; c?: string; s?: string; tx: string; x?: number; y?: number; s0?: number; ty?: number; f?: string; band?: [number, number]};
export const Live: React.FC<{v: keyof typeof L}> = ({v}) => { const t = useT(), i = (L[v] as unknown as I[]).find((q) => t >= q.a - 0.001 && t < q.b); if (!i) return null; return <div style={{position: 'absolute', inset: 0}}><Stage>
  {i.c ? <Clip n={i.c} a={i.a} b={i.b} s0={i.s0} f={i.f} /> : <Still n={i.s!} a={i.a} b={i.b} x={i.x} y={i.y} band={i.band} f={i.f} />}<Sh />
  <UI><On a={i.a + 0.06}><Tx text={i.tx} y={i.ty ?? 210} max={170} bg="#FFE100" color="#111" r={-2} /></On><Subs v={v} /></UI><Flash t0={i.a} a={0.55} d={0.18} /></Stage></div>; };
