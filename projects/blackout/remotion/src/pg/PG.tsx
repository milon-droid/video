// прогрев: сборка ролика по ключу — планы, переходы, субтитры, зерно
import React from 'react';
import { AbsoluteFill, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { build } from './films.mjs';
import { LIP } from '../s1/rig';
import { Captions, Post } from '../s1/ui';
import { SM } from './kit';
import { ent } from './ent'; import { blk } from './blk'; import { noch } from './noch'; import { diy } from './diy'; import { show } from './show'; import { prod } from './prod'; import { kino } from './kino';
const MAPS: Record<string, SM> = { ent, blk, noch, diy, show, prod, kino };
const C: Record<string, any> = {}; export const film = (k: string) => C[k] ??= build(k);
/** планы, где субтитр живёт выше/ниже обычного: [ролик/план]: top */
const TOPS: Record<string, number> = {};
const Body: React.FC<{ f: string; s: any; t: number }> = ({ f, s, t }) => { const F = film(f), T = s.a + t; LIP.T = T; const S = MAPS[f][s.id]; if (!S) return <AbsoluteFill style={{ background: '#402' }} />;
  return <AbsoluteFill><S t={t} T={T} dur={s.b - s.a} q={(id, fr = 0) => T - (F.V[id].t + F.V[id].d * fr)} say={w => F.VO.some((v: any) => v.who === w && T >= v.t + .04 && T < v.t + v.d - .08)} /></AbsoluteFill>; };
const One: React.FC<{ f: string; s: any; prev: any; tr?: string }> = ({ f, s, prev, tr }) => { const fr = useCurrentFrame(), { fps } = useVideoConfig(), t = fr / fps, L = tr === 'b' ? .5 : .4; const k = tr ? Math.min(1, t / L) : 1, e = k * k * (3 - 2 * k);
  if (tr === 'b' && k < 1) return <AbsoluteFill style={{ background: '#000' }}>{k < .5 && prev ? <><Body f={f} s={prev} t={prev.b - prev.a + t} /><AbsoluteFill style={{ background: '#030409', opacity: Math.min(1, k * 2.2) }} /></> : <><Body f={f} s={s} t={t} /><AbsoluteFill style={{ background: '#030409', opacity: 1 - Math.max(0, k * 2 - 1) }} /></>}</AbsoluteFill>;
  return <AbsoluteFill><Body f={f} s={s} t={t} />{k < 1 && prev && <AbsoluteFill style={{ opacity: 1 - e }}><Body f={f} s={prev} t={prev.b - prev.a + t} /></AbsoluteFill>}</AbsoluteFill>; };
/** ширина плашек меряется по шрифту — ждём загрузки ДО первого кадра */
let READY = false; const useFonts = () => { const [ok, set] = React.useState(READY); const [h] = React.useState(() => READY ? null : delayRender('fonts'));
  React.useEffect(() => { if (h === null) return; Promise.all([...(document as any).fonts].map((q: FontFace) => q.load().catch(() => null))).then(() => { READY = true; set(true); continueRender(h); }); }, [h]); return ok; };
export const PG: React.FC<{ f: string; clean?: boolean }> = ({ f, clean }) => { const { width, fps } = useVideoConfig(), fr = useCurrentFrame(), T = fr / fps, ok = useFonts(), F = film(f); LIP.fn = () => null;
  const cur = F.SHOTS.find((s: any) => T >= s.a && T < s.b); const top = TOPS[f + '/' + cur?.id] ?? 1450; const sh = Math.max(0, ...F.CAPS.map((q: any) => Math.min(1, (T - q.a + .25) / .25, (q.b + .3 - T) / .3)));
  return <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>{ok && <>
    {F.SHOTS.map((s: any, i: number) => <Sequence key={s.id} name={s.id} from={Math.round(s.a * 30)} durationInFrames={Math.round((s.b - s.a) * 30)}><One f={f} s={s} prev={F.SHOTS[i - 1]} tr={F.TRANS[s.id]} /></Sequence>)}
    <Post t={T} vig={.2} grain={.04} />{!clean && <>{sh > 0 && <AbsoluteFill style={{ opacity: sh, background: 'linear-gradient(to bottom, rgba(4,5,12,0) 60%, rgba(4,5,12,.6) 76%, rgba(4,5,12,.5) 100%)' }} />}<Captions t={T} caps={F.CAPS as any} top={top} /></>}</>}</div></AbsoluteFill>; };
