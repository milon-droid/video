// Планы серии 1 v4 (правки пользователя): квартира и донер, кола, курьер, очередь, автомат «ДАР» с инфографикой и «додепом»,
// гусь из пруда, земли демонов, Король-бык, развилка с чиби-Желе. Остальные планы — в Shots.tsx.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SHOT, HIT_AT, SLOT_H2, SLOT_STOP, NAH_T , SLIME_K, VO_AT } from './timeline.mjs';
import { clamp, lerp, out, io, spr, win, shake, noise, handheld } from '../anim';
import { C, FONT, DISPLAY } from '../theme';
import { Person, POSES, blendPose, Pan, Doner, Cola } from '../chars/Person';
import { Lumina, Goose, Slime, Succubus, KingBull, KingHead, ChibiSlime } from '../chars/Cast';
import { Street, Hall, Counter, Desk, Pond, Throne, Glow, Apartment, Fridge, HellLand, Fork, Motes, DemonCastle } from '../bg/Bg';
import { Street3, StreetUp } from '../bg/City';
import { Apartment3, Fridge3 } from '../bg/Home';
import { Push, DeliveryApp, APP } from '../ui/AppUi';
import { Frame, Cam, InfoStand, Tag, Onomato, Stamp, Flash, rpgPanel, Corners, Shine } from '../ui/Ui';
import { mouth } from './Shots';

type P = { t: number; T: number };
const dur = (id: string) => SHOT[id].b - SHOT[id].a;
const html = (s: React.CSSProperties): React.CSSProperties => ({ position: 'absolute', fontFamily: FONT, ...s });
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const Speed: React.FC<{ t: number; o?: number }> = ({ t, o = .5 }) => <g>{Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283 + hash(i) * .3, r0 = 420 + hash(i * 3) * 200 + ((t * 900 + i * 90) % 300);
  return <path key={i} d={`M${540 + Math.cos(a) * r0},${960 + Math.sin(a) * r0} L${540 + Math.cos(a) * (r0 + 500)},${960 + Math.sin(a) * (r0 + 500)}`} stroke="#fff" strokeWidth={6 + hash(i) * 10} opacity={o} />; })}</g>;
const PhoneUI: React.FC<{ t: number; t0: number; x: number; y: number; lines: [string, string][] }> = ({ t, t0, x, y, lines }) => { const k = spr(t, t0, { damping: 12 }); if (t < t0) return null;
  return (<div style={html({ left: x, top: y, width: 520, transform: `scale(${k}) rotate(-3deg)`, transformOrigin: '0 100%', background: '#111', borderRadius: 46, padding: 18, boxShadow: '0 30px 60px rgba(0,0,0,.5)' })}>
    <div style={{ background: 'linear-gradient(180deg,#ff7a3a,#e5383b)', borderRadius: 32, padding: '26px 24px', color: '#fff' }}>
      <div style={{ fontSize: 28, fontWeight: 800, opacity: .9 }}>ДОСТАВКА ЕДЫ</div>
      <div style={{ fontSize: 120, lineHeight: 1.1, textAlign: 'center' }}>🌯</div>
      {lines.map(([a, b], i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 46, fontWeight: 900, marginTop: 8, whiteSpace: 'nowrap', opacity: clamp((t - t0 - .3 - i * .35) / .2) }}><span>{a}</span><span style={{ color: '#ffe27a' }}>{b}</span></div>)}
    </div></div>); };

// ───────────────────────── 1. КВАРТИРА: голодный Макс заказывает донер ─────────────────────────
export const Room: React.FC<P> = ({ t, T }) => { const growl = t > 1.6 && t < 2.5, s = growl ? [Math.sin(t * 60) * 4, 0] : [0, 0], order = t > 2.8;
  return (<><Frame bg="#2a2a48"><Cam z={lerp(1.0, 1.1, io(win(t, 0, dur('room'))))} fy={1200} dx={s[0]}><g transform="translate(540,1060) scale(.8) translate(-540,-1060)">{/* v16: комната шире (отъезд камеры, как в v14) */}<Apartment3 t={T} /><Glow x={545} y={900} r={250} c="#9fc0ff" o={.5} id="hairRim" />
    <Person x={540} y={1610} s={1.15} t={T} hold="phone" pose={{ armR: [.3, -2.0], armL: [-.2, 1.9], legL: [-1.4, 1.5], legR: [-1.3, 1.4], hip: 40 }} expr={growl ? 'pain' : order ? 'happy' : 'deadpan'} eye={[-.2, .6]} headTilt={-4} />
    <Glow x={600} y={1080} r={260} c="#4ad0ff" o={.35} id="phG" /></g>
  </Cam></Frame>
    {growl && <Onomato t={t} t0={1.6} x={800} y={800} text="УРРР…" col="#ffb04a" size={110} rot={8} dur={1.0} />}
    <DeliveryApp t={t} t0={2.8} x={690} y={40} s={.68} />{/* v15b: телефон правее и выше — не закрывает лицо Бобика */}</>); };

// ───────────────────────── 2. ХОЛОДИЛЬНИК: колы нет ─────────────────────────
export const FridgeShot: React.FC<P> = ({ t, T }) => { const open = t < 3.2 ? out(win(t, .1, .5)) : 1 - out(win(t, 3.2, 3.6));
  return (<Frame bg="#1c1a2c"><Cam z={lerp(1.0, 1.06, t / dur('fridge'))}><Fridge3 t={T} open={open} />
    <Person x={860} y={1880} s={1.35} t={T} pose={t < 3.6 ? { armL: [-1.2, -.6], armR: [.4, -1.7] } : POSES.heroic} hold={t > 3.6 ? null : null} expr={t < 3.6 ? 'deadpan' : 'determined'} mouth={mouth('max', T)} eye={t < 3.6 ? [-1, -.1] : [0, 0]} />
    <Glow x={700} y={1200} r={500} c="#e6f4ff" o={open * .35} id="frF" />
  </Cam></Frame>); };

