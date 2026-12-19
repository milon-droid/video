// «Блэкаут» с.2 — ФИЛЛЕР «Откуда бежал Нурсултан» (сценарий пользователя, раздел «ФИЛЛЕР»), отдельный ролик.
// Калкаман: дом, посуда, отец с дубиной → бег по переулкам → свёрток (золото и конверт) → указатель метро: не домой, на восток →
// вагон, торможение, темнота → бег к дому друзей под сирены → у двери вытирает лицо, край свёртка торчит из кармана → стук.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts';
import { SHOTS, CAPS, DUR, clockAt, VO } from './filler.mjs';
import { Person, Who, LOOKS, lightOf, LIP } from '../s1/rig';
import { CloseArm } from '../s1/arm';
import { Captions, Hud, Post, BottomShade } from '../s1/ui';
import { PImg, Cam as PCam } from '../s1/plates';
import { Back } from '../s1/ShotsB';
import { Frame2, ShotP } from './common2';
import { RigDefs } from '../s1/rig';
const Frame2Defs: React.FC = () => <><RigDefs rim="#8fc8ff" /><RigDefs id="rimCold" rim="#8fc8ff" /><RigDefs id="rimWarm" rim="#ffd9a0" /><RigDefs id="rimCU" rim="#a8c8e8" thin /></>;
import { Cam, ease, clamp, lerp, hash, handheld, InWorld, Torch, shake } from './kit';
import { Close, Metro } from './ShotsA2';

