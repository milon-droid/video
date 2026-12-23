// «Блэкаут» с.1 v6: планы по Sequence, поверх — HUD, улики, субтитры, зерно; звук — готовый микс (без озвучки).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts'; import { Ins, INS1 } from '../cut/plan';
import { SHOTS, SHOT, CAPS, DUR, clockAt, SPEED, TVON_LEAD, mouth } from './timeline.mjs';
LIP.fn = mouth; // V7f-2: липсинк по голосу
import { setKtv } from './sets';
import { LIP } from './rig';
import { OnBoard, CT } from './CtaVariants';
import * as A from './ShotsA';
import * as B from './ShotsB';
import * as C from './ShotsC';
import { Cook } from './cook';
import { Captions, Hud, Post, BottomShade, Clues } from './ui';

const MAP: Record<string, React.FC<any>> = {
  cook: Cook, dosh: A.DoshShot, hook: A.Hook, title: A.Title, facade: A.FacadeShot, kitchen: A.KitchenShot, bekaAt: A.BekaAtShot, watch: A.WatchShot, alik: A.AlikShot, grandpa: A.GrandpaShot, iron: A.IronShot, chat: A.ChatShot, burn: A.BurnShot,
  ...B.MAP_B, ...C.MAP_C,
  // V7f-2: CTA — доска дела поверх двери (выбор пользователя): «КТО-ТО СТУЧИТ» без ухода в темноту, дальше бирки и переписка на двери
  end: (p: any) => <C.End {...p} ctaMode />, cta: (p: any) => <OnBoard t={p.t + CT} />,
};
const NO_HUD = ['cook', 'hook', 'title', 'black', 'end', 'cta', 'trio', 'split']; // V5: в сплит-экране HUD убран
// v10: на экранах телефона свой статус-бар — общий HUD не дублируем (отзыв ТЗ: «убрать конкуренцию HUD и строки статуса»)
const PHONE = ['chat', 'feed', 'confess', 'dchat'];
// v14: «монтаж, камера»: напряжённые планы — медленный наезд + дыхание камеры; на склейках в тревоге — резкий «вжик» (свип со смазом)
const TENSE = new Set(['ripple', 'under', 'jet', 'shake', 'window', 'feed', 'split', 'news', 'map', 'line', 'paper', 'final', 'off', 'go', 'confess', 'how', 'door', 'peep']);
const WHIP: Record<string, number> = { under: 1, shake: -1, window: 1, mama: -1, line: 1, paper: -1, go: 1, how: -1, door: 1 };
const CamFx: React.FC<{ id: string; t: number; dur: number; children: React.ReactNode }> = ({ id, t, dur, children }) => {
  if (!TENSE.has(id)) return <>{children}</>; const p = Math.min(1, t / Math.max(.5, dur)); const z = 1 + .045 * p * p * (3 - 2 * p);
  const bx = Math.sin(t * 1.3) * 5 + Math.sin(t * 3.1 + 1) * 2, by = Math.sin(t * 1.1 + 2) * 4; const w = WHIP[id]; const wk = w ? Math.max(0, 1 - t / .2) : 0;
  return <AbsoluteFill style={{ transform: `translate(${bx + w * wk * wk * 380}px,${by}px) scale(${z})`, filter: wk > .05 ? `blur(${(wk * 14).toFixed(1)}px)` : undefined }}>{children}</AbsoluteFill>; };
const ShotAt: React.FC<{ id: string; a: number; dur: number }> = ({ id, a, dur }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const Comp = MAP[id]; const sp = (SPEED as any)[id] || 1; LIP.T = a + f / fps; setKtv(a + f / fps < SHOT.tvOn.a + 1.65 + TVON_LEAD /* V7f: «че тут телик выключен?» — шоу идёт до щелчка пульта */ ? a + f / fps : null);
  return Comp ? <CamFx id={id} t={f / fps} dur={dur}><Comp t={f / fps * sp} T={a + f / fps} dur={dur * sp} /></CamFx> : <AbsoluteFill style={{ background: '#222', color: '#fff', fontSize: 80, alignItems: 'center', justifyContent: 'center', display: 'flex' }}>{id}</AbsoluteFill>; };
const Overlay: React.FC<{ clean?: boolean }> = ({ clean }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps;
  const cur = (SHOTS as any[]).find(s => T >= s.a && T < s.b) || SHOTS[SHOTS.length - 1]; const ck = clockAt(T);
  const hud = !NO_HUD.includes(cur.id) && !PHONE.includes(cur.id) && ck.clock;
  return (<AbsoluteFill>{!['title', 'end', 'cta', 'black', ...PHONE].includes(cur.id) && <BottomShade />}{hud && <Hud t={T} clock={ck.clock} net={ck.net} flash={ck.flash} />}
    {!clean && <><Clues t={T} showCount={!NO_HUD.includes(cur.id) && !PHONE.includes(cur.id)} />
    <Captions t={T} caps={CAPS as any} top={['chat', 'feed', 'confess', 'dchat'].includes(cur.id) ? 1700 : cur.id === 'trio' ? 1240 : cur.id === 'split' ? 1130 : 1330} topBy={cur.id === 'trio' ? { dias: 580, nar: 1185, beka: 1830 } : undefined} small={cur.id === 'trio'} /><Post t={T} /></>}</AbsoluteFill>); };
export const S1: React.FC<{ audio?: boolean; clean?: boolean; ins?: React.ReactNode }> = ({ audio = true, clean, ins }) => { const { fps, width } = useVideoConfig();
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {(SHOTS as any[]).map(s => <Sequence key={s.id} name={s.id} from={Math.round(s.a * fps)} durationInFrames={Math.max(1, Math.round((s.b - s.a) * fps))}><ShotAt id={s.id} a={Math.round(s.a * fps) / fps} dur={s.b - s.a} /></Sequence>)}
    <Ins L={INS1} />{ins}<Overlay clean={clean} /></div>{audio && <Audio src={staticFile('s1-mix.wav')} />}</AbsoluteFill>); };
export const S1_FRAMES = Math.round(DUR * 30);
