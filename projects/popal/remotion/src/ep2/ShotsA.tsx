// Планы серии 2, часть 1 (лес эльфиек → лагерь бесов). t — секунды от начала плана, T — от начала серии.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import MOUTH from '../data/ep2/mouth.json';
import MOUTH1 from '../data/mouth.json';
import { VO, SHOT, WORD_AT, VO_AT } from './timeline.mjs';
import { clamp, lerp, out, io, spr, win, shake, noise } from '../anim';
import { C, FONT } from '../theme';
import { Person, POSES, blendPose, Face, Pan } from '../chars/Person';
import { Imp, NetTrap, Cage, Pic } from '../chars/Cast2';
import { Slime } from '../chars/Cast';
import { SLIME_K } from '../ep1/timeline.mjs';
import { ElfForest, ImpCamp, Cauldron } from '../bg/Bg2';
import { Glow, Motes } from '../bg/Bg';
import { Frame, Cam, InfoStand, Tag, Onomato } from '../ui/Ui';
import { Puffs, Speed } from '../ep1/Shots';
import { walkPose } from '../ep1/Shots3';

export type P = { t: number; T: number };
const MM = { ...(MOUTH1 as Record<string, number[]>), ...(MOUTH as Record<string, number[]>) };
// рот говорящего по голосу (огибающая tools/mouth.py); p1 — реплика из серии 1
export const mouth = (who: string, T: number) => { const v = (VO as any[]).find(q => q.who === who && T >= q.t && T < q.t + q.d); if (!v) return 0;
  const arr = (MOUTH as Record<string, number[]>)[v.id]; const i = Math.floor((T - v.t) * 30); return arr ? clamp((arr[i] ?? 0) * 1.1) : Math.abs(Math.sin((T - v.t) * 13)) * .6; };
export const dur = (id: string) => SHOT[id].b - SHOT[id].a;
export const at = (id: string, T: number) => T - SHOT[id].a;
export const html = (s: React.CSSProperties): React.CSSProperties => ({ position: 'absolute', fontFamily: FONT, whiteSpace: 'nowrap', ...s });
const W = (id: string, i: number, shot: string) => WORD_AT(id, i) - SHOT[shot].a;
// летящая сковорода (вращается)
export const FlyPan: React.FC<{ x: number; y: number; r: number; s?: number; glow?: number }> = ({ x, y, r, s = 1, glow = 1 }) => (<g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
  <Glow x={0} y={0} r={140} c="#ffd23f" o={.5 * glow} id={`fp${Math.round(x)}`} />
  <rect x={-12} y={60} width={24} height={110} rx={10} fill="#4a2f22" /><ellipse cx={0} cy={0} rx={92} ry={88} fill="#2a2c33" /><ellipse cx={0} cy={-2} rx={76} ry={72} fill="#3b3e48" />
  <ellipse cx={0} cy={0} rx={92} ry={88} fill="none" stroke="#ffd23f" strokeWidth={6} opacity={glow} /></g>);