const talkF = (who: string, T: number) => (VO as any[]).some(v => v.who === who && T >= v.t && T < v.t + v.d - .25);
const Vig: React.FC<{ o?: number }> = ({ o = .75 }) => <><defs><radialGradient id="fvg" cx=".5" cy=".5" r=".75"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity={o} /></radialGradient></defs><rect width={1080} height={1920} fill="url(#fvg)" /></>;
const NUR = LOOKS.alish;
// кровь на руках — пятна поверх кисти рига (сами кисти — только риг)
export const Blood: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`} opacity={.85}>
  <path d="M-30,-10 Q-10,-34 14,-18 Q34,-6 20,14 Q0,30 -22,16Z" fill="#7a0e10" /><circle cx={30} cy={-26} r={7} fill="#7a0e10" /><path d="M-40,20 Q-30,40 -10,44" stroke="#5a0a0c" strokeWidth={6} fill="none" /></g>;
// свёрток: красная ткань с узором и золотой нитью
export const Bundle: React.FC<{ open?: number; s?: number }> = ({ open = 0, s = 1 }) => <g transform={`scale(${s})`}>
  <defs><pattern id="fbp" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="40" height="40" fill="#7a1e22" /><circle cx="20" cy="20" r="8" fill="none" stroke="#d8a83a" strokeWidth="3" /></pattern></defs>
  <path d="M-150,-60 Q0,-110 150,-60 L170,70 Q0,120 -170,70Z" fill="url(#fbp)" />
  {open > 0 && <g opacity={open}>
    {/* толстый конверт с наличными */}<g transform="rotate(-8)"><rect x={-120} y={-70} width={170} height={110} rx={6} fill="#d8ccb0" /><path d="M-120,-70 L-35,-10 L50,-70" fill="none" stroke="#a89878" strokeWidth={4} />
      {[0, 1, 2, 3].map(i => <rect key={i} x={-100 + i * 6} y={-92 + i * 3} width={150} height={26} rx={3} fill={i % 2 ? '#7aa06a' : '#8ab07a'} stroke="#4a6a3a" strokeWidth={2} />)}</g>
    {/* золото: цепь и браслет */}<g transform="translate(70,10)"><ellipse cx={0} cy={0} rx={60} ry={34} fill="none" stroke="#e8b83a" strokeWidth={12} /><ellipse cx={0} cy={0} rx={60} ry={34} fill="none" stroke="#fff0a0" strokeWidth={3} strokeDasharray="6 10" />
      <path d="M-60,10 Q-100,60 -40,70 Q20,80 40,40" fill="none" stroke="#d8a830" strokeWidth={8} strokeDasharray="10 4" /></g>
    <circle cx={90} cy={-14} r={18} fill="#fff6c0" opacity={.8} style={{ filter: 'blur(6px)' }} /></g>}
</g>;

// ── 1. ДОМ НА ОКРАИНЕ КАЛКАМАНА: тёмная улица, дверь нараспашку, в окне — тени драки, звон посуды ──
const House: React.FC<{ t: number; door?: number; zoom?: number }> = ({ t, door = 1, zoom = 1 }) => { const flick = .85 + .15 * Math.sin(t * 23) * Math.sin(t * 7);
  const fight = Math.sin(t * 5); return (<g transform={`translate(540,1200) scale(${zoom}) translate(-540,-1200)`}>
    {/* вдали — ещё светящийся город (блэкаута пока нет) */}<g style={{ filter: 'brightness(.55) saturate(.8)' }}><PCam z={1.05} px={.5} py={.42}><PImg src="city-lit.jpg" /></PCam></g>
    <rect y={0} width={1080} height={1920} fill="#050814" opacity={.35} />
    {/* дорога: грязь, колея, лужа */}<path d="M0,1250 L1080,1230 L1080,1920 L0,1920Z" fill="#17150f" />
    {[0, 1, 2].map(i => <path key={i} d={`M${200 + i * 260},1920 Q${420 + i * 60},1500 ${520 + i * 20},1250`} stroke="#0c0b08" strokeWidth={20 - i * 4} fill="none" opacity={.7} />)}
    <ellipse cx={700} cy={1560} rx={180} ry={30} fill="#2a2a36" opacity={.7} />
    {/* забор из досок */}{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-20 + i * 46} y={1020 + (i % 3) * 6} width={40} height={250} fill="#2a2016" stroke="#140f0a" strokeWidth={4} />)}
    {/* старый дом: штукатурка, шифер, крыльцо */}
    <path d="M440,760 L1100,760 L1100,1260 L440,1260Z" fill="#5a5044" /><path d="M400,770 L770,560 L1140,770Z" fill="#3a3a40" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${420 + i * 90},${760 - (i < 4 ? i : 7 - i) * 50} l40,0`} stroke="#2a2a30" strokeWidth={6} />)}
    {[[480, 900], [920, 1040], [700, 820]].map(([x, y], i) => <path key={i} d={`M${x},${y} l30,40 l-20,30 l40,30`} stroke="#3a3228" strokeWidth={4} fill="none" />)}
    {/* окно: тёплый свет, мечутся тени */}<rect x={880} y={880} width={150} height={170} fill="#ffcf7a" opacity={flick} /><rect x={880} y={880} width={150} height={170} fill="none" stroke="#2a2016" strokeWidth={10} /><line x1={955} y1={880} x2={955} y2={1050} stroke="#2a2016" strokeWidth={8} />
    <ellipse cx={940 + fight * 40} cy={990} rx={36} ry={70} fill="#3a2410" opacity={.75} /><ellipse cx={990 - fight * 30} cy={985} rx={34} ry={74} fill="#3a2410" opacity={.75} />
    {/* дверь нараспашку: свет на крыльцо и дорогу */}<rect x={600} y={900} width={150} height={340} fill="#ffcf7a" opacity={flick} /><path d={`M600,900 L${600 - 90 * door},880 L${600 - 90 * door},1262 L600,1240Z`} fill="#3a2a1a" />
    <path d={`M600,1240 L750,1240 L${900 + 200 * door},1920 L${300 - 200 * door},1920Z`} fill="#ffcf7a" opacity={.16 * flick} style={{ filter: 'blur(18px)' }} />
    <rect x={560} y={1240} width={240} height={30} fill="#3a3028" />
    {/* мёртвый фонарь — улица неосвещённая */}<rect x={150} y={600} width={14} height={680} fill="#1a1a1e" /><path d="M157,600 Q200,580 240,600" stroke="#1a1a1e" strokeWidth={10} fill="none" />
  </g>); };
