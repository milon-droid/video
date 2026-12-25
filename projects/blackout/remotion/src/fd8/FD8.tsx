// филлер «Одна галочка» v8: сборка планов, переходы, эхо смеха, субтитры
import React from 'react';
import { AbsoluteFill, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { SHOTS, CAPS, DUR, ECHO, TRANS } from './timeline.mjs';
import { MAP, EXTRA } from './shots';
import { EchoFaces } from '../fd/fx';
import { LIP } from '../s1/rig';
import { Captions, Post } from '../s1/ui';
const S = SHOTS as any[];
const echoK = (id: string, t: number) => { const e = (ECHO as any[]).find(q => q[0] === id); if (!e) return 0; const [, o, d] = e; return Math.max(0, Math.min(1, Math.max(0, (t - o) / .25), Math.max(0, (o + d - t) / .35))); };
const Body: React.FC<{ s: any; t: number }> = ({ s, t }) => { const C = MAP[s.id], ek = echoK(s.id, t); LIP.T = s.a + t;
  return <AbsoluteFill><AbsoluteFill style={{ filter: ek ? `saturate(${1 - ek * .555}) contrast(${1 + ek * .15})` : undefined, transform: ek ? `translate(${Math.sin(t * 60) * 5 * ek}px,0) scale(${1 + ek * .02})` : undefined }}><C t={t} T={s.a + t} dur={s.b - s.a} /></AbsoluteFill><EchoFaces t={t} k={ek * .8} /></AbsoluteFill>; };
const One: React.FC<{ s: any; prev: any; tr: any }> = ({ s, prev, tr }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const t = f / fps; const k = tr ? Math.min(1, t / tr[2]) : 1; const e = k * k * (3 - 2 * k);
  if (tr?.[1] === 'b') { const next = Math.max(0, k * 2 - 1); return <AbsoluteFill style={{ background: '#000' }}>{k < .5 && prev ? <><Body s={prev} t={prev.b - prev.a + t} /><AbsoluteFill style={{ background: '#030409', opacity: Math.min(1, k * 2.2) }} /></> : <><Body s={s} t={t} /><AbsoluteFill style={{ background: '#030409', opacity: 1 - next }} /></>}</AbsoluteFill>; }
  return <AbsoluteFill><Body s={s} t={t} />{k < 1 && tr[1] === 'x' && prev && <AbsoluteFill style={{ opacity: 1 - e }}><Body s={prev} t={prev.b - prev.a + t} /></AbsoluteFill>}{k < 1 && tr[1] === 'w' && <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #fff3d2, #ffd890)', opacity: (1 - e) * .95 }} />}</AbsoluteFill>; };
/** ширина плашек меряется по шрифту: пока он не загружен, текст вылезает за пузырь чата — ждём загрузки ДО первого кадра */
let READY = false; const useFonts = () => { const [ok, set] = React.useState(READY); const [h] = React.useState(() => READY ? null : delayRender('fonts'));
  React.useEffect(() => { if (h === null) return; Promise.all([...(document as any).fonts].map((q: FontFace) => q.load().catch(() => null))).then(() => { READY = true; set(true); continueRender(h); }); }, [h]); return ok; };
const Wrap: React.FC<{ children: React.ReactNode }> = ({ children }) => { const { width } = useVideoConfig(); const ok = useFonts(); LIP.fn = () => null; return <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>{ok && children}</div></AbsoluteFill>; };
const CHATS = ['h1', 'p2', 'i1', 'i3', 'l2'];
const Subs: React.FC = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps; const c = S.find(s => T >= s.a && T < s.b); const chat = c && CHATS.includes(c.id); const sh = Math.max(0, ...(CAPS as any[]).map(q => Math.min(1, (T - q.a + .25) / .25, (q.b + .3 - T) / .3))); return <>{!chat && sh > 0 && <AbsoluteFill style={{ opacity: sh, background: 'linear-gradient(to bottom, rgba(4,5,12,0) 58%, rgba(4,5,12,.62) 74%, rgba(4,5,12,.5) 100%)' }} />}<Captions t={T} caps={CAPS as any} top={1430} /></>; };
const Grain: React.FC = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(); return <Post t={f / fps} vig={.25} grain={.045} />; };
export const FD8: React.FC<{ clean?: boolean }> = ({ clean }) => <Wrap>{S.map((s, i) => <Sequence key={s.id} name={s.id} from={Math.round(s.a * 30)} durationInFrames={Math.round((s.b - s.a) * 30)}><One s={s} prev={S[i - 1]} tr={(TRANS as any[]).find(q => q[0] === s.id)} /></Sequence>)}<Grain />{!clean && <Subs />}</Wrap>;
export const Ex: React.FC<{ id: string }> = ({ id }) => { const f = useCurrentFrame(); const C = EXTRA[id]; return <Wrap><C t={1 + f / 30} T={0} dur={3} /><Grain /></Wrap>; };
export const FD8_FRAMES = Math.round((DUR as number) * 30);
