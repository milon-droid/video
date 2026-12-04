// v16: «после адресника — детали сверху вниз, будто готовится что-то изысканное (овощи, соусы, крупно), Беку не показывать;
// потом "ваше блюдо готово" — зум-аут от изысканного блюда, а там доширак». Все макро-планы 2–4 — это содержимое стакана лапши
// (мир: центр стакана в (0,0), обод r=150) — зум-аут честно показывает, где «готовили».
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, ease, io, lerp, out, spr, noise } from '../anim';

export const COOK = { m2: 1.0, m3: 1.9, m4: 2.7, card: 3.0, zoom: 4.0, zoomEnd: 5.3 };
const R_IN = 138;
// соус-завиток: параметрическая спираль (u 0..1)
const sauceAt = (u: number): [number, number] => { const a = -1.2 + u * 9.5, r = 104 - u * 78; return [Math.cos(a) * r, Math.sin(a) * r * .96]; };
const saucePath = (p: number) => { const n = Math.max(2, Math.round(80 * p)); let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = sauceAt(p * i / n); d += (i ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); } return d; };
// гарнир: микрозелень, кунжут, ломтики томата, половинка яйца — у каждого время «приземления»
const GREENS = Array.from({ length: 18 }, (_, i) => ({ x: Math.cos(i * 2.4) * (30 + (i * 37) % 80), y: Math.sin(i * 2.4) * (30 + (i * 53) % 80), r: i * 47, land: COOK.m3 + .05 + (i % 9) * .07 }));
const SESAME = Array.from({ length: 26 }, (_, i) => ({ x: Math.cos(i * 1.7) * (20 + (i * 29) % 100), y: Math.sin(i * 1.7) * (20 + (i * 41) % 100), r: i * 63, land: COOK.m3 + .1 + (i % 7) * .08 }));
const TOMS = [[58, -48, 0], [80, -18, 20], [86, 16, 40]];

const Noodles: React.FC<{ t: number }> = ({ t }) => (<g>
  <circle r={R_IN} fill="url(#ckBroth)" />
  {Array.from({ length: 30 }, (_, i) => { const r0 = 18 + (i * 37) % 112, a0 = i * 1.9, len = 1.6 + (i % 4) * .5;
    let d = ''; for (let j = 0; j <= 24; j++) { const a = a0 + len * j / 24, r = r0 + Math.sin(j * 1.4 + i) * 7; d += (j ? ' L' : 'M') + (Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1); }
    return <path key={i} d={d} fill="none" stroke={i % 3 ? '#f3d98e' : '#e6c272'} strokeWidth={6.5} strokeLinecap="round" />; })}
  {Array.from({ length: 12 }, (_, i) => <path key={'h' + i} d={`M${Math.cos(i) * 60},${Math.sin(i * 1.3) * 60} q12,-6 22,2`} stroke="#fff6d8" strokeWidth={2.5} fill="none" opacity={.6} />)}
  <circle r={R_IN} fill="url(#ckVig)" />
</g>);