// курьер на самокате анфас v3 (2026-12-01, «курьер плоский, добавь креативности»): «небесная доставка» — термокороб с неоновым логотипом
// и крылышками, бледный нимб над шлемом, светоотражающие полосы, фара с лучом, телефон-навигатор на руле. Начало — касание колеса с землёй
export const CourierRide: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => { const wob = Math.sin(t * 9) * 2, bl = .7 + .3 * Math.sin(t * 6);
  return (<g transform={`translate(${x},${y}) scale(${s}) rotate(${wob})`}>
  <defs><linearGradient id="crBoxF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7a55ff" /><stop offset="1" stopColor="#3a1aa0" /></linearGradient>
    <linearGradient id="crJk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2a1478" /><stop offset=".5" stopColor="#5a2fd4" /><stop offset="1" stopColor="#2a1478" /></linearGradient>
    <radialGradient id="crHelm" cx=".35" cy=".3"><stop offset="0" stopColor="#c8b4ff" /><stop offset=".5" stopColor="#6a3ae4" /><stop offset="1" stopColor="#2a0f7a" /></radialGradient></defs>
  <ellipse cx={0} cy={6} rx={150} ry={20} fill="#000" opacity={.4} />
  {/* термокороб за спиной: верх, бок, перед с логотипом */}
  <path d="M-170,-600 L170,-600 L140,-640 L-140,-640 Z" fill="#9a7aff" />
  <rect x={-170} y={-600} width={340} height={270} rx={18} fill="url(#crBoxF)" stroke="#1a0a4a" strokeWidth={5} />
  <rect x={-170} y={-470} width={340} height={22} fill="#e8f4ff" opacity={.75} /><rect x={-170} y={-470} width={340} height={22} fill="#9ee8ff" opacity={.4 * bl} />
  <g filter="url(#neon)" opacity={bl}><text x={0} y={-512} fontSize={44} fontWeight={900} textAnchor="middle" fill="none" stroke="#ffd23f" strokeWidth={4} fontFamily="Unb, Mont">ШАВА</text>
    <path d="M-120,-560 q-40,-10 -50,20 q30,-6 50,0 M120,-560 q40,-10 50,20 q-30,-6 -50,0" stroke="#fff" strokeWidth={4} fill="none" /></g>
  <text x={0} y={-512} fontSize={44} fontWeight={900} textAnchor="middle" fill="#fff6d0" fontFamily="Unb, Mont">ШАВА</text>
  <text x={0} y={-366} fontSize={26} fontWeight={800} textAnchor="middle" fill="#cfc0ff" fontFamily="Unb, Mont" letterSpacing={4}>EXPRESS</text>
  <path d="M150,-640 L170,-780" stroke="#2a2c33" strokeWidth={6} /><path d={`M170,-780 L${230 + Math.sin(t * 12) * 10},${-766 + Math.sin(t * 9) * 6} L170,-748 Z`} fill="#ff7a3a" />
  {/* руль, стойка, колесо, фара с лучом */}
  <rect x={-22} y={-130} width={44} height={130} rx={20} fill="#15131f" /><rect x={-9} y={-250} width={18} height={150} fill="#8a8ea0" /><rect x={-4} y={-250} width={5} height={150} fill="#d8dce8" />
  {/* куртка с полосами-отражателями, руки к рулю */}
  <path d="M-86,-336 Q0,-392 86,-336 L104,-150 Q0,-116 -104,-150 Z" fill="url(#crJk)" />
  <path d="M-92,-250 Q0,-222 92,-250" stroke="#e8f4ff" strokeWidth={14} fill="none" opacity={.85} /><path d="M-92,-250 Q0,-222 92,-250" stroke="#9ee8ff" strokeWidth={26} fill="none" opacity={.2 * bl} />
  <path d="M-74,-322 L-156,-246 M74,-322 L156,-246" stroke="#43209f" strokeWidth={44} strokeLinecap="round" /><path d="M-100,-296 L-130,-268 M100,-296 L130,-268" stroke="#e8f4ff" strokeWidth={9} strokeLinecap="round" opacity={.85} />
  <rect x={-178} y={-258} width={356} height={20} rx={10} fill="#2a2c33" /><circle cx={-162} cy={-248} r={26} fill="#1a1a24" /><circle cx={162} cy={-248} r={26} fill="#1a1a24" />
  <rect x={36} y={-292} width={60} height={44} rx={8} fill="#111" /><rect x={41} y={-287} width={50} height={34} rx={5} fill="#4ae0ff" opacity={.85} /><path d="M50,-262 L66,-278 L82,-266" stroke="#fff" strokeWidth={3} fill="none" />
  <path d="M-30,-240 L-260,-40 L260,-40 L30,-240 Z" fill="#fffbe0" opacity={.08} />
  <circle cx={0} cy={-250} r={36} fill="#fffbe0" /><circle cx={-8} cy={-258} r={12} fill="#fff" /><circle cx={0} cy={-250} r={36} fill="none" stroke="#2a2c33" strokeWidth={8} />
  {/* шлем: глянец, визор с неоном, глаза-огоньки за стеклом, нимб */}
  <circle cx={0} cy={-440} r={92} fill="url(#crHelm)" stroke="#1a0a4a" strokeWidth={5} />
  <path d="M-80,-460 Q0,-500 80,-460 L74,-392 Q0,-372 -74,-392 Z" fill="#06041a" stroke="#14082a" strokeWidth={4} />
  <path d="M-66,-452 Q-20,-472 30,-466 L24,-450 Q-24,-456 -62,-440 Z" fill="#ff5ad9" opacity={.4} /><path d="M40,-430 Q62,-436 70,-450 L68,-420 Q56,-410 40,-412 Z" fill="#4ae0ff" opacity={.4} />
  <ellipse cx={-28} cy={-426} rx={14} ry={7} fill="#9ee8ff" /><ellipse cx={28} cy={-426} rx={14} ry={7} fill="#9ee8ff" /><ellipse cx={0} cy={-426} rx={70} ry={20} fill="#9ee8ff" opacity={.15} />
  <path d="M-60,-508 Q-20,-530 20,-526" stroke="#fff" strokeWidth={10} opacity={.45} fill="none" strokeLinecap="round" />
  <ellipse cx={0} cy={-560 + Math.sin(t * 3) * 6} rx={70} ry={16} fill="none" stroke="#fff2b0" strokeWidth={7} opacity={.55} /><ellipse cx={0} cy={-560 + Math.sin(t * 3) * 6} rx={70} ry={16} fill="none" stroke="#ffe27a" strokeWidth={18} opacity={.15} />
</g>); };
// ───────────────────────── 3. УЛИЦА: Макс с колой, курьер с его донером ─────────────────────────
export const StreetHit: React.FC<P> = ({ t, T }) => { const d = HIT_AT, hl = win(t, d - 1.6, d) ** 2.2, turn = t > d - 1.0;
  return (<><Frame bg="#0b1430"><Cam z={lerp(1, 1.08, io(win(t, 0, d)))} fy={1300}><Street3 t={T} />
    {(() => { const ap = win(t, d - 2.4, d - .05) ** 2, cs = lerp(.1, 1.45, ap), cx = lerp(900, 700, ap), cy = lerp(1200, 1580, ap); /* курьер на самокате едет на камеру: фара, шлем, фиолетовый короб со звездой */
      return t > d - 2.4 ? <g><Glow x={cx} y={cy - 250 * cs} r={lerp(90, 520, ap)} c="#fff6d0" o={lerp(.45, .75, ap)} id="head2" /><CourierRide x={cx} y={cy} s={cs} t={T} /></g> : null; })()}
    <Person x={lerp(400, 560, clamp(t / (d - 1)))} y={1740} s={1.0} t={T} hold="cola" pose={turn ? blendPose(POSES.stand, POSES.shrug, out(win(t, d - 1, d - .8))) : { armL: [-.2, .2], armR: [.5, -1.3] }}
      expr={turn ? 'happy' : 'neutral'} eye={turn ? [.8, -.1] : [.4, 0]} headTilt={turn ? 6 : 0} />
  </Cam><rect width={1080} height={1920} fill="#fffbe8" opacity={clamp((t - (d - .3)) / .3)} /></Frame>
    <Push t={t} t0={d - 2.3} t1={d - .1} y={250} title="Ваша шавуха рядом 🛵" body={<>Курьер уже <b style={{ color: '#ff5a3a' }}>в 50 метрах</b>. Выходите!</>} /></>); };

// ───────────────────────── 4. СТОП-КАДР + НАЗВАНИЕ ─────────────────────────
export const FreezeTitle: React.FC<P> = ({ t, T }) => { const dd = Math.min(t, 1.35) * 18, grey = clamp((t - 1.3) / .2), s = shake(t, 1.35, 16, .35);
  return (<div style={{ position: 'absolute', inset: 0, transform: `translate(${s[0]}px,${s[1]}px)` }}>
    <Frame bg="#fff" style={{ filter: `saturate(${1 - grey * .8}) brightness(${1 - grey * .25})` }}><Cam z={1.08} rot={-4 + Math.min(t, 1.35) * 1.5}><Street3 t={T - t} />
      <rect width={1080} height={1920} fill="#fff6d0" opacity={.35} /><Speed t={Math.min(t, 1.35)} o={.6} />
      <Person x={560 + dd} y={1140} s={1.15} t={T} rot={-78} pose={POSES.fall} expr="shock" mouth={.5} noBlink shadow={false} />
      <g transform={`translate(${260 - dd * 1.5},${640 - dd}) rotate(${dd * 3})`}><Doner /></g>
      <g transform={`translate(${880 + dd},${600 - dd * .6}) rotate(${-30 + dd * 4})`}><Cola /></g>
      <g transform={`translate(${800 + dd * .5},${1500 + dd * .3}) rotate(${20 + dd})`}><path d="M-110,-90 L-80,-120 L140,-120 L110,-90 Z" fill="#9a7aff" /><path d="M110,-90 L140,-120 L140,60 L110,90 Z" fill="#2a1478" /><rect x={-110} y={-90} width={220} height={180} rx={10} fill="#4a24b4" stroke="#1a0a4a" strokeWidth={4} /><rect x={-110} y={10} width={220} height={14} fill="#e8f4ff" opacity={.8} /><text x={0} y={-22} fontSize={36} fontWeight={900} textAnchor="middle" fill="#ffe27a" fontFamily="Unb, Mont">ШАВА</text></g>
      {[0, 1, 2, 3].map(i => <circle key={i} cx={760 + i * 40 + dd} cy={700 + i * 50 - dd * .4} r={14} fill="#5a1a14" opacity={.8} />)}
    </Cam></Frame>
    {grey > 0 && <AbsoluteFill style={{ background: `rgba(20,10,40,${grey * .35})` }} />}
    <Onomato t={t} t0={.05} x={540} y={560} text="БДЫЩ!" col={C.yellow} size={190} rot={-10} dur={1.25} /><Flash t={t} t0={0} dur={.3} />
    <TitlePopal t={t} t0={1.35} /></div>); };
