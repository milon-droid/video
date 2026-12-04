// v16: «после адресника — детали сверху вниз, будто готовится что-то изысканное, Беку не показывать; потом "ваше блюдо готово" —
// зум-аут от изысканного блюда, а там доширак». Уточнение: доширак у нас сухой со специями, не рамен → изысканное блюдо готовит шеф
// в кулинарном шоу по телику; зум-аут из экрана — перед телевизором сухой доширак и надорванный пакетик приправы.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, ease, io, lerp, out, spr } from '../anim';
import { TvFrame } from './tv';

export const COOK = { m2: .9, m3: 1.7, m4: 2.6, card: 3.6, zoom: 99, zoomEnd: 100 };
// соус-мазок вокруг гнезда лапши (u 0..1)
const sauceAt = (u: number): [number, number] => { const a = u * 9, r = 140 - u * 120; return [Math.cos(a) * r, Math.sin(a) * r]; };
const saucePath = (p: number) => { const n = Math.max(2, Math.round(60 * p)); let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = sauceAt(p * i / n); d += (i ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); } return d; };
const GREENS = Array.from({ length: 16 }, (_, i) => ({ x: Math.cos(i * 2.4) * (10 + (i * 37) % 60), y: Math.sin(i * 2.4) * (10 + (i * 53) % 60) - 6, r: i * 47, land: COOK.m3 + .05 + (i % 8) * .08 }));
const SESAME = Array.from({ length: 22 }, (_, i) => ({ x: Math.cos(i * 1.7) * (14 + (i * 29) % 70), y: Math.sin(i * 1.7) * (14 + (i * 41) % 70), r: i * 63, land: COOK.m3 + .1 + (i % 7) * .08 }));
const SAUCE_DOTS = [[-150, 90], [-120, 128], [-80, 150], [150, -40], [160, 10]];
const TOMS = [[118, 60, 0], [96, 96, 20], [64, 120, 40]];

// гнездо хрустящей лапши — без бульона
const Nest: React.FC = () => (<g>
  <ellipse cx={6} cy={10} rx={96} ry={90} fill="#000" opacity={.35} />
  {Array.from({ length: 34 }, (_, i) => { const r0 = 10 + (i * 37) % 82, a0 = i * 1.9, len = 1.8 + (i % 4) * .5;
    let d = ''; for (let j = 0; j <= 24; j++) { const a = a0 + len * j / 24, r = r0 + Math.sin(j * 1.6 + i) * 6; d += (j ? ' L' : 'M') + (Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1); }
    return <path key={i} d={d} fill="none" stroke={i % 3 ? '#e9c470' : '#c99a44'} strokeWidth={6} strokeLinecap="round" />; })}
  {Array.from({ length: 10 }, (_, i) => <path key={'h' + i} d={`M${Math.cos(i) * 50},${Math.sin(i * 1.3) * 50} q10,-6 18,2`} stroke="#fff3cc" strokeWidth={2.5} fill="none" opacity={.7} />)}
</g>);

