// с.1 v6, планы 11–24: гул → истребитель → окно → нет сети → ТВ (экстренный выпуск, карта, ровная линия, Атырау, «время до Алматы —»)
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, ease, handheld, io, lerp, mix, out, shake, shakeMany, spr, win, noise } from '../anim';
import { Frame, tk, ShotP } from './common';
import { Person, Phone, PhoneGlow, LOOKS, Who } from './rig';
import { usePlates, PImg, Cam } from './plates';
import { Kitchen, CityView, Layer, View } from './sets';
import { ChatScreen, FeedScreen, WatchFace } from './ui';
import { Trio } from './ShotsA';
import { ToyShow, Studio, Footage, MapNews, Lower, TvFrame, TVW, TVH } from './tv';

// силуэт со спины (на фоне окна): голова, причёска, плечи, контровой свет
export const Back: React.FC<{ who: Who; x: number; y: number; s?: number; rim?: string; t: number; turn?: number }> = ({ who, x, y, s = 1, rim = '#9fc8ff', t, turn = 0 }) => {
  const L = LOOKS[who]; const br = Math.sin(t * 2 + x) * 3; const c = '#07080d';
  const hair = who === 'alik' ? <g>{[[-70, -40], [-60, -80], [-30, -105], [10, -112], [48, -98], [72, -66], [80, -30], [0, -70], [-36, -60], [40, -60]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={26} fill={c} />)}</g>
    : who === 'beka' ? null : <path d="M-86,-20 Q-96,-110 -10,-124 Q80,-130 92,-40 Q96,-10 86,10 L-86,10Z" fill={c} />;
  return (<g transform={`translate(${x},${y + br}) scale(${s})`}>
    <g filter="url(#rimCold)"><path d={`M${-L.sw},${190} Q${-L.sw - 6},150 ${-L.sw * .62},140 L${L.sw * .62},140 Q${L.sw + 6},150 ${L.sw},190 L${L.sw * .95},700 L${-L.sw * .95},700Z`} fill={c} />
      <path d="M-34,60 L-36,150 L36,150 L34,60Z" fill={c} /><g transform={`rotate(${turn * 8})`}><ellipse cx={0} cy={-10} rx={86} ry={106} fill={c} /><ellipse cx={-86} cy={6} rx={14} ry={22} fill={c} /><ellipse cx={86} cy={6} rx={14} ry={22} fill={c} />{hair}
        {L.glasses && <path d="M-90,-4 L-60,-4 M60,-4 L90,-4" stroke="#222" strokeWidth={5} />}</g></g>
  </g>);
};

// ── 11. РЯБЬ: вода в коробке доширака, вилка дрожит ──
export const Ripple: React.FC<ShotP> = ({ t }) => {
  const a = ease(t, .1, 2.6); const [sx, sy] = [Math.sin(t * 50) * 2 * a, Math.cos(t * 43) * 2 * a];
  return (<AbsoluteFill><Frame bg="#1a1210">
    <g style={{ filter: 'blur(10px)' }}><Kitchen t={t} v={{ cx: 1100, cy: 1100, z: 1.3 }} noTable swing={a * .6} /></g><rect width={1080} height={1920} fill="#000" opacity={.25} />
    <g transform={`translate(${540 + sx},${1150 + sy})`}>
      <ellipse cx={0} cy={300} rx={700} ry={200} fill="#d8cfb8" /><path d="M-300,-40 L300,-40 L250,420 L-250,420Z" fill="#c8202c" /><rect x={-300} y={-60} width={600} height={50} fill="#f5d04a" />
      <ellipse cx={0} cy={-40} rx={300} ry={90} fill="#e8c87a" /><ellipse cx={0} cy={-40} rx={286} ry={80} fill="#d8a858" />
      {[0, 1, 2, 3, 4].map(i => { const r = ((t * 1.4 + i / 5) % 1); return <ellipse key={i} cx={0} cy={-40} rx={r * 280} ry={r * 78} fill="none" stroke="#fff3c8" strokeWidth={3} opacity={(1 - r) * a * .9} />; })}
      <g transform={`rotate(${-30 + Math.sin(t * 70) * 3 * a})`}><rect x={-10} y={-420} width={20} height={380} rx={8} fill="#cfd4da" /><path d="M-20,-60 L-20,0 M-7,-60 L-7,0 M7,-60 L7,0 M20,-60 L20,0" stroke="#cfd4da" strokeWidth={8} /></g>
    </g>
    {/* хрусталь люстры крупно сверху */}
    <g transform="translate(780,0)">{[0, 1, 2, 3].map(i => <g key={i} transform={`translate(${i * 70 - 100},${120 + (i % 2) * 40}) rotate(${Math.sin(t * 8 + i) * 10 * a})`}><path d="M0,0 L0,90" stroke="#e9e2f5" strokeWidth={3} /><path d="M-14,90 l14,40 l14,-40 l-14,-24Z" fill="#f7f2ff" opacity={.9} /><circle cx={0} cy={104} r={5} fill="#fff" opacity={.5 + .5 * Math.sin(t * 20 + i)} /></g>)}</g>
  </Frame></AbsoluteFill>);
};

