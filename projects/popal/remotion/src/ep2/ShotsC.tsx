// Планы серии 2 v4 (2026-12-02, сценарий v4): хук-флэшфорвард, обиженный дракон, окно «ЛИРА-дэкс», пинг-понг в лесу, закон №4,
// Лира тащит Бобика, «Научился» (сковорода — пах прикрыт), сёстры без восторга, финал со стрелой в «ПОДПИСАТЬСЯ».
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SHOT, VO, VO_AT, WORD_AT } from './timeline.mjs';
import { clamp, lerp, out, io, spr, win, shake } from '../anim';
import { C, FONT, DISPLAY } from '../theme';
import { Person, POSES, blendPose, Pan } from '../chars/Person';
import { Slime } from '../chars/Cast';
import { DragonSide } from '../ep1/Shots3';
import { NetTrap, Cage, ImpBoss } from '../chars/Cast2';
import { ElfForest, ImpCamp } from '../bg/Bg2';
import { Glow, Motes } from '../bg/Bg';
import { Frame, Cam, InfoStand, Onomato, Tag, rpgPanel, Corners } from '../ui/Ui';
import { Puffs } from '../ep1/Shots';
import { SLIME_K } from '../ep1/timeline.mjs';
import { mouth, dur, html, FlyPan, CampScene, P } from './ShotsA';
import { Split as SplitOld } from './ShotsB';

const W = (id: string, i: number, shot: string) => WORD_AT(id, i) - SHOT[shot].a;
const V = (id: string, shot: string) => VO_AT(id) - SHOT[shot].a;
const HANG = { armL: [-.7, .4] as [number, number], armR: [.6, -.5] as [number, number], legL: [-.12, .5] as [number, number], legR: [.14, -.3] as [number, number] };
const hat = (T: number, look: [number, number] = [0, .6], m = 0) => <Slime x={0} y={0} s={SLIME_K} t={T} mouth={m} look={look} />;

// ───────────── 1. Хук-флэшфорвард: стоп-кадр — Бобик летит в котёл, за ним клетки с эльфийками; таймер 00:59 ─────────────
export const Cold: React.FC<P> = ({ t, T }) => { const fr = 1 - out(win(t, 0, .25)), sec = Math.max(0, 59 - Math.floor(t * 2)), sl = W('a1', 8, 'cold');
  return (<><Frame bg="#120a24"><Cam z={lerp(1.3, 1.38, t / dur('cold'))} fx={560} fy={1250} dy={-140}>
    <CampScene T={2.3} turn={1} dance={false}>
    </CampScene>
    <Person x={600} y={1330} s={.8} t={2.3} rot={-35} hold="pan" pose={POSES.fall} expr="shock" mouth={.8} sweat={1} /></Cam>
    <rect width={1080} height={1920} fill="#2a1440" opacity={.25} style={{ mixBlendMode: 'color' } as any} />
    {[0, 1, 2, 3].map(i => <rect key={i} x={0} y={(T * 900 + i * 480) % 1920} width={1080} height={3} fill="#fff" opacity={.08} />)}
    <rect width={1080} height={1920} fill="#fff" opacity={fr * .8} /></Frame>
    <div style={html({ left: 0, width: 1080, top: 370, textAlign: 'center' })}><span style={{ ...rpgPanel('#ff4a6a'), display: 'inline-block', padding: '10px 34px', borderRadius: 20, fontFamily: DISPLAY, fontSize: 92, fontWeight: 900, color: '#ff4a6a', letterSpacing: 6, textShadow: '0 0 30px rgba(255,74,106,.7)' }}>00:{String(sec).padStart(2, '0')}</span>
      <div style={{ marginTop: 10, fontFamily: DISPLAY, fontSize: 34, fontWeight: 900, color: '#fff', letterSpacing: 4, opacity: .85 }}>ЧЕРЕЗ МИНУТУ</div></div>
    <Tag t={t} t0={.35} x={70} y={1120} title="БОБИК" sub="ПОПАДАНЕЦ · СИЛА 2" col={C.yellow} w={460} />
    {t > sl && <div style={html({ left: 0, width: 1080, top: 760, textAlign: 'center', transform: `rotate(-8deg) scale(${lerp(1.8, 1, out(win(t, sl, sl + .15)))})` })}><span style={{ fontFamily: DISPLAY, fontSize: 120, fontWeight: 900, color: C.yellow, WebkitTextStroke: '14px #14121c', paintOrder: 'stroke fill' }}>СЛУЧАЙНО</span></div>}</>); };

