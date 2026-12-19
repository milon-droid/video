// Раскадровка С2-1 «Милая»: 19 планов, кадр N композиции S2Board1 = план N+1 (fps 1). Без сковороды — в МиСайд её нет.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Frame, SysWindow, Choice } from '../ui/Ui';
import { Person, POSES } from '../chars/Person';
import { Slime, ChibiSlime } from '../chars/Cast';
import { Glow } from '../bg/Bg';
import { Mita } from './Mita';
import { MsTopDown } from './Rooms';
import { Corridor2 as MsCorridor, Hospital2 as Hospital, Closet2 as MsCloset, DFx, Fg } from './Detail';
import { MsLiving, MsKitchen, MsPink } from './Rooms2';

const T0 = 2.2; // момент анимации для статичного кадра раскадровки
export type Mo = (role: string, d?: number) => number | undefined;
const MO0: Mo = (_r, d) => d;
const Lbl: React.FC<{ text: string; col?: string; y?: number }> = ({ text, col = '#ffd23f', y = 150 }) =>
  <div style={{ position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: 'rgba(14,10,24,.86)', color: col, fontFamily: 'Inter', fontWeight: 900, fontSize: Math.min(64, 1700 / Math.max(10, text.length)), padding: '14px 30px', borderRadius: 20, border: `4px solid ${col}`, whiteSpace: 'nowrap' }}>{text}</div></div>;
const Hearts: React.FC = () => <g><defs><linearGradient id="hG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7aa8" /><stop offset="1" stopColor="#d84a80" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#hG)" />{Array.from({ length: 30 }, (_, i) => <path key={i} transform={`translate(${(i * 197) % 1080},${(i * 331) % 1920}) scale(${.8 + (i % 3) * .4})`} d="M0,0 c-14,-16 -36,0 -18,16 l18,16 l18,-16 c18,-16 -4,-32 -18,-16 Z" fill="#fff" opacity={.18} />)}</g>;
const Stool: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0 }) => <g transform={`translate(${x},${y}) rotate(${r})`}>
  <rect x={-70} y={-16} width={140} height={30} rx={12} fill="#e0a070" /><path d="M-56,14 L-70,140 M56,14 L70,140 M-20,14 L-24,140 M20,14 L24,140" stroke="#b87a44" strokeWidth={14} strokeLinecap="round" /></g>;

// табурет: в руке → сквозь Миту → разворот → обратно в голову Бобику (k — доля плана)
const StoolFly: React.FC<{ k: number }> = ({ k }) => { const L2 = (a: number, b: number, u: number) => a + (b - a) * u, c = (u: number) => Math.max(0, Math.min(1, u));
  let x = 300, y = 1500, r = 20;
  if (k > .2 && k <= .5) { const u = c((k - .2) / .3); x = L2(300, 960, u); y = L2(1500, 1240, u) - Math.sin(u * Math.PI) * 160; r = 20 + u * 540; }
  else if (k > .5 && k <= .72) { const u = c((k - .5) / .22); x = L2(960, 320, u); y = L2(1240, 1330, u) - Math.sin(u * Math.PI) * 120; r = 560 + u * 500; }
  else if (k > .72) { x = 330; y = 1340 + Math.min(1, (k - .72) * 20) * 20; r = 1060 + 25; }
  return <g><Stool x={x} y={y} r={r} />{k > .72 && k < .8 && <text x={400} y={1260} fontFamily="Inter" fontWeight={900} fontSize={90} fill="#ffd23f" stroke="#14121c" strokeWidth={10} paintOrder="stroke">БОНК!</text>}</g>; };