const Dish: React.FC<{ t: number; sauce: number; garnish: number }> = ({ t, sauce, garnish }) => {
  const fall = (land: number) => { const k = clamp((t - land + .35) / .35); return { o: garnish ? 1 : clamp(k * 2), s: garnish ? 1 : lerp(3.2, 1, out(k)), dy: garnish ? 0 : lerp(-260, 0, out(k)), on: garnish || t > land - .35 }; };
  return (<g>
    <Noodles t={t} />
    {sauce > 0 && <><path d={saucePath(sauce)} stroke="#3a0c0c" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={.5} transform="translate(2,3)" />
      <path d={saucePath(sauce)} stroke="#8e1a16" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={saucePath(sauce)} stroke="#e0584a" strokeWidth={3} fill="none" strokeLinecap="round" opacity={.6} transform="translate(-2,-2)" /></>}
    {/* половинка яйца */}
    {(garnish || t > COOK.m3 + .3) && <g transform="translate(-62,52) rotate(-20)" opacity={garnish ? 1 : clamp((t - COOK.m3 - .3) * 5)}><ellipse rx={34} ry={26} fill="#fbf8f0" /><ellipse cx={2} cy={1} rx={17} ry={15} fill="#f2a52a" /><ellipse cx={-3} cy={-4} rx={6} ry={4} fill="#ffd67a" /></g>}
    {TOMS.map(([x, y, r], i) => { const f = fall(COOK.m3 + .12 * i); if (!f.on) return null; return <g key={'t' + i} transform={`translate(${x},${y + f.dy}) scale(${f.s}) rotate(${r})`} opacity={f.o}>
      <circle r={20} fill="#c8241c" /><circle r={16} fill="#ee5a40" />{[0, 1, 2].map(k => <ellipse key={k} cx={Math.cos(k * 2.1) * 8} cy={Math.sin(k * 2.1) * 8} rx={4} ry={2.4} fill="#ffd9a0" transform={`rotate(${k * 120})`} />)}</g>; })}
    {GREENS.map((g, i) => { const f = fall(g.land); if (!f.on) return null; return <g key={'g' + i} transform={`translate(${g.x},${g.y + f.dy}) scale(${f.s}) rotate(${g.r})`} opacity={f.o}>
      <path d="M0,0 q-10,-14 -2,-22 q8,8 2,22Z" fill="#5cb04a" /><path d="M0,0 q10,-12 18,-6 q-6,10 -18,6Z" fill="#7ccc5a" /><path d="M0,0 l0,10" stroke="#a8d890" strokeWidth={2} /></g>; })}
    {SESAME.map((g, i) => { const f = fall(g.land); if (!f.on) return null; return <ellipse key={'s' + i} cx={g.x} cy={g.y + f.dy} rx={4 * f.s} ry={2.3 * f.s} fill={i % 4 ? '#f6ecd0' : '#2a2422'} transform={`rotate(${g.r} ${g.x} ${g.y + f.dy})`} opacity={f.o} />; })}
  </g>);
};

// стакан сверху: обод, крышка из фольги отогнута с надписью — видно, только когда камера отъехала
const CupTop: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (<g>
  <circle r={170} fill="#000" opacity={.35} transform="translate(10,14)" />
  <circle r={152} fill="#f4efe6" /><circle r={144} fill="#d8cfc0" />
  <g clipPath="url(#ckIn)">{children}</g>
  <circle r={152} fill="none" stroke="#fffaf0" strokeWidth={4} />
  {/* отогнутая крышка */}
  <g transform="translate(-150,-60) rotate(-62)"><path d="M-70,0 Q0,-20 70,0 L80,-150 Q0,-176 -80,-150Z" fill="#e9e6df" stroke="#b9b2a6" strokeWidth={3} />
    <path d="M-60,-30 Q0,-46 60,-30 L66,-120 Q0,-138 -66,-120Z" fill="#d42a30" /><text x={0} y={-66} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={30} fill="#ffe27a" transform="rotate(180 0 -76)">ДОШИРАК</text></g>
</g>);