// v16: «надпись ПОПАЛ покреативнее с иконками, анимацией» — буквы падают по одной с отскоком и объёмом, нимб над «О»,
// иконки сюжета разлетаются из центра и покачиваются, ленточка «СЕРИЯ 1», искры
const TitlePopal: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => { const u = t - t0; if (u < 0) return null;
  const L = ['П', 'О', 'П', 'А', 'Л'], ic = [['🌯', -330, -250, -20], ['🛵', 330, -270, 15], ['💀', -380, 190, -12], ['🥤', 370, 200, 18], ['⚡', -120, -330, 0], ['👼', 300, 330, 0], ['🍳', -290, 330, 0]];
  return (<div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', left: 540, top: 780, width: 0, height: 0 }}>
      <div style={{ position: 'absolute', left: -560, top: -560, width: 1120, height: 1120, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,210,63,.45), rgba(255,90,60,.15) 45%, transparent 70%)', transform: `scale(${spr(t, t0, { damping: 12 })}) rotate(${u * 40}deg)` }} />
      {Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, k = out(clamp(u / .5)), r = 260 + k * 320; return <div key={'r' + i} style={{ position: 'absolute', left: Math.cos(a) * r - 6, top: Math.sin(a) * r * .8 - 40, width: 12, height: 70, borderRadius: 6, background: i % 2 ? '#ffd23f' : '#ff5a8a', transform: `rotate(${a * 57.3 + 90}deg) scaleY(${1 - k * .7})`, opacity: 1 - k }} />; })}
      {ic.map(([e, x, y, r], i) => { const k = spr(t, t0 + .25 + i * .06, { damping: 9 }); const bob = Math.sin(u * 4 + i) * 12;
        return <div key={'i' + i} style={{ position: 'absolute', left: (x as number) * k - 60, top: (y as number) * k - 60 + bob, fontSize: 110, lineHeight: '120px', width: 120, textAlign: 'center', transform: `scale(${k}) rotate(${(r as number) + Math.sin(u * 3 + i) * 8}deg)`, filter: 'drop-shadow(0 8px 0 rgba(20,10,40,.6))' }}>{e}</div>; })}
      <div style={{ position: 'absolute', left: -540, top: -130, width: 1080, display: 'flex', justifyContent: 'center', gap: 0 }}>
        {L.map((c, i) => { const k = spr(t, t0 + i * .08, { damping: 8, stiffness: 220 }), dy = (1 - k) * -500, rot = [-8, 6, -4, 7, -6][i] + Math.sin(u * 5 + i) * 3, sq = 1 + Math.max(0, k - 1) * .6;
          return <div key={i} style={{ position: 'relative', fontFamily: DISPLAY, fontWeight: 900, fontSize: 172, lineHeight: '230px', color: i === 1 ? '#fff6d0' : C.yellow, opacity: k > .02 ? 1 : 0,
            transform: `translateY(${dy + Math.sin(u * 6 + i * 1.3) * 6}px) rotate(${rot}deg) scale(${1 / sq},${sq})`, WebkitTextStroke: '10px #1a0a2a', paintOrder: 'stroke fill',
            textShadow: '0 6px 0 #e5383b,0 12px 0 #e5383b,0 18px 0 #a01a3a,0 24px 0 #6a0a2a,0 34px 30px rgba(0,0,0,.6)' }}>{c}
            {i === 1 && <div style={{ position: 'absolute', left: 22, top: -6, width: 100, height: 28, borderRadius: '50%', border: '10px solid #ffe27a', boxShadow: '0 0 30px #ffe27a, inset 0 0 14px #fff6d0', transform: `rotate(${-rot}deg) translateY(${Math.sin(u * 4) * 8}px)` }} />}</div>; })}
      </div>
      {(() => { const k = spr(t, t0 + .55, { damping: 10 }); return <div style={{ position: 'absolute', left: -190, top: 170, width: 380, height: 84, background: '#e5383b', borderRadius: 14, border: '6px solid #1a0a2a', transform: `scale(${k}) rotate(-4deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: DISPLAY, fontWeight: 900, fontSize: 46, color: '#fff', boxShadow: '0 10px 0 #1a0a2a' }}>
        <span style={{ fontSize: 40 }}>🎬</span>СЕРИЯ 1</div>; })()}
    </div></div>); };

// ───────────────────────── 6. ОЧЕРЕДЬ НА ТОМ СВЕТЕ → «ИЗБРАННЫЙ — БЕЗ ОЧЕРЕДИ» ─────────────────────────
const Soul: React.FC<{ x: number; y: number; s: number; t: number; kind: number }> = ({ x, y, s, t, kind }) => (<g transform={`translate(${x},${y + Math.sin(t * 2 + x) * 8}) scale(${s})`} opacity={.85}>
  {kind === 0 && <><path d="M-80,0 C-90,-160 -60,-240 0,-240 C60,-240 90,-160 80,0 L50,-20 L20,0 L-10,-20 L-40,0 Z" fill="#fff" stroke="#d6dcf0" strokeWidth={4} /><ellipse cx={-26} cy={-170} rx={10} ry={16} fill="#3a3a5a" /><ellipse cx={26} cy={-170} rx={10} ry={16} fill="#3a3a5a" /></>}
  {kind === 1 && <><rect x={-70} y={-260} width={140} height={260} rx={30} fill="#aab4c6" /><rect x={-56} y={-380} width={112} height={130} rx={50} fill="#bcc6d8" /><rect x={-40} y={-330} width={80} height={14} fill="#3a4050" /></>}
  {kind === 2 && <><path d="M-70,0 L-50,-220 Q0,-250 50,-220 L70,0 Z" fill="#8a6aa8" /><circle cx={0} cy={-290} r={60} fill="#f6d2b8" /><path d="M-62,-300 Q0,-380 62,-300 Q40,-330 0,-332 Q-40,-330 -62,-300Z" fill="#e6e6ee" /><rect x={50} y={-110} width={70} height={90} rx={10} fill="#5ab04a" /></>}
  {kind === 3 && <><ellipse cx={0} cy={-50} rx={70} ry={50} fill="#fff" stroke="#d6dcf0" strokeWidth={4} /><circle cx={50} cy={-110} r={42} fill="#fff" stroke="#d6dcf0" strokeWidth={4} /><ellipse cx={0} cy={-200} rx={40} ry={10} fill="none" stroke="#ffe27a" strokeWidth={8} /></>}
</g>);
export const HallQueue: React.FC<P> = ({ t, T }) => { const tk = out(win(t, 1.0, 1.3)), board = out(win(t, 3.6, 3.9)), bl = Math.floor(t * 5) % 2 === 0, cheer = t > 4.8;
  return (<><Frame bg="#eef7ff"><Cam z={lerp(1.0, 1.08, io(win(t, 0, dur('hall'))))} dx={lerp(-20, 20, t / 6)}><Hall t={T} />
    {/* длинная очередь уходит вдаль */}
    {Array.from({ length: 9 }, (_, i) => <Soul key={i} x={120 + i * 60} y={1240 + i * 4} s={.42 - i * .015} t={T + i} kind={i % 4} />)}
    <Soul x={170} y={1520} s={.85} t={T} kind={0} /><Soul x={330} y={1540} s={.9} t={T} kind={1} /><Soul x={940} y={1530} s={.85} t={T} kind={2} />
    <Person x={680} y={1780} s={1.1} t={T} pose={cheer ? blendPose(POSES.stand, POSES.armsUp, spr(t, 4.8, { damping: 9 })) : { armL: [-1.2, -.3], armR: [.12, -.15] }} expr={cheer ? 'happy' : t > 1.1 ? 'deadpan' : 'neutral'} mouth={mouth('max', T)} eye={[-.6, .1]} />
  </Cam></Frame>
    {t > 1.0 && t < 3.7 && <div style={html({ left: 300, top: 560, width: 480, height: 300, transform: `rotate(-6deg) scale(${lerp(.3, 1, tk)})`, opacity: tk, background: '#fffdf2', borderRadius: 16, boxShadow: '0 20px 50px rgba(0,0,0,.35)', textAlign: 'center', padding: 24 })}>
      <div style={{ fontSize: 34, fontWeight: 800, color: '#556' }}>ВАШ НОМЕР</div><div style={{ fontSize: 170, fontWeight: 900, color: C.red, lineHeight: 1.05 }}>666</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: '#889' }}>ОЖИДАНИЕ: ~300 ЛЕТ</div></div>}
    {t > 3.6 && <div style={html({ left: 140, top: 480, width: 800, transform: `scale(${lerp(.6, 1, board)})`, opacity: board, background: '#111a2e', border: '14px solid #2a3a5a', borderRadius: 28, textAlign: 'center', padding: '20px 0' })}>
      <div style={{ fontSize: 46, fontWeight: 900, color: '#9fe3ff' }}>ВНЕ ОЧЕРЕДИ</div><div style={{ fontSize: 130, fontWeight: 900, color: bl ? '#ff4a4a' : '#ffd23f', lineHeight: 1.05 }}>666 → 3</div>
      <div style={{ display: 'inline-block', marginTop: 6, background: '#ffd23f', color: '#14121c', fontSize: 40, fontWeight: 900, padding: '4px 20px', borderRadius: 10 }}>★ ИЗБРАННЫЙ</div></div>}</>); };

// ───────────────────────── 11. АВТОМАТ «ДАР»: рычаг и барабаны ─────────────────────────
const REEL = ['⚔', '🔮', '🩸', '🍳'];
const SlotBody: React.FC<{ t: number; lever: number; lights: number }> = ({ t, lever, lights }) => (<g>{/* v2 (2026-12-01): хромированный автомат — объём, лампочки по периметру, стекло, табло */}
  <defs><linearGradient id="slB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6a0820" /><stop offset=".3" stopColor="#e0285a" /><stop offset=".55" stopColor="#c21d4a" /><stop offset="1" stopColor="#5a061a" /></linearGradient>
    <linearGradient id="slChrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".3" stopColor="#c8ccd8" /><stop offset=".55" stopColor="#6a6e80" /><stop offset="1" stopColor="#e8ecf4" /></linearGradient>
    <linearGradient id="slGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2a0" /><stop offset=".5" stopColor="#ffc020" /><stop offset="1" stopColor="#b87a10" /></linearGradient>
    <linearGradient id="slGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".35" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
  <ellipse cx={0} cy={440} rx={340} ry={40} fill="#000" opacity={.35} />
  <rect x={-300} y={-420} width={600} height={840} rx={50} fill="url(#slB)" /><rect x={-300} y={-420} width={600} height={840} rx={50} fill="none" stroke="url(#slChrome)" strokeWidth={16} />
  <rect x={-262} y={300} width={524} height={90} rx={20} fill="#3a0612" /><rect x={-240} y={318} width={480} height={20} rx={10} fill="#14040a" />
  <path d="M-220,-520 L220,-520 Q250,-520 250,-490 L250,-400 L-250,-400 L-250,-490 Q-250,-520 -220,-520 Z" fill="url(#slGold)" stroke="#7a4a08" strokeWidth={6} />
  <text x={0} y={-430} fontSize={84} fontWeight={900} textAnchor="middle" fill="#7a0f2a" fontFamily="Mont" stroke="#fff6c0" strokeWidth={3} paintOrder="stroke">ДАР</text>
  {/* лампочки по периметру: бегущий огонь, на выигрыше — все мигают */}
  {Array.from({ length: 28 }, (_, i) => { const u = i / 28, per = 2 * (600 + 840), d = u * per; const [cx, cy] = d < 600 ? [-300 + d, -420] : d < 1440 ? [300, -420 + d - 600] : d < 2040 ? [300 - (d - 1440), 420] : [-300, 420 - (d - 2040)];
    const on = lights ? (Math.floor(t * 10) % 2 === 0) : ((Math.floor(t * 12) - i) % 7 + 7) % 7 < 2; return <g key={i}><circle cx={cx} cy={cy} r={12} fill={on ? '#fff6a0' : '#8a2a3a'} stroke="#3a0612" strokeWidth={3} />{on && <circle cx={cx} cy={cy} r={24} fill="#fff6a0" opacity={.35} />}</g>; })}
  <rect x={-250} y={-270} width={500} height={320} rx={24} fill="#1a1024" stroke="url(#slChrome)" strokeWidth={10} />
  <text x={0} y={200} fontSize={40} fontWeight={900} textAnchor="middle" fill="#ffd23f" fontFamily="Mont">1 ПРОКРУТКА</text>
  <g transform="translate(330,-120)"><rect x={-18} y={150} width={36} height={100} rx={10} fill="url(#slChrome)" /><rect x={-14} y={0} width={28} height={220} rx={14} fill="url(#slChrome)" transform={`rotate(${lever * 60} 0 200)`} />
    <circle cx={Math.sin(lever * 1.05) * 200} cy={200 - Math.cos(lever * 1.05) * 200} r={40} fill="#e5383b" /><circle cx={Math.sin(lever * 1.05) * 200 - 12} cy={200 - Math.cos(lever * 1.05) * 200 - 12} r={12} fill="#fff" opacity={.6} /></g>
</g>);
const SlotGlass: React.FC = () => <rect x={-250} y={-270} width={500} height={320} rx={24} fill="url(#slGlass)" pointerEvents="none" />;
const Reels: React.FC<{ t: number; T: number; stopAt: number[] }> = ({ t, T, stopAt }) => (<g>{[-150, 0, 150].map((x, i) => { const spinning = t < stopAt[i], off = spinning ? (t * 900 + i * 60) % 120 : 0;
  return (<g key={i}><clipPath id={`reelc${i}`}><rect x={x - 70} y={-250} width={140} height={280} /></clipPath><rect x={x - 70} y={-250} width={140} height={280} fill="#fffdf2" />
    <g clipPath={`url(#reelc${i})`}>{spinning ? [0, 1, 2, 3].map(j => <text key={j} x={x} y={-200 + j * 120 - off + 120} fontSize={90} textAnchor="middle">{REEL[(j + i + Math.floor(t * 8)) % 4]}</text>)
      : <g transform={`translate(${x},-110) scale(.42) translate(0,170)`}><Pan glow={1} t={T} /></g>}</g></g>); })}</g>);