export const FHouse: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 2, 'fh'); const crash = (t > .6 && t < .75) || (t > 1.9 && t < 2.05);
  return (<AbsoluteFill style={{ background: '#03040a' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><g transform={`translate(${hx},${hy})`}><House t={t} zoom={lerp(1, 1.15, t / 3.4)} /></g>
    {crash && <rect width={1080} height={1920} fill="#ffcf7a" opacity={.12} />}<Vig /></svg>
    <div style={{ position: 'absolute', left: 70, top: 300, fontFamily: 'JBM', fontWeight: 800, fontSize: 30, color: '#e8e2d4', letterSpacing: 3, opacity: ease(t, .3, .8) * (1 - ease(t, 2.8, 3.3)) }}>КАЛКАМАН · ОКРАИНА<br /><span style={{ color: '#e5383b' }}>за 20 минут до блэкаута</span></div></AbsoluteFill>); };

// ── 2. НУРСУЛТАН ВЫСКАКИВАЕТ: кровь на руках, свёрток за пазухой ──
export const FOut: React.FC<ShotP> = ({ t }) => { const [sx, sy] = shake(t, 0, .4, 10); const k = ease(t, .1, 2.4); const c: Cam = { x: 0, y: -160, z: -300, f: 900, cy: 1150 };
  return (<AbsoluteFill style={{ background: '#03040a' }}><Frame2 bg="#03040a" id="fo"><g transform={`translate(${sx},${sy})`}><House t={t} zoom={1.5} />
    <InWorld c={c} who="alish" X={lerp(60, -40, k)} Z={lerp(1300, 60, k)} t={t} walk={1} sp={3.6} seed={3} dark={.45} expr="shock" look={[-.7, 0]} hx={-.6} rimId="rimWarm"
      arms={[{ hand: [-80, 360], pose: 'fist', hint: [-1, .5] }, { hand: [150, 500 + Math.sin(t * 11) * 60], pose: 'fist', hint: [1, .4] }]} />
    {/* свёрток за пазухой — край торчит из-под куртки */}{(() => { const Zz = lerp(1300, 60, k); const kk = 900 / (Zz + 300); const s = kk * 175 / 1130; const x = 540 + (lerp(60, -40, k)) * kk; const yf = 1150 + 160 * kk;
      return <g transform={`translate(${x - 20 * s},${yf - 640 * s}) scale(${s * .5})`}><Bundle /></g>; })()}
  </g><Vig /></Frame2></AbsoluteFill>); };

// ── 3. ОТЕЦ С ДУБИНОЙ в дверях: «Стой, сукин сын! Куда бежишь?! Убью тебя!» ──
export const FDad: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 5, 'fd'); const sw = Math.sin(t * 6) * .5 + .5;
  const club = <g transform="rotate(-10)"><path d="M-14,40 L14,40 L34,-340 Q36,-380 0,-384 Q-36,-380 -34,-340Z" fill="#6a4a2a" stroke="#3a2614" strokeWidth={6} /><path d="M-6,-60 L4,-300" stroke="#8a6a40" strokeWidth={6} opacity={.6} /></g>;
  return (<AbsoluteFill style={{ background: '#03040a' }}><Frame2 bg="#03040a" id="fd"><g transform={`translate(${hx},${hy})`}>
    {/* дверной проём, за спиной — тёплый свет кухни, на полу осколки */}<rect width={1080} height={1920} fill="#0c0a08" /><rect x={200} y={180} width={680} height={1500} fill="#ffcf7a" opacity={.85} />
    <rect x={200} y={180} width={680} height={1500} fill="url(#fdg)" /><defs><radialGradient id="fdg" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="#fff0c0" stopOpacity=".6" /><stop offset="1" stopColor="#a0602a" stopOpacity=".5" /></radialGradient></defs>
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${260 + hash(i) * 560},${1560 + hash(i + 2) * 100} l${10 + hash(i + 4) * 30},-14 l12,20Z`} fill="#f0ece0" opacity={.8} />)}
    <rect x={160} y={140} width={60} height={1560} fill="#2a1e14" /><rect x={860} y={140} width={60} height={1560} fill="#2a1e14" />
    <Person who="dad" x={540} y={560} s={1.2} t={t} expr="annoyed" talk={talkF('dad', T)} look={[0, .1]} L={{ dark: .55 }} rimId="rimWarm" seed={9} lean={-3}
      arms={[{ hand: [-260, lerp(120, -60, sw)], pose: 'fist', item: club, hint: [-1, -.3] }, { hand: [200, 300], pose: 'point_side', hint: [1, .2] }]} />
  </g><Vig o={.6} /></Frame2></AbsoluteFill>); };

// ── 4. БЕГ ПО ПЕРЕУЛКАМ: близко, тряска, мимо проносятся заборы ──
export const FAlley: React.FC<ShotP> = ({ t, T }) => { const bob = Math.sin(t * 11) * 14; const back = Math.sin(t * 1.3) > .6;
  return (<AbsoluteFill><Close t={t} T={T} who="alish" expr={back ? 'shock' : 'worried'} look={back ? [.8, 0] : [0, .1]} s={2.0} y={760 + bob} bg={[1500, 900]} push={.04} key2="fa" out ots={null}
    arms={[{ hand: [-150, 420 + bob * 3], pose: 'fist', hint: [-1, .4] }, { hand: [80, 380], pose: 'fist', hint: [1, .2] }]} />
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 4 }, (_, i) => { const x = 1300 - ((t * 1500 + i * 420) % 1700); return <rect key={i} x={x} y={-50} width={110} height={2100} fill="#07060a" style={{ filter: 'blur(14px)' }} />; })}
      {(() => { const s = 2.0; return <g transform={`translate(${500 + 40 * s},${760 + bob + 470 * s})`}><Bundle s={s * .22} /></g>; })()}
    </svg></AbsoluteFill>); };

// ── 5. СВЁРТОК: в подворотне разворачивает — золото и толстый конверт с наличными; руки в крови ──
export const FCheck: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 4, 'fc'); const op = ease(t, .3, 1.0); const L = NUR; const sh = Math.sin(t * 17) * 3;
  return (<AbsoluteFill style={{ background: '#06060a' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><g transform={`translate(${hx + sh},${hy})`}>
    <rect width={1080} height={1920} fill="#1a1712" /><path d="M0,0 L1080,0 L1080,1920 L0,1920Z" fill="url(#fcg)" /><defs><radialGradient id="fcg" cx=".5" cy=".5" r=".6"><stop offset="0" stopColor="#5a5038" stopOpacity=".4" /><stop offset="1" stopColor="#000" stopOpacity=".7" /></radialGradient></defs>
    <g transform="translate(540,1000) scale(2.1)"><Bundle open={op} /></g>
    <g transform="translate(150,1080)"><CloseArm a={[-500, 500]} w={[60, 20]} r={130} cuff={.4} sleeve={L.top} skin={L.skin} pose="pinch" view="back" flip={1} lt={lightOf({ dark: .3 })} id="fcl" /><Blood x={40} y={-10} s={1.3} /></g>
    <g transform="translate(930,1100)"><CloseArm a={[500, 520]} w={[-60, 10]} r={130} cuff={.4} sleeve={L.top} skin={L.skin} pose="pinch" view="back" flip={-1} lt={lightOf({ dark: .3 })} id="fcr" /><Blood x={-30} y={0} s={1.1} /></g>
  </g><Vig /></svg></AbsoluteFill>); };

// ── 6. УКАЗАТЕЛЬ МЕТРО: «← Калкаман» (домой, запад) или «центр, Байконур →» (восток) — поворачивает к центру ──
export const FSign: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 2, 'fs'); const turn = ease(t, 1.2, 1.8); const glow = ease(t, 1.3, 1.7);
  return (<AbsoluteFill style={{ background: '#0a0e16' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><g transform={`translate(${hx},${hy})`}>
    {/* станция: светлый мрамор, лампы горят (ещё до блэкаута) */}<rect width={1080} height={1920} fill="#2a3040" /><path d="M0,1300 L1080,1300 L1080,1920 L0,1920Z" fill="#4a4a50" />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 200 - 40} y={180} width={120} height={1120} fill="#3a4258" />)}{Array.from({ length: 5 }, (_, i) => <ellipse key={'l' + i} cx={100 + i * 220} cy={160} rx={70} ry={18} fill="#f4f0e0" opacity={.9} />)}
    <g transform="translate(540,620)"><rect x={-470} y={-120} width={940} height={240} rx={20} fill="#16346e" stroke="#c8d4ea" strokeWidth={6} />
      <text x={-430} y={-25} fontFamily="Inter" fontWeight={900} fontSize={58} fill="#f2f4f8" opacity={1 - glow * .55}>← Калкаман</text><text x={-430} y={40} fontFamily="Inter" fontWeight={600} fontSize={32} fill="#a8b8d8" opacity={1 - glow * .55}>запад · домой</text>
      <line x1={0} y1={-90} x2={0} y2={90} stroke="#c8d4ea" strokeWidth={4} />
      <text x={430} y={-25} textAnchor="end" fontFamily="Inter" fontWeight={900} fontSize={58} fill="#f2f4f8">Байконур →</text><text x={430} y={40} textAnchor="end" fontFamily="Inter" fontWeight={600} fontSize={32} fill={glow > .3 ? '#ffd27a' : '#a8b8d8'}>восток · центр</text>
      {glow > 0 && <rect x={8} y={-112} width={454} height={224} rx={16} fill="none" stroke="#ffd27a" strokeWidth={6} opacity={glow} />}</g>
    <Back who="alish" x={lerp(460, 640, turn)} y={1500} s={.9} t={t} turn={lerp(0, .8, turn)} dark={.4} />
  </g><Vig o={.55} /></svg></AbsoluteFill>); };

// ── 7. В ВАГОНЕ: тот же вагон (ещё светлый), крупно; вздрагивает от каждого звука ──
const MetroBg: React.FC<{ t: number; tt: number; T: number; z: number; x: number; y: number; blur?: number; dim?: number }> = ({ t, tt, T, z, x, y, blur = 0, dim = 1 }) =>
  <AbsoluteFill style={{ transform: `translate(${540 - x}px,${960 - y}px) scale(${z})`, transformOrigin: `${x}px ${y}px`, filter: `blur(${blur}px) brightness(${dim})` }}><Metro t={tt} T={T} dur={3} /></AbsoluteFill>;
const Near: React.FC<{ t: number; T: number; expr: any; look: [number, number]; y?: number; hx?: number; dark?: number; arms?: any; rim?: string }> = ({ t, T, expr, look, y = 700, hx = 0, dark = .3, arms, rim = 'rimCold' }) =>
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><Frame2Defs /><Person who="alish" x={540} y={y} s={1.75} t={t} expr={expr} look={look} hx={hx} L={{ dark }} rimId={rim} seed={3} arms={arms} /></svg>;
export const FTrain: React.FC<ShotP> = ({ t, T }) => { const j = (t > .7 && t < 1.0) || (t > 1.8 && t < 2.1); const sway = Math.sin(t * 3) * 6;
  return (<AbsoluteFill style={{ background: '#05070a' }}><MetroBg t={t} tt={.02} T={T} z={1.5} x={330} y={900} blur={4} />
    <Near t={t} T={T} expr={j ? 'shock' : 'neutral'} look={j ? [.7, -.1] : [-.1, .25]} y={700 + (j ? -14 : 0) + sway} hx={sway / 10} dark={.25}
      arms={[{ hand: [-150, 120], pose: 'fist', hint: [-1, -.2] }, { hand: [60, 600], pose: 'open_palm', view: 'back', hint: [1, .5] }]} />
    {/* огни тоннеля бегут по стеклу */}<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: 3 }, (_, i) => { const x = 1200 - ((t * 2200 + i * 600) % 1600); return <rect key={i} x={x} y={300} width={60} height={500} fill="#ffe8b0" opacity={.12} style={{ filter: 'blur(20px)' }} />; })}</svg></AbsoluteFill>); };

// ── 8. ТОРМОЖЕНИЕ И ТЕМНОТА — тот же вагон, что в серии ──
export const FBrake: React.FC<ShotP> = (p) => <Metro {...p} />;

// ── 9. В ТЕМНОТЕ нащупывает карман: ноша на месте ──
export const FPocket: React.FC<ShotP> = ({ t, T }) => { const k = ease(t, .3, .9);
  return (<AbsoluteFill style={{ background: '#020204' }}><MetroBg t={t} tt={2.6 + t} T={T} z={1.5} x={330} y={900} blur={5} dim={.6} />
    <Near t={t} T={T} expr={t > 1.2 ? 'worried' : 'shock'} look={[0, .5]} dark={.75} rim="rimCold"
      arms={[{ hand: [-110, 560], pose: 'relaxed' }, { hand: [lerp(90, 130, k), lerp(560, 760, k)], pose: 'open_palm', view: 'palm', hint: [1, .6] }]} />
    {/* единственный свет — чужой телефон снизу */}<div style={{ position: 'absolute', left: 240, top: 1000, width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(220,235,255,.35), rgba(220,235,255,0) 65%)', mixBlendMode: 'screen' }} /></AbsoluteFill>); };

// ── 10. НАВЕРХ И К ДОМУ ДРУЗЕЙ: тёмная улица, позади мигалки и сирены ──
export const FRun: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 5, 'fr'); const k = ease(t, 0, 2.6); const c: Cam = { x: 0, y: -160, z: -300, f: 900, cy: 1200 }; const red = Math.sin(t * 8) > 0;
  return (<AbsoluteFill style={{ background: '#05070e' }}><Frame2 bg="#05070e" id="fr"><g transform={`translate(${hx},${hy})`}>
    <g style={{ filter: 'brightness(.42) saturate(.55) hue-rotate(-12deg) contrast(1.1)' }}><PCam z={1.25} px={.55} py={.6}><PImg src="historic-street-clean.jpg" /></PCam></g>
    <rect width={1080} height={1920} fill="#0a1236" opacity={.35} style={{ mixBlendMode: 'multiply' } as any} />
    <rect width={1080} height={1920} fill={red ? '#ff2a40' : '#2a5aff'} opacity={.1} style={{ mixBlendMode: 'screen' } as any} />
    <InWorld c={c} who="alish" X={lerp(-200, 120, k)} Z={lerp(1500, 150, k)} t={t} walk={1} sp={3.6} seed={4} dark={.55} expr="worried" look={[.6, 0]} hx={.5} rimId="rimCold" />
  </g><Vig /></Frame2></AbsoluteFill>); };

// ── 11. У ДВЕРИ ДРУЗЕЙ (лестничная площадка): вытирает лицо — маска «просто вышел из метро»; край свёртка торчит из кармана; стук ──
export const FDoor: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 2, 'fdr'); const wipe = t > .3 && t < 1.0; const wk = Math.sin(clamp((t - .3) / .7) * Math.PI); const knock = t > 2.6; const kn = knock ? Math.abs(Math.sin((t - 2.6) * Math.PI / .2)) : 0;
  return (<AbsoluteFill style={{ background: '#06070a' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><Frame2Defs /><g transform={`translate(${hx},${hy})`}>
    {/* подъезд: побелка сверху, зелёная краска снизу, дверь квартиры слева */}<rect width={1080} height={1920} fill="#2a2c2a" /><rect y={1000} width={1080} height={920} fill="#1e3a2e" /><rect y={990} width={1080} height={14} fill="#142820" />
    <rect x={-40} y={240} width={330} height={1500} fill="#2a1a14" stroke="#120a08" strokeWidth={14} />{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={20 + (i % 5) * 56} cy={320 + Math.floor(i / 5) * 230} r={5} fill="#4a3424" />)}
    <circle cx={250} cy={1020} r={16} fill="#8a7a50" /><text x={140} y={200} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill="#8a8a80">17</text>
    {/* из-под двери — тёплая полоска света от фонарика внутри */}<rect x={-40} y={1730} width={330} height={12} fill="#ffd9a0" opacity={.5} style={{ filter: 'blur(4px)' }} />
    <Person who="alish" x={620} y={720} s={1.7} t={t} expr={t < 1.0 ? 'shock' : 'neutral'} look={t < 1.0 ? [0, .3] : [-.6, 0]} hx={t < 1 ? 0 : -.3} L={{ dark: .45 }} rimId="rimWarm" seed={3}
      arms={[wipe ? { hand: [lerp(-60, 60, (t - .3) / .7), lerp(380, 120, wk)], pose: 'open_palm', view: 'palm', hint: [-1, .3] } : { hand: [-120, 560], pose: 'relaxed' },
        knock ? { hand: [-300 - kn * 40, 240], pose: 'fist', view: 'side', hint: [1, -.2] } : { hand: [110, 560], pose: 'relaxed' }] as any} />
    {/* край свёртка предательски выглядывает из кармана куртки */}<g transform="translate(760,1560) rotate(-14)"><path d="M-70,0 Q-40,-60 10,-56 Q60,-50 70,0Z" fill="#7a1e22" /><path d="M-50,-30 L40,-44" stroke="#d8a83a" strokeWidth={5} strokeDasharray="8 6" /></g>
    <circle cx={770} cy={1530} r={80} fill="none" stroke="#e5383b" strokeWidth={5} opacity={t > 1.4 && t < 2.6 ? .9 : 0} />
  </g><Vig /></svg></AbsoluteFill>); };

// ── 12. ФИНАЛ ФИЛЛЕРА ──
export const FEnd: React.FC<ShotP> = ({ t }) => (<AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center', display: 'flex', flexDirection: 'column' }}>
  <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 92, color: '#e5383b', textAlign: 'center', lineHeight: 1.1, opacity: ease(t, 0, .2), transform: `scale(${lerp(1.3, 1, ease(t, 0, .3))})` }}>ЧТО<br />В СВЁРТКЕ?</div>
  <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 40, color: '#f2efe8', marginTop: 50, opacity: ease(t, .8, 1.2), letterSpacing: 3 }}>СЕРИЯ 2 — «ХАОС НА УЛИЦАХ»</div></AbsoluteFill>);

const MAP: Record<string, React.FC<any>> = { fhouse: FHouse, fout: FOut, fdad: FDad, falley: FAlley, fcheck: FCheck, fsign: FSign, ftrain: FTrain, fbrake: FBrake, fpocket: FPocket, frun: FRun, fdoor: FDoor, fend: FEnd };
const ShotAt: React.FC<{ id: string; a: number; dur: number }> = ({ id, a, dur }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const C = MAP[id]; LIP.T = a + f / fps; return <C t={f / fps} T={a + f / fps} dur={dur} />; };
const Overlay: React.FC = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps; const cur = (SHOTS as any[]).find(s => T >= s.a && T < s.b) || SHOTS[SHOTS.length - 1]; const ck = clockAt(T);
  return (<AbsoluteFill>{cur.id !== 'fend' && <BottomShade />}{ck.clock && <Hud t={T} clock={ck.clock} net={ck.net} flash={false} />}<Captions t={T} caps={CAPS as any} top={1330} /><Post t={T} /></AbsoluteFill>); };
export const F2: React.FC = () => { const { width } = useVideoConfig(); LIP.fn = () => null;
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {(SHOTS as any[]).map(s => <Sequence key={s.id} name={s.id} from={Math.round(s.a * 30)} durationInFrames={Math.max(1, Math.round((s.b - s.a) * 30))}><ShotAt id={s.id} a={Math.round(s.a * 30) / 30} dur={s.b - s.a} /></Sequence>)}
    <Overlay /></div></AbsoluteFill>); };
export const F2_FRAMES = Math.round(DUR * 30);
