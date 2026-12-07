// «Блэкаут» с.2 «Хаос на улицах»: планы по Sequence, поверх — HUD, субтитры, зерно (как S1); звук — готовый микс s2-mix.wav
import { MODE } from './plates';
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { SHOTS, CAPS, DUR, clockAt, mouth } from './timeline.mjs';
import { LIP } from '../s1/rig';
import { Captions, Hud, Post, BottomShade } from '../s1/ui';
import * as A from './ShotsA2';
import * as B from './ShotsB2';
import * as C from './ShotsC2';
const MAP: Record<string, React.FC<any>> = {
  hook: A.Hook2, title: A.Title2, tag: A.Tag, gulp: A.Gulp, metro: A.Metro, tunnel: A.Tunnel, escal: A.Escal, alikK: A.AlikK, sad: A.Sad, phone: A.PhoneShot, decide: A.Decide, watch: A.Watch2,
  stairs: B.Stairs, yard: B.Yard, jet: B.Jet2, avenue: B.Avenue, cross: B.Cross, taxi: B.Taxi, bwatch: B.BWatch, turn: B.Turn,
  map1: (p: any) => <C.MapS {...p} id="map1" />, map2: (p: any) => <C.MapS {...p} id="map2" />, map3: (p: any) => <C.MapS {...p} id="map3" />,
  ff: C.FF, dcall: C.DCall, worry: C.Worry, cars: C.Cars, rob: C.Rob, babu: C.Babu, run: C.Run, truck: C.TruckCut, cab: B.Cab, freeze: B.Freeze, white: B.White, end: B.End2, cta: B.Cta2,
};
const NO_HUD = ['title', 'white', 'end', 'cta', 'phone'];
const ShotAt: React.FC<{ id: string; a: number; dur: number }> = ({ id, a, dur }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const Comp = MAP[id]; LIP.T = a + f / fps;
  return Comp ? <Comp t={f / fps} T={a + f / fps} dur={dur} /> : <AbsoluteFill style={{ background: '#222', color: '#fff', fontSize: 80, alignItems: 'center', justifyContent: 'center', display: 'flex' }}>{id}</AbsoluteFill>; };
const Overlay: React.FC = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps;
  const cur = (SHOTS as any[]).find(s => T >= s.a && T < s.b) || SHOTS[SHOTS.length - 1]; const ck = clockAt(T); const hud = !NO_HUD.includes(cur.id) && ck.clock;
  return (<AbsoluteFill>{!['title', 'end', 'cta', 'white', 'phone'].includes(cur.id) && <BottomShade />}{hud && <Hud t={T} clock={ck.clock} net={ck.net} flash={false} />}{cur.info?.street && <C.StreetSign k={cur.info.street} t={T - cur.a} />}
    <Captions t={T} caps={CAPS as any} top={cur.info?.capTop ?? (cur.id === 'phone' ? 1700 : 1330)} /><Post t={T} /></AbsoluteFill>); };
export const S2: React.FC<{ audio?: boolean; look?: '3d' | '25' }> = ({ audio = true, look = '3d' }) => { const { fps, width } = useVideoConfig(); LIP.fn = mouth; MODE.v = look;
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {(SHOTS as any[]).map(s => <Sequence key={s.id} name={s.id} from={Math.round(s.a * fps)} durationInFrames={Math.max(1, Math.round((s.b - s.a) * fps))}><ShotAt id={s.id} a={Math.round(s.a * fps) / fps} dur={s.b - s.a} /></Sequence>)}
    <Overlay /></div>{audio && <Audio src={staticFile('s2-mix.wav')} />}</AbsoluteFill>); };
export const S2_FRAMES = Math.round(DUR * 30);
