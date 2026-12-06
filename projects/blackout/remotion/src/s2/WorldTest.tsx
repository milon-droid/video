// Проба «мира по карте»: перекрёсток Абая × Байтурсынова, 4 ракурса (люди — позже). Карта: © OpenStreetMap contributors.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { Grade, Label } from './ReelA';
import { World, WCam } from './world';
import { ease, lerp } from './kit';
const S = -.082; // улицы сетки повёрнуты на ~4.7°
type Shot = { id: string; d: number; n: string; cam: (t: number) => WCam; scene?: string };
const AW = -Math.PI / 2;
export const WSHOTS: Shot[] = [
  { id: 'south', d: 4, n: 'Байтурсынова, в гору к горам', cam: t => ({ x: -8.8, z: lerp(-26, -38, ease(t, 0, 4)), h: 1.65, yaw: Math.PI - .094 - .05, pitch: -.07, f: 1000 }) },
  { id: 'abay', d: 4, n: 'проспект Абая на запад', cam: t => ({ x: lerp(132, 110, ease(t, 0, 4)), z: 31, h: 1.65, yaw: -Math.PI / 2 - .077 - .1, pitch: -.03, f: 950 }) },
  { id: 'crane', d: 4, n: 'кран над перекрёстком', cam: t => ({ x: lerp(-4, -2, ease(t, 0, 4)), z: lerp(62, 48, ease(t, 0, 4)), h: lerp(40, 48, ease(t, 0, 4)), yaw: 2.75 + t * .025, pitch: .5, f: 900 }) },
  { id: 'east', d: 4, n: 'с крыши на восток: «Казахстан», Кок-Тобе', cam: t => ({ x: -20, z: lerp(30, 24, ease(t, 0, 4)), h: lerp(52, 58, ease(t, 0, 4)), yaw: 1.62, pitch: .05, f: 1900 }) },
  { id: 'palace', d: 4, n: 'Дворец спорта Балуана Шолака', cam: t => ({ x: lerp(-98, -104, ease(t, 0, 4)), z: -27, h: 1.65, yaw: Math.PI - .05, pitch: -.12, f: 650 }) },
  { id: 'arbat', scene: 'arbat', d: 4, n: 'Арбат: пешеходная Жибек Жолы', cam: t => ({ x: lerp(62, 48, ease(t, 0, 4)), z: lerp(1.2, -.1, ease(t, 0, 4)), h: 1.65, yaw: AW - .095, pitch: -.05, f: 900 }) },
  { id: 'cum', scene: 'arbat', d: 4, n: 'Арбат у ЦУМа', cam: t => ({ x: lerp(-172, -182, ease(t, 0, 4)), z: -28, h: 1.65, yaw: -.42, pitch: -.3, f: 640 }) },
  { id: 'arbup', scene: 'arbat', d: 4, n: 'Арбат сверху', cam: t => ({ x: lerp(60, 52, ease(t, 0, 4)), z: 4, h: lerp(34, 36, ease(t, 0, 4)), yaw: AW - .095, pitch: .42, f: 850 }) },
  { id: 'metro', d: 4, n: 'вход в метро «Байқоңыр»', cam: t => ({ x: lerp(-1, -2, ease(t, 0, 4)), z: lerp(-80, -83, ease(t, 0, 4)), h: 1.65, yaw: Math.PI + .45, pitch: -.04, f: 900 }) },
];
export const WT_FRAMES = WSHOTS.reduce((a, s) => a + s.d, 0) * 30;
const One: React.FC<{ s: Shot; i: number }> = ({ s, i }) => { const f = useCurrentFrame(); const t = f / 30;
  return (<AbsoluteFill><Grade t={t} id={'wg' + i}><World c={s.cam(t)} t={t} scene={s.scene ?? 'abay'} /></Grade><Label n={i + 1} txt={s.n} /></AbsoluteFill>); };
export const WorldTest: React.FC = () => { const { width } = useVideoConfig(); let a = 0;
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {WSHOTS.map((s, i) => { const from = a * 30; a += s.d; return <Sequence key={s.id} from={from} durationInFrames={s.d * 30}><One s={s} i={i} /></Sequence>; })}</div></AbsoluteFill>); };
