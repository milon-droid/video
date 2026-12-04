// «Блэкаут» с.1 v6: планы по Sequence, поверх — HUD, улики, субтитры, зерно; звук — готовый микс (без озвучки).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { SHOTS, CAPS, DUR, clockAt } from './timeline.mjs';
import * as A from './ShotsA';
import * as B from './ShotsB';
import * as C from './ShotsC';
import { Captions, Hud, Post, BottomShade, Clues } from './ui';

const MAP: Record<string, React.FC<any>> = {
  hook: A.Hook, title: A.Title, facade: A.FacadeShot, kitchen: A.KitchenShot, watch: A.WatchShot, alik: A.AlikShot, grandpa: A.GrandpaShot, iron: A.IronShot, chat: A.ChatShot, burn: A.BurnShot,
  ...B.MAP_B, ...C.MAP_C,
};
const NO_HUD = ['hook', 'title', 'black', 'end', 'cta'];
// v10: на экранах телефона свой статус-бар — общий HUD не дублируем (отзыв ТЗ: «убрать конкуренцию HUD и строки статуса»)
const PHONE = ['chat', 'feed', 'confess', 'dchat'];
const ShotAt: React.FC<{ id: string; a: number; dur: number }> = ({ id, a, dur }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const Comp = MAP[id];
  return Comp ? <Comp t={f / fps} T={a + f / fps} dur={dur} /> : <AbsoluteFill style={{ background: '#222', color: '#fff', fontSize: 80, alignItems: 'center', justifyContent: 'center', display: 'flex' }}>{id}</AbsoluteFill>; };
const Overlay: React.FC = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps;
  const cur = (SHOTS as any[]).find(s => T >= s.a && T < s.b) || SHOTS[SHOTS.length - 1]; const ck = clockAt(T);
  const hud = !NO_HUD.includes(cur.id) && !PHONE.includes(cur.id) && ck.clock;
  return (<AbsoluteFill>{!['title', 'end', 'cta', 'black', ...PHONE].includes(cur.id) && <BottomShade />}{hud && <Hud t={T} clock={ck.clock} net={ck.net} flash={ck.flash} />}
    <Clues t={T} showCount={!NO_HUD.includes(cur.id) && !PHONE.includes(cur.id)} />
    <Captions t={T} caps={CAPS as any} top={['chat', 'feed', 'dchat', 'confess'].includes(cur.id) ? 1700 : 1330} /><Post t={T} /></AbsoluteFill>); };
export const S1: React.FC<{ audio?: boolean }> = ({ audio = true }) => { const { fps, width } = useVideoConfig();
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {(SHOTS as any[]).map(s => <Sequence key={s.id} name={s.id} from={Math.round(s.a * fps)} durationInFrames={Math.max(1, Math.round((s.b - s.a) * fps))}><ShotAt id={s.id} a={Math.round(s.a * fps) / fps} dur={s.b - s.a} /></Sequence>)}
    <Overlay /></div>{audio && <Audio src={staticFile('s1-mix.wav')} />}</AbsoluteFill>); };
export const S1_FRAMES = Math.round(DUR * 30);