// мечта-облачко
const Dream: React.FC<{ x: number; y: number; k: number; t: number; children: React.ReactNode }> = ({ x, y, k, t, children }) => k <= 0 ? null : (<g transform={`translate(${x},${y}) scale(${k})`}>
  {[[-170, 230, 22], [-120, 170, 34]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" opacity={.95} />)}
  <path d="M-300,40 C-340,-80 -220,-170 -120,-150 C-80,-240 80,-250 130,-160 C240,-200 340,-90 300,20 C350,110 240,190 140,160 C80,230 -80,230 -130,160 C-240,190 -340,120 -300,40 Z" fill="#fff" opacity={.95} />
  <clipPath id="dreamC"><path d="M-290,40 C-330,-75 -215,-160 -118,-140 C-78,-228 78,-238 126,-150 C232,-190 330,-86 292,20 C340,106 236,180 138,150 C80,218 -78,218 -128,150 C-234,180 -330,114 -290,40 Z" /></clipPath>
  <g clipPath="url(#dreamC)"><rect x={-340} y={-260} width={680} height={500} fill="#ffe0f0" />{children}</g></g>);
const Hearts: React.FC<{ t: number; x: number; y: number; n?: number; k?: number }> = ({ t, x, y, n = 6, k = 1 }) => <g opacity={k}>{Array.from({ length: n }, (_, i) => { const q = (t * .7 + i / n) % 1;
  return <path key={i} transform={`translate(${x + Math.sin(i * 2.3 + t * 2) * 90},${y - q * 260}) scale(${.6 + q * .6})`} d="M0,12 C-30,-10 -24,-34 0,-22 C24,-34 30,-10 0,12 Z" fill="#ff4a8a" opacity={1 - q} />; })}</g>;

// ───────────── 1. Хук: Макс входит в лес эльфиек, в мечтах — три эльфийки ─────────────
export const Hook: React.FC<P> = ({ t, T }) => { const walk = clamp(t / 2.2), x = lerp(-40, 430, walk < .8 ? walk * 1.06 : lerp(.848, 1, out((walk - .8) / .2))), ph = (x + 40) / 190 * Math.PI, moving = t < 2.2, w0 = walkPose(ph);
  const step = { ...w0, legL: [w0.legL[0] * .62, w0.legL[1] * .8] as [number, number], legR: [w0.legR[0] * .62, w0.legR[1] * .8] as [number, number] }; /* шаг 190 px = ход опорной ноги */
  const dk = spr(t, 1.3, { damping: 11 });
  return (<Frame bg="#7a5ad0"><Cam z={lerp(1.0, 1.08, io(win(t, 0, dur('hook'))))} fy={1100}><ElfForest t={T} />
    <Person x={x} y={1620 - (moving ? Math.abs(Math.cos(ph)) * 9 : 0)} s={1.05} t={T} pose={moving ? step : blendPose(POSES.stand, POSES.armsUp, spr(t, 2.6, { damping: 9 }))} hold="pan" expr={t > 1.2 ? 'happy' : 'neutral'} mouth={mouth('max', T)} blush={t > 1.2 ? .8 : 0} eye={[.3, -.4]} hat={<Slime x={0} y={0} s={SLIME_K} t={T} look={[.4, -.6]} />} />
    <Hearts t={T} x={x} y={820} k={clamp((t - 1.2) * 2)} />
    <Dream x={720} y={560} k={dk} t={T}>{[['elf2', -170], ['lira', 0], ['elf3', 170]].map(([lk, dx], i) => <Person key={i} x={dx as number} y={330} s={.42} t={T + i} look={lk as any} expr="happy" pose={{ armL: [-.2, .2], armR: [2.6 + Math.sin(T * 6 + i) * .3, -.3] }} blush={.6} />)}</Dream>
  </Cam></Frame>); };

// ───────────── 3. Эльфийка в сети вниз головой ─────────────
const HANG = { armL: [-.7, .4] as [number, number], armR: [.6, -.5] as [number, number], legL: [-.12, .5] as [number, number], legR: [.14, -.3] as [number, number] };
export const Net: React.FC<P> = ({ t, T }) => { const z = lerp(1.0, 1.1, io(win(t, 0, dur('net')))), up = io(win(t, .2, 1.6)), sw = Math.sin(T * 1.6) * 3, jump = Math.sin(clamp(t / .35) * Math.PI), duck = out(win(t, .3, .6)) * (1 - out(win(t, 1.6, 2.0)));
  return (<Frame bg="#7a5ad0"><Cam z={z} fy={lerp(1300, 900, up)} dy={lerp(-80, 140, up)}><ElfForest t={T} />
    <rect x={380} y={330} width={700} height={40} rx={20} fill="#5a3a2e" />
    <NetTrap x={720} y={360} t={T} w={190} h={560} />
    <g transform={`rotate(${sw} 720 360)`}><Person x={720} y={380} s={.78} t={T} look="lira" rot={180} hang pose={HANG} expr={mouth('lira', T) > 0 ? 'determined' : 'deadpan'} mouth={mouth('lira', T)} bowBack /></g>
    <NetTrap x={720} y={360} t={T} w={190} h={560} front />
    <Person x={300 - duck * 60} y={1640 - jump * 90} s={.92} t={T} pose={blendPose(POSES.stand, { ...POSES.cover, armL: [-.4, -2.6], armR: [.4, 2.6] } as any, duck)} hold="pan" expr="scared" sweat={1} mouth={jump * .8} eye={[.7, -.9]} headTilt={-6} hat={<Slime x={0} y={-jump * 60} s={SLIME_K} t={T} look={[.6, -.7]} squish={jump * .4} />} />
    <Onomato t={t} t0={0} x={300} y={1000} text="ИИИ!" col="#fff" size={90} rot={-8} dur={.5} />
  </Cam></Frame>); };

// ───────────── 4. Крупно Лира + ярлык ─────────────
export const Lira: React.FC<P> = ({ t, T }) => (<><Frame bg="#7a5ad0"><Cam z={lerp(1.55, 1.65, t / dur('lira'))} fx={720} fy={760} dy={130}><ElfForest t={T} />
  <NetTrap x={720} y={360} t={T} w={190} h={560} />
  <g transform={`rotate(${Math.sin(T * 1.6) * 3} 720 360)`}><Person x={720} y={380} s={.78} t={T} look="lira" rot={180} hang pose={HANG} expr="deadpan" eye={[-.6, .4]} bowBack /></g>
  <NetTrap x={720} y={360} t={T} w={190} h={560} front /></Cam></Frame>
  <Tag t={t} t0={.3} x={60} y={1440} title="ЛИРА" sub="ЛУЧШАЯ ЛУЧНИЦА ЛЕСА" col="#7dffb0" w={520} k2={1.5} /></>);

// ───────────── 5. Бросок: сковорода перерубает верёвку ─────────────
// сеть, упавшая на землю
export const NetHeap: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  <clipPath id={`nh${Math.round(x)}`}><path d="M-190,0 C-170,-70 -90,-104 -10,-84 C60,-120 160,-70 190,0 Z" /></clipPath>
  <path d="M-190,0 C-170,-70 -90,-104 -10,-84 C60,-120 160,-70 190,0 Z" fill="#3a2a14" opacity={.3} />
  <g clipPath={`url(#nh${Math.round(x)})`}>{Array.from({ length: 12 }, (_, i) => <g key={i}><path d={`M${-260 + i * 44},10 l150,-150`} stroke="#6a4a22" strokeWidth={6} /><path d={`M${-110 + i * 44},10 l-150,-150`} stroke="#6a4a22" strokeWidth={6} /></g>)}</g>
  <path d="M-190,0 C-170,-70 -90,-104 -10,-84 C60,-120 160,-70 190,0" fill="none" stroke="#5a3a1a" strokeWidth={9} strokeLinecap="round" /><path d="M186,-4 q50,-30 80,6 q20,26 54,10" fill="none" stroke="#8a6a3a" strokeWidth={11} strokeLinecap="round" /></g>);
// 5. Бросок: удар по узлу → обрыв → сеть раскрывается, Лира вываливается, Макс подставляет руки (рисунок r01)
export const Throw: React.FC<P> = ({ t, T }) => { const rel = 1.0, hit = 1.45, sw = hit + .32, k = clamp((t - rel) / (hit - rel)), cut = t > hit, pic = t >= sw, MX = 197;
  const pose = t < .6 ? POSES.stand : t < rel ? blendPose(POSES.stand, POSES.throwBack, out(win(t, .6, rel))) : blendPose(POSES.throwBack, POSES.throwFwd, out(win(t, rel, rel + .15)));
  const px = lerp(MX + 90, 720, k), py = lerp(1000, 345, k) - Math.sin(k * Math.PI) * 120, s = shake(t, hit, 10, .3);
  const drop = cut ? Math.min(160, (t - hit) ** 2 * 1600) : 0, q = clamp((t - hit) / .8), pop = pic ? 1 + .05 * clamp(1 - (t - sw) / .15) : 1, sink = pic ? (t - sw) * 30 : 0;
  return (<Frame bg="#7a5ad0"><Cam z={1.02} dx={s[0]} dy={s[1] + 60} fy={1100}><ElfForest t={T} />
    <rect x={380} y={330} width={700} height={40} rx={20} fill="#5a3a2e" />
    {!cut ? <NetTrap x={720} y={360} t={T} w={190} h={560} /> : <g><path d="M720,-200 L720,350" stroke="#8a6a3a" strokeWidth={14} /><path d={`M720,372 q${Math.sin(t * 18) * 14},26 ${Math.sin(t * 14) * 10},54`} stroke="#8a6a3a" strokeWidth={12} fill="none" strokeLinecap="round" /></g>}
    {!pic && <g transform={`translate(0,${drop}) rotate(${cut ? Math.sin((t - hit) * 20) * 5 : 0} 720 380)`}>
      <Person x={720} y={380} s={.78} t={T} look="lira" rot={180} hang pose={HANG} expr={cut ? 'shock' : 'deadpan'} mouth={cut ? .6 : 0} bowBack />
      <NetTrap x={720} y={360} t={T} w={190} h={560} front /></g>}
    {!pic && <Person x={MX} y={1640} s={.92} t={T} pose={pose} hold={t < rel ? 'pan' : null} expr={cut ? 'shock' : 'pain'} mouth={cut ? .5 : .3} eye={[.7, -.8]} hat={<Slime x={0} y={0} s={SLIME_K} t={T} look={[.6, -.7]} />} />}
    {pic && <Pic id="r01" x={720} y={470 + sink} s={.89} ax={840} ay={31} sx={pop} sy={pop} />}
    {pic && [0, 1, 2].map(i => <path key={i} d={`M${520 + i * 70},${640 - ((t * 500 + i * 90) % 260)} l0,-90`} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={.45} />)}
    {t >= rel && t < hit && <FlyPan x={px} y={py} r={t * 1400} s={.6} />}
    {t >= hit && (q < 1 ? <FlyPan x={lerp(720, 430, q)} y={lerp(345, 1590, q * q) - Math.sin(q * Math.PI) * 90} r={t * 1100} s={.6} glow={1 - q} />
      : <g transform="translate(430,1650) rotate(-82) scale(.62)"><Pan /></g>)}
    <Puffs t={t} t0={hit} x={720} y={360} n={6} col="#ffe27a" spread={120} up={40} size={36} id="knotP" />
    <Onomato t={t} t0={hit} x={860} y={520} text="ДЗЫНЬ!" col={C.yellow} size={120} rot={8} dur={.7} />
  </Cam></Frame>); };

// ───────────── 6. Мягкая посадка: Лира падает на Макса ─────────────
export const SIT = { armL: [-.5, .9] as [number, number], armR: [.5, -.9] as [number, number], legL: [1.45, -1.4] as [number, number], legR: [1.35, -1.25] as [number, number], hip: 0 };
export const Land: React.FC<P> = ({ t, T }) => { const cat = .45, hit = .85, s = shake(t, hit, 20, .4), tip = io(win(t, cat, hit)), sq = 1 - .1 * clamp(1 - t / .18);
  return (<Frame bg="#7a5ad0"><Cam z={lerp(1.0, 1.1, io(win(t, hit, dur('land'))))} dx={s[0]} dy={s[1] - 160} fy={1400}><ElfForest t={T} />
    <NetHeap x={930} y={1590} s={.75} /><g transform="translate(150,1700) rotate(-80) scale(.7)"><Pan /></g>
    {t < hit ? <Pic id="r02" x={700} y={1640} s={.6} ax={343} ay={1185} rot={-tip * 72} sx={2 - sq} sy={sq} />
      : <><Person x={760} y={1600} s={.95} t={T} rot={-90} pose={{ armL: [-2.4, .3], armR: [2.6, -.4], legL: [-.1, .1], legR: [.1, -.1] }} expr="happy" mouth={mouth('max', T)} blush={1} shadow={false} />
        <Person x={430} y={1748} s={.9} t={T} look="lira" pose={SIT} expr="shock" blush={1} squash={Math.max(0, .5 - (t - hit)) * 1.5} shadow={false} /></>}
    <Puffs t={t} t0={hit} x={480} y={1600} n={10} col="#e8ffe8" spread={340} up={120} size={70} id="landP" />
    <Onomato t={t} t0={0} x={300} y={760} text="ПОЙМАЛ!" col="#7dffb0" size={110} rot={-6} dur={.45} />
    <Onomato t={t} t0={hit} x={760} y={760} text="БУХ!" col={C.yellow} size={150} rot={-8} />
  </Cam></Frame>); };

// ───────────── 7. Пощёчина ─────────────
export const Slap: React.FC<P> = ({ t, T }) => { const hit = .5, s = shake(t, hit, 26, .35); /* рука Лиры видна до удара: вход слева, замах, шлепок по той же щеке, где останется след */
  const hx = t < .3 ? lerp(-260, 150, out(t / .3)) : t < .38 ? lerp(150, 70, (t - .3) / .08) : t < hit ? lerp(70, 430, ((t - .38) / .12) ** 2) : lerp(430, 1400, out(win(t, hit, hit + .3)));
  return (<Frame bg="#7a5ad0"><Cam z={1.0} dx={s[0]} dy={s[1]}><ElfForest t={T} dim={.1} />
    <Person x={540 + (t > hit ? 40 : 0)} y={2300} s={2.3} t={T} expr={t < .3 ? 'happy' : t < hit ? 'shock' : 'pain'} slap={t > hit ? 1 : 0} eye={t < hit ? [-.8, 0] : [0, 0]} headTilt={t > hit ? 14 - Math.sin((t - hit) * 30) * 4 * clamp(1 - (t - hit) * 2) : 0} blush={1} />
    <g transform={`translate(${hx},${t < hit ? 900 - (t < .38 ? clamp(t / .38) * 60 : 60) : 840}) rotate(80) scale(-3.2,3.2)`}><ellipse cx={0} cy={12} rx={22} ry={24} fill="#f6d8c2" /><path d="M-16,22 Q-14,44 -8,44 Q-4,44 -4,26 M0,26 Q0,48 6,48 Q11,48 10,26 M10,24 Q14,40 18,38 Q22,36 18,20" fill="#f6d8c2" stroke="#e0b49a" strokeWidth={2} /><rect x={-26} y={-60} width={52} height={64} fill="#e8f0d8" /></g>
    <Onomato t={t} t0={hit} x={780} y={620} text="ШЛЁП!" col="#ff7a9a" size={150} rot={10} />
  </Cam></Frame>); };

// ───────────── 8. Лира встаёт: «Человек. Ещё и с кухонной утварью» ─────────────
export const Stand: React.FC<P> = ({ t, T }) => (<Frame bg="#7a5ad0"><Cam z={lerp(1.04, 1.1, t / dur('stand'))} fy={1100} dy={-120}><ElfForest t={T} />
  <NetHeap x={960} y={1660} s={.8} />
  <Person x={300} y={1720} s={.85} t={T} pose={POSES.lotus} hold="pan" expr="shock" slap={1} eye={[.8, -.9]} headTilt={-8} />
  <Person x={700} y={1640} s={1.1} t={T} look="lira" bowBack pose={blendPose(SIT as any, { armL: [-.55, 1.6], armR: [.55, -1.6], legL: [-.08, .04], legR: [.08, -.04] }, out(win(t, 0, .45)))} expr="smug" mouth={mouth('lira', T)} eye={[-.8, .5]} headTilt={6} flip />
</Cam></Frame>);

// ───────────── 9. «А уши настоящие?» — «Не трогай уши!» ─────────────
export const Ears: React.FC<P> = ({ t, T }) => { const g2 = W('f2', 0, 'ears'), put = io(win(t, .05, .5)), reach = out(win(t, .6, 1.25)), flinch = out(win(t, g2 - .2, g2)), back = out(win(t, g2 - .05, g2 + .3)), sx = shake(t, g2, 6, .3), down = Math.sin(put * Math.PI), touch = reach > .9 && back < .2;
  /* Макс кладёт сковороду, пальцы видны у кончика уха (рука рисуется поверх Лиры), после «Не трогай» убирает руку */
  return (<Frame bg="#7a5ad0"><Cam z={lerp(1.1, 1.18, t / dur('ears'))} fy={900} dy={-60 + sx[1]} dx={sx[0]}><ElfForest t={T} />
    <Person x={760 + flinch * 40} y={1640} s={1.08} t={T} look="lira" bowBack pose={{ ...POSES.stand, lean: -flinch * .14, armL: [-.12 + flinch * .8, .15 + flinch * 1.6] }} expr={flinch > .5 ? 'determined' : 'deadpan'} mouth={mouth('lira', T)} blush={Math.max(flinch, touch ? .6 : 0)} flip eye={[-.8, 0]} />
    {put > .55 && <g transform="translate(470,1668) rotate(82) scale(.9)"><Pan /></g>}
    <Person x={350} y={1640} s={1.1} t={T} slap={1} hold={put > .55 ? null : 'pan'} pose={{ ...POSES.stand, lean: down * .3, legL: [-.06 - down * .25, .04 + down * .5], legR: [.06 + down * .25, -.04 - down * .5], armR: put < 1 ? [.12 + down * .35, -.15] : [lerp(.12, 2.27, reach * (1 - back)), lerp(-.15, .04, reach * (1 - back))] }} expr={back > .3 ? 'shock' : 'happy'} mouth={mouth('max', T)} eye={[.8, -.3]} />
    {touch && [0, 1, 2].map(i => <path key={i} d={`M${590 + i * 16},${930 - i * 14} q${-10 - Math.sin(T * 30 + i) * 6},-22 6,-40`} stroke="#ff4a8a" strokeWidth={7} fill="none" strokeLinecap="round" />)}
  </Cam></Frame>); };

// ───────────── 10. «…Ладно. Ещё раз тронь» ─────────────
export const EarsYes: React.FC<P> = ({ t, T }) => { const sh = out(win(t, .3, 1.0)), rk = spr(t, 1.9, { damping: 13 });
  return (<><Frame bg="#7a5ad0"><Cam z={lerp(1.9, 2.0, t / dur('earsYes'))} fx={720} fy={820} dy={40}><ElfForest t={T} />
    <rect x={-200} y={-200} width={1500} height={2400} fill="#ff7ab0" opacity={sh * .15} />
    <Person x={720} y={1640} s={1.08} t={T} look="lira" bowBack expr={t < .9 ? 'deadpan' : 'smug'} mouth={mouth('lira', T)} blush={sh} eye={[lerp(-.8, .7, sh), lerp(0, .5, sh)]} headTilt={lerp(0, -10, sh)} flip />
    <Hearts t={T} x={600} y={760} n={5} k={clamp((t - 1.1) * 2)} />
  </Cam></Frame>
  </>); };

// ───────────── 12. «Бесы утащили моих сестёр» ─────────────
const Flashback: React.FC<{ t: number; k: number }> = ({ t, k }) => k <= 0 ? null : (<g opacity={k} transform={`translate(540,560) scale(${lerp(.8, 1, k)})`}>
  <clipPath id="fbC"><ellipse cx={0} cy={0} rx={420} ry={300} /></clipPath>
  <g clipPath="url(#fbC)"><g transform="translate(-540,-1300)"><ImpCamp t={t} /></g><rect x={-500} y={-400} width={1000} height={800} fill="#8a2a1a" opacity={.35} />
    {[0, 1].map(i => { const x = -180 + i * 320 + ((t * 80) % 200); return <g key={i}><Cage x={x} y={230} s={.45} t={t}><Person x={0} y={-30} s={.5} t={t + i} look={i ? 'elf3' : 'elf2'} expr="sad" pose={POSES.armsUp} /></Cage>
      <Imp x={x - 140} y={240} s={.45} t={t + i} state="run" seed={i} /><Imp x={x + 140} y={240} s={.45} t={t + i + .4} state="run" seed={i + 2} /></g>; })}</g>
  <ellipse cx={0} cy={0} rx={420} ry={300} fill="none" stroke="#fff" strokeWidth={10} /></g>);
export const Sisters: React.FC<P> = ({ t, T }) => (<Frame bg="#5a4a90"><Cam z={lerp(1.02, 1.08, t / dur('sisters'))} fy={1100} dy={-60}><ElfForest t={T} dim={.35} />
  <Flashback t={T} k={out(win(t, .4, .9))} />
  <Person x={330} y={1680} s={1.0} t={T} look="lira" bowBack expr="sad" mouth={mouth('lira', T) * .55} eye={[.6, .4]} headTilt={6} />
  <Person x={760} y={1680} s={1.0} t={T} slap={1} hold="pan" pose={{ ...POSES.stand, lean: (1 - out(win(t, 0, .5))) * .3, armR: [lerp(.5, .12, out(win(t, 0, .5))), -.15] }} expr={t > W('h2', 0, 'sisters') ? 'scared' : 'sad'} sweat={t > W('h2', 0, 'sisters') ? 1 : 0} mouth={mouth('max', T)} eye={[-.7, 0]} />
</Cam></Frame>);

// ───────────── 13. Мотивация +1000% ─────────────
export const Motiv: React.FC<P> = ({ t, T }) => { const k = io(win(t, .3, 1.5)), boom = t > 1.5, s = shake(t, 1.5, 22, .5), pct = Math.round(lerp(0, 1000, k));
  return (<><Frame bg="#3a1408"><rect width={1080} height={1920} fill="#5a1a0a" /><Speed t={T} col="#ffb04a" o={.4 + k * .4} />
    <Cam z={lerp(1.0, 1.12, t / dur('motiv'))} dx={s[0]} dy={s[1]}>
      <Glow x={540} y={900} r={700} c="#ff8a2a" o={.5 + k * .4} id="motG" />
      <g transform="translate(540,920) scale(3.4)"><path d="M-100,-20 C-104,-100 -50,-128 0,-128 C50,-128 104,-100 100,-20 C98,40 70,84 24,98 Q0,104 -24,98 C-70,84 -98,40 -100,-20 Z" fill="#f6cfae" />
        <Face t={T} expr="determined" L={{ skin: '#f6cfae', skinSh: '#e3a989', hair: '#2f231f', iris: '#ff6a00' } as any} seed={9} eye={[0, 0]} noBlink />
        {[-1, 1].map(sd => <g key={sd}><ellipse cx={sd * 42} cy={10} rx={34} ry={40} fill="#ffb020" opacity={.25 + k * .5} /><path d={`M${sd * 42 - 14},-10 Q${sd * 42},${-60 - k * 40} ${sd * 42 + 14},-10 Z`} fill="#ffd23f" opacity={k} /></g>)}
        <path d="M-104,10 C-118,-70 -80,-128 -20,-132 C40,-138 104,-108 108,-30 L112,8 C96,-30 86,-44 70,-52 L76,-18 C58,-44 40,-58 18,-62 L22,-30 C4,-52 -16,-58 -34,-56 L-30,-26 C-48,-46 -62,-50 -76,-44 L-80,-6 C-90,-20 -96,-10 -104,10 Z" fill="#2f231f" /></g>
    </Cam></Frame>
    <AbsoluteFill><div style={html({ left: 90, width: 900, top: 1300, height: 70, borderRadius: 35, background: 'rgba(0,0,0,.5)', border: '5px solid #ffd23f', overflow: 'hidden' })}>
      <div style={{ width: `${Math.min(100, k * 140)}%`, height: '100%', background: 'linear-gradient(90deg, #ffd23f, #ff5a1a)' }} /></div>
      <div style={html({ left: 0, width: 1080, top: 1390, textAlign: 'center', fontSize: 44, fontWeight: 900, color: '#ffd23f', WebkitTextStroke: '8px #14121c', paintOrder: 'stroke fill' })}>МОТИВАЦИЯ</div>
      <div style={html({ left: 0, width: 1080, top: 1450, textAlign: 'center', fontSize: boom ? 150 : 120, fontWeight: 900, color: boom ? '#ff4a2a' : '#fff', WebkitTextStroke: '14px #14121c', paintOrder: 'stroke fill', transform: `scale(${boom ? lerp(1.4, 1, out(win(t, 1.5, 1.8))) : 1})` })}>+{pct}%</div></AbsoluteFill></>); };

// ───────────── 14. Лагерь бесов ─────────────
export const CampScene: React.FC<{ T: number; turn?: number; dance?: boolean; dent?: number; children?: React.ReactNode }> = ({ T, turn = 0, dance = true, dent = 0, children }) => (<g>
  <ImpCamp t={T} />
  <Cage x={180} y={1330} s={.8} t={T}><Person x={0} y={-30} s={.62} t={T} look="elf2" expr="sad" pose={POSES.armsUp} /></Cage>
  <Cage x={900} y={1330} s={.8} t={T}><Person x={0} y={-30} s={.62} t={T + 1} look="elf3" expr="scared" /></Cage>
  {[[380, 1420, 0], [700, 1430, 1], [470, 1500, 2], [640, 1520, 3]].map(([x, y, sd]) => <Imp key={sd} x={x} y={y} s={.62} t={T} seed={sd} state={turn > 0 ? 'turn' : dance ? 'dance' : 'stand'} flip={turn > 0 ? false : sd % 2 === 1} look={turn} />)}
  <Cauldron x={545} y={1440} s={.7} t={T} dent={dent} />
  {children}
</g>);
export const Camp: React.FC<P> = ({ t, T }) => { const beat = (t % .5) < .08;
  return (<><Frame bg="#120a24"><Cam z={lerp(1.0, 1.1, io(win(t, 0, dur('camp'))))} fy={1300} dy={-200 + (beat ? 4 : 0)}><CampScene T={T}>
    <g transform="translate(960,1600)"><Imp x={0} y={0} s={.55} t={T} seed={3} state="stand" flip /><ellipse cx={-90} cy={-110} rx={60} ry={24} fill="#d8c8a8" /><rect x={-150} y={-110} width={120} height={70} fill="#8a3a2a" />
      <path d={`M-40,-160 L${beat ? -80 : -60},-120`} stroke="#5a3a24" strokeWidth={10} strokeLinecap="round" /></g>
  </CampScene></Cam></Frame>
    {beat && <Onomato t={t} t0={t - .01} x={860} y={800} text="БУМ" col="#ff9a5a" size={80} rot={6} dur={.1} />}
    <Tag t={t} t0={1.4} x={70} y={480} title="БЕС" sub="ПООДИНОЧКЕ — СЛАБАК" col={C.red} w={460} /></>); };
