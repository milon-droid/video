// «Блэкаут» с.2 — планы первой половины: дверь → Алишер → кухня в темноте → воспоминание о метро → решение идти.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person, PhoneGlow, Who, Expr, RigDefs } from '../s1/rig';
import { Kitchen } from '../s1/sets';
import { Back } from '../s1/ShotsB';
import { Peep, Pulse } from '../s1/ShotsC';
import { Title, GrandpaShot } from '../s1/ShotsA';
import { ChatScreen, ARU_HIST, ARU_TAXI } from '../s1/ui';
import { spr } from '../anim';
import { Frame2, tk, ShotP } from './common2';
import { VO_AT, D } from './timeline.mjs';
import { PlateImg } from './sets2';
import { AbayBack, RoadLayer, NearWalk } from './flat/sets';
import { FDefs, Layer, Crowd } from './flat/street';
import { P, Cam, ease, win, clamp, lerp, mix, noise, hash, handheld, InWorld, Walker, Torch, poly, shake } from './kit';

// размытая тёмная кухня за героями (как в с.1 «go»/«confess»), v2: кухня различима, огоньки свечей, лунный луч из окна, пыль в луче
const KBG: React.FC<{ t: number; cx?: number; cy?: number; z?: number; blur?: number }> = ({ t, cx = 1500, cy = 900, z = 1.15, blur = 8 }) =>
  <g><g style={{ filter: `blur(${blur}px) brightness(1.35)` }}><Kitchen t={t} v={{ cx, cy, z }} dark={.8} routerRed ironOn={0} /></g>
    <path d="M760,0 L1080,0 L1080,520 L380,1400 L120,1400Z" fill="#9fb8e8" opacity={.07} style={{ filter: 'blur(30px)', mixBlendMode: 'screen' } as any} />
    {Array.from({ length: 14 }, (_, i) => { const y = (hash(i) * 1300 + t * (12 + hash(i + 2) * 20)) % 1300; return <circle key={i} cx={420 + hash(i + 5) * 620 - y * .3} cy={y} r={2 + hash(i + 7) * 2} fill="#cfe0ff" opacity={.35} />; })}
    {[[180, 1000, 1], [900, 1080, .7], [330, 1180, .5]].map(([x, y, o], i) => <g key={i} style={{ mixBlendMode: 'screen' } as any}><circle cx={x} cy={y} r={70} fill="#ffb24a" opacity={.22 * o * (.85 + .15 * Math.sin(t * 7 + i * 2))} style={{ filter: 'blur(16px)' }} /><circle cx={x} cy={y} r={22} fill="#ffd890" opacity={.5 * o} style={{ filter: 'blur(5px)' }} /></g>)}
  </g>;
// улица за героем в крупном плане: тот же проспект, сильно размыт; фары и фонарики — боке
// улица за героем в крупном плане (2026-12-14, 2D): тот же проспект Абая, что в общих планах (flat/sets), размыт как глубина резкости
const StreetBG: React.FC<{ t: number; pan: number }> = ({ t, pan }) => { const cam = { x: (pan - 1500) * .4, z: 1.7, y: 330 };
  return <g style={{ filter: 'blur(7px) brightness(1.05)' }}><FDefs /><AbayBack t={t} cam={cam} /><RoadLayer t={t} cam={cam} cars={BG_CARS} /><NearWalk t={t} cam={cam} />
    <Layer cam={cam} p={1}><Crowd y0={1380} y1={1520} n={9} t={t} s0={.22} s1={.28} seed={13} /></Layer></g>; };
const BG_CARS = [{ x0: 80, v: 0, lane: 4, col: '#d8d8dc' }, { x0: 620, v: 0, lane: 4, kind: 'suv', col: '#1e2028' }, { x0: 300, v: 0, lane: 1, kind: 'taxi', col: '#e8e8ec' }, { x0: 900, v: 0, lane: 2, col: '#8a2a2a' }];
const OTS: Partial<Record<Who, Who>> = { dias: 'beka', beka: 'alik', alik: 'alish', alish: 'dias' };
// крупный план героя в тёмной кухне, свет телефонов снизу; ots — размытое плечо соседа на переднем плане (глубина)
export const Close: React.FC<{ t: number; T: number; who: Who; expr: Expr; look?: [number, number]; x?: number; s?: number; bg?: [number, number]; outfit?: 'jacket' | 'base'; arms?: any; lt?: number; hx?: number; push?: number; y?: number; key2?: string; ots?: Who | null; out?: boolean; bgEl?: React.ReactNode; tw?: string }> =
  ({ t, T, who, expr, look = [0, 0], x = 500, s = 1.9, bg = [1500, 900], outfit, arms, lt = 0, hx = 0, push = .06, y = 760, key2 = 'cl', ots, out, bgEl, tw }) => { const [jx, jy] = handheld(t, 3, key2 + who);
  const o2 = ots === undefined ? OTS[who] : ots; const side = look[0] > .15 ? -1 : 1; // плечо — с той стороны, куда герой НЕ смотрит… смотрит на соседа
  const px = x + side * -40;
  return (<AbsoluteFill><Frame2 bg="#03050b"><g transform={`translate(${-jx * 1.5},${-jy})`}>{bgEl ? bgEl : out ? <StreetBG t={t} pan={bg[0]} /> : <KBG t={t} cx={bg[0]} cy={bg[1]} blur={9} />}</g>
    <g transform={`translate(${540 + jx},${760 + jy}) scale(${1 + push * ease(t - lt, 0, 3)}) translate(-540,-760)`}>
      <Person who={who} x={px} y={y} s={s} t={t} hx={hx} expr={expr} talk={tk(tw ?? who, T)} seed={2} look={look} L={{ dark: out ? .62 : .78 }} rimId="rimCold" outfit={outfit}
        arms={arms || [{ hand: [-90, 540], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }]} /></g>
    {!out && <PhoneGlow x={540} y={1700} r={900} o={.6} />}
    {out && <><PhoneGlow x={px - 120} y={y + 700} r={760} c="#ffb46a" o={.9} /><rect width={1080} height={1920} fill="#ff9a4a" opacity={.06} style={{ mixBlendMode: 'soft-light' } as any} /></>}
    {o2 && <g style={{ filter: 'blur(14px)' }} transform={`translate(${jx * 2.2},${jy * 1.5})`}><Person who={o2} x={side > 0 ? 1160 : -80} y={980} s={3.1} t={t} seed={5} backView L={{ dark: .95 }} rimId={out ? 'rimCold' : 'rimWarm'} outfit={undefined} /></g>}
  </Frame2></AbsoluteFill>); };

