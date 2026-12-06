// «Блэкаут» с.2 — ПОДБОРКА РАКУРСОВ на согласование (2026-12-06): не основной ролик, без голоса. Каждый кадр подписан номером.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { Grade, Label, StairsTop, SidewalkLow, Crane } from './ReelA';
import { Market, Crack, Arbat, ZebraLow, Tele } from './ReelB';
import { Cab } from './ShotsB2';
import { Close } from './ShotsA2';
import { ease } from './kit';
const ReactShot: React.FC<{ t: number }> = ({ t }) => { const w = ease(t, .4, 2.6); return (<AbsoluteFill>
  <Close t={t} T={0} who="dias" expr="shock" look={[.35, 0]} s={2.0} bg={[1500, 900]} outfit="jacket" key2="rr" out push={.18} />
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 75% 45%, rgba(255,250,235,${.15 + w * .85}) 0%, rgba(255,244,208,${w * .6}) 40%, rgba(0,0,0,0) 75%)`, mixBlendMode: 'screen' }} /></AbsoluteFill>); };
// кабина самосвала (план из серии) + паутина трещины на лобовом: он уже сбил людей на соседнем переходе
const CabCrack: React.FC<{ t: number }> = ({ t }) => (<AbsoluteFill><Cab t={t} T={0} dur={3} />
  {t < 2 && <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><g stroke="#f2f8ff" strokeOpacity={.8} fill="none" strokeWidth={2.2}>
    {Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2 + Math.sin(i * 7.3) * .3, L = 140 + Math.abs(Math.sin(i * 3.1)) * 420; return <path key={i} d={`M790,520 L${790 + Math.cos(a) * L * .5 + Math.sin(i) * 8},${520 + Math.sin(a) * L * .5} L${790 + Math.cos(a + .08) * L},${520 + Math.sin(a + .08) * L}`} />; })}
    {[50, 110, 190].map(r => <circle key={r} cx={790} cy={520} r={r} strokeWidth={1.2} strokeDasharray="30 14" />)}<circle cx={790} cy={520} r={22} fill="#f2f8ff" fillOpacity={.35} /></g></svg>}</AbsoluteFill>);
type S = { id: string; d: number; n: string; C: React.FC<{ t: number }>; raw?: boolean };
export const REEL: S[] = [
  { id: 'stairsTop', d: 4.2, n: 'лестница сверху, колодец', C: StairsTop },
  { id: 'sidewalk', d: 3.6, n: 'тротуар у асфальта', C: SidewalkLow },
  { id: 'crane', d: 4.0, n: 'кран над проспектом', C: Crane },
  { id: 'market', d: 4.4, n: 'грабят супермаркет', C: Market },
  { id: 'crack', d: 2.0, n: 'урна в стекло', C: Crack },
  { id: 'arbat', d: 3.4, n: 'указатель «Арбат»', C: Arbat },
  { id: 'zebra', d: 3.6, n: 'на «зебре», низко', C: ZebraLow },
  { id: 'tele', d: 3.6, n: 'телевик: соседний переход', C: Tele },
  { id: 'driver', d: 3.0, n: 'водитель самосвала', C: CabCrack, raw: true },
  { id: 'react', d: 2.8, n: 'фары в лицо', C: ReactShot, raw: true },
];
const One: React.FC<{ s: S; i: number }> = ({ s, i }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const t = f / fps; const C = s.C;
  return (<AbsoluteFill>{s.raw ? <C t={t} /> : <Grade t={t} id={'rg' + i} bloom={s.id === 'crack' ? .4 : 1}><C t={t} /></Grade>}<Label n={i + 1} txt={s.n} /></AbsoluteFill>); };
export const REEL_FRAMES = Math.round(REEL.reduce((a, s) => a + s.d, 0) * 30);
export const Reel: React.FC = () => { const { width } = useVideoConfig(); let a = 0;
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {REEL.map((s, i) => { const from = Math.round(a * 30); a += s.d; return <Sequence key={s.id} name={s.id} from={from} durationInFrames={Math.round(s.d * 30)}><One s={s} i={i} /></Sequence>; })}</div></AbsoluteFill>); };