export const SlotShot: React.FC<P> = ({ t, T }) => { const lv = out(win(t, 1.4, 1.6)) - out(win(t, 1.8, 2.2)), st = SLOT_STOP, stop = [st, st + .18, st + .36], zoom = io(win(t, 1.9, 2.7)), won = t > st + .36;
  /* v17: монтажная динамика — ступенчатые наезды-«склейки» на словах вместо плавного зума: общий → средний (шансы) → крупно барабаны (выигрыш) */
  const zc = t < SLOT_H2 ? lerp(1.0, 1.06, t / SLOT_H2) : !won ? 1.26 + .04 * (t - SLOT_H2) : 1.5 + .03 * (t - st), sk = won ? shake(t, st + .36, 16, .45) : shake(t, SLOT_H2, 8, .25);
  /* компактные шансы: три редких дара по 1% и сковородка 97% — пока барабаны крутятся */
  const chips: [string, string, string][] = [['⚔', 'Меч', '#9fe3ff'], ['🔮', 'Посох', '#c9a2ff'], ['🩸', 'Кровь дракона', '#ff8a8a']];
  const ck = out(win(t, SLOT_H2, SLOT_H2 + .35)), pk = out(win(t, st - .25, st + .45));
  return (<><Frame bg="#2a1f45"><Cam z={zc} fx={won ? 400 : 350} fy={won ? 820 : 600} dx={sk[0]} dy={sk[1]}><rect x={-300} y={-300} width={1700} height={2600} fill="#2a1f45" /><Glow x={400} y={900} r={700} c="#ff5aa8" o={.4} id="slg2" />
    <g transform="translate(400,950)"><SlotBody t={T} lever={lv} lights={won ? 1 : 0} /><Reels t={t} T={T} stopAt={stop} /><SlotGlass />
      {won && <rect x={-240} y={-260} width={480} height={300} rx={20} fill="none" stroke="#ffd23f" strokeWidth={10} opacity={.5 + .5 * Math.sin(t * 20)} />}</g>
    <Person x={840} y={1720} s={1.05} t={T} pose={{ armL: [-2.4 + lv * 1.0, .3], armR: [.12, -.15] }} expr={won ? 'shock' : t > 1.4 ? 'determined' : 'neutral'} eye={[-.7, -.3]} flip />
    {won && Array.from({ length: 22 }, (_, i) => { const k = t - st - .4, x = 400 + (hash(i) - .5) * 900 * k, y = 1200 - 900 * k * (.5 + hash(i * 3)) + 1200 * k * k; return <circle key={i} cx={x} cy={y} r={20} fill="#ffd23f" stroke="#b8860b" strokeWidth={5} />; })}
  </Cam></Frame>
    {t >= SLOT_H2 && <div style={html({ left: 60, top: 1090, width: 700, opacity: ck, transform: `translateY(${(1 - ck) * 40}px)`, background: 'rgba(20,18,28,.93)', border: '5px solid #ffd23f', borderRadius: 26, padding: '18px 24px 22px', color: '#fff', boxSizing: 'border-box' })}>
      <div style={{ display: 'flex', gap: 12 }}>{chips.map(([ic, nm, col], i) => { const k = out(win(t, SLOT_H2 + .1 + i * .18, SLOT_H2 + .4 + i * .18)); return (<div key={i} style={{ flex: i === 2 ? 1.5 : 1, opacity: k, background: 'rgba(255,255,255,.1)', borderRadius: 16, padding: '8px 10px', textAlign: 'center' }}>
        <div style={{ fontSize: 26, fontWeight: 800, whiteSpace: 'nowrap' }}>{ic} {nm}</div><div style={{ fontSize: 46, fontWeight: 900, color: col, lineHeight: 1.05 }}>1%</div></div>); })}</div>
      <div style={{ marginTop: 14, opacity: clamp(pk * 3), display: 'flex', alignItems: 'center', gap: 16 }}><div style={{ fontSize: 44, fontWeight: 900, color: '#ffd23f', whiteSpace: 'nowrap' }}>🍳 СКОВОРОДКА</div>
        <div style={{ flex: 1, textAlign: 'right', fontSize: 76, fontWeight: 900, color: '#ffd23f', lineHeight: 1 }}>{Math.round(97 * pk)}%</div></div>
      <div style={{ marginTop: 10, height: 26, borderRadius: 13, background: 'rgba(255,255,255,.14)' }}><div style={{ width: `${97 * pk}%`, height: '100%', borderRadius: 13, background: '#ffd23f' }} /></div></div>}</>); };

