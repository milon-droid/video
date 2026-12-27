// прогрев: сборка ролика по ключу — планы, переходы, субтитры, зерно
import React from 'react';
import { AbsoluteFill, Sequence, continueRender, delayRender, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { build } from './films.mjs';
import { LIP } from '../s1/rig';
import { Post, WHO_COL } from '../s1/ui';
import { RS } from '../fd8/scene';
import { SM } from './kit';
import { ent } from './ent'; import { blk } from './blk'; import { noch } from './noch'; import { diy } from './diy'; import { show } from './show'; import { prod } from './prod'; import { kino } from './kino';
const MAPS: Record<string, SM> = { ent, blk, noch, diy, show, prod, kino };
const C: Record<string, any> = {}; export const film = (k: string) => C[k] ??= build(k);
/** рисованное небо под кадром и передний план над ним (public/pg3) */
Object.assign(RS.nebo, { bl_3: ['n_zvezdy', -200], bl_3t: ['n_zvezdy', -200], bl_rim: ['n_noch', -100], bl_rimt: ['n_zvezdy', -100], bl_sub: ['n_trop'], bl_tree: ['n_groza'], dd_mor: ['n_noch2'], en_box: ['n_den'], en_road: ['n_den', -300], en_step: ['n_den', -150], na_dost: ['n_dost'], na_kb: ['n_noch2'], na_arb: ['n_noch'], na_pan: ['n_noch'], pr_pa: ['n_den'], pr_ta: ['n_zakat', -200], vs_bus: ['n_noch2'] });
Object.assign(RS.pered, { bl_sub: ['p_palma', 1.6, 2], bl_tree: ['p_el', 1.5, 3], na_dost: ['p_vetki', 1.5, 2], na_kb: ['p_vetka', 1.5, 2.5], na_pan: ['p_trava', 1.6, 3], na_ost: ['p_vetka', 1.5, 2.5], en_h: ['p_kniga', 1.5, 1], vs_b: ['p_shtora', 1.3, 2], bl_rim: ['p_provoda', 1.3, 1] });
/** субтитры как в «Кто выключил страну?»: крупные, жирная обводка, слово под голосом — цветом героя */
const Subs: React.FC<{ t: number; caps: any[]; top: number }> = ({ t, caps, top }) => { const p = caps.find(q => t >= q.a && t < q.b); if (!p) return null; const k = Math.min(1, (t - p.a + .02) / .14), col = WHO_COL[p.who] || '#ffd27a'; const n = p.words.reduce((a: number, w: any) => a + (w.w ?? w.text ?? '').length + 1, 0);
  return <div data-box="cap" style={{ position: 'absolute', left: 60, width: 960, top, transform: `translate(0,-50%) scale(${.9 + .1 * k})`, opacity: k, textAlign: 'center', textWrap: 'balance' as any, fontFamily: 'Rub', fontWeight: 900, fontSize: n > 34 ? 66 : 76, lineHeight: 1.08, color: '#fff', WebkitTextStroke: '15px #0c0814', paintOrder: 'stroke fill' as any, strokeLinejoin: 'round', filter: 'drop-shadow(0 7px 0 rgba(8,5,16,.55))' }}>{p.words.map((w: any, i: number) => { const on = t >= w.t - .04 && t < (p.words[i + 1]?.t ?? p.b) - .04; return <span key={i} style={{ color: on ? col : '#fff' }}>{(i ? ' ' : '') + (w.w ?? w.text)}</span>; })}</div>; };
/** планы, где субтитр живёт выше/ниже обычного: [ролик/план]: top */
const TOPS: Record<string, number> = {};
const Body: React.FC<{ f: string; s: any; t: number }> = ({ f, s, t }) => { const F = film(f), T = s.a + t; LIP.T = T; const S = MAPS[f][s.id]; if (!S) return <AbsoluteFill style={{ background: '#402' }} />;
  return <AbsoluteFill><S t={t} T={T} dur={s.b - s.a} q={(id, fr = 0) => T - (F.V[id].t + F.V[id].d * fr)} say={w => F.VO.some((v: any) => v.who === w && T >= v.t + .04 && T < v.t + v.d - .08)} /></AbsoluteFill>; };
const One: React.FC<{ f: string; s: any; prev: any; tr?: string }> = ({ f, s, prev, tr }) => { const fr = useCurrentFrame(), { fps } = useVideoConfig(), t = fr / fps, L = tr === 'b' ? .5 : .4; const k = tr ? Math.min(1, t / L) : 1, e = k * k * (3 - 2 * k);
  if (tr === 'b' && k < 1) return <AbsoluteFill style={{ background: '#000' }}>{k < .5 && prev ? <><Body f={f} s={prev} t={prev.b - prev.a + t} /><AbsoluteFill style={{ background: '#030409', opacity: Math.min(1, k * 2.2) }} /></> : <><Body f={f} s={s} t={t} /><AbsoluteFill style={{ background: '#030409', opacity: 1 - Math.max(0, k * 2 - 1) }} /></>}</AbsoluteFill>;
  return <AbsoluteFill><Body f={f} s={s} t={t} />{k < 1 && prev && <AbsoluteFill style={{ opacity: 1 - e }}><Body f={f} s={prev} t={prev.b - prev.a + t} /></AbsoluteFill>}</AbsoluteFill>; };
/** ширина плашек меряется по шрифту — ждём загрузки ДО первого кадра */
let READY = false; export const useFonts = () => { const [ok, set] = React.useState(READY); const [h] = React.useState(() => READY ? null : delayRender('fonts'));
  React.useEffect(() => { if (h === null) return; Promise.all([...(document as any).fonts].map((q: FontFace) => q.load().catch(() => null))).then(() => { READY = true; set(true); continueRender(h); }); }, [h]); return ok; };
export const PG: React.FC<{ f: string; clean?: boolean }> = ({ f, clean }) => { const { width, fps } = useVideoConfig(), fr = useCurrentFrame(), T = fr / fps, ok = useFonts(), F = film(f); LIP.fn = () => null;
  const cur = F.SHOTS.find((s: any) => T >= s.a && T < s.b); const top = TOPS[f + '/' + cur?.id] ?? 1450;
  return <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>{ok && <>
    <AbsoluteFill style={{ filter: 'contrast(1.1) saturate(1.14) brightness(1.1)' }}>{F.SHOTS.map((s: any, i: number) => <Sequence key={s.id} name={s.id} from={Math.round(s.a * 30)} durationInFrames={Math.round((s.b - s.a) * 30)}><One f={f} s={s} prev={F.SHOTS[i - 1]} tr={F.TRANS[s.id]} /></Sequence>)}</AbsoluteFill>
    <Post t={T} vig={.06} grain={.03} />{!clean && <><Subs t={T} caps={F.CAPS as any} top={top} /></>}</>}</div></AbsoluteFill>; };
