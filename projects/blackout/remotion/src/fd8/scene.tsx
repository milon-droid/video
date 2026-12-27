// филлер «Одна галочка» v8: рисованный фон в слоях (storyboard/fd8, Blender → живопись) + герои сериала между слоями, 2,5D-параллакс.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Person, RigDefs, VolCtx, Who, LOOKS } from '../s1/rig';
import { Backpack } from '../fd/bag';
import { DATA } from './data.mjs';
export const ease = (t: number, a: number, b: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const CX = 540, CY = 960;
/** сдвиг камеры в метрах: x вправо, y вверх, z вперёд */
export type Mv = [number, number, number];
export type ManT = { m?: string; at?: [number, number, number]; who: Who; dx?: number; dy?: number; ds?: number; sit?: boolean; blur?: number; dark?: number; op?: number; over?: boolean; front?: React.ReactNode; back?: React.ReactNode; d?: number; [k: string]: any };
export type LightT = { li: [number, number]; c: string; r?: number; o?: number; k?: number; dk?: string; dark?: number; tint?: [number, number, number]; lift?: [number, number, number] };
/** «руки в боки» (posecheck): пустая расслабленная кисть слишком близко к плечу → локоть торчит; отводим кисть дальше по той же линии, рука почти прямая */
const calm = (arms: any, who: Who) => arms && arms.map((a: any, i: number) => { if (!a || a.item || a.hint || !['relaxed', 'fist'].includes(a.pose) || a.hand[1] < 290) return a; const sx = (i ? 1 : -1) * LOOKS[who].sw * .84, dx = a.hand[0] - sx, dy = a.hand[1] - 178, d = Math.hypot(dx, dy), k = Math.max(1, 292 / d); return { ...a, hand: [sx + dx * k, 178 + dy * k] }; });
/** прогрев: рисованное небо под кадром и передний план над ним: кадр → [слой, сдвиг y] / [слой, глубина, размытие] */
export const RS: { nebo: Record<string, [string, number?]>; pered: Record<string, [string, number?, number?]> } = { nebo: {}, pered: {} };
const f1 = (n: number) => +n.toFixed(4);
export const Shot: React.FC<{ nm: string; t: number; dur?: number; mv?: [Mv, Mv]; men?: ManT[]; light: LightT; zoom?: [number, number, number, number?]; bgBlur?: number; bgDim?: number; fgBlur?: number; under?: React.ReactNode; /** приклеено к месту на глубине gd (м): едет вместе с декорацией */ glue?: React.ReactNode; gd?: number; over?: React.ReactNode; css?: React.ReactNode; hand?: number; hide?: number[]; /** другое небо и окраска места для этого плана */ sky?: [string, number?]; bgF?: string }> =
  ({ nm, t, dur = 3, mv = [[0, 0, 0], [0, 0, 0]], men = [], light, zoom, bgBlur = 0, bgDim = 1, fgBlur = 0, under, over, glue, gd = 1.5, css, hand = 1, hide = [], sky, bgF }) => {
  const J: any = (DATA as any)[nm]; const k0 = Math.min(1, Math.max(0, t / dur)); const k = k0 * .75 + .25 * k0 * k0 * (3 - 2 * k0);
  // живая рука оператора: крохотные плавные сдвиги
  const hx = hand * (Math.sin(t * 1.7) * .5 + Math.sin(t * 2.9 + 1) * .3) * 3, hy = hand * (Math.sin(t * 1.3 + 2) * .5 + Math.sin(t * 3.3) * .3) * 3;
  const [cx, cy, cz] = [0, 1, 2].map(i => lerp(mv[0][i], mv[1][i], k));
  const F = J.F * 1; const par = (d: number) => { const s = d / Math.max(.2, d - cz); return { x: -F * cx / d * s, y: F * cy / d * s, s }; };
  // запас фона 54/96 px: сдвиг дальнего слоя ограничен, иначе покажется край
  const zm = zoom ? lerp(zoom[2], zoom[3] ?? zoom[2], k) : 1; const lay = (d: number) => { const p = par(d); return `translate(${f1(p.x + hx + CX)}px,${f1(p.y + hy + CY)}px) scale(${f1(p.s)}) translate(${-CX}px,${-CY}px)`; };
  const Pl = ({ i, d, blur }: { i: number; d: number; blur: number }) => <Img src={staticFile(`fd8/${nm}_${i}.webp`)} style={{ position: 'absolute', left: -54, top: -96, width: 1188, height: 2112, maxWidth: 'none', transform: lay(d), transformOrigin: '54px 96px', filter: [blur > .3 ? `blur(${blur}px)` : '', bgDim !== 1 ? `brightness(${bgDim})` : '', bgF ?? ''].join(' ') || undefined }} />;
  const man = (q: ManT, i: number) => { const { m, at, who, dx = 0, dy = 0, ds = 1, sit, blur = 0, dark, op = 1, foot, front, back, over: _o, d: d0, L, pack, k: _k, ...P } = q; const p = m ? J.p[m] : null; const isSit = sit ?? !!p?.sit;
    const s = (p ? p.h / 1115 : at![2]) * ds; const X = (p ? p.x : at![0]) + dx, FY = p ? p.y : 0; const Y = (p ? FY - (isSit ? 850 : 985) * s : at![1]) + dy; const d = d0 ?? p?.d ?? 2;
    const pp = par(d); const id = `tn${nm}${i}`; const tn = light.tint ?? [1, 1, 1], lf = light.lift ?? [0, 0, 0];
    return <svg key={'m' + i} viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op, transform: `translate(${f1(pp.x + hx + CX)}px,${f1(pp.y + hy + CY)}px) scale(${f1(pp.s)}) translate(${-CX}px,${-CY}px)`, transformOrigin: '0 0', filter: blur > .3 ? `blur(${blur}px)` : undefined }}>
      <defs><filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${tn[0]} 0 0 0 ${lf[0]} 0 ${tn[1]} 0 0 ${lf[1]} 0 0 ${tn[2]} 0 ${lf[2]} 0 0 0 1 0`} /></filter></defs>
      <VolCtx.Provider value={{ li: light.li, c: light.c, r: light.r ?? 60, o: light.o ?? .5, k: light.k ?? .8, dk: light.dk }}><g filter={`url(#${id})`}>{back}
        {foot && <><ellipse cx={X} cy={Y + 992 * s} rx={210 * s} ry={34 * s} fill="#0a0c18" opacity={.5} style={{ filter: 'blur(9px)' }} data-shadow="1" /></>}<Person who={who} x={X} y={Y} s={s} t={t + i * 1.7} seed={i + 1} pose={isSit ? 'sit' : 'stand'} rimId="rimCU" L={{ dark: dark ?? light.dark ?? .15, dir: light.li, ...(L || {}) }} {...(P as any)} arms={calm(P.arms, who)} />{pack && <g transform={`translate(${X},${Y + 520 * s}) scale(${1.28 * s})`}><Backpack c={pack} /></g>}{front}</g></VolCtx.Provider></svg>; };
  const byK = (i: number) => men.filter(q => !q.over && (q.m ? J.p[q.m].k : q.k ?? 99) === i); const els: React.ReactNode[] = []; let c = 0;
  for (let i = 0; i < J.n; i++) { byK(i).forEach(q => els.push(man(q, c++))); const li = J.L.indexOf(i + 1); if (li >= 0 && J.D[li + 1] > 0 && !hide.includes(i + 1)) els.push(<Pl key={'p' + (i + 1)} i={i + 1} d={J.D[li + 1] || 3} blur={fgBlur} />); }
  if (J.n === 0 && J.L.length) J.L.forEach((i: number, li: number) => els.push(<Pl key={'p' + i} i={i} d={J.D[li + 1] || 2} blur={fgBlur} />));
  men.filter(q => q.over || !q.m && (q.k ?? 99) === 99).forEach(q => els.push(man(q, c++)));
  return <AbsoluteFill style={{ background: '#05060a', overflow: 'hidden' }}><svg width={0} height={0} style={{ position: 'absolute' }}><RigDefs /></svg>
    <AbsoluteFill style={{ transform: zoom ? `translate(${CX}px,${CY}px) scale(${zm}) translate(${-zoom[0]}px,${-zoom[1]}px)` : undefined, transformOrigin: '0 0' }}>{(sky ?? RS.nebo[nm]) && <Ris n={(sky ?? RS.nebo[nm])[0]} y={(sky ?? RS.nebo[nm])[1] ?? 0} x={-cx * 14 + Math.sin(t * .23) * 9} z={1.02 + .02 * k} blur={bgBlur * .6} />}<Pl i={0} d={J.D[0]} blur={bgBlur} />{under && <div style={{ position: 'absolute', inset: 0, transform: lay(J.D[0]), transformOrigin: '0 0' }}><Ov>{under}</Ov></div>}{els}{glue && <div style={{ position: 'absolute', inset: 0, transform: lay(gd), transformOrigin: '0 0' }}><Ov>{glue}</Ov></div>}{over && <Ov>{over}</Ov>}{RS.pered[nm] && <Ris n={RS.pered[nm][0]} x={-cx * 60 * (RS.pered[nm][1] ?? 1.6) + hx * 2 + (k - .5) * 34} y={hy * 2} z={1 + (cz * .12 + k * .04) * (RS.pered[nm][1] ?? 1.6)} blur={RS.pered[nm][2] ?? 3} />}</AbsoluteFill>{css}</AbsoluteFill>; };
const Ris: React.FC<{ n: string; x?: number; y?: number; z?: number; blur?: number }> = ({ n, x = 0, y = 0, z = 1, blur = 0 }) => <Img src={staticFile(`pg3/${n}.webp`)} style={{ position: 'absolute', left: -160, top: -80, width: 1400, height: 2080, maxWidth: 'none', transform: `translate(${f1(x)}px,${f1(y)}px) scale(${f1(z)})`, filter: blur > .3 ? `blur(${blur}px)` : undefined }} />;
export const Ov: React.FC<{ children: React.ReactNode; blend?: string; o?: number }> = ({ children, blend, o = 1 }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, mixBlendMode: blend as any, opacity: o, overflow: 'visible' }}>{children}</svg>;
/** точка отметки и пикселей в метре (для мелочей на столе) */
export const pt = (nm: string, a: string, b: string, m: number) => { const J: any = (DATA as any)[nm]; const p = J.m[a], q = J.m[b]; const P = Array.isArray(p) ? p : [p.x, p.y], Q = Array.isArray(q) ? q : [q.x, q.y]; return { x: P[0], y: P[1], ppm: Math.hypot(Q[0] - P[0], Q[1] - P[1]) / m }; };