// ───────────────────────── 13. ПРЕДМЕТ: СКОВОРОДА СУДЬБЫ ─────────────────────────
export const Item: React.FC<P> = ({ t, T }) => { const k = spr(t, .1, { damping: 10 });
  return (<><Frame bg="#1a1230"><rect width={1080} height={1920} fill="#1a1230" />
    {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M540,820 L${540 + Math.cos(i / 16 * 6.283 + t * .4) * 1400},${820 + Math.sin(i / 16 * 6.283 + t * .4) * 1400}`} stroke="#ffd23f" strokeWidth={70} opacity={.08} />)}
    <Glow x={540} y={820} r={520} c="#ffd23f" o={.6} id="itG" />
    <g transform={`translate(540,${1080 + Math.sin(t * 2) * 16}) rotate(${Math.sin(t * 1.5) * 12}) scale(${2.2 * k})`}><Pan glow={1} t={T} /></g>{/* v15: карточка предмета наверх — субтитр её закрывал */}
    <Motes n={24} t={T} c="#fff1a0" seed={51} area={[200, 300, 680, 1100]} vy={-60} size={8} /></Frame>
    <div style={html({ left: 110, top: 360, width: 860, transform: `scale(${spr(t, .5, { damping: 12 })})`, background: 'rgba(20,18,28,.92)', border: '5px solid #ffd23f', borderRadius: 24, padding: '18px 30px', color: '#fff' })}>
      <div style={{ fontSize: 30, fontWeight: 800, color: '#ffd23f', letterSpacing: 3 }}>ПРЕДМЕТ · РЕДКОСТЬ: КУХОННАЯ</div>
      <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>СКОВОРОДА СУДЬБЫ</div>
      <div style={{ fontSize: 36, fontWeight: 800, marginTop: 6, color: '#9fe3ff' }}>Точность 100% · Урон: БОНК</div></div></>); };

// ───────────────────────── 14. «ДОДЕП!» ─────────────────────────
export const Dodep: React.FC<P> = ({ t, T }) => { const hh = handheld(T, 4), dd = t > 1.85; /* v16: «Додеп!» — в конце плана */
  return (<><Frame bg="#2a1f45"><Cam z={(dd ? 1.24 : 1.0) + .04 * t} fy={dd ? 1000 : 960} dx={hh[0] + shake(t, 1.85, 18, .35)[0]} dy={hh[1] + shake(t, 1.85, 18, .35)[1]}>{/* v17: на «Додеп!» — резкий наезд-склейка с тряской */}<rect width={1080} height={1920} fill="#2a1f45" /><Glow x={200} y={900} r={600} c="#ff5aa8" o={.35} id="ddG" />
    <g transform="translate(150,1000) scale(.8)"><SlotBody t={T} lever={0} lights={0} /></g>
    <Person x={680} y={1900} s={1.45} t={T} hold="pan" panGlow={.4} pose={dd ? { armR: [.5, -2.3], armL: [-1.5, -.1] } : { armR: [.4, -2.2], armL: [-.6, 1.6] }} expr={dd ? 'determined' : 'deadpan'} mouth={mouth('max', T)} eye={dd ? [-.8, -.2] : [0, 0]} headTilt={dd ? -8 : 4} />
  </Cam></Frame>
    {dd && <Onomato t={t} t0={1.85} x={540} y={600} text="ДОДЕП!" col={C.yellow} size={145} rot={-6} dur={1.6} />}</>); };

// v16: «додеп» — пинг-понг реакций (Бобик ↔ Люмина), комедия через оценки персонажей; музыка казино стихает на Люмине
const LumBase: React.FC<{ T: number; z: number; fy?: number; over?: number; expr?: 'bored' | 'deadpan' | 'smirk' }> = ({ T, z, fy = 800, over = 1, expr = 'deadpan' }) => (
  <Cam z={z} fy={fy} dy={70}><rect x={0} y={-200} width={1080} height={600} fill="#d7ecff" /><Counter t={T} /><Lumina x={540} y={1430} s={1.75} t={T} mouth={mouth('lumina', T)} expr={expr} overGlasses={over} /></Cam>);
const DodepBg: React.FC<{ T: number }> = ({ T }) => (<><rect x={-200} y={-200} width={1480} height={2320} fill="#2a1f45" /><Glow x={200} y={900} r={600} c="#ff5aa8" o={.35} id="ddG" />
  {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={80 + i * 100} cy={260 + Math.sin(i) * 30} r={10} fill={['#ffd23f', '#ff5a8a', '#7dffb0'][i % 3]} opacity={.4 + .6 * Math.abs(Math.sin(T * 5 + i))} />)}
  <g transform="translate(150,1000) scale(.8)"><SlotBody t={T} lever={0} lights={1} /></g></>);
// Люмина: смотрит поверх очков (очки съезжают), бровь — «серьёзно?»
export const LumA: React.FC<P> = ({ t, T }) => { const o = out(win(t, .1, .35)); return (<><Frame bg="#d7ecff"><LumBase T={T} z={lerp(1.12, 1.22, out(win(t, 0, .25)))} over={o} /></Frame>
  <div style={html({ left: 760, top: 430, fontSize: 120, transform: `scale(${spr(t, .3, { damping: 9 })}) rotate(12deg)` })}>🤨</div></>); };
// Бобик выпрашивает: крупно, сковородка у лица, глаза-звёздочки
export const Dodep2: React.FC<P> = ({ t, T }) => { const hh = handheld(T, 9, 'dd2'); return (<><Frame bg="#2a1f45"><Cam z={lerp(1.25, 1.35, t / dur('dodep2'))} fy={1100} dx={hh[0]} dy={hh[1]}><DodepBg T={T} />
  <Person x={600} y={1950} s={1.6} t={T} hold="pan" panGlow={.5} pose={{ armR: [.5, -2.3], armL: [-1.5, -.1] }} expr="happy" mouth={mouth('max', T)} eye={[-.6, -.3]} headTilt={-10 + Math.sin(t * 8) * 3} /></Cam></Frame>
  {[0, 1, 2].map(i => <div key={i} style={html({ left: 300 + i * 170, top: 420 + (i % 2) * 90, fontSize: 70, opacity: Math.abs(Math.sin(t * 6 + i)), transform: `scale(${spr(t, i * .12, { damping: 8 })})` })}>✨</div>)}</>); };
// наезд на Люмину: тишина нарастает, виньетка
export const LumZoom: React.FC<P> = ({ t, T }) => { const k = io(win(t, 0, dur('lumZoom') - .1)); return (<><Frame bg="#d7ecff"><LumBase T={T} z={lerp(1.2, 2.3, k)} fy={940} /></Frame>
  <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(20,10,40,.75) 100%)', opacity: k }} /></>); };
// Бобик ждёт: натянутая улыбка, глаза бегают, капля пота, сверчки — потом «НУ?»
export const Wait: React.FC<P> = ({ t, T }) => { const nu = VO_AT('h4c') ? VO_AT('h4c') - SHOT.wait.a : 1.5, lean = out(win(t, nu - .15, nu + .1)), sw = out(win(t, .35, .9));
  return (<><Frame bg="#2a1f45"><Cam z={lerp(1.05, 1.18, lean)} fy={1000}><DodepBg T={T} />
    <Person x={620} y={1900} s={1.45 + lean * .05} t={T} hold="pan" panGlow={.2} pose={{ armR: [.4, -2.2], armL: [-.6, 1.6] }} expr={lean > .5 ? 'determined' : 'happy'} mouth={mouth('max', T)} eye={lean > .5 ? [0, 0] : [Math.sin(t * 5) > 0 ? .8 : -.8, 0]} headTilt={lean > .5 ? -12 : 4} noBlink />
    <path transform={`translate(${790},${820 + sw * 60}) scale(${sw})`} d="M0,-40 C20,-10 26,10 0,26 C-26,10 -20,-10 0,-40 Z" fill="#9ee8ff" stroke="#fff" strokeWidth={4} /></Cam></Frame>
    {lean > 0 && <Onomato t={t} t0={nu} x={600} y={680} text="НУ?" col={C.yellow} size={170} rot={-8} dur={1.0} />}</>); };

// ───────────────────────── 15. «ПОШЁЛ НАХЕР» → портал ─────────────────────────
export const Nah: React.FC<P> = ({ t, T }) => {
  if (t < NAH_T) return (<Frame bg="#d7ecff"><Cam z={lerp(2.3, 2.45, t / NAH_T)} fy={940} dy={70}>{/* v19: продолжение наезда lumZoom — «пошёл» без склейки */}<rect x={0} y={-200} width={1080} height={600} fill="#d7ecff" /><Counter t={T} /><Lumina x={540} y={1430} s={1.75} t={T} mouth={mouth('lumina', T)} expr="deadpan" overGlasses={1} swipe={clamp((t - NAH_T + .35) / .3)} /></Cam></Frame>);
  const k = t - NAH_T, fall = clamp((k - .25) / .9), pk = out(win(k, 0, .25));
  return (<Frame bg="#d7ecff"><Counter t={T} />
    <g transform="translate(540,1560)"><Glow x={0} y={0} r={520 * pk} c="#ffd23f" o={.9} id="portY2" /><ellipse cx={0} cy={0} rx={380 * pk} ry={110 * pk} fill="#4a2a9a" /><ellipse cx={0} cy={0} rx={300 * pk} ry={80 * pk} fill="#1a0a3a" /></g>
    <clipPath id="abovePortal2"><rect x={0} y={0} width={1080} height={1560} /><ellipse cx={540} cy={1560} rx={380} ry={110} /></clipPath>
    <g clipPath="url(#abovePortal2)"><Person x={540} y={1560 + fall * fall * 1300} s={1.3} t={T} hold="pan" pose={blendPose(POSES.stand, POSES.armsUp, out(win(k, 0, .2)))} expr="scared" mouth={.8} noBlink shadow={false} /></g></Frame>); };

// ───────────────────────── 18. ГУСЬ В ПРУДУ ЗВЕРЕЕТ ─────────────────────────
export const GooseUp: React.FC<P> = ({ t, T }) => { const evil = out(win(t, 1.2, 2.0)), rise = out(win(t, 2.4, 3.0)), s = shake(t, 3.0, 22, .5);
  return (<><Frame bg="#9c7ad8"><Cam z={lerp(1.0, 1.1, io(win(t, 0, dur('gooseUp'))))} dx={s[0]} dy={s[1] - 200} fy={1300}><Pond t={T} dark={evil * .35} />
    <Glow x={700} y={1350} r={420} c="#ff2a2a" o={evil * .45} id="gUpG" />
    <clipPath id="gooseWater"><rect x={0} y={0} width={1080} height={1440 + rise * 600} /></clipPath>
    <g clipPath="url(#gooseWater)"><Goose x={720} y={1480 + 120 * (1 - rise) - rise * 60} s={lerp(.9, 1.5, rise)} t={T} state={rise > .5 ? 'attack' : 'stand'} evil={evil} honk={t > 3.0 && t < 3.8 ? .9 : 0} flap={rise > 0 ? (1 - rise) * .9 + .2 : 0} flip /></g>
    {evil > .1 && Array.from({ length: 3 }, (_, i) => { const k = (t * 1.2 + i * .33) % 1; return <circle key={i} cx={780 + i * 30} cy={1200 - k * 220} r={20 + k * 30} fill="#e0d0d8" opacity={.5 * (1 - k) * evil} />; })}
    <clipPath id="maxWater2"><rect x={0} y={0} width={1080} height={1470} /></clipPath>
    <g clipPath="url(#maxWater2)"><Person x={300} y={1800} s={1.2} t={T} pose={rise > .3 ? POSES.shrug : { armL: [-.5, .5], armR: [.5, -.5] }} expr={evil > .3 ? 'scared' : 'deadpan'} eye={[.9, -.2]} sweat={evil} /></g>
    <Slime x={300} y={1800 - 1.2 * 742} s={1.2 * SLIME_K} t={T} look={[.9, -.2]} />
  </Cam></Frame>{t > 3.0 && <Onomato t={t} t0={3.0} x={520} y={560} text="ГА-А-А!" col={C.red} size={125} rot={-6} dur={1.2} />}</>); };

// ───────────────────────── 20. БЕСТИАРИЙ: ВРАЖЕСКИЙ МОБ ─────────────────────────
// карточка моба v2 (2026-12-01, «можно покрасивее и компактнее… фишечку добавить… зачем у Бобика 1 ХП — выше уже стоит»):
// карта монстра — портрет в адском свете со сканирующим лучом, 3 чипа, «СЛАБОСТЬ: ???» мигает (намёк на сковородку), штамп в конце
export const Mob: React.FC<P> = ({ t, T }) => { const k = spr(t, 0, { damping: 13, stiffness: 120 }), col = '#e5383b', scan = (t * .8) % 1, stamp = spr(t, 3.3, { damping: 9 });
  const chip = (ic: string, a: string, b: string, t0: number, c = '#fff') => <div style={{ flex: 1, background: 'rgba(255,255,255,.06)', border: `2px solid ${col}66`, borderRadius: 16, padding: '10px 12px', textAlign: 'center', opacity: clamp((t - t0) / .2), transform: `translateY(${(1 - clamp((t - t0) / .2)) * 20}px)` }}>
    <div style={{ fontSize: 34 }}>{ic}</div><div style={{ fontSize: 22, fontWeight: 800, color: '#b8a8c8', letterSpacing: 1 }}>{a}</div><div style={{ fontSize: 30, fontWeight: 900, color: c, fontFamily: DISPLAY }}>{b}</div></div>;
  return (<AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, ${col}40 0%, #1a1028 38%, #08060f 78%)` }}>
    <div style={{ position: 'absolute', left: 150, width: 780, top: 400, transform: `translateY(${(1 - k) * 120}px) rotate(${(1 - k) * -4}deg)`, opacity: clamp(k * 1.5), borderRadius: 30, ...rpgPanel(col), padding: '22px 26px 26px', fontFamily: FONT, color: '#fff' }}>
      <Corners col={col} sz={28} /><Shine t={t} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span style={{ background: col, color: '#1a0810', fontWeight: 900, fontSize: 26, padding: '6px 16px', borderRadius: 10, letterSpacing: 2 }}>ВРАЖЕСКИЙ МОБ</span><span style={{ fontFamily: DISPLAY, fontSize: 30, color: '#ffd23f' }}>LVL 1</span></div>
      <div style={{ position: 'relative', height: 400, marginTop: 14, borderRadius: 20, overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 70%, #ff3a2a 0%, #6a0e18 40%, #1a0610 80%)', border: `3px solid ${col}` }}>
        <svg viewBox="0 0 728 400" width="728" height="400" style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 7 }, (_, i) => { const kk = (t * .7 + i / 7) % 1; return <path key={i} d={`M${100 + i * 90},${400 - kk * 300} q-14,-30 0,-60 q14,-30 0,-60`} stroke="#ffb04a" strokeWidth={8} fill="none" opacity={.5 * (1 - kk)} />; })}
          <g transform="translate(364,392) scale(.8)"><Goose x={0} y={0} s={1} t={T} state="attack" evil={1} honk={Math.max(0, Math.sin(t * 4)) * .6} flip /></g>
          <rect x={0} y={scan * 400 - 4} width={728} height={8} fill="#ff6a6a" opacity={.7} /><rect x={0} y={scan * 400 - 40} width={728} height={40} fill="#ff6a6a" opacity={.12} />
        </svg>
        <div style={{ position: 'absolute', left: 16, top: 12, fontSize: 22, fontWeight: 900, color: '#ffb0b0', letterSpacing: 3 }}>{t < 1.0 ? 'СКАНИРОВАНИЕ…' : '● ОПАСЕН'}</div></div>
      <div style={{ fontFamily: DISPLAY, fontSize: 56, fontWeight: 900, marginTop: 14, letterSpacing: 1 }}>АДСКИЙ ГУСЬ</div>
      <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>{chip('🦢', 'ЩИПОК', '−1 ❤', .5, '#ff6a6a')}{chip('☠', 'УГРОЗА', '1 из 3', .7, '#ffd23f')}{chip('👁', 'ШПИОН', 'КОРОЛЯ', 1.2, '#ff9a7a')}</div>
      <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 28, fontWeight: 900, opacity: clamp((t - 1.8) / .2) }}><span style={{ color: '#b8a8c8' }}>СЛАБОСТЬ:</span><span style={{ color: '#ffd23f', fontFamily: DISPLAY, opacity: .5 + .5 * Math.abs(Math.sin(t * 5)) }}>???</span></div>
      {/* v15b: штамп «ОДИН ЩИПОК — И КОНЕЦ» убран — дублировал субтитр */}
    </div></AbsoluteFill>); };