// ── 12. ПОД СТОЛОМ: Бека «Сілкініс?..», Алихан кладёт ладонь на стол: «Не трясёт. Гудит.» ──
export const Under: React.FC<ShotP> = ({ t, T }) => {
  // v8: Бека не в центре — нырнул к ножке стола на переднем плане слева, руки на затылке; камера ниже, Алихан спокойно кладёт ладонь на стол
  const v: View = { cx: 1060, cy: 1000, z: lerp(.82, .9, t / 4.6), dx: lerp(-120, -60, t / 4.6) + Math.sin(t * 40) * 2, dy: 40 + Math.cos(t * 37) * 2 }; const dive = ease(t, .1, .55, out); const palm = ease(t, 2.0, 2.6, io);
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen t={t} v={v} swing={.5} tremble={1.5} mid={<Layer v={v}>
      <Person who="alik" x={1180} y={760} s={1} t={t} hx={-.25} expr="focus" talk={tk('alik', T)} seed={2} look={[-.5, .7]} arms={[{ hand: [-90, 430] }, { hand: [lerp(150, 120, palm), lerp(470, 610, palm)], grip: 'open' }]} />
      <Person who="dias" x={1640} y={740} s={.98} t={t} hx={-.4} expr="worried" seed={1} look={[-.8, .4]} arms={[{ hand: [-60, 360], grip: 'hold' }, { hand: [130, 430] }]} />
    </Layer>} front={<Layer v={v}>
      <Person who="beka" pose="crouch" x={lerp(820, 780, dive)} y={lerp(900, 1080, dive)} s={1.05} t={t} hx={.45} expr="shock" talk={tk('beka', T)} seed={3} look={[.6, -.7]} tilt={-6}
        arms={[{ hand: [-70, -60], grip: 'open', bend: -1 }, { hand: [80, -70], grip: 'open', bend: -1 }]} />
    </Layer>} />
  </Frame></AbsoluteFill>);
};