// ── 1. ХУК: удары → голос из-за двери → дверь открывается, в луче фонаря — Алишер, пар изо рта ──
const HOOK_HITS = [.1, .3, .5];
const Steam: React.FC<{ t: number; x: number; y: number; s?: number; per?: number }> = ({ t, x, y, s = 1, per = 1.3 }) => (<g>{[0, 1, 2].map(i => { const a = ((t + i * per / 3) % per) / per;
  return <ellipse key={i} cx={x + a * 60 * s} cy={y - a * 90 * s} rx={(20 + a * 70) * s} ry={(12 + a * 40) * s} fill="#dfe8f5" opacity={(1 - a) * .35 * Math.min(1, a * 6)} style={{ filter: `blur(${8 * s}px)` }} />; })}</g>);
export const Hook2: React.FC<ShotP> = ({ t, T }) => {
  const open = ease(t, 1.95, 2.9); const last = HOOK_HITS.filter(h => h <= t).pop() ?? -9; const k = Math.max(0, 1 - (t - last) * 6);
  const z = t < 2 ? lerp(1, 1.06, t / 2) : lerp(1.0, 1.32, ease(t, 2.6, 5.4)); const [jx, jy] = [Math.sin(t * 80) * 10 * k, Math.cos(t * 67) * 8 * k]; const [hx, hy] = handheld(t, 5, 'hk');
  const dx = 250, dw = 580, dy = 380, dh = 1300; const panelX = lerp(dx + dw, dx + 60, open); // дверь открывается внутрь, петли слева: правый край уходит к нам и влево
  const beam = t < 2.2 ? .6 : 1;
  return (<AbsoluteFill><Frame2 bg="#000" id="hk">
    <g transform={`translate(${jx + hx},${jy + hy}) translate(540,900) scale(${z}) translate(-540,-900)`}>
      <rect width={1080} height={1920} fill="#07080c" />
      <path d="M200,330 L880,330 L850,360 L230,360Z" fill="#1c1a1f" /><path d="M200,330 L230,360 L230,1700 L200,1740Z" fill="#232127" /><path d="M880,330 L850,360 L850,1700 L880,1740Z" fill="#121116" />
      {/* проём: тёмная площадка, перила, мёртвая аварийная лампа */}
      <rect x={dx} y={dy} width={dw} height={dh} fill="#0b0d14" />
      <path d={`M${dx},${dy + 760} L${dx + dw},${dy + 700}`} stroke="#1c2030" strokeWidth={14} /><path d={`M${dx + 120},${dy + 700} L${dx + 120},${dy + 1000} M${dx + 300},${dy + 690} L${dx + 300},${dy + 1000}`} stroke="#151826" strokeWidth={8} />
      <rect x={dx + 380} y={dy + 40} width={80} height={36} rx={6} fill="#1a1c22" /><rect x={dx + 388} y={dy + 46} width={64} height={24} rx={4} fill="#2a2a26" />
      {open > .05 && <g opacity={clamp(open * 2)}>
        <Person who="alish" x={560} y={760} s={1.12} t={t} expr={t > 3.8 ? 'worried' : 'shock'} talk={tk('alish', T)} seed={3} look={[-.2, .1]} L={{ dark: .55 }} rimId="rimCold" hx={-.1}
          arms={[{ hand: [-140, 230], pose: 'open_palm', hint: [-1, .5] }, { hand: [110, 520], pose: 'relaxed' }]} />
        <Steam t={t} x={590} y={850} s={1.1} per={1.1} />
      </g>}
      {/* полотно двери */}
      <path d={`M${dx},${dy} L${panelX},${dy - (dx + dw - panelX) * .12} L${panelX},${dy + dh + (dx + dw - panelX) * .12} L${dx},${dy + dh}Z`} fill="#2e1812" />
      <path d={`M${dx},${dy} L${panelX},${dy - (dx + dw - panelX) * .12} L${panelX},${dy + dh + (dx + dw - panelX) * .12} L${dx},${dy + dh}Z`} fill="#000" opacity={open * .45} />
      {open < .15 && <><circle cx={540} cy={640} r={14} fill="#c9a24a" /><rect x={765} y={980} width={40} height={150} rx={10} fill="#a8883a" /><rect x={723} y={1050} width={70} height={20} rx={10} fill="#c9a24a" transform={`rotate(${t > 1.8 ? -24 : 0} 785 1060)`} /></>}
      {/* луч фонарика Беки: сначала по двери, потом в лицо Алишеру */}
      <g style={{ mixBlendMode: 'screen' } as any}>
        <ellipse cx={lerp(600, 560, open)} cy={lerp(900, 640, open)} rx={lerp(330, 240, open)} ry={lerp(520, 300, open)} fill="#fff3d0" opacity={.18 * beam} style={{ filter: 'blur(40px)' }} />
        <path d={`M980,1920 L${lerp(300, 380, open)},${lerp(600, 420, open)} L${lerp(900, 760, open)},${lerp(1000, 760, open)}Z`} fill="#fff3d0" opacity={.06 * beam} style={{ filter: 'blur(24px)' }} /></g>
      {HOOK_HITS.filter(h => h <= t && t - h < .8).map((h, i) => [0, 1].map(j => <circle key={i + '-' + j} cx={330 + hash(h * 10 + j) * 420} cy={420 + (t - h) * 200 + hash(j) * 120} r={2} fill="#d8c8b0" opacity={(1 - (t - h) / .8) * .5} />))}
      {/* v5: тёплая полоска света из-под двери (фонарик за дверью) и тени ног — первый кадр не чёрный */}{open < .3 && <g opacity={1 - open / .3}>
        <rect x={dx + 10} y={dy + dh - 16} width={dw - 20} height={16} fill="#ffc27a" opacity={.85 + .15 * Math.sin(t * 13)} />
        <path d={`M${dx - 40},${dy + dh} L${dx + dw + 40},${dy + dh} L${dx + dw + 260},${dy + dh + 260} L${dx - 260},${dy + dh + 260}Z`} fill="#ffb05a" opacity={.28} style={{ filter: 'blur(18px)' }} />
        {[dx + 200, dx + 330].map((x, i) => <rect key={i} x={x + Math.sin(t * 3 + i) * 6} y={dy + dh - 16} width={70} height={16} fill="#0a0806" />)}
        <rect x={dx} y={dy} width={dw} height={dh} fill="#ffb05a" opacity={.05} /></g>}
    </g>
    {/* герои спиной на переднем плане (как в финале с.1), Бека светит */}
    <g transform={`translate(0,${-k * 12})`}><Back who="dias" x={130} y={1600} s={1.35} t={t} turn={open > .5 ? .2 : 0} /></g>
    <g transform={`translate(0,${-k * 12})`}><Back who="alik" x={950} y={1620} s={1.4} t={t} turn={-.3} /></g>
    <g transform={`translate(0,${-k * 14})`}><Back who="beka" x={700} y={1700} s={1.5} t={t} turn={tk('beka', T) ? -.5 : -.2} /></g>
  </Frame2><Pulse t={t} bpm={t > 2 ? 140 : 110} o={t < 2.4 ? .7 : .35} /></AbsoluteFill>);
};

