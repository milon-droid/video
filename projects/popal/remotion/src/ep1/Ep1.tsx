// «ПОПАЛ», серия 1 v4: планы по Sequence, поверх — табло, субтитры, зерно, звук.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { SHOTS, SHOT, CAPS, NAME, DUR, statsAt, HUD_FROM, HUD_HIDE, VO_AT, WORD_AT, CAP_TOP } from './timeline.mjs';
import * as S from './Shots';
import * as S2 from './Shots2';
import * as S3 from './Shots3';
import { Captions, Hud, Post, BottomShade } from '../ui/Ui';
import { PopalPreload } from '../chars/Cast2';

const MAP: Record<string, React.FC<{ t: number; T: number }>> = {
  room: S2.Room, fridge: S2.FridgeShot, street: S2.StreetHit, freeze: S2.FreezeTitle, courier: S.Courier, visor: S.Visor, soul: S3.Soul, hall: S3.HallGold,
  window: S.WindowShot, catsAsk: S.CatsAsk, catsNo: S.CatsNo, system: S.SystemShot, lore2: S3.Lore2Simple, slot: S2.SlotShot, item: S2.Item, dodep: S2.Dodep, lumA: S2.LumA, dodep2: S2.Dodep2, lumZoom: S2.LumZoom, wait: S2.Wait, nah: S2.Nah,
  fall: S.Fall, splash: S.Splash, slime: S.SlimeShot, gooseUp: S2.GooseUp, chase: S.Chase, lore3: S2.Mob, corner: S.Corner, throw: S.Throw,
  levelup: S.LevelUp, groin: S.Groin, hellWide: S2.DemonLands, throne: S3.ThroneSeated, succ: S.SuccShot, eyes: S2.EyesBull, walk: S3.Walk, forkAsk: S3.ForkAsk, split: S3.Split, cta: S3.Cta,
};
const LORE = ['lore3'];
// v14: склейки «вжух» со смазом (урок КОРОВ: смаз + матчкаты понравились) — выход/вход 4 кадра, направление по стрелке
const WHIP: Record<string, number> = { fridge: 1, dodep: 1, dodep2: -1, nah: -1, gooseUp: 1, chase: -1, groin: 1, eyes: -1, walk: 1 }; /* id плана, ИЗ которого уходим вжухом; знак — направление */
/* v17 («есть моменты, где скучно — не ускорять, а монтажом»): в длинных статичных планах — ступенчатый наезд-склейка на смене реплики/акценте.
   [секунда от начала плана, масштаб, фокус y] — масштаб держится до следующей ступени */
const rel = (id: string, t: number) => +(t - (SHOT as any)[id].a).toFixed(2);
const PUNCH: Record<string, [number, number, number][]> = {
  soul: [[rel('soul', VO_AT('s1')), 1.18, 760]],
  hall: [[rel('hall', WORD_AT('e1', 7)), 1.16, 900]],
  slime: [[rel('slime', VO_AT('j2')), 1.18, 260]],
  groin: [[rel('groin', VO_AT('l3')), 1.18, 900]],
  fall: [[2.2, 1.15, 900]],
};
const punchAt = (id: string, t: number) => { let z = 1, fy = 960; for (const [a, k, y] of PUNCH[id] || []) if (t >= a) { z = k; fy = y; } return { z, fy }; };
const ShotAt: React.FC<{ id: string; a: number; n: number; next?: string; prev?: string }> = ({ id, a, n, prev }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const Comp = MAP[id];
  const outD = WHIP[id], inD = prev ? WHIP[prev] : undefined, W = 4;
  const ko = outD ? Math.max(0, (f - (n - W)) / W) : 0, ki = inD ? Math.max(0, 1 - f / W) : 0;
  const dx = ko > 0 ? -outD! * 620 * ko * ko : ki > 0 ? inD! * 620 * ki * ki : 0, bl = Math.max(ko, ki) * 26;
  const pz = punchAt(id, f / fps);
  return Comp ? <div style={{ position: 'absolute', inset: 0, transform: (dx ? `translateX(${dx}px) ` : '') + (pz.z !== 1 ? `scale(${pz.z})` : ''), transformOrigin: `540px ${pz.fy}px`, filter: bl ? `blur(${bl}px)` : undefined }}><Comp t={f / fps} T={a + f / fps} /></div> : null; };
const Overlay: React.FC<{ noCaps?: boolean }> = ({ noCaps }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps;
  const cur = (SHOTS as any[]).find(s => T >= s.a && T < s.b) || SHOTS[SHOTS.length - 1];
  const hud = T >= HUD_FROM && !(HUD_HIDE as number[][]).some(([a, b]) => T >= a && T < b);
  const lore = LORE.includes(cur.id);
  return (<AbsoluteFill>{!lore && <BottomShade />}{hud && <Hud t={T} st={statsAt(T)} t0={HUD_FROM} />}
    {!noCaps && <Captions t={T} caps={CAPS as any} names={NAME} top={CAP_TOP(cur.id)} />}<Post t={T} /></AbsoluteFill>); };
export const Ep1: React.FC<{ audio?: boolean; noCaps?: boolean }> = ({ audio = true, noCaps = false }) => { const { fps, width } = useVideoConfig();
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {(SHOTS as any[]).map((s, i) => { const n = Math.max(1, Math.round((s.b - s.a) * fps)); return <Sequence key={s.id} name={s.id} from={Math.round(s.a * fps)} durationInFrames={n}><ShotAt id={s.id} a={Math.round(s.a * fps) / fps} n={n} prev={(SHOTS as any[])[i - 1]?.id} /></Sequence>; })}
    <Overlay noCaps={noCaps} /><PopalPreload /></div>{audio && <Audio src={staticFile('ep1-mix.wav')} />}</AbsoluteFill>); };
export const EP1_FRAMES = Math.round(DUR * 30);