// ───────────────────────── 24. ЗЕМЛИ ДЕМОНОВ ─────────────────────────
// v16: «А тем временем в землях демонов» — адресный общий план: кран сверху вниз, кровавое небо, вулкан, лавовые реки, замок,
// стаи летучих мышей, колонна бесят с вилами по мосту, вывеска на переднем плане, игровая плашка локации
export const DemonLands: React.FC<P> = ({ t, T }) => { const d = dur('hellWide'), cr = io(win(t, 0, d)), ltn = t > 1.6 && t < 1.85 ? 1 : 0, loc = spr(t, .5, { damping: 12 });
  const sk = (i: number) => hash(i * 7.3);
  return (<><Frame bg="#12030a"><g transform={`translate(0,${lerp(260, -120, cr)}) scale(${lerp(1.08, 1, cr)})`} style={{ transformOrigin: '540px 960px' }}>
    <defs><linearGradient id="dlSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12030a" /><stop offset=".45" stopColor="#5a0a1a" /><stop offset=".75" stopColor="#c8301a" /><stop offset="1" stopColor="#ff8a2a" /></linearGradient>
      <linearGradient id="dlLava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe07a" /><stop offset=".5" stopColor="#ff6a1a" /><stop offset="1" stopColor="#c8201a" /></linearGradient></defs>
    <rect x={-100} y={-400} width={1280} height={2800} fill="url(#dlSky)" />
    {/* кровавая луна и закрученные тучи */}
    <Glow x={780} y={300} r={330} c="#ff3a2a" o={.6} id="dlMoonG" /><circle cx={780} cy={300} r={120} fill="#ff4a3a" /><circle cx={740} cy={270} r={26} fill="#d8282a" /><circle cx={810} cy={340} r={16} fill="#d8282a" />
    {Array.from({ length: 7 }, (_, i) => <ellipse key={'cl' + i} cx={((i * 260 + t * (20 + i * 6)) % 1500) - 200} cy={140 + i * 70} rx={260} ry={34} fill="#2a0610" opacity={.55} />)}
    {/* дальние горы — 3 слоя с дымкой */}
    {[0, 1, 2].map(L => <path key={'m' + L} d={`M-100,${1080 + L * 90} ` + Array.from({ length: 9 }, (_, k) => `L${-100 + k * 160 + sk(k + L * 9) * 60},${880 + L * 110 - sk(k * 3 + L) * (260 - L * 50)} L${-20 + k * 160},${1000 + L * 100}`).join(' ') + ` L1200,${1080 + L * 90} L1200,2400 L-100,2400 Z`} fill={['#3a0a1a', '#2a0612', '#1a040c'][L]} />)}
    {/* вулкан слева: извержение, дым */}
    <path d="M-60,1240 L170,900 L250,900 L470,1240 Z" fill="#20060e" /><path d="M170,900 L210,960 L250,900 Z" fill="#ff8a2a" /><Glow x={210} y={890} r={200} c="#ff6a1a" o={.7} id="dlVol" />
    {Array.from({ length: 8 }, (_, i) => { const u = (t * .5 + i / 8) % 1; return <circle key={'sm' + i} cx={210 + Math.sin(i * 2 + t) * 40 * u + u * 120} cy={880 - u * 600} r={40 + u * 110} fill="#1a0a10" opacity={.55 * (1 - u)} />; })}
    {Array.from({ length: 10 }, (_, i) => { const u = (t * 1.2 + sk(i)) % 1; return <circle key={'lv' + i} cx={210 + (sk(i + 3) - .5) * 400 * u} cy={890 - 420 * u + 520 * u * u} r={9} fill="#ffb04a" opacity={1 - u * .5} />; })}
    {/* замок крупно справа на утёсе */}
    <g transform="translate(760,1300) scale(.95)"><DemonCastle t={T} lightning={ltn} /></g>
    {/* лавовые реки, мост с колонной бесят */}
    <path d="M-100,1560 C200,1480 380,1640 600,1560 C800,1490 960,1600 1200,1540 L1200,1640 C960,1690 800,1590 600,1660 C380,1740 200,1580 -100,1660 Z" fill="url(#dlLava)" />
    <Glow x={540} y={1600} r={700} c="#ff6a1a" o={.45} id="dlRiv" />
    {Array.from({ length: 6 }, (_, i) => <circle key={'bb' + i} cx={(i * 200 + 60) % 1100} cy={1590 + Math.sin(i) * 30} r={6 + 8 * Math.abs(Math.sin(t * 3 + i))} fill="#ffe07a" opacity={.8} />)}
    <path d="M80,1480 Q540,1400 1000,1480 L1000,1510 Q540,1430 80,1510 Z" fill="#2a0a12" />{Array.from({ length: 14 }, (_, i) => <rect key={'bp' + i} x={100 + i * 64} y={1440 + Math.pow((i - 6.5) / 6.5, 2) * 40} width={8} height={70} fill="#2a0a12" />)}
    {Array.from({ length: 9 }, (_, i) => { const x = ((i * 110 + t * 70) % 1100) + 20, y = 1462 + Math.pow((x - 540) / 460, 2) * 40 - Math.abs(Math.sin(t * 8 + i)) * 8; return <g key={'imp' + i} transform={`translate(${x},${y})`}>
      <ellipse cx={0} cy={-26} rx={14} ry={20} fill="#0a0206" /><circle cx={0} cy={-52} r={12} fill="#0a0206" /><path d="M-8,-60 L-14,-76 L-3,-63 Z M8,-60 L14,-76 L3,-63 Z" fill="#0a0206" />
      <path d="M14,-10 L22,-86" stroke="#0a0206" strokeWidth={4} /><path d="M14,-86 L14,-98 M22,-86 L22,-100 M30,-86 L30,-98 M14,-86 L30,-86" stroke="#0a0206" strokeWidth={3} /><circle cx={-4} cy={-54} r={2.5} fill="#ff3a2a" /><circle cx={5} cy={-54} r={2.5} fill="#ff3a2a" /></g>; })}
    {/* стая летучих мышей */}
    {Array.from({ length: 16 }, (_, i) => { const x = ((i * 90 + t * 260) % 1400) - 160, y = 520 + sk(i) * 380 + Math.sin(t * 3 + i) * 30, f = Math.sin(t * 22 + i) * 14; return <path key={'bt' + i} transform={`translate(${x},${y}) scale(${.7 + sk(i + 5) * .8})`} d={`M0,0 Q-14,${-10 - f} -30,${-4 - f} Q-20,4 -10,2 Q-4,10 0,4 Q4,10 10,2 Q20,4 30,${-4 - f} Q14,${-10 - f} 0,0 Z`} fill="#0a0206" />; })}
    {/* передний план: скалы и кривая вывеска с черепом */}
    <path d="M-100,1900 L-100,1760 L120,1700 L300,1780 L420,1720 L560,1800 L760,1740 L940,1810 L1200,1730 L1200,1900 Z" fill="#0a0206" /><rect x={-100} y={1890} width={1300} height={600} fill="#0a0206" />
    <g transform="translate(230,2010) rotate(-6)"><rect x={-10} y={-300} width={20} height={300} fill="#2a140c" /><rect x={-190} y={-330} width={380} height={110} rx={10} fill="#4a2414" stroke="#1a0804" strokeWidth={6} />
      <text x={0} y={-290} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={34} fill="#ffb04a">ЗЕМЛИ</text><text x={0} y={-246} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={34} fill="#ffb04a">ДЕМОНОВ</text>
      <g transform="translate(0,-360)"><circle r={30} fill="#e8dcc8" /><circle cx={-10} cy={-2} r={7} fill="#1a0804" /><circle cx={10} cy={-2} r={7} fill="#1a0804" /><rect x={-14} y={16} width={28} height={10} fill="#e8dcc8" /></g></g>
    {/* искры и пепел */}
    {Array.from({ length: 40 }, (_, i) => { const u = (t * .25 + sk(i + 40)) % 1; return <circle key={'em' + i} cx={sk(i) * 1080 + Math.sin(t + i) * 30} cy={1900 - u * 1700} r={2 + sk(i + 2) * 4} fill="#ffb04a" opacity={(1 - u) * .9} />; })}
  </g><Flash t={t} t0={1.6} dur={.2} col="#ff5a5a" /></Frame>
    {/* игровая плашка новой локации */}
    <div style={html({ left: 140, top: 250, width: 800, transform: `scale(${loc})`, transformOrigin: '50% 0', ...rpgPanel('#ff4a3a', { padding: '22px 30px', borderRadius: 22 }) })}><Corners col="#ff4a3a" />
      <div style={{ fontFamily: DISPLAY, fontSize: 26, color: '#ffb04a', letterSpacing: 6 }}>📍 НОВАЯ ЛОКАЦИЯ</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, color: '#fff', textShadow: '0 0 24px #ff3a2a' }}>ЗЕМЛИ ДЕМОНОВ</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: DISPLAY, fontSize: 30, color: '#ffd8c8', marginTop: 6 }}><span>Опасность: {'☠☠☠☠☠'.slice(0, Math.max(1, Math.min(5, Math.floor((t - .6) * 6))))}</span><span>🌡 +666°</span></div></div></>); };