// ── 13. ИСТРЕБИТЕЛЬ: снаружи — низко над крышей сталинки, без огней; тень закрывает окно ──
export const Jet: React.FC<ShotP> = ({ t }) => {
  const p = ease(t, .2, 2.2, io); const [sx, sy] = shake(t, .7, 24, 2.2); const jx = lerp(-700, 1800, p), jy = lerp(560, 400, p);
  return (<AbsoluteFill style={{ background: '#1b2850' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <g transform={`translate(${sx},${sy})`}>
      <svg x={-60} y={-60} width={1200} height={1300} viewBox="0 0 1200 1300"><CityView t={t} w={1200} h={1300} /></svg>
      {/* крыша сталинки снизу (вид с улицы вверх) */}
      <path d="M-60,1960 L-60,1100 L700,1000 L1140,1060 L1140,1960Z" fill="#c4a07a" /><path d="M-60,1100 L700,1000 L1140,1060 L1140,1090 L700,1030 L-60,1130Z" fill="#efe0c6" />
      {[0, 1, 2].map(c => <path key={c} d={`M${60 + c * 300},${1220 - c * 10} L${230 + c * 300},${1210 - c * 10} L${230 + c * 300},${1520 - c * 10} L${60 + c * 300},${1530 - c * 10}Z`} fill={c === 1 ? '#f2b34d' : '#2a2430'} />)}
      <g transform={`translate(${jx},${jy}) scale(3.4) rotate(-6)`}><path d="M60,0 L-40,-10 L-70,-40 L-80,-40 L-62,-8 L-90,-4 L-96,-16 L-104,-16 L-98,0 L-104,16 L-96,16 L-90,4 L-62,8 L-80,40 L-70,40 L-40,10Z" fill="#05060a" />
        <ellipse cx={-110} cy={0} rx={18} ry={6} fill="#ff9a4a" opacity={.6 + .4 * Math.sin(t * 60)} /><ellipse cx={-150} cy={0} rx={60} ry={10} fill="#ffb36a" opacity={.25} /></g>
      {/* тень самолёта на фасаде */}
      <path d={`M${jx - 600},1000 L${jx + 200},980 L${jx + 300},1960 L${jx - 500},1960Z`} fill="#000" opacity={.45 * (p > .1 && p < .95 ? 1 : 0)} />
    </g></svg>
    <div style={{ position: 'absolute', left: 60, top: 1600, fontFamily: 'Unb', fontWeight: 900, fontSize: 40, color: '#fff', opacity: .0 }}>.</div>
  </AbsoluteFill>);
};

// ── 14. ТРЯСКА на кухне: люстра ходуном, коробки подпрыгивают, Диас с утюгом: «Это что за хрень?!» ──
export const ShakeShot: React.FC<ShotP> = ({ t, T }) => {
  const a = 1 - win(t, 1.6, 3.2); const [sx, sy] = [Math.sin(t * 61) * 14 * a, Math.cos(t * 53) * 10 * a]; const v: View = { cx: 1250, cy: 1050, z: .7, dx: sx + lerp(160, -120, ease(t, 0, 3.3)), dy: sy + 150, rot: Math.sin(t * 30) * a };
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen t={t} v={v} swing={2.5 * a + .4} spill={a} jetShadow={Math.max(0, 1 - t * 2.5)} mid={<Trio t={t} T={T} v={v} beka={{ expr: 'shock', y: 1060, x: 1080, look: [0, -1] }} alik={{ expr: 'shock', hx: .2, look: [.6, -.6] }}
      dias={{ expr: 'shock', hx: -.5, look: [-.8, -.6], arms: [{ hand: [60, 300], grip: 'hold', item: <g transform="rotate(180)"><path d="M-60,40 L60,40 Q70,0 20,-6 L-30,-6 Q-70,10 -60,40Z" fill="#e6e6ea" /></g> }, { hand: [150, 420] }] }} />} />
  </Frame></AbsoluteFill>);
};

// ── 15. У ОКНА: трое со спины; на Абая люди вышли из машин; самолёт — точка над горами ──
export const WindowShot: React.FC<ShotP> = ({ t, T }) => {
  usePlates(['city-lit.jpg']);
  const who = tk('alik', T) ? 'alik' : null; const close = T >= 0 && t > 3.2; const west = ease(t, 6.0, 6.8, io);
  if (!close) return (<AbsoluteFill><Frame bg="#0e1220">
    {/* v8: настоящий Алматы — Алатау, сталинки и панельки в кронах; самолёт — точка без огней над горами */}
    <Cam z={lerp(1.22, 1.3, t / 9)} px={lerp(.47, .53, t / 9)} py={.5}><PImg src="city-lit.jpg" />
      {(() => { const k = clamp((t - .5) / 3.2); return k > 0 && k < 1 ? <g transform={`translate(${lerp(80, 1000, k)},${lerp(330, 300, k)}) scale(.5)`} fill="#05070c"><path d="M-40,0 L30,-4 L44,0 L30,4Z" /><path d="M-4,0 L-22,-22 L-12,-22 L12,0 L-12,22 L-22,22Z" /></g> : null; })()}</Cam>
    <rect x={0} y={0} width={1080} height={1920} fill="none" stroke="#e9e2d6" strokeWidth={60} /><path d="M540,0 L540,1300 M0,700 L1080,700" stroke="#e9e2d6" strokeWidth={30} />
    <rect x={0} y={1300} width={1080} height={80} fill="#e9e2d6" />
    <Back who="alik" x={220} y={1420} s={1.2} t={t} /><Back who="beka" x={560} y={1500} s={1.3} t={t} turn={tk('beka', T) ? -.5 : 0} /><Back who="dias" x={890} y={1440} s={1.2} t={t} />
  </Frame></AbsoluteFill>);
  // крупно Алихан, лицо в холодном свете окна; на «с запада» — взгляд и камера влево
  return (<AbsoluteFill><Frame bg="#0e1220" rim="#cfe2ff">
    <g style={{ filter: 'blur(8px)' }}><Cam z={1.7} px={lerp(.62, .4, west)} py={.45}><PImg src="city-lit.jpg" /></Cam></g>
    <rect width={1080} height={1920} fill="#0a1020" opacity={.35} />
    <Person who="alik" x={lerp(560, 640, west)} y={820} s={1.7} t={t} hx={lerp(.2, -.6, west)} look={[lerp(.3, -1, west), -.1]} expr="focus" talk={tk('alik', T)} seed={2} L={{ dark: .55 }} rimId="rimCold" />
    <Person who="beka" x={-60} y={980} s={1.6} t={t} hx={.6} look={[1, 0]} expr="worried" seed={3} L={{ dark: .7 }} rimId="rimCold" />
    {west > 0 && <g opacity={west * (1 - win(t, 8.2, 8.8))}><path d="M380,560 L110,560" stroke="#ffc65a" strokeWidth={10} /><path d="M130,530 l-40,30 l40,30Z" fill="#ffc65a" /><text x={60} y={520} fontFamily="Unb" fontWeight={900} fontSize={60} fill="#ffc65a">ЗАПАД</text></g>}
  </Frame></AbsoluteFill>);
};
// улица Абая под окном: машины встали, люди вышли и смотрят вверх
const Street: React.FC<{ t: number }> = ({ t }) => (<g>
  <path d="M0,1080 L1200,1020 L1200,1300 L0,1300Z" fill="#14161e" />
  {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${60 + i * 170},${1150 - i * 8})`}><rect x={-60} y={-30} width={120} height={50} rx={14} fill="#22252e" /><circle cx={-40} cy={0} r={9} fill="#fff4c0" /><circle cx={40} cy={0} r={9} fill="#ff3a3a" /><circle cx={0} cy={0} r={70} fill="#ffe8a0" opacity={.08} /></g>)}
  {Array.from({ length: 12 }, (_, i) => <g key={'p' + i} transform={`translate(${30 + i * 98 + (i % 3) * 10},${1210 - i * 6})`} fill="#05060a"><circle cy={-46} r={9} /><path d="M-9,-36 L9,-36 L10,0 L-10,0Z" /><path d={`M${i % 2 ? 8 : -8},-34 l${i % 2 ? 10 : -10},-24`} stroke="#05060a" strokeWidth={5} />{i % 3 === 0 && <rect x={i % 2 ? 14 : -20} y={-66} width={6} height={10} fill="#cfe6ff" />}</g>)}
</g>);

// ── 16. ЛЕНТА: паблик «АЛМАТЫ СЕЙЧАС» застывает, «вспышки над Актобе??», Connecting… ──
export const FeedShot: React.FC<ShotP> = ({ t }) => { const [hx, hy, hr] = handheld(t, 3, 'fd');
  return (<AbsoluteFill><Frame bg="#100c0a">
    <g style={{ filter: 'blur(16px)' }}><Kitchen t={t} v={{ cx: 1600, cy: 700, z: 1.3 }} routerRed /></g><rect width={1080} height={1920} fill="#000" opacity={.4} />
    <g transform={`translate(${77 + hx},${-40 + hy}) rotate(${hr}) scale(1.25)`}><FeedScreen t={t} freeze={1.0} />
      <g transform="translate(560,58)">{t > .9 && <><rect x={-20} y={-8} width={160} height={50} rx={10} fill="#e5383b" /><text x={60} y={26} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={24} fill="#fff">Нет сети</text></>}</g></g>
    {/* роутер мигает красным — вставка */}
    <g transform="translate(860,1500)" opacity={win(t, 1.2, 1.5)}><rect x={-120} y={-60} width={240} height={110} rx={18} fill="#ece9e2" stroke="#222" strokeWidth={4} />{[0, 1, 2, 3].map(i => <circle key={i} cx={-66 + i * 44} cy={0} r={10} fill={Math.sin(t * 9) > 0 ? '#ff3b3b' : '#3a0a0a'} />)}<path d="M-80,-60 l-20,-80 M80,-60 l20,-80" stroke="#cfcabf" strokeWidth={10} /></g>
  </Frame></AbsoluteFill>); };

// ── 17. ДИАС: «Ты видела самолёт?» → не доставлено → вызов → «Нет сети» → лицо: «Давай же…» ──
export const DChat: React.FC<ShotP> = ({ t, T }) => {
  const [hx, hy, hr] = handheld(t, 3, 'dc');
  if (t < 4.0) return (<AbsoluteFill><Frame bg="#100c0a">
    <g style={{ filter: 'blur(16px)' }}><Kitchen t={t} v={{ cx: 1700, cy: 900, z: 1.3 }} /></g><rect width={1080} height={1920} fill="#000" opacity={.5} />
    <g transform={`translate(${77 + hx},${-40 + hy}) rotate(${hr}) scale(1.25)`}>
      {t < 3.1 ? <ChatScreen t={t} clock="20:01" net={0} msgs={[
        { side: 'in', text: ['Уже в такси 🚕'], at: -1, time: '19:59' }, { side: 'in', text: ['Буду у кафе на Арбате', 'через 15 минут'], at: -1, time: '19:59' },
        { side: 'out', text: ['Ок, выхожу через 5 минут 🙂'], at: -1, time: '20:00', st: 'read' },
        { side: 'out', text: ['Ты видела самолёт?', 'У вас нормально?'], at: 1.8, time: '20:01', st: 'wait', stAt: [[2.5, 'fail']] }]} typing={{ text: 'Ты видела самолёт? У вас нормально?', a: .3, b: 1.6, del: [1.75, 1.8] }} />
        : <CallScreen t={t - 3.1} />}
    </g></Frame></AbsoluteFill>);
  return (<AbsoluteFill><Frame bg="#05070d" rim="#8fc8ff">
    <g style={{ filter: 'blur(8px)' }}><Kitchen t={t} v={{ cx: 1600, cy: 800, z: 1.2 }} dark={.6} /></g>
    <Person who="dias" x={540 + hx} y={820 + hy} s={1.8} t={t} hx={.05} expr="worried" talk={tk('dias', T)} seed={1} look={[0, .8]} L={{ dark: .85 }} rimId="rimCold" glare="url(#glassBlue)"
      arms={[{ hand: [-90, 80], grip: 'phone', item: <Phone on={1} /> }, { hand: [60, 520] }]} />
    <PhoneGlow x={400} y={1000} r={600} o={.45} />
  </Frame></AbsoluteFill>);
};
const CallScreen: React.FC<{ t: number }> = ({ t }) => (<g>
  <rect x={0} y={0} width={740} height={1500} rx={70} fill="#0c0d12" /><rect x={14} y={14} width={712} height={1472} rx={58} fill="#1a1c24" />
  <circle cx={370} cy={420} r={130} fill="#c0607a" /><text x={370} y={460} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={110} fill="#fff">А</text>
  <text x={370} y={660} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={64} fill="#fff">Аружан</text>
  <text x={370} y={740} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={40} fill={t > .5 ? '#ff6b6b' : '#aab'}>{t > .5 ? 'Нет сети' : 'Вызов…'}</text>
  <circle cx={370} cy={1250} r={80} fill="#e5383b" /><path d="M330,1250 q40,-30 80,0" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" />
</g>);

// ── 18. МАМА: часы Беки — «Мама · вызов» → «Нет сети»; «Апа… ну возьми…» ──
export const Mama: React.FC<ShotP> = ({ t, T }) => (<AbsoluteFill><Frame bg="#06080e" rim="#8fc8ff">
  <g style={{ filter: 'blur(10px)' }}><Kitchen t={t} v={{ cx: 1150, cy: 900, z: 1.2 }} dark={.5} /></g><rect width={1080} height={1920} fill="#000" opacity={.35} />
  <Person who="beka" x={720} y={700} s={1.5} t={t} hx={-.35} tilt={-6} expr="sad" talk={tk('beka', T)} seed={3} look={[-.6, .9]} L={{ dark: .7 }} rimId="rimCold" />
  <g transform="translate(330,1150) rotate(-12)"><path d="M-400,-110 L120,-110 L120,110 L-400,110Z" fill="#243a86" /><path d="M120,-100 L360,-90 L360,90 L120,100Z" fill="#c98e63" />
    <g transform="translate(240,0) scale(.95)"><WatchFace t={t} mode={t < 1.6 ? 'calling' : 'nonet'} /></g></g>
  <PhoneGlow x={570} y={1150} r={500} c="#7aa8ff" o={.4} />
</Frame></AbsoluteFill>);

// ── 19. ТЕЛИК ОТ АНТЕННЫ: Алихан с пультом → той → «ЭКСТРЕННЫЙ ВЫПУСК» ──
export const TvOn: React.FC<ShotP> = ({ t, T }) => {
  const on = t > 1.65; const emerg = t > 3.0; const st = t > 2.95 && t < 3.15;
  const v: View = { cx: 2240, cy: 700, z: lerp(1.5, 1.75, ease(t, 0, 4.6)) };
  return (<AbsoluteFill><Frame bg="#06080e">
    <Kitchen t={t} v={v} dark={.75} tvLight={on ? .8 : 0} tvOn={on ? (st ? <rect width={268} height={190} fill="#888" /> : emerg ? <g transform="scale(.248)"><Studio t={t} talk={false} /><Lower t={t} /></g> : <g transform="scale(.248)"><ToyShow t={t} /></g>) : undefined} />
    <Person who="alik" x={330} y={1000} s={1.5} t={t} hx={.6} look={[1, -.4]} expr={emerg ? 'worried' : 'focus'} talk={tk('alik', T)} seed={2} L={{ dark: .7, tv: on ? .8 : 0 }} rimId="rimCold"
      arms={[{ hand: [-60, 460] }, { hand: [260, 240], grip: 'point', item: <rect x={-16} y={10} width={32} height={90} rx={8} fill="#1a1a1a" /> }]} />
  </Frame></AbsoluteFill>);
};

// ТВ на весь кадр + силуэты голов на переднем плане
const TvBig: React.FC<{ t: number; children: React.ReactNode; z?: number; heads?: boolean }> = ({ t, children, z = 1, heads = true }) => {
  const [hx, hy] = handheld(t, 3, 'tv');
  return (<AbsoluteFill><Frame bg="#04060c">
    <rect width={1080} height={1920} fill="#0a1230" opacity={.6} />
    <g transform={`translate(540,800) scale(${z}) translate(-540,-800)`}><TvFrame x={20 + hx} y={420 + hy} s={.963}>{children}</TvFrame></g>
    <ellipse cx={540} cy={800} rx={800} ry={600} fill="#5a7aff" opacity={.08} />
    {heads && <><Back who="alik" x={250} y={1500} s={1.25} t={t} /><Back who="beka" x={820} y={1560} s={1.35} t={t} /></>}
  </Frame></AbsoluteFill>); };

// ── 20–21 v8: НОВОСТНОЙ ПОТОК — диктор, потом видео очевидцев из разных городов (без прогнозов, только факты) ──
const CLIPS = [
  { src: 'tv-eastern-europe.jpg', place: 'ВАРШАВА', time: '19:41', title: 'ЕВРОПА БЕЗ СВЕТА' },
  { src: 'tv-russia.jpg', place: 'РОСТОВ-НА-ДОНУ', time: '19:52', title: 'ЮГ РОССИИ' },
  { src: 'tv-substation-strike.jpg', place: 'ВОЛГОГРАД · ПОДСТАНЦИЯ', time: '19:57', title: 'АНОМАЛЬНЫЕ ГРОЗЫ', bolt: true },
  { src: 'tv-substation-aftermath.jpg', place: 'ВОЛГОГРАД', time: '19:58', title: 'АНОМАЛЬНЫЕ ГРОЗЫ' },
];
export const Reel: React.FC<{ t: number; c: typeof CLIPS[number]; lt: number }> = ({ t, c, lt }) => {
  const sx = noise('rx' + c.src, t, 4) * 14, sy = noise('ry' + c.src, t, 4) * 10; const z = lerp(1.06, 1.16, clamp(lt / 2.4));
  const bolt = c.bolt && ((lt > .5 && lt < .62) || (lt > .78 && lt < .86));
  return (<g><svg width={TVW} height={TVH}><g transform={`translate(${TVW / 2 + sx},${TVH / 2 + sy}) scale(${z}) translate(${-TVW / 2},${-TVH / 2})`}><PImg src={c.src} w={TVW} h={TVH} /></g>
    {bolt && <rect width={TVW} height={TVH} fill="#dfe8ff" opacity={.55} />}
    {Array.from({ length: 5 }, (_, i) => <rect key={i} y={(i * 173 + t * 260) % TVH} width={TVW} height={3} fill="#fff" opacity={.06} />)}</svg>
    {lt < .12 && <rect width={TVW} height={TVH} fill="#fff" opacity={.35 * (1 - lt / .12)} />}
    <rect x={30} y={30} width={262} height={56} fill="rgba(0,0,0,.6)" /><circle cx={56} cy={58} r={10} fill="#ff3030" opacity={Math.sin(t * 8) > 0 ? 1 : .3} /><text x={76} y={70} fontFamily="Int" fontWeight={800} fontSize={30} fill="#fff">ОЧЕВИДЕЦ</text>
    <rect x={TVW - 40 - (c.place.length * 19 + 110)} y={30} width={c.place.length * 19 + 110} height={56} fill="rgba(0,0,0,.6)" />
    <text x={TVW - 56} y={70} textAnchor="end" fontFamily="Int" fontWeight={700} fontSize={28} fill="#fff">{c.place} · {c.time}</text></g>);
};
const reelAt = (t: number, list: number[], t0: number, step: number) => { const k = Math.min(list.length - 1, Math.max(0, Math.floor((t - t0) / step))); return { c: CLIPS[list[k]], lt: t - t0 - k * step }; };
export const News: React.FC<ShotP> = ({ t, T }) => { usePlates(CLIPS.map(c => c.src)); const r = reelAt(t, [0, 1], 2.0, 2.3);
  return (<TvBig t={t} z={lerp(1, 1.08, t / 6.6)}>{t < 2.0 ? <><Studio t={t} talk={tk('anchor', T)} expr="neutral" /><Lower t={t} /></> : <><Reel t={t} c={r.c} lt={r.lt} /><Lower t={t} title={r.c.title} /></>}</TvBig>); };
export const MapShot: React.FC<ShotP> = ({ t, T }) => { usePlates(CLIPS.map(c => c.src)); const r = reelAt(t, [2, 3], 0, 2.3);
  return (<TvBig t={t} z={lerp(1.05, 1.15, t / 4.6)}><Reel t={t} c={r.c} lt={r.lt} /><Lower t={t} title={r.c.title} /></TvBig>); };

// ── 22. РОВНАЯ ЛИНИЯ: Алихан у экрана; наша графика подчёркивает: это не пятна, это фронт ──
export const LineShot: React.FC<ShotP> = ({ t, T }) => {
  const fr = lerp(.34, .4, ease(t, 1, 6)); const draw = ease(t, 2.6, 3.6); const z = lerp(1.15, 1.35, ease(t, 0, 6.2));
  return (<AbsoluteFill><Frame bg="#04060c" rim="#9fb8ff">
    <g transform={`translate(540,700) scale(${z}) translate(-540,-700)`}><TvFrame x={20} y={300} s={.963}><MapNews t={t} front={fr} arrow={draw} /></TvFrame>
      {draw > 0 && <g opacity={draw}><path d={`M${20 + lerp(40, 1120, fr) * .963},${300 - 40} L${20 + lerp(40, 1120, fr) * .963},${300 + 770 * draw}`} stroke="#ffc65a" strokeWidth={8} strokeDasharray="30 16" />
        <text x={20 + lerp(40, 1120, fr) * .963 + 20} y={280} fontFamily="Unb" fontWeight={900} fontSize={40} fill="#ffc65a">ФРОНТ</text></g>}</g>
    <Person who="alik" x={300} y={1260} s={1.55} t={t} hx={.45} look={[.9, -.5]} expr="focus" talk={tk('alik', T)} seed={2} L={{ dark: .6, tv: 1 }} rimId="rimCold" arms={[{ hand: [-40, 520] }, { hand: [300, -40], grip: 'point' }]} />
  </Frame></AbsoluteFill>);
};

// ── 23. ЛИСТОК: диктору передают бумагу, она сбивается; Бека: «Атырау?..» ──
export const Paper: React.FC<ShotP> = ({ t, T }) => {
  const beka = tk('beka', T) || t > 4.0;
  if (!beka) return (<TvBig t={t} z={lerp(1.08, 1.2, t / 4)}><Studio t={t} talk={tk('anchor', T)} expr={t > 1.2 ? 'worried' : 'neutral'} paper={ease(t, .1, 1.0)} look={[.4, .6]} /><Lower t={t} ticker="ОБЕСТОЧЕНЫ: УРАЛЬСК · АКТОБЕ · АТЫРАУ · " /></TvBig>);
  return (<AbsoluteFill><Frame bg="#04060c" rim="#9fb8ff">
    <rect width={1080} height={1920} fill="#0a1230" />
    <ellipse cx={540} cy={500} rx={700} ry={500} fill="#5a7aff" opacity={.15 + .05 * Math.sin(t * 13)} />
    <Person who="beka" x={540} y={820} s={1.9} t={t} hx={.05} expr="shock" talk={tk('beka', T)} seed={3} look={[0, -.3]} L={{ dark: .5, tv: 1 }} rimId="rimCold" />
  </Frame>
    <div style={{ position: 'absolute', left: 60, top: 520, padding: '8px 16px', background: 'rgba(6,8,14,.8)', borderLeft: '6px solid #7fb2ff', fontFamily: 'Rub', fontWeight: 700, fontSize: 30, color: '#e8e4dc', opacity: win(t, 4.6, 4.9) }}>мама Беки — в Атырау</div>
  </AbsoluteFill>);
};

// ── 24. v8: диктор только констатирует факт — «В Атырау погас свет»; обрыв на полуслове ──
export const Final: React.FC<ShotP> = ({ t, T }) => (<TvBig t={t} z={lerp(1.2, 1.55, ease(t, 0, 3.5, io))} heads={false}><Studio t={t} talk={tk('anchor', T)} expr="worried" look={[0, 0]} />
  <g transform="translate(640,40) scale(.38)"><rect x={-10} y={-10} width={TVW + 20} height={TVH + 20} fill="#fff" /><MapNews t={t} front={0} labels={['Атырау', 'Уральск', 'Актобе']} offList={t > .6 ? ['Атырау', 'Уральск', 'Актобе', 'Европа', 'Волгоград'] : ['Уральск', 'Актобе', 'Европа', 'Волгоград']} highlight="Атырау" lightning={false} /></g>
  <Lower t={t} title="АТЫРАУ БЕЗ СВЕТА" ticker="НЕТ СВЯЗИ С АТЫРАУ · ОБЕСТОЧЕНЫ УРАЛЬСК И АКТОБЕ · " /></TvBig>);

export const MAP_B: Record<string, React.FC<any>> = { ripple: Ripple, under: Under, jet: Jet, shake: ShakeShot, window: WindowShot, feed: FeedShot, dchat: DChat, mama: Mama, tvOn: TvOn, news: News, map: MapShot, line: LineShot, paper: Paper, final: Final };