// доска: томат режется (нож — сверху, бьёт ритмично), ломтики отъезжают
const Board: React.FC<{ t: number }> = ({ t }) => { const chop = Math.floor(t / .2), ph = (t % .2) / .2; const kx = -40 + chop * 34; const up = ph < .5 ? 1 - ph * 2 : (ph - .5) * 2;
  return (<g>
    <rect x={-520} y={-720} width={1040} height={1440} rx={40} fill="#b07a46" /><g opacity={.25}>{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M-520,${-700 + i * 66} Q0,${-690 + i * 66 + Math.sin(i) * 20} 520,${-700 + i * 66}`} stroke="#6e4220" strokeWidth={3} fill="none" />)}</g>
    {/* огурец уже нарезан кружками */}
    {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${-300 + i * 22},${320 + i * 8})`}><circle r={62} fill="#2f6e2a" /><circle r={55} fill="#cfe6a0" /><circle r={30} fill="#e8f4c8" />{[0, 1, 2, 3, 4].map(k => <ellipse key={k} cx={Math.cos(k * 1.26) * 18} cy={Math.sin(k * 1.26) * 18} rx={4} ry={2} fill="#f6fbe6" />)}</g>)}
    {/* томат: целый справа, ломтики слева от ножа */}
    <g transform="translate(160,-60)"><circle r={150} fill="#c8241c" /><circle cx={-40} cy={-50} r={40} fill="#fff" opacity={.18} /><path d="M0,-20 l-20,-30 M0,-20 l24,-26 M0,-20 l-30,6 M0,-20 l28,8" stroke="#3e8a2e" strokeWidth={10} strokeLinecap="round" /></g>
    {Array.from({ length: Math.min(chop, 5) }, (_, i) => <g key={'sl' + i} transform={`translate(${-120 - i * 70 - (i === chop - 1 ? (1 - ph) * -30 : 0)},${-60 + i * 12}) rotate(${-8 - i * 4})`}><ellipse rx={40} ry={146} fill="#c8241c" /><ellipse rx={32} ry={136} fill="#ee5a40" />{[-60, 0, 60].map(y => <ellipse key={y} cx={0} cy={y} rx={10} ry={18} fill="#ffd9a0" />)}</g>)}
    {/* нож сверху: лезвие + рукоять, поднимается — становится больше и с тенью */}
    <g transform={`translate(${kx + 20},${-70}) scale(${1 + up * .12})`}><rect x={-14} y={-420} width={28} height={250} rx={10} fill="#1a1a1e" /><path d="M-18,-170 L18,-170 L26,240 Q0,280 -10,240Z" fill="#d8dde3" /><path d="M10,-170 L26,240" stroke="#fff" strokeWidth={4} opacity={.7} /></g>
  </g>); };