export const Hell: React.FC<P> = ({ t, T }) => (<Frame bg="#1a0408"><Cam z={lerp(1.0, 1.12, io(win(t, 0, dur('hellWide'))))} fy={1000}><HellLand t={T} lightning={t > 1.6 && t < 1.95 ? 1 : 0} /></Cam><Flash t={t} t0={1.6} dur={.2} col="#ff5a5a" /></Frame>);

// ───────────────────────── 25. ТРОН: Король-бык и суккуба ─────────────────────────
export const ThroneBull: React.FC<P> = ({ t, T }) => { const su = t > 2.55;
  return (<><Frame bg="#1a0a1e"><Cam z={su ? lerp(1.25, 1.3, t / 4.7) : lerp(1.0, 1.07, t / 2.6)} fx={su ? 260 : 540} fy={su ? 800 : 1000}><Throne t={T} />
    <KingBull x={600} y={1520} s={1.25} t={T} mouth={mouth('king', T)} />
    <g transform={`translate(${600 + 250 * 1.25},${1520 - 160 * 1.25}) scale(.2)`}><Goose x={0} y={120} s={1} t={T} state="ko" rot={90} /></g>
    <Succubus x={210} y={1330} s={.95} t={T} mouth={mouth('succ', T)} />
  </Cam></Frame>
    <Tag t={t} t0={.5} x={70} y={420} w={720} title="КОРОЛЬ ДЕМОНОВ" sub="АЗГАРОТ · ВЛАДЫКА ТЬМЫ" col={C.red} />
    {su && <Tag t={t} t0={2.65} x={70} y={560} w={560} title="ЛИЛИАНА" sub="ГЕНЕРАЛ · СУККУБА" col={C.pink} />}</>); };