// ── 2. ЗАСТАВКА (как с.1, текст серии 2) ──
// 2026-12-18 автор: «верни заставку как было ранее» — без мёртвых лампочек и фронта до середины
export const Title2: React.FC<ShotP> = (p) => <Title {...p} ser="СЕРИЯ 2" name="ХАОС НА УЛИЦАХ" />;

// ── 3. БИРКА АЛИШЕРА (v5, «некреативно» → чек турникета метро): лента журнала входов разматывается вниз — опоздание за опозданием, внизу штамп «СЕГОДНЯ — ВОВРЕМЯ» ──
const LOG = [['ПН', '08:40', '+40'], ['ВТ', '08:25', '+25'], ['СР', '09:10', '+70'], ['ЧТ', '08:15', '+15'], ['ПТ', '08:55', '+55'], ['ПН', '08:31', '+31'], ['ВТ', '08:48', '+48']];
const AlishTag: React.FC<{ t: number; a: number; st: number }> = ({ t, a, st }) => { if (t < a) return null; const k = spr(t, a, { damping: 14, stiffness: 160 }); const s2 = spr(t, st, { damping: 9, stiffness: 260 });
  const unroll = ease(t, a + .1, st - .15); const H = 210 + unroll * 560; const zz = Array.from({ length: 18 }, (_, i) => `${i * 25},${i % 2 ? 0 : 14}`).join(' ');
  return (<div style={{ position: 'absolute', left: 60, top: 170, transform: `translateY(${(1 - k) * -120}px) rotate(${lerp(-9, -4, k)}deg)`, opacity: clamp(k * 1.5), filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.65))' }}>
    {/* щель турникета, из которой лезет лента */}<div style={{ width: 470, height: 34, borderRadius: 10, background: 'linear-gradient(#3a4256,#1a1f2c)', border: '2px solid #5a6478', position: 'relative', zIndex: 2 }}>
      <div style={{ position: 'absolute', left: 20, top: 8, fontFamily: 'JBM', fontWeight: 800, fontSize: 16, color: '#ffd27a', letterSpacing: 2 }}>● МЕТРО · ТУРНИКЕТ 07</div></div>
    <div style={{ marginLeft: 22, width: 426, height: H, overflow: 'hidden', background: 'linear-gradient(90deg,#efeadf,#fbf8f1 40%,#e9e3d6)', padding: '16px 22px 0', fontFamily: 'JBM', fontWeight: 700, color: '#1d1a16', position: 'relative' }}>
      <div style={{ fontSize: 20, letterSpacing: 2, color: '#5a5448' }}>ЖУРНАЛ ВХОДОВ · КАРТА 4417</div>
      <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 52, marginTop: 4 }}>АЛИШЕР</div>
      <div style={{ fontSize: 21, color: '#5a5448' }}>Калкаман → «Байконур» · 20 км</div>
      <div style={{ borderTop: '3px dashed #9a9284', margin: '12px 0 8px' }} />
      {LOG.map(([d, tm, late], i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 27, lineHeight: 1.45 }}><span>{d} {tm}</span><span style={{ color: '#b3261e', fontWeight: 800 }}>опоздал {late}</span></div>)}
      <div style={{ borderTop: '3px dashed #9a9284', margin: '8px 0 6px' }} />
      <div style={{ fontSize: 27, fontWeight: 800 }}>ОПОЗДАНИЙ: <span style={{ color: '#b3261e' }}>47 из 47</span></div>
    </div>
    <svg width={470} height={16} style={{ display: 'block', marginLeft: 22 }}><polygon points={`0,0 ${zz} 426,0`} fill="#ece6d9" /></svg>
    {t > st && <div style={{ position: 'absolute', left: 120, top: 520, transform: `rotate(-14deg) scale(${lerp(2.4, 1, s2)})`, opacity: clamp(s2 * 2), padding: '8px 16px', border: '6px solid #1f7a3a', borderRadius: 10, fontFamily: 'Unb', fontWeight: 900, fontSize: 40, color: '#1f7a3a', background: 'rgba(240,250,240,.55)', lineHeight: 1.05, textAlign: 'center' }}>СЕГОДНЯ<br />ВОВРЕМЯ</div>}
  </div>); };
export const Tag: React.FC<ShotP> = ({ t, T }) => { const br = Math.sin(t * 7) * .5 + .5; /* тяжёлое дыхание — плечи ходят */
  return (<AbsoluteFill><Close t={t} T={T} who="alish" expr={t < 2 ? 'shock' : 'worried'} look={[.3, .1]} s={2.0} y={720 + br * 10} bg={[1700, 860]} push={.08}
    arms={[{ hand: [-120, 560], pose: 'relaxed' }, { hand: [90, 380], pose: 'phone_grip', item: 'phone', wrist: -10, itemOn: 1, glow: '#dff0ff' }]} />
    <AlishTag t={t} a={.35} st={tagStamp(T, t)} /></AbsoluteFill>); };
// штамп «ВОВРЕМЯ» — на слове «вовремя» (конец n2)
const tagStamp = (T: number, t: number) => VO_AT('n2') - (T - t) + D.n2 * .72;

// ── 4. КУХНЯ В ТЕМНОТЕ: Алишер жадно пьёт воду, руки дрожат; Диас спрашивает ──
export const Gulp: React.FC<ShotP> = ({ t, T }) => { const sip = ease(t, .3, .7); const tr = Math.sin(t * 40) * 4; const [jx, jy] = handheld(t, 3, 'gu');
  return (<AbsoluteFill><Frame2 bg="#03050b"><KBG t={t} cx={1300} cy={860} blur={9} />
    <g transform={`translate(${jx},${jy})`}>
      <Person who="alish" x={620} y={700} s={1.55} t={t} expr={sip > .5 && !tk('alish', T) ? 'focus' : 'worried'} talk={tk('alish', T)} seed={3} look={[-.3, sip > .5 ? -.3 : 0]} L={{ dark: .9 }} rimId="rimCold" hx={-.2} tilt={sip * -6}
        arms={[{ hand: [lerp(-60, -20, sip) + tr, lerp(420, 150, sip)], pose: 'cup_grip', item: 'cup', hint: [-1, .6] }, { hand: [100, 540], pose: 'relaxed' }]} />
      <Back who="dias" x={160} y={1560} s={1.3} t={t} turn={tk('dias', T) ? .5 : .3} />
    </g>
    <PhoneGlow x={300} y={1500} r={900} o={.55} />
  </Frame2></AbsoluteFill>); };