export const P: React.FC<{ n: number; T?: number; mo?: Mo; k?: number }> = ({ n, T = T0, mo = MO0, k = .5 }) => {
  switch (n) {
    case 1: return <><Frame><MsLiving t={T} night={1} /><Glow x={700} y={1100} r={500} c="#ff2a5a" o={.25} id="h1" />
      <Mita mouth={mo('mita')} x={760} y={1700} s={1.05} t={T} pose="behind" expr="creepy" knife />
      <Person mouth={mo('bobik')} x={330} y={1820} s={1.12} t={T} expr="scared" sweat={1} pose={POSES.cover} eye={[.9, -.2]} /></Frame><Lbl text="СМЕРТИ: 0" col="#ff5a7a" /></>;
    case 2: return <><Frame><Hospital t={T} /><Person mouth={mo('bobik')} x={560} y={1185} s={.72} t={T} rot={-90} expr="neutral" lid={1} noBlink shadow={false} />
      <Person mouth={mo('cour')} x={840} y={1800} s={1.0} t={T} look="courier" pose={POSES.point} flip /></Frame><Lbl text="ЗЕМЛЯ · РЕАНИМАЦИЯ" col="#8ae0ff" /></>;
    case 3: return <><Frame bg="#1a0a30"><Glow x={540} y={900} r={700} c="#b04aff" o={.55} id="p3" />
      <rect x={250} y={360} width={580} height={1100} rx={60} fill="#14121c" /><clipPath id="ph3"><rect x={280} y={400} width={520} height={1020} rx={34} /></clipPath>
      <g clipPath="url(#ph3)"><g transform="translate(280,400) scale(.48,.53)"><MsTopDown t={T} /></g></g>
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M540,900 L${540 + Math.cos(i * .45) * 900},${900 + Math.sin(i * .45) * 1200}`} stroke="#e0b0ff" strokeWidth={6} opacity={.35} />)}
      <Person mouth={mo('bobik')} x={560} y={1500} s={.62} t={T} rot={-24} expr="shock" pose={POSES.armsUp} sweat={1} /></Frame><Lbl text="ЗАКАЗ №2: МИСАЙД" col="#e0b0ff" /></>;
    case 4: return <><Frame><MsTopDown t={T}><Mita mouth={mo('mita')} x={760} y={930} s={.3} t={T} pose="wave" expr="happy" /><Person mouth={mo('bobik')} x={330} y={940} s={.27} t={T} expr="shock" pose={POSES.armsUp} /></MsTopDown></Frame>
      <SysWindow t={T} t0={1.0} title="НОВАЯ ИГРА" sub="Сила 1 · Здоровье 1 · Аура 0" y={1420} col="#ff8ad0" /></>;
    case 5: return <Frame><Hearts /><Mita x={400} y={2640} s={2.85} t={T} pose="wave" expr="cute" mouth={mo('mita', .6)} />
      <Person mouth={mo('bobik')} x={900} y={2230} s={1.55} t={T} expr="smug" blush={1} eye={[-.9, -.2]} /></Frame>;
    case 6: return <Frame><MsLiving t={T} /><Mita mouth={mo('mita')} x={280} y={1380} s={.72} t={T} pose="down" expr="cute" look={[.8, 0]} />
      <Person x={640} y={1800} s={1.12} t={T} expr="happy" blush={.7} pose={POSES.shrug} hat={<Slime x={0} y={0} s={.5} t={T} look={[-1, 0]} mouth={mo('slime', mo('bobik', .6))} />} /><DFx /><Fg kind="leafR" t={T} /></Frame>;
    case 7: return <Frame><MsPink t={T} /><Mita x={690} y={1640} s={1.0} t={T} pose="beckon" expr="cute" mouth={mo('mita', .5)} look={[-.8, 0]} />
      <Person mouth={mo('bobik')} x={290} y={1780} s={1.1} t={T} expr="smug" blush={1} eye={[.9, -.1]} /><DFx /><Fg kind="curtainR" t={T} c="#ffc0d4" /></Frame>;
    case 8: return <><Frame><Hearts />
      <rect x={140} y={300} width={800} height={1000} rx={40} fill="#fff" opacity={.92} />
      {Array.from({ length: 12 }, (_, i) => <g key={i}><rect x={190 + (i % 3) * 240} y={420 + Math.floor(i / 3) * 210} width={200} height={170} rx={24} fill={['#ff9ac0', '#9ad0ff', '#ffd27a', '#a8e0a0'][i % 4]} />
        <text x={290 + (i % 3) * 240} y={520 + Math.floor(i / 3) * 210} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill="#fff">{['▦', '♠', '◆', '★'][i % 4]}</text></g>)}
      <Person mouth={mo('bobik')} x={300} y={2150} s={1.6} t={T} expr="deadpan" eye={[.6, -.4]} /></Frame><Lbl text="МИНИ-ИГРЫ: 48 УРОВНЕЙ" col="#ff5a9a" /></>;
    case 9: return <Frame><MsKitchen t={T}><Mita x={330} y={1640} s={1.0} t={T} pose="pray" expr="happy" mouth={mo('mita', .5)} />
      <Person mouth={mo('bobik')} x={760} y={1740} s={1.08} t={T} expr="smug" blush={.8} eye={[-.9, 0]} /></MsKitchen><DFx /><Fg kind="lampTR" t={T} c="#7a7f88" />
      <g transform="translate(540,1560)"><ellipse cx={0} cy={0} rx={110} ry={34} fill="#fff" /><ellipse cx={0} cy={-6} rx={92} ry={24} fill="#e8803a" /><path d="M-20,-40 q10,-30 0,-60 M20,-40 q10,-30 0,-60" stroke="#fff" strokeWidth={6} fill="none" opacity={.6} /></g></Frame>;
    case 10: return <><Frame><MsKitchen t={T} fridgeOpen={1}><Mita mouth={mo('mita')} x={880} y={1500} s={.8} t={T} pose="behind" expr="creepy" />
      <Person mouth={mo('bobik')} x={600} y={1760} s={1.12} t={T} expr="shock" sweat={1} pose={POSES.armsUp} eye={[-.9, -.3]} /></MsKitchen></Frame><Lbl text="КАРТРИДЖИ: ИГРОК 1, 2, 3…" col="#8ae0ff" /></>;
    case 11: return <Frame><MsPink t={T} /><Mita x={540} y={3020} s={3.4} t={T} pose="beckon" expr="happy" mouth={mo('mita', .7)} /><DFx /><Fg kind="plushBR" t={T} c="#ffe0ea" o={.8} /></Frame>;
    case 12: return <><Frame><MsCloset t={T} /><Person mouth={mo('bobik')} x={360} y={1780} s={1.15} t={T} expr="smug" blush={1} eye={[.9, 0]} /></Frame><Lbl text="40 МИНУТ СПУСТЯ" /></>;
    case 13: return <Frame><MsPink t={T} night={1} /><Person mouth={mo('bobik')} x={640} y={1120} s={.46} t={T} rot={-90} expr="happy" lid={1} noBlink shadow={false} />
      <Mita x={440} y={1660} s={1.02} t={T} pose="pray" expr="cute" mouth={mo('mita', .3)} look={[.9, .5]} /><DFx /><Fg kind="curtainL" t={T} c="#1a1a3a" o={.45} /></Frame>;
    case 14: return <Frame><MsCorridor t={T} red={1} /><Mita mouth={mo('mita')} x={600} y={2280} s={1.75} t={T} pose="reach" expr="crazy" />
      <Person mouth={mo('bobik')} x={230} y={1880} s={1.05} t={T} expr="scared" sweat={1} pose={POSES.cover} eye={[.9, -.2]} /></Frame>;
    case 15: return <AbsoluteFill style={{ background: '#000' }}><SysWindow t={T} t0={.6} title="СМЕРТИ: 1" sub="Сохранение загружено…" y={760} col="#ff5a7a" /></AbsoluteFill>;
    case 16: return <Frame><Hearts /><Mita x={400} y={2640} s={2.85} t={T} pose="wave" expr="cute" mouth={mo('mita', .6)} />
      <Person mouth={mo('bobik')} x={900} y={2230} s={1.55} t={T} expr="shock" sweat={1} pose={POSES.armsUp} eye={[-.9, -.2]} /></Frame>;
    case 17: return <><Frame><MsPink t={T} /><Mita x={730} y={1640} s={1.0} t={T} pose="pray" expr="cute" mouth={mo('mita', .4)} look={[-.8, .3]} />
      <Person mouth={mo('bobik')} x={300} y={1790} s={1.1} t={T} expr="pain" sweat={1} pose={POSES.cover} /><StoolFly k={k} /></Frame>
      <SysWindow t={k * 10} t0={4.5} title="ЧИТЫ ЗАПРЕЩЕНЫ" sub="Табурет вернулся. Туда же. Аура −20" y={170} col="#ff5a7a" /></>;
    case 18: return <><Frame><MsCorridor t={T} /></Frame><Lbl text="СМЕРТИ: 2… 3… 7" col="#ff5a7a" y={260} /></>;
    case 19: return <Choice t={T + .8} left={{ title: 'ДОВЕРИТЬСЯ', sub: 'МИТА ЖЕ МИЛАЯ', col: '#ff8ad0', size: 50, art: <g><Hearts /><Mita mouth={mo('mita')} x={270} y={2560} s={2.75} t={T} pose="pray" expr="happy" /></g> }}
      right={{ title: 'СБЕЖАТЬ', sub: 'ПО КОРИДОРУ', col: '#8ae0ff', art: <g transform="translate(-270,0)"><MsCorridor t={T} /></g> }}
      center={<svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}><ChibiSlime x={540} y={1800} s={.85} t={T} mouth={mo('slime', .6)} point={1} /></svg>} />;
  }
  return null;
};
export const S2Board1: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><P n={f + 1} /></AbsoluteFill>; };