export const Cook: React.FC<{ t: number; T: number; dur: number }> = ({ t }) => {
  const m = t < COOK.m2 ? 1 : t < COOK.m3 ? 2 : t < COOK.m4 ? 3 : 4;
  const z = m === 2 ? lerp(5.8, 6.3, ease(t, COOK.m2, COOK.m3)) : m === 3 ? lerp(4.9, 5.1, ease(t, COOK.m3, COOK.m4)) : t < COOK.zoom ? lerp(4.45, 4.2, ease(t, COOK.m4, COOK.zoom)) : lerp(4.2, .8, ease(t, COOK.zoom, COOK.zoomEnd, io));
  const cx = m === 2 ? lerp(-40, -10, ease(t, COOK.m2, COOK.m3)) : m === 3 ? 20 : 0, cy = m === 2 ? lerp(10, 30, ease(t, COOK.m2, COOK.m3)) : m === 3 ? -10 : 0;
  const rot = m === 4 ? lerp(-10, 6, ease(t, COOK.m4, COOK.zoomEnd)) : 0;
  const sauce = m === 2 ? ease(t, COOK.m2 + .08, COOK.m3 - .12) : m > 2 ? 1 : 0; const garnish = m === 4 ? 1 : 0;
  const head = sauceAt(Math.max(.01, sauce)); const flash = Math.max(0, 1 - Math.abs(t - COOK.m2) * 12, 1 - Math.abs(t - COOK.m3) * 12, 1 - Math.abs(t - COOK.m4) * 12);
  const card = spr(t, COOK.card, { damping: 13, stiffness: 160 }), cardOut = ease(t, COOK.zoom + .3, COOK.zoom + .6);
  return (<AbsoluteFill style={{ background: '#121012' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><radialGradient id="ckBroth" cx=".45" cy=".4" r=".7"><stop offset="0" stopColor="#e8a84a" /><stop offset="1" stopColor="#9a5a1e" /></radialGradient>
      <radialGradient id="ckVig" r=".5"><stop offset=".7" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".35" /></radialGradient>
      <radialGradient id="ckSpot" cx=".5" cy=".45" r=".6"><stop offset="0" stopColor="#fff2d8" stopOpacity=".18" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></radialGradient>
      <clipPath id="ckIn"><circle r={144} /></clipPath>
      <linearGradient id="ckWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7a5236" /><stop offset="1" stopColor="#5a3a24" /></linearGradient></defs>
    {m === 1 ? <g transform={`translate(540,960) scale(${lerp(1.05, 1.18, ease(t, 0, COOK.m2))}) rotate(-6)`}><Board t={t} /></g>
      : <g transform={`translate(540,960) scale(${z}) rotate(${rot}) translate(${-cx},${-cy})`}>
        {/* стол кухни сверху: дерево, клеёнка, соседние стаканы, чайник, тетрадь Алихана — видно только на отъезде */}
        <rect x={-900} y={-1300} width={1800} height={2600} fill="url(#ckWood)" />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M-900,${-1300 + i * 170} L900,${-1300 + i * 170}`} stroke="#4a2e1a" strokeWidth={6} opacity={.5} />)}
        <g transform="translate(-330,-470) rotate(-14)"><rect x={-170} y={-120} width={340} height={240} rx={8} fill="#f4f1e8" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-150,${-90 + i * 28} L150,${-90 + i * 28}`} stroke="#a8c0e0" strokeWidth={2} />)}
          <text x={-140} y={-40} fontFamily="JBM" fontWeight={800} fontSize={26} fill="#1d3fa8">∫ f(x)dx = …</text><text x={-140} y={10} fontFamily="JBM" fontWeight={800} fontSize={22} fill="#1d3fa8">рубежка — ЗАВТРА!!</text></g>
        <g transform="translate(330,420)"><CupTop t={t}><Noodles t={t} /></CupTop></g>
        <g transform="translate(-300,500)"><CupTop t={t}><Noodles t={t} /></CupTop></g>
        <g transform="translate(360,-470)"><circle r={130} fill="#2a2a30" /><circle r={110} fill="#3a3a42" /><circle r={40} fill="#1a1a1e" /><rect x={110} y={-30} width={120} height={60} rx={26} fill="#1a1a1e" /></g>
        <CupTop t={t}><Dish t={t} sauce={sauce} garnish={garnish} /></CupTop>
        {/* носик соусницы над головой струи */}
        {m === 2 && sauce < 1 && <g transform={`translate(${head[0]},${head[1]}) scale(${1.6 / z})`}><circle r={30} fill="#000" opacity={.3} transform="translate(14,18)" /><circle r={26} fill="#f2f2f0" /><circle r={9} fill="#8e1a16" /></g>}
      </g>}
    <rect width={1080} height={1920} fill="url(#ckSpot)" />
    <rect width={1080} height={1920} fill="#fff" opacity={flash * .35} />
  </svg>
    {/* меню-карточка «ваше блюдо готово» */}
    {t > COOK.card && <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', opacity: clamp(card * 1.5) * (1 - cardOut), transform: `translateY(${(1 - card) * 40}px)` }}>
      <div style={{ padding: '26px 54px 30px', background: 'rgba(10,8,6,.72)', border: '2px solid #c9a45a', textAlign: 'center' }}>
        <div style={{ fontFamily: 'Mont', fontWeight: 500, fontSize: 26, letterSpacing: 10, color: '#c9a45a' }}>ШЕФ РЕКОМЕНДУЕТ</div>
        <div style={{ fontFamily: 'Mont', fontStyle: 'italic', fontWeight: 300, fontSize: 76, color: '#f6ead2', marginTop: 8, lineHeight: 1.05 }}>Ваше блюдо<br />готово</div>
        <div style={{ fontFamily: 'Mont', fontWeight: 500, fontSize: 24, letterSpacing: 6, color: '#c9a45a', marginTop: 12 }}>РЕСТОРАН «У БЕКИ» · ★★★★★</div></div></div>}
  </AbsoluteFill>);
};
