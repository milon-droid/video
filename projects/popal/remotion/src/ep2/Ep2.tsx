// «ПОПАЛ», серия 2 v4: планы по Sequence, поверх — табло, субтитры, зерно, звук. Монтаж как в Ep1 v20: вжух-склейки (WHIP), ступенчатые наезды (PUNCH).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { SHOTS, SHOT, CAPS, NAME, DUR, statsAt, HUD_FROM, HUD_HIDE, VO_AT, CAP_TOP } from './timeline.mjs';
import { PopalPreload } from '../chars/Cast2';
import * as A from './ShotsA';
import * as B from './ShotsB';
import * as C3 from './ShotsC';
import { Captions, Hud, Post, BottomShade } from '../ui/Ui';

const MAP: Record<string, React.FC<{ t: number; T: number }>> = {
  cold: C3.Cold, fork: C3.ForkSad, hook: A.Hook, net: A.Net, dex: C3.Dex, ping: C3.Ping, slimeP: C3.SlimeP, throw: A.Throw, land: A.Land, slap: A.Slap, stand: A.Stand,
  ears: A.Ears, earsYes: A.EarsYes, law: C3.Law, sisters: A.Sisters, drag: C3.Drag, camp: A.Camp, plan: B.Plan, oops: B.Oops, backs: B.Backs, fight: B.Fight,
  boss: B.Boss, rico: B.Rico, catch: C3.Catch, levelup: B.LevelUp, freed: C3.Freed, slimeQ: C3.SlimeQ, throne: B.ThroneEp2, campfire: B.Campfire2, trap: B.Trap,
  ask: B.Ask, split: C3.Split,
};
const NO_SHADE = ['dex', 'law', 'split'];
const WHIP: Record<string, number> = { cold: 1, fork: -1, slimeP: 1, law: 1, drag: 1, oops: -1, catch: 1, slimeQ: -1, trap: 1 }; /* план, ИЗ которого уходим вжухом; знак — направление */
const rel = (id: string, t: number) => +(t - (SHOT as any)[id].a).toFixed(2);
const PUNCH: Record<string, [number, number, number][]> = {
  hook: [[rel('hook', VO_AT('b1')), 1.14, 1000]],
  slap: [[rel('slap', VO_AT('e2')) + 1.4, 1.16, 900]],
  sisters: [[rel('sisters', VO_AT('h2')), 1.2, 1000], [rel('sisters', VO_AT('h3')), 1.3, 1050]],
  plan: [[rel('plan', VO_AT('j2')), 1.18, 1100], [rel('plan', VO_AT('j3')), 1.28, 1050]],
  backs: [[rel('backs', VO_AT('l2')), 1.15, 1100]],
  campfire: [[rel('campfire', VO_AT('s1')) + 1.8, 1.25, 1150]],
  freed: [[rel('freed', VO_AT('q2')), 1.12, 1000], [rel('freed', VO_AT('q3')), 1.0, 960]],
  throne: [[rel('throne', VO_AT('r2')) + 2.0, 1.18, 1050]],
};
const punchAt = (id: string, t: number) => { let z = 1, fy = 960; for (const [a, k, y] of PUNCH[id] || []) if (t >= a) { z = k; fy = y; } return { z, fy }; };
const ShotAt: React.FC<{ id: string; a: number; n: number; prev?: string }> = ({ id, a, n, prev }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const Comp = MAP[id];
  const outD = WHIP[id], inD = prev ? WHIP[prev] : undefined, Wn = 4;
  const ko = outD ? Math.max(0, (f - (n - Wn)) / Wn) : 0, ki = inD ? Math.max(0, 1 - f / Wn) : 0;
  const dx = ko > 0 ? -outD! * 620 * ko * ko : ki > 0 ? inD! * 620 * ki * ki : 0, bl = Math.max(ko, ki) * 26;
  const pz = punchAt(id, f / fps);
  return Comp ? <div style={{ position: 'absolute', inset: 0, transform: (dx ? `translateX(${dx}px) ` : '') + (pz.z !== 1 ? `scale(${pz.z})` : ''), transformOrigin: `540px ${pz.fy}px`, filter: bl ? `blur(${bl}px)` : undefined }}><Comp t={f / fps} T={a + f / fps} /></div> : null; };
const Overlay: React.FC<{ noCaps?: boolean }> = ({ noCaps }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps;
  const cur = (SHOTS as any[]).find(s => T >= s.a && T < s.b) || SHOTS[SHOTS.length - 1];
  const hud = T >= HUD_FROM && !(HUD_HIDE as number[][]).some(([a, b]) => T >= a && T < b);
  return (<AbsoluteFill>{!NO_SHADE.includes(cur.id) && <BottomShade />}{hud && <Hud t={T} st={statsAt(T)} t0={HUD_FROM} />}
    {!noCaps && <Captions t={T} caps={CAPS as any} names={NAME} top={CAP_TOP(cur.id)} />}<Post t={T} /></AbsoluteFill>); };
export const Ep2: React.FC<{ audio?: boolean; noCaps?: boolean }> = ({ audio = true, noCaps = false }) => { const { fps, width } = useVideoConfig();
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {(SHOTS as any[]).map((s, i) => { const n = Math.max(1, Math.round((s.b - s.a) * fps)); return <Sequence key={s.id} name={s.id} from={Math.round(s.a * fps)} durationInFrames={n}><ShotAt id={s.id} a={Math.round(s.a * fps) / fps} n={n} prev={(SHOTS as any[])[i - 1]?.id} /></Sequence>; })}
    <Overlay noCaps={noCaps} /><PopalPreload /></div>{audio && <Audio src={staticFile('ep2-mix.wav')} />}</AbsoluteFill>); };
export const EP2_FRAMES = Math.round(DUR * 30);