// v16: удон как на фото пользователя — жареная толстая лапша в тёмной керамической миске: креветки, красный перец, зелёный лук,
// красный лук, кунжут; лапша блестит соусом. Появление: лапша падает в миску → соус льётся → начинка → лук и кунжут
const RND = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
const UDON = Array.from({ length: 70 }, (_, i) => { const a = RND(i) * 6.28, r = 10 + Math.sqrt(RND(i + 50)) * 160; const L = 90 + RND(i + 7) * 90;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, a: RND(i + 99) * 360, d: `M${-L},0 C${-L * .4},${(RND(i + 3) - .5) * 220} ${L * .3},${(RND(i + 5) - .5) * 220} ${L},${(RND(i + 9) - .5) * 80}`, w: 13 + RND(i + 11) * 4 }; });
const SHRIMP = [[-120, -70, -30, 2.0], [110, -110, 40, 2.1], [130, 100, 150, 2.2], [-100, 120, 200, 2.3], [-20, 160, 260, 2.25]];
const PEPPER = Array.from({ length: 9 }, (_, i) => [Math.cos(i * 2.5) * (60 + RND(i) * 100), Math.sin(i * 2.5) * (60 + RND(i + 4) * 100), RND(i + 8) * 360, 2.05 + (i % 5) * .06]);
const ONION = Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.9 + 1) * (50 + RND(i + 20) * 90), Math.sin(i * 1.9 + 1) * (50 + RND(i + 21) * 90), RND(i + 22) * 360, 2.3 + i * .05]);
const SCALL = Array.from({ length: 30 }, (_, i) => { const a = RND(i + 30) * 6.28, r = 20 + RND(i + 31) * 130; return [Math.cos(a) * r - 10, Math.sin(a) * r - 10, RND(i + 32) * 360, 2.75 + (i % 10) * .05]; });
const Udon: React.FC<{ t: number; k: number; gloss: number }> = ({ t, k, gloss }) => (<g>
  {UDON.map((u, i) => { if (i / UDON.length > k) return null; const d = u.d;
    return <g key={i} transform={`translate(${u.x},${u.y}) rotate(${u.a})`}>
      <path d={d} stroke="#5a3214" strokeWidth={u.w + 4} fill="none" strokeLinecap="round" opacity={.6} transform="translate(2,4)" />
      <path d={d} stroke={i % 3 ? '#b8762e' : '#a0621f'} strokeWidth={u.w} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#e8b060" strokeWidth={u.w * .35} fill="none" strokeLinecap="round" transform={`translate(0,${-u.w * .22})`} opacity={.55 + .35 * gloss} /></g>; })}
</g>);
const Dish: React.FC<{ t: number; sauce: number; garnish: number }> = ({ t, sauce, garnish }) => {
  const fall = (land: number) => { const k = clamp((t - land + .35) / .35); return { o: garnish ? 1 : clamp(k * 2), s: garnish ? 1 : lerp(3.2, 1, out(k)), dy: garnish ? 0 : lerp(-260, 0, out(k)), on: garnish || t > land - .35 }; };
  const noodles = garnish ? 1 : clamp((t - COOK.m2 + .9) / .9);
  return (<g>
    {/* тёмная керамическая миска с широким бортом */}
    <circle r={262} fill="#000" opacity={.45} transform="translate(16,20)" /><circle r={262} fill="#3a3430" /><circle r={250} fill="#2a2522" /><circle r={214} fill="#1e1a18" />
    <path d="M-200,-150 Q-60,-250 120,-226" stroke="#fff" strokeWidth={10} opacity={.07} fill="none" strokeLinecap="round" />
    <g clipPath="url(#ckBowl)"><Udon t={t} k={noodles} gloss={sauce} />
      {/* соус: тёмная глазурь растекается по лапше */}
      {sauce > 0 && <circle r={190 * sauce} fill="#5a2a0a" opacity={.22} />}
      {sauce > 0 && sauce < 1 && <path d={saucePath(sauce)} stroke="#3a1806" strokeWidth={9} fill="none" strokeLinecap="round" opacity={.75} />}</g>
    {PEPPER.map(([x, y, r, at], i) => { const f = fall(at); if (!f.on) return null; return <g key={'p' + i} transform={`translate(${x},${y + f.dy}) scale(${f.s}) rotate(${r})`} opacity={f.o}>
      <path d="M-34,-8 Q0,-16 34,-8 L30,8 Q0,2 -30,8Z" fill="#d8301e" /><path d="M-30,-6 Q0,-12 30,-6" stroke="#ff8a6a" strokeWidth={3} fill="none" /></g>; })}
    {SHRIMP.map(([x, y, r, at], i) => { const f = fall(at); if (!f.on) return null; return <g key={'sh' + i} transform={`translate(${x},${y + f.dy}) scale(${f.s}) rotate(${r})`} opacity={f.o}>
      <path d="M-34,10 Q-40,-28 2,-32 Q38,-30 40,4 Q30,-10 4,-12 Q-22,-10 -22,14Z" fill="#f08a5a" />
      {[-24, -10, 4, 18].map(px => <path key={px} d={`M${px},${-26 + Math.abs(px) * .15} q4,8 2,16`} stroke="#ffd2b0" strokeWidth={3} fill="none" />)}
      <path d="M38,2 l16,-10 l2,18Z" fill="#e8502a" /><path d="M-30,6 Q-32,-20 0,-26" stroke="#ffe0c8" strokeWidth={3} fill="none" opacity={.7} /></g>; })}
    {ONION.map(([x, y, r, at], i) => { const f = fall(at); if (!f.on) return null; return <path key={'o' + i} d="M-30,0 Q0,-26 30,0" stroke="#b04a8a" strokeWidth={6} fill="none" strokeLinecap="round" transform={`translate(${x},${y + f.dy}) scale(${f.s}) rotate(${r})`} opacity={f.o} />; })}
    {SCALL.map(([x, y, r, at], i) => { const f = fall(at); if (!f.on) return null; return <g key={'sc' + i} transform={`translate(${x},${y + f.dy}) scale(${f.s}) rotate(${r})`} opacity={f.o}>
      <rect x={-14} y={-7} width={28} height={14} rx={4} fill={i % 3 ? '#4caf3a' : '#7ccc4a'} /><ellipse cx={14} cy={0} rx={3} ry={6} fill="#c8f0a0" /></g>; })}
    {SESAME.map((g, i) => { const f = fall(g.land + .9); if (!f.on) return null; return <ellipse key={'s' + i} cx={g.x * 2} cy={g.y * 2 + f.dy} rx={4 * f.s} ry={2.3 * f.s} fill={i % 4 ? '#f6ecd0' : '#2a2422'} transform={`rotate(${g.r} ${g.x * 2} ${g.y * 2 + f.dy})`} opacity={f.o} />; })}
  </g>);
};

// доска: томат режется (нож сверху бьёт ритмично), ломтики отъезжают
const Board: React.FC<{ t: number }> = ({ t }) => { const chop = Math.floor(t / .2), ph = (t % .2) / .2; const kx = -40 + chop * 34; const up = ph < .5 ? 1 - ph * 2 : (ph - .5) * 2;
  return (<g>
    <rect x={-520} y={-720} width={1040} height={1440} rx={40} fill="#b07a46" /><g opacity={.25}>{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M-520,${-700 + i * 66} Q0,${-690 + i * 66 + Math.sin(i) * 20} 520,${-700 + i * 66}`} stroke="#6e4220" strokeWidth={3} fill="none" />)}</g>
    {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${-300 + i * 22},${320 + i * 8})`}><circle r={62} fill="#2f6e2a" /><circle r={55} fill="#cfe6a0" /><circle r={30} fill="#e8f4c8" /></g>)}
    <g transform="translate(160,-60)"><circle r={150} fill="#c8241c" /><circle cx={-40} cy={-50} r={40} fill="#fff" opacity={.18} /><path d="M0,-20 l-20,-30 M0,-20 l24,-26 M0,-20 l-30,6 M0,-20 l28,8" stroke="#3e8a2e" strokeWidth={10} strokeLinecap="round" /></g>
    {Array.from({ length: Math.min(chop, 5) }, (_, i) => <g key={'sl' + i} transform={`translate(${-120 - i * 70},${-60 + i * 12}) rotate(${-8 - i * 4})`}><ellipse rx={40} ry={146} fill="#c8241c" /><ellipse rx={32} ry={136} fill="#ee5a40" />{[-60, 0, 60].map(y => <ellipse key={y} cx={0} cy={y} rx={10} ry={18} fill="#ffd9a0" />)}</g>)}
    <g transform={`translate(${kx + 20},${-70}) scale(${1 + up * .12})`}><rect x={-14} y={-420} width={28} height={250} rx={10} fill="#1a1a1e" /><path d="M-18,-170 L18,-170 L26,240 Q0,280 -10,240Z" fill="#d8dde3" /><path d="M10,-170 L26,240" stroke="#fff" strokeWidth={4} opacity={.7} /></g>
  </g>); };

// макро-план блюда в кадре 1080×1920 (z — крупность)
const DishView: React.FC<{ t: number; z: number; cx: number; cy: number; rot: number; sauce: number; garnish: number; m: number }> = ({ t, z, cx, cy, rot, sauce, garnish, m }) => {
  const head = sauceAt(Math.max(.01, sauce));
  return (<g transform={`translate(540,960) scale(${z}) rotate(${rot}) translate(${-cx},${-cy})`}>
    <rect x={-900} y={-1300} width={1800} height={2600} fill="#3a2a22" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-900,${-1300 + i * 300} L900,${-1300 + i * 300 + 60}`} stroke="#2a1c16" strokeWidth={8} opacity={.5} />)}
    <Dish t={t} sauce={sauce} garnish={garnish} />
    {m >= 3 && t < COOK.card && (() => { const tw = [...SHRIMP.map(q => [q[0], q[1], q[3]])].find(q => t > (q[2] as number) - .35 && t < (q[2] as number) + .05);
      if (!tw) return null; const k = clamp((t - (tw[2] as number) + .35) / .35); const [x, y] = [tw[0] as number, (tw[1] as number) - (1 - k) * 160];
      return <g transform={`translate(${x},${y})`}><path d={`M-4,-6 L${-30 - (1 - k) * 10},-420 M4,-6 L${30 + (1 - k) * 10},-420`} stroke="#d8dde3" strokeWidth={6} strokeLinecap="round" /><path d="M-4,-6 L-30,-420" stroke="#fff" strokeWidth={2} opacity={.6} /></g>; })()}
    {m === 2 && sauce < 1 && <g transform={`translate(${head[0]},${head[1]}) scale(${1.6 / z})`}><circle r={30} fill="#000" opacity={.3} transform="translate(14,18)" /><circle r={26} fill="#f2f2f0" /><circle r={9} fill="#9e1e18" /></g>}
  </g>);
};

// сухой доширак сверху-спереди: брикет лапши, порошок приправы, надорванный пакетик
const DryCup: React.FC<{ t: number }> = ({ t }) => (<g>
  <ellipse cx={10} cy={250} rx={170} ry={36} fill="#000" opacity={.35} />
  <path d="M-150,0 L-112,240 A112,30 0 0 0 112,240 L150,0Z" fill="#c8202c" /><path d="M-138,70 A138,40 0 0 0 138,70 L128,150 A128,36 0 0 1 -128,150Z" fill="#f5c83a" />
  <text x={0} y={128} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={34} fill="#8a1016">ДОШИРАК</text>
  <ellipse rx={150} ry={42} fill="#f4efe6" /><ellipse rx={140} ry={35} fill="#d8d0c2" />
  {/* сухой брикет: сетка волнистой лапши, сверху рыжий порошок */}
  <ellipse cy={6} rx={126} ry={28} fill="#e8c878" />{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-110 + i * 6},${-6 + i * 4} q20,-10 40,0 t40,0 t40,0 t40,0 t40,0`} stroke="#c9a050" strokeWidth={3} fill="none" />)}
  {Array.from({ length: 40 }, (_, i) => <circle key={'p' + i} cx={Math.cos(i * 2.3) * (i % 9) * 11} cy={4 + Math.sin(i * 2.3) * (i % 9) * 2.4} r={3} fill={i % 3 ? '#d9661e' : '#a8401a'} />)}
  {/* пакетик приправы надорван, лежит рядом */}
  <g transform="translate(250,150) rotate(18)"><rect x={-60} y={-40} width={120} height={80} rx={6} fill="#f2f2ee" /><rect x={-60} y={-40} width={120} height={22} fill="#d42a30" />
    <path d="M60,-40 l-12,8 l10,6 l-10,8" stroke="#bbb" strokeWidth={3} fill="none" /><text x={0} y={22} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={18} fill="#c22">ПРИПРАВА</text>
    {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={70 + i * 9} cy={-20 + (i % 3) * 8} r={3} fill="#d9661e" />)}</g>
  {/* одноразовая вилка */}
  <g transform="translate(-230,170) rotate(-30)"><rect x={-6} y={-150} width={12} height={200} rx={5} fill="#f4f4f2" />{[-6, -2, 2, 6].map(x => <rect key={x} x={x - 1.5} y={-176} width={3} height={30} fill="#eee" />)}</g>