// ── 5. ВОСПОМИНАНИЕ: вагон метро — резкое торможение, люди валятся, лампы гаснут рядами. Холодная «плёнка». ──
const Film: React.FC<{ t: number; children: React.ReactNode; glitch?: boolean }> = ({ t, children, glitch }) => { const fl = .9 + .1 * noise('flm', t, 18);
  return (<AbsoluteFill style={{ background: '#000' }}>
    <AbsoluteFill style={{ filter: `grayscale(.2) sepia(.3) brightness(${fl * 1.08}) contrast(1.1)` /* v5: воспоминание тёплое, не серое */, transform: glitch ? `translateX(${Math.sin(t * 300) * 24}px)` : undefined }}>{children}</AbsoluteFill>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><defs><filter id="flG"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves={2} seed={Math.floor(t * 24) % 40} /><feColorMatrix type="saturate" values="0" /></filter></defs>
      <rect width={1080} height={1920} filter="url(#flG)" opacity={.13} style={{ mixBlendMode: 'overlay' } as any} />
      {[0, 1].map(i => <rect key={i} x={(hash(Math.floor(t * 12) + i * 7) * 1080)} y={0} width={2} height={1920} fill="#fff" opacity={.12} />)}
      <rect x={14} y={14} width={1052} height={1892} rx={34} fill="none" stroke="#9fb4d0" strokeWidth={3} opacity={.3} />{/* v8: тонкая рамка воспоминания, без чёрных полей */}
      <text x={70} y={300} fontFamily="JBM" fontWeight={700} fontSize={34} fill="#cfe0f5" opacity={.8}>◀◀ 20:03 · МЕТРО</text>
      {glitch && Array.from({ length: 6 }, (_, i) => <rect key={i} x={0} y={hash(Math.floor(t * 30) + i) * 1920} width={1080} height={10 + hash(i) * 60} fill={i % 2 ? '#7fb3ff' : '#e5383b'} opacity={.35} />)}
    </svg></AbsoluteFill>); };
export const MetroCar: React.FC<{ t: number; brake: number; lamps: number; c: Cam; phones?: number; id: string; speed?: number }> = ({ t, brake, lamps, c, id, speed = 1 }) => {
  // v2: вагон с объёмом — диваны вдоль стен, поручни под потолком с ручками, стойки, окна с огнями тоннеля, торцевая дверь в соседний вагон, блики на полу
  const p = P(c); const L = 2200, H = 230, W = 145, N = 10, SL = L / N; const lit = (z: number) => clamp(lamps * 2 - z / L * 1.2);
  const dk = (col: string, z: number, l: number) => mix(mix(col, '#05070a', 1 - l * .85), '#05070a', clamp((z - c.z) / 2600) * .55);
  const q = (pts: [number, number, number][]) => poly(pts.map(v => p(...v)));
  const segs: React.ReactNode[] = [];
  // торцевая стена с дверью: в соседнем вагоне ещё горит свет (гаснет позже)
  const zE = L + 40, lE = lit(zE);
  segs.push(<g key="end"><path d={q([[-W, 0, zE], [-W, -H, zE], [W, -H, zE], [W, 0, zE]])} fill={dk('#7c8796', zE, lE)} />
    <path d={q([[-48, -4, zE], [-48, -200, zE], [48, -200, zE], [48, -4, zE]])} fill={dk('#4a5262', zE, lE)} />
    <path d={q([[-36, -110, zE], [-36, -188, zE], [36, -188, zE], [36, -110, zE]])} fill={lamps > .3 ? '#cfe2f0' : '#0a0e14'} opacity={.9} />
    {/* 2026-12-14: схема 1-й линии над торцевой дверью (как в вагонах метро Алматы): красная линия, «Байқоңыр» выделена */}
    {(() => { const a = p(-W + 12, -226, zE), b = p(W - 12, -206, zE); const w = b[0] - a[0], h = b[1] - a[1]; const n = 9; return <g opacity={.35 + lE * .65}>
      <rect x={a[0]} y={a[1]} width={w} height={h} fill="#eef0f2" />{<line x1={a[0] + w * .06} x2={a[0] + w * .94} y1={a[1] + h * .4} y2={a[1] + h * .4} stroke="#d8262a" strokeWidth={h * .12} />}
      {Array.from({ length: n }, (_, k) => <circle key={k} cx={a[0] + w * (.06 + k * .88 / (n - 1))} cy={a[1] + h * .4} r={h * (k === 4 ? .16 : .1)} fill={k === 4 ? '#d8262a' : '#fff'} stroke="#d8262a" strokeWidth={h * .04} />)}
      <text x={a[0] + w * (.06 + 4 * .88 / 8)} y={a[1] + h * .86} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={h * .26} fill="#1a1c22">Байқоңыр</text></g>; })()}</g>);
  for (let i = N - 1; i >= 0; i--) { const za = i * SL + 40, zb = za + SL; const l = lit(za), zm = (za + zb) / 2;
    const wallX = (sx: number, y0: number, y1: number, z0 = za, z1 = zb, xx = W) => q([[sx * xx, y0, z0], [sx * xx, y1, z0], [sx * xx, y1, z1], [sx * xx, y0, z1]]);
    segs.push(<g key={i}>
      {/* потолок: свод из двух скатов + светильник посередине */}
      {[-1, 1].map(sx => <path key={'c' + sx} d={q([[sx * W, -H + 20, za], [sx * 40, -H, za], [sx * 40, -H, zb], [sx * W, -H + 20, zb]])} fill={dk(sx < 0 ? '#7a8492' : '#6e7886', zm, l)} />)}
      <path d={q([[-16, -H + 1, za + 26], [16, -H + 1, za + 26], [16, -H + 1, zb - 26], [-16, -H + 1, zb - 26]])} fill={l > .5 ? '#cfdbe6' : dk('#2a3038', zm, 0)} />
      {[-1, 1].map(sx => <g key={sx}>
        {/* стена: нижняя панель, окно (тоннель + бегущие огни), простенок */}
        <path d={wallX(sx, 0, -H + 20)} fill={dk(sx < 0 ? '#8e98a6' : '#7e8896', zm, l)} />
        <path d={wallX(sx, -175, -105, za + 22, zb - 22)} fill="#04060a" />
        {speed > 0 && Array.from({ length: 2 }, (_, k) => { const ph = ((t * 2.6 * speed + k * .5 + i * .37) % 1); const z0 = za + 22 + ph * (SL - 44); const z1 = Math.min(zb - 22, z0 + 30 + speed * 60);
          return <path key={'tl' + k} d={wallX(sx, -150, -138, z0, z1, W - 1)} fill="#ffd9a0" opacity={.55 * speed} style={{ filter: 'blur(2px)' }} />; })}
        <path d={q([[sx * W, -175, za + 22], [sx * W, -175, zb - 22], [sx * (W - 10), -175, zb - 22], [sx * (W - 10), -175, za + 22]])} fill={dk('#c8d0dc', zm, l)} />
        {/* диван: сиденье (верх), фасад, спинка */}
        <path d={q([[sx * W, -60, za + 6], [sx * W, -60, zb - 6], [sx * (W - 52), -48, zb - 6], [sx * (W - 52), -48, za + 6]])} fill={dk('#2f5ea8', zm, l)} />
        <path d={q([[sx * (W - 52), -48, za + 6], [sx * (W - 52), -48, zb - 6], [sx * (W - 50), -8, zb - 6], [sx * (W - 50), -8, za + 6]])} fill={dk('#1c3a6e', zm, l)} />
        <path d={q([[sx * W, -60, za + 6], [sx * W, -100, za + 6], [sx * W, -100, zb - 6], [sx * W, -60, zb - 6]])} fill={dk('#26508e', zm, l)} />
        {/* поручень под потолком + ручки */}
        {(() => { const a = p(sx * 95, -196, za), b = p(sx * 95, -196, zb); return <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={dk('#e6ecf2', zm, l)} strokeWidth={Math.max(1, 5 * a[2])} />; })()}
        {[.3, .7].map(f => { const z = za + SL * f; const sw = Math.sin(t * 3 + i + f * 5) * 4 + brake * 26; const a = p(sx * 95, -196, z), b = p(sx * 95 + 0, -164, z + sw); return <g key={f}>
          <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={dk('#d8dee6', z, l)} strokeWidth={Math.max(1, 3 * a[2])} /><circle cx={b[0]} cy={b[1] + 7 * b[2]} r={7 * b[2]} fill="none" stroke={dk('#d8dee6', z, l)} strokeWidth={Math.max(1, 3 * b[2])} /></g>; })}
        {/* вертикальная стойка у дивана */}
        {(() => { const a = p(sx * 60, 0, za + 8), b = p(sx * 60, -196, za + 8); return <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={dk('#eef2f6', za, l)} strokeWidth={Math.max(2, 5 * a[2])} />; })()}
      </g>)}
      {/* пол: линолеум + отблеск ламп */}
      <path d={q([[-W, 0, za], [W, 0, za], [W, 0, zb], [-W, 0, zb]])} fill={dk('#565a62', zm, l)} />
      {l > .3 && <path d={q([[-28, 0, za + 30], [28, 0, za + 30], [28, 0, zb - 30], [-28, 0, zb - 30]])} fill="#e8f2ff" opacity={.14 * l} style={{ filter: 'blur(4px)' }} />}
    </g>); }
  return <g>{segs}</g>; };
