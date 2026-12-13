// «Блэкаут» · филлер «Одна галочка» (Диас и Аружан). Сценарий — projects/blackout/f-dias.md, таймлайн — ./timeline.mjs.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { SHOTS, CAPS, DUR, talking, ECHO, TRANS } from './timeline.mjs';
import { EchoFaces } from './fx';
import { RigDefs, LIP } from '../s1/rig';
import { Captions, BottomShade, Post } from '../s1/ui';
import { MAP as MAP0 } from './shots';
import { MAP6 } from './shots6';
const MAP = { ...MAP0, ...MAP6 };

// эхо смеха: сила 0…1 по ECHO (план, сдвиг, длина)
const echoK = (id: string, t: number) => { const e = (ECHO as any[]).find(q => q[0] === id); if (!e) return 0; const [, o, d] = e; const k = Math.min(1, Math.max(0, (t - o) / .25), Math.max(0, (o + d - t) / .35)); return Math.max(0, k); };
const ShotAt: React.FC<{ id: string; a: number; dur: number }> = ({ id, a, dur }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const C = MAP[id]; LIP.T = a + f / fps; const t = f / fps; const ek = echoK(id, t);
  const sh = ek ? Math.sin(t * 60) * 6 * ek : 0;
  return C ? <AbsoluteFill><AbsoluteFill style={{ filter: ek ? `grayscale(${ek}) contrast(${1 + ek * .2})` : undefined, transform: `translate(${sh}px,0) scale(${1 + ek * .03})` }}><C t={t} T={a + t} dur={dur} /></AbsoluteFill><Post t={t} vig={.6} grain={.06} /><EchoFaces t={t} k={ek} /></AbsoluteFill> : <AbsoluteFill style={{ background: '#222', color: '#888', fontSize: 60, alignItems: 'center', justifyContent: 'center', fontFamily: 'Int' }}>{id}</AbsoluteFill>; };
// субтитр не закрывает экран телефона: на чатах — сверху (cap-cover)
const Overlay: React.FC = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps; const cur = (SHOTS as any[]).find(s => T >= s.a && T < s.b);
  const onChat = cur && (cur.id === 'dchat' || (cur.id === 'dhook' && T - cur.a < 1.5));
  return (<AbsoluteFill>{!onChat && <BottomShade />}<Captions t={T} caps={CAPS as any} top={onChat ? 250 : 1360} /></AbsoluteFill>); };
export const FD: React.FC = () => { const { width } = useVideoConfig(); LIP.fn = () => null;
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {(SHOTS as any[]).map(s => <Sequence key={s.id} name={s.id} from={Math.round(s.a * 30)} durationInFrames={Math.max(1, Math.round((s.b - s.a) * 30))}><ShotAt id={s.id} a={Math.round(s.a * 30) / 30} dur={s.b - s.a} /></Sequence>)}
    {(TRANS as any[]).map(([id, kind, d]) => { const i = (SHOTS as any[]).findIndex(s => s.id === id); if (i < 1) return null; const p = (SHOTS as any[])[i - 1], s = (SHOTS as any[])[i];
      const from = Math.round(s.a * 30), n = Math.round(d * 30);
      return <Sequence key={'tr' + id} from={from - (kind === 'x' ? 0 : Math.round(n / 2))} durationInFrames={n}><Trans kind={kind} n={n} prev={p} /></Sequence>; })}
    <Overlay /></div></AbsoluteFill>); };
// переход: x — прошлый план поверх нового, гаснет; w/b — вспышка/затемнение по горбу
const Trans: React.FC<{ kind: string; n: number; prev: any }> = ({ kind, n, prev }) => { const f = useCurrentFrame(); const k = f / n;
  if (kind === 'x') { const a = Math.round(prev.a * 30) / 30, dur = prev.b - prev.a; return <AbsoluteFill style={{ opacity: 1 - k }}><Sequence from={-Math.round(dur * 30)}><ShotAt id={prev.id} a={a} dur={dur} /></Sequence></AbsoluteFill>; }
  const o = Math.sin(Math.PI * Math.min(1, k)); return <AbsoluteFill style={{ background: kind === 'w' ? '#FFF6E4' : '#000', opacity: o * (kind === 'w' ? .9 : 1) }} />; };
export const FD_FRAMES = Math.round(DUR * 30);
export { RigDefs };