</g>);

const TV = { x: 150, y: 470, s: .72 }; const SW = 1080 * TV.s, SH = 760 * TV.s; const SCX = TV.x + SW / 2, SCY = TV.y + SH / 2;
export const Cook: React.FC<{ t: number; T: number; dur: number }> = ({ t }) => {
  const m = t < COOK.m2 ? 1 : t < COOK.m3 ? 2 : t < COOK.m4 ? 3 : 4;
  const zd = m === 2 ? lerp(4.6, 5.0, ease(t, COOK.m2, COOK.m3)) : m === 3 ? lerp(3.6, 3.8, ease(t, COOK.m3, COOK.m4)) : t < COOK.card ? lerp(3.0, 2.8, ease(t, COOK.m4, COOK.card)) : lerp(2.3, 2.15, ease(t, COOK.card, COOK.card + 1.4));
  const cx = m === 2 ? lerp(-150, -60, ease(t, COOK.m2, COOK.m3)) : m === 3 ? 10 : 0, cy = m === 2 ? lerp(40, 100, ease(t, COOK.m2, COOK.m3)) : m === 3 ? 0 : 0;
  const rot = m === 4 ? lerp(-10, 6, ease(t, COOK.m4, COOK.card + 1.4)) : 0;
  const sauce = m === 2 ? ease(t, COOK.m2 + .08, COOK.m3 - .12) : m > 2 ? 1 : 0; const garnish = m === 4 ? 1 : 0;
  const flash = Math.max(0, 1 - Math.abs(t - COOK.m2) * 12, 1 - Math.abs(t - COOK.m3) * 12, 1 - Math.abs(t - COOK.m4) * 12, 1 - Math.abs(t - COOK.card) * 12);
  const card = spr(t, COOK.card, { damping: 13, stiffness: 160 });
  const zoomed = t >= COOK.zoom; const zk = ease(t, COOK.zoom, COOK.zoomEnd, io); const Z0 = 1920 / SH; const zc = lerp(Z0, 1, zk);
  const ccx = lerp(SCX, 540, zk), ccy = lerp(SCY, 960, zk);
  const dish = <DishView t={t} z={zd} cx={cx} cy={cy} rot={rot} sauce={sauce} garnish={garnish} m={m} />;
  return (<AbsoluteFill style={{ background: '#121012' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><radialGradient id="ckSpot" cx=".5" cy=".45" r=".6"><stop offset="0" stopColor="#fff2d8" stopOpacity=".14" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></radialGradient></defs>
    {m === 1 ? <g transform={`translate(540,960) scale(${lerp(1.05, 1.18, ease(t, 0, COOK.m2))}) rotate(-6)`}><Board t={t} /></g>
      : !zoomed ? dish
      : <g transform={`translate(540,960) scale(${zc}) translate(${-ccx},${-ccy})`}>
        {/* кухня в полутьме: стена, ТВ на тумбе, стол на переднем плане с сухим дошираком */}
        <rect x={-600} y={-400} width={2280} height={2800} fill="#3a2418" /><rect x={-600} y={1180} width={2280} height={1400} fill="#5a3a26" />
        <rect x={60} y={1130} width={960} height={60} fill="#4a2e1c" />
        <TvFrame x={TV.x} y={TV.y} s={TV.s}><svg width={1080} height={760} viewBox="0 580 1080 760" preserveAspectRatio="xMidYMid slice"><DishView t={t} z={zd / (TV.s * Z0)} cx={0} cy={0} rot={rot} sauce={1} garnish={1} m={4} /></svg>
          <g transform="translate(40,600)"><rect width={560} height={110} rx={8} fill="#c9a45a" /><rect x={8} y={8} width={544} height={94} rx={6} fill="#120e0a" />
            <text x={30} y={50} fontFamily="Mont" fontWeight={800} fontSize={30} fill="#c9a45a" letterSpacing={4}>ШЕФ-ШОУ «ВКУСНО»</text><text x={30} y={88} fontFamily="Mont" fontStyle="italic" fontWeight={400} fontSize={30} fill="#f6ead2">Ваше блюдо готово</text></g></TvFrame>
        <ellipse cx={540} cy={820} rx={700} ry={520} fill="#9fc0ff" opacity={.08} />
        <rect x={-600} y={1420} width={2280} height={700} fill="#d8cfb8" /><rect x={-600} y={1420} width={2280} height={18} fill="#efe6d0" />
        <g transform="translate(520,1560) scale(1.1)"><DryCup t={t} /></g>
      </g>}
    <rect width={1080} height={1920} fill="url(#ckSpot)" />
    <rect width={1080} height={1920} fill="#fff" opacity={flash * .35} />
    {/* v16b: плашки «шеф-шоу / live» убраны — палят, что это передача */}
  </svg>
    {/* меню-карточка «ваше блюдо готово» — графика шоу; на зум-ауте уходит в плашку на экране ТВ */}
    {t > COOK.card && !zoomed && <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', opacity: clamp(card * 1.5), transform: `translateY(${(1 - card) * 40}px)` }}>
      <div style={{ padding: '26px 54px 30px', background: 'rgba(10,8,6,.72)', border: '2px solid #c9a45a', textAlign: 'center' }}>
        <div style={{ fontFamily: 'Mont', fontStyle: 'italic', fontWeight: 300, fontSize: 64, color: '#f6ead2', lineHeight: 1.1 }}>Ваш ужин готов.</div>
        <div style={{ fontFamily: 'Mont', fontWeight: 600, fontSize: 32, color: '#c9a45a', marginTop: 14, letterSpacing: 2, opacity: clamp((t - COOK.card - .45) * 4) }}>Как всегда — шедевр.</div>
        <div style={{ fontFamily: 'Mont', fontWeight: 500, fontSize: 26, color: '#e9dcc0', marginTop: 8, letterSpacing: 4, opacity: clamp((t - COOK.card - .9) * 4) }}>НЕ БЛАГОДАРИТЕ</div></div></div>}
  </AbsoluteFill>);
};

// v16b: «по телику всё время идёт кулинарное шоу (разная еда, готовка, дегустация) до переключения на новости».
// Картинка для экрана ТВ на кухне: 268×190 (viewBox ТВ). Цикл 9 с: нарезка → сборка удона → дегустация палочками.
export const CookTV: React.FC<{ t: number }> = ({ t }) => {
  const P = 9, n = Math.floor(t / P), lt = t % P, seg = Math.floor(lt / 3), u = lt % 3;
  let body: React.ReactNode;
  if (seg === 0) body = <g transform={`translate(540,960) scale(${lerp(2.0, 2.3, u / 3)}) rotate(${-6 + n * 9})`}><Board t={u} /></g>;
  else if (seg === 1) { const tt = COOK.m2 + u * (COOK.card - COOK.m2) / 3; const m = tt < COOK.m3 ? 2 : tt < COOK.m4 ? 3 : 4;
    body = <DishView t={tt} z={m === 2 ? 3.4 : 2.8} cx={0} cy={0} rot={n * 23} sauce={m === 2 ? ease(tt, COOK.m2 + .08, COOK.m3 - .12) : 1} garnish={m === 4 ? 1 : 0} m={m} />; }
  else { const lift = Math.sin(clamp(u / 2.2) * Math.PI) * 120;
    body = <g><DishView t={COOK.card + 1} z={lerp(2.6, 2.9, u / 3)} cx={0} cy={0} rot={10 + n * 31} sauce={1} garnish={1} m={4} />
      <g transform={`translate(560,${900 - lift})`}><path d="M-10,0 Q-4,60 -14,140 M12,0 Q20,70 8,150" stroke="#f0d890" strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d="M-30,-10 L-170,-520 M14,-14 L-110,-530" stroke="#3a2416" strokeWidth={18} strokeLinecap="round" /></g>
      {[0, 1, 2].map(i => <path key={i} d={`M${480 + i * 50},${820 - lift} q20,-40 0,-80 q-20,-40 0,-80`} stroke="#fff" strokeWidth={10} fill="none" opacity={.18 * (1 - ((u + i * .4) % 1))} transform={`translate(0,${-((u + i * .4) % 1) * 60})`} />)}</g>; }
  return (<svg width={268} height={190} viewBox="0 580 1080 760" preserveAspectRatio="xMidYMid slice">{body}
    <rect x={40} y={1220} width={420} height={70} rx={6} fill="#120e0a" opacity={.85} /><rect x={40} y={1220} width={10} height={70} fill="#c9a45a" />
    <text x={70} y={1268} fontFamily="Mont" fontWeight={800} fontSize={34} fill="#c9a45a" letterSpacing={3}>{['НАРЕЗКА', 'ГОТОВИМ', 'ДЕГУСТАЦИЯ'][seg]}</text></svg>);
};