export const Metro: React.FC<ShotP> = ({ t, T }) => { const brake = ease(t, .1, .5) - ease(t, .9, 1.4) * .6; const lamps = 1 - ease(t, 1.2, 2.0) * .8; const glitch = t > 1.5 && t < 1.64;
  const [sx, sy] = shake(t, .1, .8, 18); const c: Cam = { x: 0, y: -135, z: -30, f: 900, cy: 960 };
  const people: [Who, number, number, number][] = [['g4', -85, 330, 1], ['wash', 80, 470, 2], ['c1', -60, 700, 3], ['clerk', 90, 950, 4], ['c2', 20, 1250, 5]]; // 2026-12-11: все разные (возраст, шапки, одежда)
  return (<Film t={t} glitch={glitch}><AbsoluteFill style={{ background: '#05070a' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><Frame2Defs />
    <g transform={`translate(${sx},${sy})`}><MetroCar t={t} brake={brake} lamps={lamps} c={c} id="mc" speed={1 - ease(t, .1, 1.2)} />
      {/* сидят на диванах вдоль стен (лицом к проходу) */}{([['babu', -112, 620, 11], ['dad', 112, 840, 12], ['melon', -112, 1300, 13], ['g2', 112, 1500, 14], ['c3', -112, 1900, 15]] as [Who, number, number, number][]).map(([w, X, Z, sd]) =>
        <g key={'s' + sd} transform={(() => { const [x, y] = P(c)(X, 0, Z); return `rotate(${brake * 8} ${x} ${y})`; })()}><InWorld c={c} who={w} X={X} Z={Z} t={t} seed={sd} pose="sit" dark={lerp(.3, .66, 1 - lamps)} expr={brake > .3 ? 'shock' : 'neutral'} look={[X < 0 ? .5 : -.5, 0]} hx={X < 0 ? .35 : -.35} rimId="rimCold" /></g>)}
      {people.sort((a, b) => b[2] - a[2]).map(([w, X, Z, sd]) => <g key={sd} transform={(() => { const [x, y] = P(c)(X, 0, Z); return `rotate(${brake * 14} ${x} ${y})`; })()}>
        <InWorld c={c} who={w} X={X} Z={Z} t={t} seed={sd} dark={lerp(.2, .62, 1 - lamps)} expr={brake > .3 ? 'shock' : sd % 2 ? 'neutral' : 'focus'} rimId="rimCold" look={brake > .3 ? [X < 0 ? .4 : -.4, -.1] : sd % 2 ? [.2, .3] : [-.3, 0]}
          lean={Math.sin(t * 1.7 + sd) * 2.5 + brake * 6}
          arms={sd % 2 ? [{ hand: [-70 * Math.sign(X || 1), -150], pose: 'fist', hint: [-1, -.2] }, { hand: [90, 540], pose: 'relaxed' }] : [{ hand: [-110, 560], pose: 'relaxed' }, { hand: [40, 360], pose: 'phone_grip', item: 'phoneScreen', itemOn: lamps > .5 ? .7 : 1, hint: [1, .5] }]} /></g>)}
      <g transform={`rotate(${brake * 10} 560 1700)`}><InWorld c={c} who="alish" X={40} Z={230} t={t} seed={7} dark={lerp(.2, .5, 1 - lamps)} expr={brake > .3 ? 'shock' : 'neutral'} look={[0, 0]}
        arms={[{ hand: [-150, 120], pose: 'fist', hint: [-1, -.2] }, { hand: [100, 520], pose: 'relaxed' }]} /></g>
      {lamps < .2 && [[380, 980], [700, 1060], [520, 1180]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={60} fill="#dff0ff" opacity={.12 + .08 * Math.sin(t * 7 + i)} style={{ filter: 'blur(10px)' }} />)}
      <rect width={1080} height={1920} fill="#000" opacity={(1 - lamps) * .12} />
      {/* v8: аварийная лампа у торца — тусклый красный, мигает; без неё кадр был чёрным */}<rect width={1080} height={1920} fill="#ff2a20" opacity={(1 - lamps) * (.07 + .04 * Math.sin(t * 9))} style={{ mixBlendMode: 'screen' } as any} />
      {lamps < .6 && [[300, 1050, 0], [760, 1120, 1], [520, 1500, 2], [240, 1380, 3]].map(([x, y, i]) => <circle key={'ph' + i} cx={x} cy={y} r={150} fill="#e8f4ff" opacity={(1 - lamps) * (.3 + .06 * Math.sin(t * 5 + i))} style={{ filter: 'blur(40px)', mixBlendMode: 'screen' } as any} />)}
    </g></svg></AbsoluteFill></Film>); };
const Frame2Defs: React.FC = () => <><RigDefs rim="#8fc8ff" /><RigDefs id="rimCold" rim="#8fc8ff" /></>;

// ── 6. ТОННЕЛЬ: цепочка людей идёт по шпалам с фонариками к платформе (одноточечная перспектива) ──
export const Tunnel: React.FC<ShotP> = ({ t }) => { const c: Cam = { x: 0, y: -165, z: -120 + t * 60, f: 980, cy: 980 }; const p = P(c);
  // v2: тоннель из тюбингов — сегменты стен и свода (освещены только фонариками: светлее рядом с людьми), кабели, шпалы, щебень, мёртвый светофор
  const R = 280, arc = (i: number, z: number, r = R) => { const a = Math.PI + i / 12 * Math.PI; return p(Math.cos(a) * r, -R * .9 + Math.sin(a) * R * .9 - 40, z); };
  const torchAt = (z: number) => clamp(1 - Math.min(...[0, 1, 2, 3, 4, 5].map(i => Math.abs(z - (150 + i * 260 + t * 70)))) / 500);
  const rings: React.ReactNode[] = []; for (let z = 4200; z > c.z + 60; z -= 150) { const z2 = z + 150; const k = clamp(1 - (z - c.z) / 4000); const lt = torchAt(z) * k;
    for (let i = 0; i < 12; i++) { const col = mix(mix(mix('#141820', '#7a5e40', lt * .9 + k * .2), '#000000', i > 3 && i < 8 ? .25 : 0), '#2a2018', hash(z * .01 + i) * .25); // v8: тюбинги разного тона — не «сетка»
      rings.push(<path key={z + '-' + i} d={poly([arc(i, z), arc(i + 1, z), arc(i + 1, z2), arc(i, z2)])} fill={col} stroke={mix('#06080c', '#1a1e26', k)} strokeOpacity={.45} strokeWidth={Math.max(.5, 2 * arc(i, z)[2])} />); }
    // нижняя часть стен (вертикальные) и полотно
    [-1, 1].forEach(sx => rings.push(<path key={'w' + z + sx} d={poly([p(sx * R, -R * .9 - 40, z), p(sx * R, 0, z), p(sx * R, 0, z2), p(sx * R, -R * .9 - 40, z2)])} fill={mix('#10141a', '#5e4a36', lt * .8 + k * .15)} />));
    rings.push(<path key={'g' + z} d={poly([p(-R, 0, z), p(R, 0, z), p(R, 0, z2), p(-R, 0, z2)])} fill={mix('#0c0e12', '#5a4630', lt * .7 + k * .2)} />);
    if (z % 300 === 0) { const a = p(-120, -4, z), b = p(120, -4, z); rings.push(<path key={'sl' + z} d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={mix('#0a0c10', '#5a4a3a', lt + k * .3)} strokeWidth={Math.max(1, 22 * a[2])} />); }
    // кабели на кронштейнах по левой стене
    [0, 1, 2].forEach(j => { const a = p(-R + 8, -150 - j * 22, z), b = p(-R + 8, -150 - j * 22 + 6, z2); rings.push(<path key={'cb' + z + j} d={`M${a[0]},${a[1]} Q${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + 10 * a[2]} ${b[0]},${b[1]}`} stroke={mix('#050608', '#2a2a30', lt)} strokeWidth={Math.max(1, 7 * a[2])} fill="none" />); }); }
  const sig = p(R - 40, -170, 2400);
  const rail = (X: number) => { const a = p(X, -10, c.z + 40), b = p(X, -10, 5000); return <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#8a90a0" strokeWidth={4} />; };
  const people = [0, 1, 2, 3, 4, 5].map(i => ({ X: (i % 2 ? 55 : -45) + hash(i) * 20, Z: 150 + i * 260 + t * 70, sd: i }));
  const dist = p(0, -200, 3600);
  return (<Film t={t}><AbsoluteFill style={{ background: '#020305' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><Frame2Defs />
    {/* платформа вдали: слабый отсвет фонариков */}<ellipse cx={dist[0]} cy={dist[1]} rx={180} ry={120} fill="#ffb870" opacity={.25} style={{ filter: 'blur(30px)' }} />
    {rings}{rail(-75)}{rail(75)}<rect x={sig[0] - 10 * sig[2]} y={sig[1]} width={20 * sig[2]} height={50 * sig[2]} fill="#0a0a0c" /><circle cx={sig[0]} cy={sig[1] + 14 * sig[2]} r={6 * sig[2]} fill="#3a1010" />
    {[...people].sort((a, b) => b.Z - a.Z).map(q => <g key={q.sd}><InWorld c={c} who={(['c4', 'c1', 'g4', 'alish', 'c3', 'c2'] as Who[])[q.sd]} X={q.X} Z={q.Z} t={t} walk={.8} ph={q.sd * .37} back dark={.75} seed={q.sd} phone={q.sd % 2 ? 1 : -1} />
      {(() => { const [x, y] = p(q.X + 40, -120, q.Z), f = p(q.X * .6, 0, q.Z + 380); return <g><ellipse cx={f[0]} cy={f[1]} rx={90 * f[2]} ry={22 * f[2]} fill="#ffd9a0" opacity={.3} style={{ filter: 'blur(8px)', mixBlendMode: 'screen' } as any} />
        <Torch x={x} y={y} ang={Math.atan2(f[1] - y, f[0] - x)} len={Math.hypot(f[1] - y, f[0] - x) * 1.1} w={.2} id={'tn' + q.sd} o={.6} /></g>; })()}</g>)}
    {/* v5: пыль в лучах фонариков и блик на рельсах */}{Array.from({ length: 40 }, (_, i) => { const q = people[i % 6]; const [x, y, k] = p(q.X + (hash(i) - .5) * 160, -40 - hash(i + 1) * 180, q.Z + 80 + hash(i + 2) * 300); const dy = Math.sin(t * 1.5 + i) * 8 * k;
      return <circle key={'ds' + i} cx={x} cy={y + dy} r={Math.max(.8, 2.4 * k)} fill="#ffe2b0" opacity={.55} />; })}
    {people.map(q => [-75, 75].map(X => { const a = p(X, -10, q.Z + 150), b = p(X, -10, q.Z + 500); return <path key={'rh' + q.sd + X} d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#ffd59a" strokeWidth={Math.max(1.5, 5 * a[2])} opacity={.7} />; }))}
    {/* капли с потолка */}{Array.from({ length: 6 }, (_, i) => { const a = ((t * 1.3 + hash(i)) % 1); return <rect key={i} x={200 + hash(i + 3) * 680} y={300 + a * 1200} width={2} height={18} fill="#9ab0c8" opacity={.4 * (1 - a)} />; })}
  </svg></AbsoluteFill></Film>); };

// ── 7. ЭСКАЛАТОР стоит: люди поднимаются пешком, фонарики вверх, наверху темно ──
export const Escal: React.FC<ShotP> = ({ t }) => { const c: Cam = { x: 0, y: -150, z: -300 + t * 40, f: 760, cy: 1350, slope: .62, sz: 0 }; const p = P(c);
  const steps: React.ReactNode[] = []; for (let z = 3000; z > c.z + 40; z -= 40) { const a = p(-90, 0, z), b = p(90, 0, z); steps.push(<path key={z} d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#3a3e48" strokeWidth={Math.max(1, 3 * a[2])} />); }
  const side = (sx: number) => poly([p(sx * 90, 0, c.z + 40), p(sx * 90, 0, 3000), p(sx * 130, -100, 3000), p(sx * 130, -100, c.z + 40)]);
  return (<Film t={t}><AbsoluteFill style={{ background: '#020305' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><Frame2Defs />
    {/* v2: наклонный свод эскалаторного тоннеля (кольца), соседние ленты, стены — подсвечены только фонариками */}
    {(() => { const out: React.ReactNode[] = []; const R = 400, cyV = -240; const arc = (i: number, z: number) => { const a = Math.PI + i / 10 * Math.PI; return p(Math.cos(a) * R, cyV + Math.sin(a) * R * .75, z); };
      const lt = (z: number) => clamp(1 - Math.min(...[0, 1, 2, 3].map(i => Math.abs(z - (60 + i * 260 + t * 60 + 200)))) / 600);
      for (let z = 3000; z > c.z + 40; z -= 120) { const z2 = z + 120, k = clamp(1 - (z - c.z) / 3000), l = lt(z) * k;
        for (let i = 0; i < 10; i++) out.push(<path key={z + 'v' + i} d={poly([arc(i, z), arc(i + 1, z), arc(i + 1, z2), arc(i, z2)])} fill={mix('#0a0c10', z % 480 === 0 ? '#5a5a5e' : '#3e4048', l * .9 + k * .12)} stroke="#050608" strokeWidth={.6} />);
        [-1, 1].forEach(sx => { out.push(<path key={z + 'w' + sx} d={poly([p(sx * R, cyV, z), p(sx * R, 0, z), p(sx * R, 0, z2), p(sx * R, cyV, z2)])} fill={mix('#08090c', '#4a4038', l * .8 + k * .1)} />);
          out.push(<path key={z + 'n' + sx} d={poly([p(sx * 150, 0, z), p(sx * 360, 0, z), p(sx * 360, 0, z2), p(sx * 150, 0, z2)])} fill={mix('#06070a', '#2a2c32', l * .7 + k * .1)} />);
          if (z % 240 === 0) { const a = p(sx * 150, 0, z), b = p(sx * 360, 0, z); out.push(<path key={z + 'ns' + sx} d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#000000" strokeWidth={Math.max(1, 3 * a[2])} opacity={.5} />); } }); }
      return out; })()}
    <path d={poly([p(-90, 0, c.z + 40), p(90, 0, c.z + 40), p(90, 0, 3000), p(-90, 0, 3000)])} fill="#14161c" />{steps}
    <path d={side(-1)} fill="#1c1f28" /><path d={side(1)} fill="#181a22" />
    {[-1, 1].map(sx => { const a = p(sx * 130, -100, c.z + 40), b = p(sx * 130, -100, 3000); return <path key={sx} d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#0a0a0e" strokeWidth={14} />; })}
    {/* лампы-столбики балюстрады — мёртвые */}{Array.from({ length: 8 }, (_, i) => { const [x, y, k] = p(i % 2 ? 150 : -150, -160, 300 + i * 340); return <circle key={i} cx={x} cy={y} r={Math.max(2, 12 * k)} fill="#2a2c30" />; })}
    {[3, 2, 1, 0].map(i => <InWorld key={i} c={c} who={(['alish', 'c1', 'c4', 'g4'] as Who[])[i]} X={i % 2 ? 40 : -40} Z={60 + i * 260 + t * 60} t={t} walk={1} sp={1.6} ph={i * .4} back dark={.7} seed={i} phone={i % 2 ? 1 : -1} />)}
    {[0, 1, 2, 3].map(i => { const [x, y, k] = p(i % 2 ? 80 : -20, -150, 60 + i * 260 + t * 60); return <Torch key={'t' + i} x={x} y={y} ang={-Math.PI / 2 + (540 - x) / 2000} len={Math.max(150, 260 * k)} w={.18} id={'es' + i} o={.7} />; })}
  </svg></AbsoluteFill></Film>); };

// ── 8. Алихан: «аварийка на аккумуляторах» → Диас вспоминает лампу в подъезде (вставка из с.1: лампа искрит и гаснет) ──
export const AlikK: React.FC<ShotP> = ({ t, T }) => { const d2 = VO_AT('d2') - (T - t);
  if (t > d2 - .1 && t < d2 + .55) return <Peep t={2.1 + (t - d2 + .1)} T={T} dur={1} />;
  if (t >= d2 + .55) return <Close t={t} T={T} who="dias" expr="worried" look={[.4, -.1]} s={1.9} bg={[1200, 900]} lt={d2 + .55} key2="dk" />;
  return <Close t={t} T={T} who="alik" expr="focus" look={[-.3, 0]} s={1.9} bg={[1800, 900]} key2="ak" />; };

// ── 9. Алишер сел: «домой не добраться»; Бека кладёт руку на плечо — «доширак ещё есть» ──
export const Sad: React.FC<ShotP> = ({ t, T }) => { const hand = ease(t, VO_AT('b1') - (T - t) - .6, VO_AT('b1') - (T - t) - .1); const [jx, jy] = handheld(t, 3, 'sd');
  return (<AbsoluteFill><Frame2 bg="#03050b"><KBG t={t} cx={1400} cy={950} blur={10} />
    <g transform={`translate(${jx},${jy}) translate(540,800) scale(${1 + .05 * ease(t, 0, 5)}) translate(-540,-800)`}>
      <Person who="beka" x={830} y={560} s={1.45} t={t} expr={tk('beka', T) ? 'smile' : 'worried'} talk={tk('beka', T)} seed={1} look={[-.6, .3]} L={{ dark: .9 }} rimId="rimCold" hx={-.3}
        arms={[{ hand: [lerp(-90, -300, hand), lerp(520, 330, hand)], pose: 'open_palm', view: 'back', hint: [-1, .4] }, { hand: [96, 545], pose: 'relaxed' }]} />
      <Person who="alish" x={430} y={760} s={1.45} t={t} expr="sad" talk={tk('alish', T)} seed={3} look={[.1, .5]} L={{ dark: .9 }} rimId="rimCold" pose="sit" hx={.1}
        arms={[{ hand: [-60, 470], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#dff0ff' }, { hand: [80, 520], pose: 'relaxed' }]} />
    </g>
    <PhoneGlow x={430} y={1400} r={700} o={.6} />
  </Frame2></AbsoluteFill>); };

// ── 10. Телефон Диаса: последняя переписка с Аружан (как в финале с.1) → лицо Диаса в свете экрана ──
export const PhoneShot: React.FC<ShotP> = ({ t, T }) => { const d3 = VO_AT('d3') - (T - t);
  if (t >= d3 - .1) return <Close t={t} T={T} who="dias" expr="focus" look={[.1, .35]} s={2.05} y={740} bg={[1600, 800]} lt={d3}
    arms={[{ hand: [-70, 470], pose: 'relaxed' }, { hand: [60, 330], pose: 'phone_grip', item: 'phone', wrist: -20, itemOn: 1 }]} key2="dp" />;
  const [hx, hy] = handheld(t, 3, 'ph');
  return (<AbsoluteFill><Frame2 bg="#03050b"><KBG t={t} cx={1600} cy={900} z={1.2} blur={14} /></Frame2>
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${125 + hx}px,${-30 + hy}px) scale(${1.12 + .05 * ease(t, 0, 3)})`, transformOrigin: '440px 1316px' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><ChatScreen t={t + 10} clock="20:05" net={0} hl2={1} msgs={[
        ...ARU_HIST, ...ARU_TAXI,
        { side: 'out', text: ['Ты видела самолёт?', 'У вас нормально?'], at: -1, time: '20:01', st: 'fail' },
        { side: 'out', text: ['Я давно хотел сказать.', 'Ты мне очень нравишься'], at: -1, time: '20:03', st: 'one' },
        { side: 'in', text: ['Не выходи из дома.'], at: -1, time: '20:02', hl2: true },
        { side: 'in', text: ['Мы видели, что идёт', 'с запада'], at: -1, time: '20:02' },
      ]} /></svg></div></AbsoluteFill>); };

// ── 11. РЕШЕНИЕ: пинг-понг крупных планов на смене реплики (Алихан → Диас в куртке → Бека → Алишер) ──
export const Decide: React.FC<ShotP> = ({ t, T }) => { const at = (id: string) => VO_AT(id) - (T - t) - .12;
  if (t < at('d4')) return <Close t={t} T={T} who="alik" expr="worried" look={[.4, 0]} bg={[1800, 900]} s={1.3} y={980} x={400} push={.14} key2="a2" ots={null}
    arms={[{ hand: [-170, 330], pose: 'open_palm', hint: [-1, .2] }, { hand: [96, 545], pose: 'relaxed' }]} />; // v8: общий план — видно комнату
  if (t < at('b1')) { const j = ease(t, at('d4'), at('d4') + .5); return <Close t={t} T={T} who="dias" expr="focus" look={[-.2, 0]} bg={[1200, 900]} s={2.55} y={600} lt={at('d4')} key2="d4"
    arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [lerp(190, 160, j), lerp(420, 320, j)], pose: 'fist', hint: [1, .3] }]} />; } // 2026-12-17: не сводить кисти к животу (руки сквозь торс)
  if (t >= at('d7') && t < at('al6')) return <Close t={t} T={T} who="dias" expr="annoyed" look={[.35, 0]} bg={[1200, 900]} s={2.2} y={640} x={560} lt={at('d7')} key2="d7" push={.2}
    arms={[{ hand: [-120, 470], pose: 'fist', hint: [-1, .3] }, { hand: [150, 330], pose: 'point_side', hint: [1, .1] }]} />; // v11: «Поэтому и иду» — жёстко, на Беку
  if (t < at('al6')) return <Close t={t} T={T} who="beka" expr="annoyed" look={[-.3, 0]} bg={[1500, 900]} s={1.75} x={660} hx={.3} lt={at('b1')} key2="b1"
    arms={[{ hand: [-160, 330], pose: 'open_palm', hint: [-1, .3] }, { hand: [100, 540], pose: 'relaxed' }]} />;
  return <Close t={t} T={T} who="alish" expr="focus" look={[0, 0]} bg={[1700, 860]} s={2.1} push={.22} lt={at('al6')} key2="a6"
    arms={[{ hand: [-165, 340], pose: 'fist', hint: [-1, .3] }, { hand: [100, 540], pose: 'relaxed' }]} />; };

// ── 12. Часы деда «Победа»: 20:05, идут ──
export const Watch2: React.FC<ShotP> = (p) => <GrandpaShot {...p} t={p.t + 1.85} hm={[242.5, 30]} />;

// ── v8 (разбор п.34/35/38): посреди хаоса — телефон Диаса: «Мы идём. Держись» не уходит, батарея тает. Цель серии не теряется ──
export const Ping: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 3, 'pg'); const fail = t > 1.15; const bat = t > 1.4 ? 8 : 9;
  return (<AbsoluteFill><Frame2 bg="#03050b"><KBG t={t} cx={1600} cy={900} z={1.2} blur={14} /></Frame2>
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${125 + hx}px,${-30 + hy}px) scale(${1.14 + .06 * ease(t, 0, 2)})`, transformOrigin: '440px 1316px' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><ChatScreen t={t + 10} clock="20:13" net={0} msgs={[
        ...ARU_HIST, ...ARU_TAXI,
        { side: 'in', text: ['Не выходи из дома.'], at: -1, time: '20:02' },
        { side: 'out', text: ['Я иду за тобой'], at: -1, time: '20:08', st: 'fail' },
        { side: 'out', text: ['Мы на Абая. Держись'], at: .3, time: '20:13', st: fail ? 'fail' : 'wait' },
      ]} /></svg></div>
    {/* батарея — красная, тает */}<div style={{ position: 'absolute', right: 120, top: 330, padding: '8px 16px', borderRadius: 12, background: 'rgba(20,6,6,.85)', border: '3px solid #e5383b', color: '#ff6a5a', fontFamily: 'JBM', fontWeight: 800, fontSize: 34, opacity: ease(t, .6, .8), transform: `scale(${t > 1.4 && t < 1.6 ? 1.15 : 1})` }}>▮ {bat}%</div>
    {fail && <div style={{ position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 40, color: '#ff5a4a', textShadow: '0 2px 10px #000', opacity: ease(t, 1.15, 1.3) }}>✕ НЕ ДОСТАВЛЕНО</div>}
  </AbsoluteFill>); };