// ───────────── 2. «Вы выбрали эльфиек. Дракон обиделся»: дракон в пещере вздыхает колечком дыма, табличка «0 ГОЛОСОВ» падает ─────────────
export const ForkSad: React.FC<P> = ({ t, T }) => { const sigh = io(win(t, .7, 1.5)), ring = clamp((t - 1.0) / 1.4), fall = t > 1.5 ? Math.min(1, ((t - 1.5) / .3) ** 2) : 0;
  return (<><Frame bg="#1a0e1a"><Cam z={lerp(1.05, 1.12, t / dur('fork'))} fy={1000}>
    <defs><radialGradient id="cvG" cx=".5" cy=".55" r=".7"><stop offset="0" stopColor="#5a2a2a" /><stop offset=".6" stopColor="#2a1418" /><stop offset="1" stopColor="#0e060a" /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#cvG)" />
    <path d="M-40,1920 L-40,420 Q120,160 540,140 Q960,160 1120,420 L1120,1920 Z" fill="none" stroke="#0e060a" strokeWidth={180} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${60 + i * 140},${170 + (i % 2) * 30} l30,${120 + (i % 3) * 40} l30,${-120 - (i % 3) * 40}`} fill="#2a1418" />)}
    <Glow x={540} y={1500} r={600} c="#ff7a2a" o={.25} id="cvF" />
    {Array.from({ length: 14 }, (_, i) => <ellipse key={'gd' + i} cx={140 + (i * 67) % 800} cy={1700 + (i % 3) * 26} rx={30} ry={10} fill="#ffd23f" opacity={.55} />)}
    <g transform={`translate(-260,${-860 + sigh * 40}) scale(2)`}><DragonSide t={T} k={0} /></g>
    {ring > 0 && ring < 1 && <ellipse cx={540 + ring * 60} cy={1020 - ring * 520} rx={40 + ring * 160} ry={18 + ring * 60} fill="none" stroke="#c8c0c8" strokeWidth={26 - ring * 18} opacity={.8 * (1 - ring)} />}
    <g transform={`translate(840,${lerp(560, 1640, fall)}) rotate(${fall * 22 + Math.sin(t * 4) * (1 - fall) * 3})`}>
      <path d="M0,-260 L0,-90" stroke="#3a2418" strokeWidth={10} /><rect x={-170} y={-100} width={340} height={130} rx={14} fill="#8a5a3a" stroke="#4a2e1e" strokeWidth={8} />
      <text x={0} y={-24} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff4dc" fontFamily={DISPLAY}>ДРАКОН</text><text x={0} y={18} textAnchor="middle" fontSize={34} fontWeight={900} fill="#ff6a4a" fontFamily={DISPLAY}>0 ГОЛОСОВ</text></g>
    <Puffs t={t} t0={1.8} x={840} y={1660} n={8} col="#8a7a6a" spread={260} up={60} size={50} id="sgnP" />
  </Cam></Frame>
    <div style={html({ left: 60, top: 380, ...rpgPanel('#7dffb0'), borderRadius: 22, padding: '14px 26px', fontFamily: DISPLAY, transform: `scale(${spr(t, .1, { damping: 11 })})`, transformOrigin: '0 0' })}>
      <div style={{ fontSize: 26, color: '#7dffb0', letterSpacing: 3, fontWeight: 900 }}>ИТОГ ГОЛОСОВАНИЯ</div><div style={{ fontSize: 52, color: '#fff', fontWeight: 900 }}>ЭЛЬФИЙКИ ✓</div></div>
    <Onomato t={t} t0={1.82} x={760} y={1300} text="БУМ" col="#d8c8a8" size={90} rot={8} dur={.5} /></>); };

// ───────────── 3. Окно «ЛИРА-дэкс»: крупно висящая Лира, прицел, карточка с характеристиками ─────────────
export const Dex: React.FC<P> = ({ t, T }) => { const drop = spr(t, .15, { damping: 10, stiffness: 150 }), rows: [string, number, string][] = [['ВЫСОКОМЕРИЕ', 100, '#ff9ad8'], ['ТЕРПЕНИЕ', 2, '#7dffb0'], ['МЕТКОСТЬ', 99, '#ffd23f']];
  const hang = V('c2', 'dex') + (WORD_AT('c2', 5) - VO_AT('c2'));
  return (<><Frame bg="#7a5ad0"><Cam z={lerp(1.5, 1.6, t / dur('dex'))} fx={720} fy={760} dy={160}><ElfForest t={T} />
    <rect x={380} y={330} width={700} height={40} rx={20} fill="#5a3a2e" /><NetTrap x={720} y={360} t={T} w={190} h={560} />
    <g transform={`rotate(${Math.sin(T * 1.6) * 3 + (t > hang ? Math.sin((t - hang) * 9) * 6 * clamp(1 - (t - hang)) : 0)} 720 360)`}><Person x={720} y={380} s={.78} t={T} look="lira" rot={180} hang pose={HANG} expr="deadpan" eye={[-.6, .4]} bowBack /></g>
    <NetTrap x={720} y={360} t={T} w={190} h={560} front /></Cam></Frame>
    <div style={html({ left: 70, top: 330, width: 940, boxSizing: 'border-box', ...rpgPanel('#7dffb0'), borderRadius: 30, padding: '26px 34px 30px', fontFamily: DISPLAY, transformOrigin: '540px 0', transform: `scaleY(${drop}) rotate(${(1 - drop) * -3}deg)` })}>
      <Corners col="#7dffb0" />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}><div style={{ fontSize: 28, color: '#7dffb0', letterSpacing: 4, fontWeight: 900 }}>ЭЛЬФ · ЛУЧНИЦА</div>
        <div style={{ marginLeft: 'auto', fontSize: 26, color: '#ff9ad8', fontWeight: 900, transform: `rotate(${Math.sin(T * 6) * 3}deg)` }}>СТАТУС: ВИСИТ ⬇</div></div>
      <div style={{ fontSize: 110, lineHeight: 1, color: '#fff', fontWeight: 900, WebkitTextStroke: '10px #0e2a1e', paintOrder: 'stroke fill' }}>ЛИРА</div>
      {rows.map(([n, v, c], i) => { const k = out(win(t, .55 + i * .3, .95 + i * .3)), shown = Math.round(v * k);
        return <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 14, opacity: clamp((t - .5 - i * .3) * 4) }}>
          <div style={{ width: 300, fontSize: 32, color: c, fontWeight: 900 }}>{n}</div>
          <div style={{ flex: 1, height: 30, borderRadius: 15, background: 'rgba(255,255,255,.12)', overflow: 'hidden' }}><div style={{ width: `${Math.max(3, v * k)}%`, height: '100%', background: c, borderRadius: 15 }} /></div>
          <div style={{ width: 120, textAlign: 'right', fontSize: 44, color: '#fff', fontWeight: 900 }}>{shown}%</div></div>; })}</div></>); };

// ───────────── 4. Пинг-понг: «Ты как туда попала?» — «Я в засаде» — «Вниз головой?» — «Эльфийская засада!» (камера прыгает на говорящего) ─────────────
export const Ping: React.FC<P> = ({ t, T }) => { const ids = ['d1', 'd2', 'd3', 'd4'], i = Math.max(0, ids.filter(id => t >= V(id, 'ping') - .12).length - 1), onLira = i % 2 === 1;
  const z = onLira ? 1.55 + i * .05 : 1.35 + i * .05, fx = onLira ? 720 : 300, fy = onLira ? 700 : 1150, d4 = t > V('d4', 'ping') - .1, sh = d4 ? shake(t, V('d4', 'ping'), 10, .3) : [0, 0];
  return (<Frame bg="#7a5ad0"><Cam z={z} fx={fx} fy={fy} dx={sh[0]} dy={sh[1] + (onLira ? 200 : 0)}><ElfForest t={T} />
    <rect x={380} y={330} width={700} height={40} rx={20} fill="#5a3a2e" /><NetTrap x={720} y={360} t={T} w={190} h={560} />
    <g transform={`rotate(${Math.sin(T * 1.6) * 3 + (d4 ? Math.sin(T * 14) * 4 : 0)} 720 360)`}><Person x={720} y={380} s={.78} t={T} look="lira" rot={180} hang pose={HANG} expr={d4 ? 'determined' : 'smug'} mouth={mouth('lira', T)} eye={[-.7, .5]} blush={d4 ? .6 : 0} bowBack /></g>
    <NetTrap x={720} y={360} t={T} w={190} h={560} front />
    <Person x={300} y={1640} s={.92} t={T} pose={POSES.stand} hold="pan" expr={i === 2 ? 'smug' : 'neutral'} mouth={mouth('max', T)} eye={[.7, -.9]} headTilt={i === 2 ? -14 : -6} hat={hat(T, [.6, -.7])} />
  </Cam></Frame>); };

// ───────────── 5. Желе с головы Бобика — в камеру: «Попалась.» ─────────────
export const SlimeP: React.FC<P> = ({ t, T }) => (<Frame bg="#7a5ad0"><Cam z={2.4} fx={300} fy={960} dy={300}><ElfForest t={T} dim={.1} />
  <Person x={300} y={1640} s={.92} t={T} pose={POSES.stand} hold="pan" expr="neutral" eye={[.7, -.9]} headTilt={-6} hat={<Slime x={0} y={0} s={SLIME_K} t={T} mouth={mouth('slime', T)} look={[0, .3]} squish={Math.max(0, .3 - t)} />} />
</Cam></Frame>);

// ───────────── 13. Закон мира №4: инфографика поверх реакции Лиры ─────────────
const EarArt: React.FC<{ t: number }> = ({ t }) => { const k = out(win(t, .3, 1.2)), wig = Math.sin(t * 14) * 4 * k;
  return (<g><path d={`M300,320 L${640 + wig},${40 - wig} L360,180 Z`} fill="#f6d8c2" stroke="#e0b49a" strokeWidth={6} strokeLinejoin="round" />
    <path d={`M330,280 L${560 + wig},${90 - wig} L370,200 Z`} fill="#ff8aa6" opacity={.4 + .5 * k} />
    {[0, 1, 2].map(i => { const q = (t * 1.2 + i / 3) % 1; return <path key={i} d={`M${560 + q * 120},${60 - q * 30} q20,-20 0,-40`} stroke="#ff4a8a" strokeWidth={6} fill="none" opacity={(1 - q) * k} />; })}
    <text x={150} y={250} fontSize={130} fontWeight={900} fill="#ff4a8a" textAnchor="middle" fontFamily={FONT} transform={`scale(${lerp(.6, 1, k)})`} style={{ transformOrigin: '150px 210px' }}>×100</text></g>); };
export const Law: React.FC<P> = ({ t, T }) => { const rec = W('g1', 10, 'law');
  return (<><Frame bg="#5a3a7a"><Cam z={1.9} fx={720} fy={820} dy={60}><ElfForest t={T} dim={.25} />
    <Person x={720} y={1640} s={1.08} t={T} look="lira" bowBack expr="smug" blush={1} eye={[.7, .5]} headTilt={-10} flip /></Cam></Frame>
    <InfoStand t={t} num="ЗАКОН МИРА №4" title="Уши эльфиек" col="#ff7ab0" top={360} art={<EarArt t={t} />}
      lines={[{ t: W('g1', 4, 'law') - .2, icon: '♥', text: 'Чувствительность ×100' }, { t: W('g1', 8, 'law') - .2, icon: '⚠', text: 'Трогать — только с согласия', col: '#ffd23f' }, { t: rec - .1, icon: '🏆', text: 'Бобик: личный рекорд', col: '#7dffb0', big: true }]} /></>); };

// ───────────── 15. Лира тащит Бобика за руку; Желе машет: «Герой поневоле» ─────────────
export const Drag: React.FC<P> = ({ t, T }) => { const go = t * 230, ph = go / 120, w = Math.sin(ph * Math.PI);
  return (<Frame bg="#7a5ad0"><Cam z={1.05} fy={1100} dy={-80}><g transform={`translate(${-go * .5},0)`}><ElfForest t={T} /></g>
    <Person x={640} y={1640 - Math.abs(w) * 8} s={1.0} t={T} look="lira" bowBack expr="determined" pose={{ ...POSES.stand, lean: .12, armL: [-.9, .2], legL: [-.35 * w, .2], legR: [.35 * w, -.2] }} />
    <Person x={360} y={1660} s={.98} t={T} hold="pan" expr="scared" sweat={1} pose={{ ...POSES.stand, lean: -.28, armR: [1.5, -.1], legL: [.45, -.1], legR: [.25 + Math.sin(T * 20) * .08, -.2] }} headTilt={8}
      hat={<Slime x={0} y={0} s={SLIME_K} t={T} mouth={mouth('slime', T)} look={[-.6, .3]} squish={Math.abs(Math.sin(T * 6)) * .2} />} />
    {[0, 1, 2].map(i => <path key={i} d={`M${200 - i * 40},${1600 + i * 30} l-${60 + i * 20},0`} stroke="#d8c8a8" strokeWidth={8} strokeLinecap="round" opacity={.6} />)}
    <Puffs t={t} t0={.2} x={300} y={1660} n={6} col="#d8c8a8" spread={140} up={30} size={36} id="drgP" />
  </Cam></Frame>); };

// ───────────── 22. «Научился»: сковорода летит бумерангом — Бобик прикрывает пах и ловит одной рукой ─────────────
export const Catch: React.FC<P> = ({ t, T }) => { const cov = out(win(t, .1, .45)), k = clamp((t - .15) / .75), caught = t > .9, s = shake(t, .9, 10, .25);
  return (<><Frame bg="#120a24"><Cam z={1.35} fy={1350} dx={s[0]} dy={s[1] - 60}><ImpCamp t={T} />
    <ImpBoss x={950} y={1760} s={.55} t={T} ko={1} />
    <Person x={470} y={1800} s={1.15} t={T} hold={caught ? 'pan' : null} panGlow={caught ? 1 : 0} pose={{ ...POSES.stand, armL: [lerp(-.12, .55, cov), lerp(.15, -1.9, cov)], armR: caught ? [2.2, -.3] : [lerp(.12, 1.9, cov), -.3], legL: [lerp(-.06, .16, cov), lerp(.04, -.4, cov)], legR: [lerp(.06, -.16, cov), lerp(-.04, .4, cov)] }}
      expr={caught ? 'cool' : 'scared'} eye={[.8, -.6]} sweat={caught ? 0 : 1} slap={1} />
    {!caught && <FlyPan x={lerp(1250, 700, k)} y={lerp(700, 1240, k) - Math.sin(k * Math.PI) * 120} r={t * 1500} s={.6} />}
  </Cam></Frame>
    <Onomato t={t} t0={.9} x={760} y={760} text="ХВАТЬ!" col={C.yellow} size={120} rot={-6} dur={.6} />
    {caught && <div style={html({ left: 0, width: 1080, top: 520, textAlign: 'center', opacity: out(win(t, 1.0, 1.2)) })}><span style={{ ...rpgPanel('#7dffb0'), display: 'inline-block', borderRadius: 18, padding: '10px 26px', fontFamily: DISPLAY, fontSize: 40, color: '#7dffb0', fontWeight: 900, letterSpacing: 2 }}>+ НАВЫК: ЗАЩИТА ЯИЦ</span></div>}</>); };

// ───────────── 24. Сёстры свободны — но без восторга: «Это нас спас… он?» — «Он пахнет супом» — Лира: «Он со мной. Временно» ─────────────
export const Freed: React.FC<P> = ({ t, T }) => { const open = out(win(t, 0, .35)), q2 = t > V('q2', 'freed') - .1, q3 = t > V('q3', 'freed') - .1, lira = out(win(t, V('q3', 'freed') - .5, V('q3', 'freed')));
  return (<Frame bg="#120a24"><Cam z={lerp(1.0, 1.1, io(win(t, 0, dur('freed'))))} fy={1050} dy={-120}><ImpCamp t={T} dark={.05} />
    <Cage x={130} y={1400} s={.7} t={T} open={open} /><Cage x={950} y={1400} s={.7} t={T} open={open} />
    <Person x={250} y={1690} s={.95} t={T} look="elf2" expr={t > V('q1', 'freed') ? 'deadpan' : 'happy'} mouth={mouth('elves', T)} pose={{ armL: [-.3, .2], armR: [.9, -1.6] }} eye={[.8, .2]} />
    <Person x={860} y={1690} s={.95} t={T} look="elf3" expr={q2 ? 'pain' : 'neutral'} mouth={mouth('elves2', T)} pose={q2 ? { armL: [-1.2, -1.6], armR: [.3, -.2] } : POSES.stand} eye={[-.8, .1]} flip />
    <Person x={680} y={1760} s={.82} t={T} look="elf4" expr="sad" eye={[-.6, -.3]} pose={POSES.stand} />
    <Person x={520} y={1720} s={1.05} t={T} hold="pan" expr={q2 ? 'sad' : 'happy'} mouth={mouth('max', T)} slap={1} pose={q2 ? POSES.stand : POSES.shrug} />
    {Array.from({ length: 6 }, (_, i) => { const q = (t * 1.3 + i / 6) % 1; return <ellipse key={i} cx={470 + i * 22} cy={1100 + q * 560} rx={7} ry={10} fill="#7aff6a" opacity={.7 * (1 - q)} />; })}
    {q2 && [0, 1, 2].map(i => <path key={'st' + i} d={`M${470 + i * 50},${1000 - ((t * 120 + i * 40) % 160)} q-16,-20 0,-40 q16,-20 0,-40`} stroke="#9aff8a" strokeWidth={6} fill="none" opacity={.6} />)}
    {lira > 0 && <Person x={lerp(-200, 150, lira)} y={1760} s={1.05} t={T} look="lira" bowBack expr="deadpan" mouth={mouth('lira', T)} pose={{ ...POSES.stand, armR: [lerp(.12, .9, lira), -.4] }} eye={[.8, 0]} />}
  </Cam></Frame>); };

// ───────────── 25. Желе: «Ну хоть не по морде» ─────────────
export const SlimeQ: React.FC<P> = ({ t, T }) => (<Frame bg="#120a24"><Cam z={2.1} fx={520} fy={960} dy={160}><ImpCamp t={T} dark={.05} />
  <Person x={520} y={1720} s={1.05} t={T} hold="pan" expr="sad" slap={1} pose={POSES.stand} eye={[.3, .4]} hat={<Slime x={0} y={0} s={SLIME_K} t={T} mouth={mouth('slime', T)} look={[0, .4]} squish={Math.max(0, .3 - t)} />} />
</Cam></Frame>);

// ───────────── 32. Сплит + «И подпишитесь, а то Лира пристрелит»: стрела прибивает кнопку ─────────────
export const Split: React.FC<P> = ({ t, T }) => { const d = dur('split'), hit = d - 1.4, bt = spr(t, V('t2', 'split') - .1, { damping: 11 }), ak = clamp((t - (hit - .2)) / .2), s = shake(t, hit, 14, .35);
  return (<div style={{ position: 'absolute', inset: 0, transform: `translate(${s[0]}px,${s[1]}px)` }}><SplitOld t={t} T={T} />
    {t > V('t2', 'split') - .2 && <div style={html({ left: 300, top: 400, width: 480, height: 120, borderRadius: 60, background: t > hit ? '#3a3a44' : '#ff2a4a', boxShadow: t > hit ? 'none' : '0 0 40px rgba(255,42,74,.7)', transform: `scale(${bt}) rotate(${t > hit ? -6 : 0}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: 52, fontWeight: 900, color: '#fff', letterSpacing: 2 })}>{t > hit ? 'ПОДПИСАН ✓' : 'ПОДПИСАТЬСЯ'}</div>}
    {t > hit - .2 && <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}><g transform={`translate(${lerp(1300, 560, ak)},${lerp(200, 460, ak)}) rotate(160)`}>
      <path d="M-220,0 L0,0" stroke="#8a5a32" strokeWidth={12} strokeLinecap="round" /><path d="M0,0 l-34,-17 l0,34 Z" fill="#c8c8d0" /><path d="M-220,0 l-30,-16 M-220,0 l-30,16" stroke="#7dffb0" strokeWidth={9} strokeLinecap="round" /></g></svg>}
    <Onomato t={t} t0={hit} x={780} y={330} text="ТУК!" col="#7dffb0" size={110} rot={8} dur={.6} /></div>); };
