// «Блэкаут» с.3 «Темнота внутри»: планы по Sequence, поверх — часы, субтитры, зерно
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { SHOTS, CAPS, DUR, clockAt, mouth } from './timeline.mjs';
import { LIP } from '../s1/rig';
import { Captions, Hud, Post, BottomShade } from '../s1/ui';
import { AV } from '../s2/flat/ulica';
import { Title } from "../s1/ShotsA";
import * as A from './shotsA';
import * as B from './shotsB';
import * as C from './shotsC';
AV.on = true;
const MAP: Record<string, React.FC<any>> = { glare: A.Glare, wheel: A.Wheel, dodge: A.Dodge, tree: A.Tree, title: (p: any) => <Title {...p} ser="СЕРИЯ 3" name="ТЕМНОТА ВНУТРИ" />, ground: A.Ground, chain: A.Chain, whistle: A.Whistle, jetfall: A.JetFall, flash: A.Flash, count: A.Count, wave: A.Wave, fire: A.Fire,
  phones: B.Phones, watch: B.Watch3, aru: B.Aru, torun: B.ToRun, cafe: B.Cafe, empty: B.Empty, girl: B.Girl, alikj: B.AlikJ, bekaq: B.BekaQ, bekago: B.BekaGo,
  pocket: C.Pocket, alley: C.Alley, fight: C.Fight, gold: C.Gold, truth: C.Truth, flee: C.Flee, left: C.Left, part: C.Part, aerial: C.Aerial, osk: C.Osk, cta: C.Cta };
const CLEAN = ['title', 'cta', 'glare', 'osk'];
const ShotAt: React.FC<{ id: string; a: number; dur: number }> = ({ id, a, dur }) => { const t = useCurrentFrame() / useVideoConfig().fps; const Cm = MAP[id]; LIP.T = a + t; return Cm ? <Cm t={t} T={a + t} dur={dur} /> : <AbsoluteFill style={{ background: '#222', color: '#fff', fontSize: 80, alignItems: 'center', justifyContent: 'center', display: 'flex' }}>{id}</AbsoluteFill>; };
/** часы серии умирают вместе с часами героев: плашка мигает, рассыпается и до конца серии её нет */
export const HUD_DIE = 1.9;
const Overlay: React.FC = () => { const T = useCurrentFrame() / useVideoConfig().fps, cur = (SHOTS as any[]).find(s => T >= s.a && T < s.b) || SHOTS[SHOTS.length - 1], lt = T - cur.a, ck: any = clockAt(T); const die = cur.id === 'watch' ? lt - HUD_DIE : -1; const vis = ck.clock && !CLEAN.includes(cur.id) && die < .7; const bl = die > 0 && Math.sin(die * 60) > -.2 - die;
  return <AbsoluteFill>{!CLEAN.includes(cur.id) && <BottomShade />}{vis && !(die > 0 && bl) && <AbsoluteFill style={die > 0 ? { transform: `translateX(${Math.sin(die * 90) * 14}px)`, filter: 'grayscale(1) brightness(.7)' } : undefined}><Hud t={T} clock={ck.clock} net={0} flash={false} /></AbsoluteFill>}<Captions t={T} caps={CAPS as any} top={cur.info?.capTop ?? 1330} /><Post t={T} /></AbsoluteFill>; };
export const S3: React.FC<{ audio?: boolean }> = ({ audio = true }) => { const { fps, width } = useVideoConfig(); LIP.fn = mouth as any; return <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
  {(SHOTS as any[]).map(s => { const a = Math.round(s.a * fps), b = Math.round(s.b * fps); return <Sequence key={s.id} name={s.id} from={a} durationInFrames={Math.max(1, b - a)}><ShotAt id={s.id} a={a / fps} dur={(b - a) / fps} /></Sequence>; })}<Overlay /></div>{audio && <Audio src={staticFile('s3-mix.wav')} />}</AbsoluteFill>; };
export const S3_FRAMES = Math.round(DUR * 30);