export const EyesBull: React.FC<P> = ({ t, T }) => { /* v2 (2026-12-01): тьма, видны контур рогов и глаза; «Найти» — глаза вспыхивают, «Привести» — пасть с огнём, удар, тряска */
  const ign = clamp((t - .15) / .5), fl = t > 2.1 ? 1.7 : .6 + .5 * ign, s = shake(t, 2.1, 34, .8), z = lerp(1.0, 1.16, io(win(t, 0, 3.4)));
  return (<><Frame bg="#030103"><Cam z={z} fy={720} dx={s[0]} dy={s[1]}>
    <defs><radialGradient id="ebVig" cx=".5" cy=".42" r=".62"><stop offset=".25" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".96" /></radialGradient>
      <linearGradient id="ebUnder" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff3a10" stopOpacity=".55" /><stop offset=".6" stopColor="#ff3a10" stopOpacity="0" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="#0a0206" />
    <Glow x={540} y={640} r={820} c="#ff1a0a" o={.18 + .25 * ign} id="ebG" />
    <g transform="translate(540,760) scale(2.6)"><KingHead t={T} mouth={mouth('king', T)} glow={fl} id="ebh" /></g>
    <rect width={1080} height={1920} fill="url(#ebUnder)" opacity={.5 + .3 * ign} />
    <rect width={1080} height={1920} fill="url(#ebVig)" />
    <rect width={1080} height={1920} fill="#000" opacity={.55 * (1 - ign)} />
    <Motes n={30} t={T} c="#ff8a3a" seed={91} area={[0, 300, 1080, 1500]} vy={-90} size={6} />
  </Cam></Frame><Flash t={t} t0={2.1} dur={.35} col="#ff2a2a" /></>); };

// ───────────────────────── 27. РАЗВИЛКА: чиби-Желе спрашивает зрителей ─────────────────────────
export const ForkChoice: React.FC<P> = ({ t, T }) => { const look = t < 2.6 ? -1 : t < 3.6 ? 1 : Math.sin(t * 3), point = clamp((t - 1.2) / .3), lab = (side: number, t0: number) => spr(t, t0, { damping: 10 });
  return (<><Frame bg="#ff9a7a"><Cam z={lerp(1.0, 1.05, t / 5.4)}><Fork t={T} />
    <Person x={230} y={1420} s={.62} t={T} pose={POSES.stand} hold="pan" expr="neutral" eye={[look * .8, -.4]} headTilt={look * 5} />
    <ChibiSlime x={610} y={1270} s={1.15} t={T} mouth={mouth('slime', T)} point={point} look={look} />
  </Cam></Frame>
    {[0, 1].map(side => <div key={side} style={html({ left: side ? 590 : 70, top: 620, width: 420, textAlign: 'center', transform: `scale(${lab(side, .3 + side * .3)})` })}>
      <div style={{ display: 'inline-block', background: side ? '#ff9a5a' : '#7dffb0', color: '#14121c', fontWeight: 900, fontSize: 30, padding: '6px 16px', borderRadius: 10 }}>{side ? 'ВАРИАНТ Б' : 'ВАРИАНТ А'}</div>
      <div style={{ fontWeight: 900, fontSize: 72, lineHeight: 1.0, color: '#fff', WebkitTextStroke: '12px #14121c', paintOrder: 'stroke fill', marginTop: 8, transform: `scale(${1 + (side ? (look > 0 ? .08 : 0) : (look < 0 ? .08 : 0))})` }}>{side ? 'ДРАКОН' : 'ЭЛЬФИЙКИ'}</div>
      <div style={{ fontWeight: 800, fontSize: 34, color: side ? '#ffb08a' : '#bfffd8', WebkitTextStroke: '6px #14121c', paintOrder: 'stroke fill', marginTop: 6 }}>{side ? 'логово дракона →' : '← лес эльфиек'}</div></div>)}
    {t > 4.4 && <div style={html({ left: 0, width: 1080, top: 400, textAlign: 'center', transform: `scale(${spr(t, 4.4, { damping: 10 })})` })}><span style={{ background: '#ffd23f', color: '#14121c', fontWeight: 900, fontSize: 44, padding: '8px 26px', borderRadius: 12 }}>СЕРИЯ 2 — ПО ВАШЕМУ ВЫБОРУ</span></div>}</>); };
