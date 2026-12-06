// Проба «мира по карте»: перекрёсток Абая × Байтурсынова, 4 ракурса (люди — позже). Карта: © OpenStreetMap contributors.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { Grade, Label } from './ReelA';
import { World, WCam } from './world';
import { ease, lerp } from './kit';
const S = -.082; // улицы сетки повёрнуты на ~4.7°
type Shot = { id: string; d: number; n: string; cam: (t: number) => WCam };
export const WSHOTS: Shot[] = [
  { id: 'south', d: 4, n: 'Байтурсынова, в гору к горам', cam: t => ({ x: -8.8, z: lerp(-26, -38, ease(t, 0, 4)), h: 1.65, yaw: Math.PI - .094 - .05, pitch: -.07, f: 1000 }) },
  { id: 'abay', d: 4, n: 'проспект Абая на запад', cam: t => ({ x: lerp(132, 110, ease(t, 0, 4)), z: 27, h: 1.65, yaw: -Math.PI / 2 - .077 - .1, pitch: -.03, f: 950 }) },
  { id: 'crane', d: 4, n: 'кран над перекрёстком', cam: t => ({ x: lerp(-14, -8, ease(t, 0, 4)), z: lerp(50, 40, ease(t, 0, 4)), h: lerp(22, 32, ease(t, 0, 4)), yaw: 2.75 + t * .025, pitch: .4, f: 900 }) },
  { id: 'metro', d: 4, n: 'вход в метро «Байқоңыр»', cam: t => ({ x: -5.5, z: lerp(-80, -84, ease(t, 0, 4)), h: 1.65, yaw: Math.PI + .3, pitch: -.02, f: 950 }) },
];
export const WT_FRAMES = WSHOTS.reduce((a, s) => a + s.d, 0) * 30;
const One: React.FC<{ s: Shot; i: number }> = ({ s, i }) => { const f = useCurrentFrame(); const t = f / 30;
  return (<AbsoluteFill><Grade t={t} id={'wg' + i}><World c={s.cam(t)} t={t} /></Grade><Label n={i + 1} txt={s.n} /></AbsoluteFill>); };
export const WorldTest: React.FC = () => { const { width } = useVideoConfig(); let a = 0;
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {WSHOTS.map((s, i) => { const from = a * 30; a += s.d; return <Sequence key={s.id} from={from} durationInFrames={s.d * 30}><One s={s} i={i} /></Sequence>; })}</div></AbsoluteFill>); };
