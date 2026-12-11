// «Блэкаут» с.2 v6 (разбор пользователя ep2-razbor-v6.md): рекап на стуки, Кок-Тобе глазами Алишера, выход у «Абая 101»,
// Диас ловит сеть, салон такси, гаснущие фары, тёмный самосвал. Фоны — иллюстрации с.1 (единый стиль) или 3D-подложки.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Person, Who, LOOKS } from '../s1/rig';
import { PImg, Cam as PCam } from '../s1/plates';
import { Back } from '../s1/ShotsB';
import { Frame2, tk, ShotP } from './common2';
import { P, ease, clamp, lerp, hash, handheld, InWorld, Walker, Car, HeadBeam, Torch, walkRig, walkArms } from './kit';
import { Street3D, PlateImg } from './sets2';
import { PLATES } from './plates';
import { Close, Hook2 } from './ShotsA2';
import { Depth, Truck } from './ShotsB2';

const OUT = (w: Who) => (w === 'dias' ? 'jacket' : undefined) as 'jacket' | undefined;

// ── 1. СТУК + РЕКАП: на каждый удар — вспышка кадра с.1, между ударами — тёмная дверь; потом дверь открывается (Hook2) ──
export const RECAP_AT = [.3, 1.3, 2.3, 3.3, 4.3]; export const RECAP_END = 5.4;
export const HookR: React.FC<ShotP> = ({ t, T, dur }) => {
  if (t >= RECAP_END) return <Hook2 t={t - RECAP_END} T={T} dur={dur} />;
  const i = RECAP_AT.filter(a => a <= t).length - 1; const a = i >= 0 ? t - RECAP_AT[i] : 9;
  const o = a < .06 ? a / .06 : 1 - ease(a, .55, .95); const sh = a < .25 ? (1 - a / .25) : 0;
  return (<AbsoluteFill style={{ background: '#000' }}>
    <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 70) * 16 * sh}px,${Math.cos(t * 55) * 10 * sh}px)` }}><Hook2 t={0} T={T} dur={dur} /></AbsoluteFill>
    {i >= 0 && o > 0 && <AbsoluteFill style={{ opacity: o }}>
      <Img src={staticFile(`s2/recap/r${i + 1}.jpg`)} style={{ width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${1.04 + a * .05}) translateX(${a < .1 ? (hash(i) - .5) * 60 : 0}px)`, filter: `saturate(.55) contrast(1.15) brightness(${a < .08 ? 1.6 : .95})` }} />
      {/* полосы помех на ударе */}{a < .2 && Array.from({ length: 6 }, (_, k) => <div key={k} style={{ position: 'absolute', left: 0, right: 0, top: hash(k + i * 7) * 1920, height: 10 + hash(k + 3) * 50, background: 'rgba(255,255,255,.35)', transform: `translateX(${(hash(k + 9) - .5) * 200}px)` }} />)}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,.75) 100%)' }} /></AbsoluteFill>}
    <div style={{ position: 'absolute', left: 60, top: 120, fontFamily: 'JBM', fontWeight: 800, fontSize: 30, color: '#e5383b', letterSpacing: 4, opacity: i >= 0 && o > .3 ? .9 : 0 }}>◉ РАНЕЕ В «БЛЭКАУТЕ»</div>
  </AbsoluteFill>); };

// ── 3. АЛИШЕР: трекер пробежки на часах — Кок-Тобе, км, пульс; GPS теряет сигнал ──
export const RunCard: React.FC<{ t: number; a: number }> = ({ t, a }) => { if (t < a) return null; const k = ease(t, a, a + .35); const lost = t > a + 1.3; const hr = 182 + Math.round(Math.sin(t * 9) * 3);
  const route = 'M30,150 C70,140 90,110 120,112 S170,70 200,60 S250,30 280,22';
  return (<div style={{ position: 'absolute', left: 60, top: 200, width: 460, transform: `translateY(${(1 - k) * -80}px) rotate(-4deg)`, opacity: k, borderRadius: 34, background: 'linear-gradient(160deg,#16181e,#0b0c10)', border: '4px solid #2a2e36', padding: '22px 26px', boxShadow: '0 20px 40px rgba(0,0,0,.6)', fontFamily: 'JBM', fontWeight: 800, color: '#f2efe8' }}>
    <div style={{ fontSize: 20, letterSpacing: 3, color: '#E8562A' }}>● ПРОБЕЖКА · КОК-ТОБЕ</div>
    <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 50, marginTop: 6 }}>АЛИШЕР</div>
    <div style={{ fontSize: 22, color: '#9aa0ac' }}>сосед с 5-го · бегает каждый вечер</div>
    <svg width={400} height={170} style={{ display: 'block', marginTop: 8 }}><path d={route} stroke="#3a3e48" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={route} stroke="#E8562A" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="400" strokeDashoffset={400 * (1 - ease(t, a + .2, a + 1.2))} />
      <circle cx={280} cy={22} r={10} fill={lost ? '#e5383b' : '#E8562A'} opacity={lost ? (Math.sin(t * 20) > 0 ? 1 : .2) : 1} /></svg>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, marginTop: 4 }}><span>11,4 км</span><span>58:12</span><span style={{ color: '#ff5a6a' }}>♥ {hr}</span></div>
    {lost && <div style={{ marginTop: 10, fontSize: 24, color: '#e5383b' }}>✕ GPS: сигнал потерян</div>}
  </div>); };
export const Tag3: React.FC<ShotP> = ({ t, T }) => { const br = Math.sin(t * 8) * .5 + .5;
  return (<AbsoluteFill><Close t={t} T={T} who="alish" expr={t < 1.2 ? 'shock' : 'worried'} look={[.3, .1]} s={2.0} y={720 + br * 12} bg={[1700, 860]} push={.08}
    arms={[{ hand: [-120, 560], pose: 'relaxed' }, { hand: [100, 300], pose: 'fist', hint: [1, -.2] }]} />
    {/* луч налобного фонаря бьёт в камеру */}<div style={{ position: 'absolute', left: 540 - 300, top: 200, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,246,220,.55), rgba(255,246,220,0) 65%)', opacity: .6 + .2 * Math.sin(t * 6), mixBlendMode: 'screen' }} />
    <RunCard t={t} a={.3} /></AbsoluteFill>); };

// ── 4. КОК-ТОБЕ глазами Алишера: город гаснет КВАРТАЛАМИ по очереди (иллюстрация с.1), дыхание, налобный фонарь ──
const BLK = Array.from({ length: 9 * 14 }, (_, i) => { const cx = i % 9, cy = Math.floor(i / 9); return { x: cx * 120, y: 300 + cy * 115, off: .6 + cx * .28 + (hash(i * 3) - .5) * .5 + (cy % 3) * .08 }; });
export const Kok: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 6, 'kok'); const bob = Math.sin(t * 9) * 6;
  return (<AbsoluteFill style={{ background: '#03050b' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><mask id="kokM"><rect width={1080} height={1920} fill="#fff" />{BLK.map((b, i) => <rect key={i} x={b.x} y={b.y} width={121} height={116} fill="#000" opacity={ease(t, b.off, b.off + .12)} />)}</mask></defs>
    <g transform={`translate(${hx},${hy + bob})`}><PCam z={lerp(1.12, 1.2, t / 4.2)} px={.5} py={.55}>
      <PImg src="koktobe-cableway-blackout-v2.jpg" /><PImg src="koktobe-cableway-lit-v2.jpg" mask="url(#kokM)" /></PCam></g>
    {/* фронт волны — светлая кромка гаснущего квартала */}{BLK.map((b, i) => { const q = t - b.off; return q > 0 && q < .15 ? <rect key={'e' + i} x={b.x + hx} y={b.y + hy + bob} width={121} height={116} fill="#cfe2ff" opacity={.18 * (1 - q / .15)} /> : null; })}
    {/* налобный фонарь: тёплое пятно на перилах снизу, по краям темно */}<ellipse cx={540 + hx} cy={1750} rx={520} ry={260} fill="#ffd9a0" opacity={.22} style={{ filter: 'blur(40px)' }} />
    <rect width={1080} height={1920} fill="url(#kokV)" /><defs><radialGradient id="kokV" cx=".5" cy=".55" r=".75"><stop offset=".5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={.8} /></radialGradient></defs>
  </svg>
    <div style={{ position: 'absolute', left: 60, top: 130, fontFamily: 'JBM', fontWeight: 800, fontSize: 26, color: '#ffd27a', letterSpacing: 3 }}>◀◀ 20:01 · КОК-ТОБЕ</div></AbsoluteFill>); };

// ── 11. ВЫХОД: тот же дом «Абая 101» из адресного плана с.1, только без света; четверо выходят из подъезда с фонариками ──
export const Facade2: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 2, 'f2'); const go = ease(t, .3, 2.6);
  const H: [Who, number][] = [['alish', 0], ['dias', .2], ['beka', .35], ['alik', .5]];
  return (<AbsoluteFill style={{ background: '#05070e' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <g style={{ filter: 'brightness(.42) saturate(.55) hue-rotate(-12deg) contrast(1.1)' }}><PCam z={lerp(1.22, 1.3, t / 2.6)} px={.6 + hx / 3000} py={.62 + hy / 3000}><PImg src="historic-street-clean.jpg" /></PCam></g>
    <rect width={1080} height={1920} fill="#0a1236" opacity={.35} style={{ mixBlendMode: 'multiply' } as any} />
    {/* свечи в двух окнах — единственный тёплый свет в доме */}{[[300, 520], [760, 820]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill="#ffb24a" opacity={.6 + .2 * Math.sin(t * 7 + i)} style={{ filter: 'blur(6px)' }} />)}
    {H.map(([w, d], i) => { const k = clamp((go - d) / (1 - d)); if (k <= 0) return null; const x = lerp(640, 300 + i * 150, k), y = lerp(1330, 1560 + (i % 2) * 30, k);
      const sc = .36 + k * .1, mv = k > 0 && k < 1 ? 1 : .25; // 2026-12-11 «движения картонные»: настоящий шаг (риг ходьбы), руки в такт, корпус качается
      return <g key={w}><Torch x={x + 20} y={y - 150} ang={Math.PI / 2 + .35 - i * .2} len={420} w={.3} id={'f2' + i} o={.7} />
        <Person who={w} x={x} y={y + 10} s={sc} t={t} backView L={{ dark: .8 }} hx={-.3} rig={walkRig(t, LOOKS[w].sw, 1.9, i * .45, mv)} arms={walkArms(t, LOOKS[w].sw, 1.9, i * .45, i === 0 ? 1 : 0, mv)} outfit={OUT(w)} /></g>; })}
  </svg></AbsoluteFill>); };

// ── 15. ДИАС ЛОВИТ СЕТЬ: телефон поднят над головой, на бордюре; мигнуло одно деление → «Я иду» → «не доставлено» ──
export const Signal: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 4, 'sg'); const up = ease(t, 0, .6); const bar = t > .9 && t < 1.7 && Math.sin(t * 25) > -.3; const sent = t > 1.6; const fail = t > 2.4;
  return (<AbsoluteFill style={{ background: '#03050b' }}>
    <AbsoluteFill style={{ filter: 'blur(14px) brightness(.9)', transform: 'scale(1.2)' }}><svg width={1080} height={1920}><PlateImg id="worry" t={3} /></svg></AbsoluteFill>
    <div style={{ position: 'absolute', left: 230 + hx, top: lerp(520, 260, up) + hy, transform: 'rotate(6deg)' }}>
      {/* рука в рукаве куртки Диаса держит телефон снизу */}<div style={{ position: 'absolute', left: 230, top: 1060, width: 230, height: 900, background: 'linear-gradient(90deg,#1c2a44,#2c3e60)', borderRadius: 60 }} />
      <div style={{ position: 'absolute', left: 250, top: 1000, width: 190, height: 120, background: '#d8a684', borderRadius: 50 }} />
      <div style={{ width: 620, height: 1180, borderRadius: 80, background: '#0b0f1a', border: '12px solid #1c2130', overflow: 'hidden', position: 'relative', boxShadow: '0 0 120px rgba(160,190,255,.3)' }}>
        <div style={{ position: 'absolute', top: 30, left: 44, right: 44, display: 'flex', justifyContent: 'space-between', fontFamily: 'Int', fontWeight: 800, fontSize: 30, color: '#e9eef3' }}>
          <span>20:15</span><span style={{ display: 'flex', gap: 5, alignItems: 'flex-end' }}>{[14, 20, 26, 32].map((h, i) => <span key={i} style={{ width: 9, height: h, borderRadius: 2, background: i === 0 && bar ? '#7dff9a' : '#3a4050' }} />)}<span style={{ marginLeft: 8, color: bar ? '#7dff9a' : '#ff6b6b' }}>{bar ? 'E' : '✕'}</span></span></div>
        <div style={{ position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center', fontFamily: 'Unb', fontWeight: 900, fontSize: 40, color: '#fff' }}>Аружан ❤</div>
        <div style={{ position: 'absolute', left: 40, right: 40, bottom: 160, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16, fontFamily: 'Int', fontSize: 32 }}>
          <div style={{ alignSelf: 'flex-start', background: '#182533', color: '#e9eef3', borderRadius: 22, padding: '14px 20px' }}>Не выходи из дома.</div>
          {sent && <div style={{ background: '#2b5278', color: '#fff', borderRadius: 22, padding: '14px 20px', opacity: ease(t, 1.6, 1.75) }}>Я иду к тебе<div style={{ fontSize: 22, marginTop: 4, color: fail ? '#ff6b6b' : '#9fb4d8', fontWeight: 700 }}>{fail ? '✕ не доставлено' : '◷ отправка…'}</div></div>}
        </div></div></div>
  </AbsoluteFill>); };

// ── 20. ИЗНУТРИ ТАКСИ: злой таксист орёт на Диаса в боковое окно, пассажирка торопит; лобовое — пробка на Абая ──
export const TaxiIn: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 3, 'ti'); const go = ease(t, 1.7, 2.4);
  return (<AbsoluteFill style={{ background: '#05060a' }}>
    <AbsoluteFill style={{ transform: `translate(${hx}px,${hy}px)` }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      {/* лобовое стекло: размытый проспект, стоп-сигналы, мигалка-«аварийка» */}<g transform={`translate(0,${-200 - go * 40})`}><g style={{ filter: 'blur(8px)' }}><PlateImg id="avenue" t={1} /></g></g>
      {[[300, 560], [420, 575], [690, 550], [800, 565]].map(([x, y], i) => <circle key={i} cx={x + go * (i - 1.5) * 30} cy={y} r={18} fill="#ff3a2a" opacity={.6 + .3 * Math.sin(t * 5 + i)} style={{ filter: 'blur(6px)' }} />)}
      {/* рама: стойки, крыша, торпедо */}<path d="M0,0 L1080,0 L1080,320 L0,320Z M0,0 L150,0 L60,1000 L0,1000Z M1080,0 L930,0 L1020,1000 L1080,1000Z" fill="#0b0c10" />
      <path d="M0,880 Q540,820 1080,880 L1080,1920 L0,1920Z" fill="#14151a" /><rect x={420} y={900} width={240} height={70} rx={14} fill="#1c1e24" /><text x={540} y={948} fill="#ffcf3a" fontSize={34} fontWeight={900} textAnchor="middle" fontFamily="JBM">ТАКСИ · 00:00</text>
      {/* боковое окно водителя слева: снаружи — Диас стучит */}<rect x={0} y={330} width={150} height={560} fill="#0e1424" />
      <g style={{ filter: 'blur(1px)' }} opacity={.9}><Person who="dias" x={60} y={700} s={.95} t={t} expr="worried" talk={false} look={[.6, 0]} seed={1} L={{ dark: .6 }} rimId="rimCold" outfit="jacket"
        arms={[{ hand: [150, 120 + (t < .5 ? Math.sin(t * 40) * 20 : 0)], pose: 'fist', hint: [1, -.2] }, { hand: [-90, 540], pose: 'relaxed' }]} /></g>
    </svg></AbsoluteFill>
    {/* таксист повернулся к окну и орёт; пассажирка справа */}<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <Person who="drv" x={380} y={1260} s={1.45} t={t} expr="annoyed" talk={tk('drv', T)} look={[-.8, -.05]} hx={-.5} seed={3} L={{ dark: .55 }} rimId="rimCold"
        arms={[{ hand: [-260, 120], pose: 'point_side', hint: [-1, -.1] }, { hand: [120, 420], pose: 'fist' }]} />
      <Person who="c1" x={830} y={1320} s={1.3} t={t} expr="worried" talk={tk('pas', T)} look={[-.6, .1]} hx={-.3} seed={4} L={{ dark: .6 }} rimId="rimCold"
        arms={[{ hand: [-90, 300], pose: 'open_palm', hint: [-1, 0] }, { hand: [90, 520], pose: 'relaxed' }]} />
      <circle cx={540} cy={940} r={260} fill="#ffcf3a" opacity={.07} style={{ filter: 'blur(40px)' }} />
    </svg></AbsoluteFill>); };

// ── 26. ФАРЫ ГАСНУТ: четверо посреди зебры, по Назарбаеву сверху вниз квартал за кварталом гаснут фары и встают машины ──
const LCARS: [number, number, number, string][] = [[-300, 6200, .4, '#6a6a70'], [260, 5000, .9, '#2a4a6a'], [-280, 3900, 1.4, '#5a3030'], [300, 2900, 1.9, '#8a8a8e'], [-260, 2100, 2.4, '#2a2a30']];
export const Lights: React.FC<ShotP> = ({ t, T }) => { const c = PLATES.truck.cam(0); const [hx, hy] = handheld(t, 3, 'lo');
  const H: [Who, number][] = [['dias', -60], ['alik', 80], ['beka', 210], ['alish', -190]]; const look = ease(t, 2.5, 2.9);
  return (<AbsoluteFill><Frame2 bg="#05070e" id="lo"><g transform={`translate(${hx},${hy})`}><Street3D id="truck" t={0} bright={1.1}>
    <Depth items={[...LCARS.map(([X, Z, off, col], i) => { const on = t < off ? 1 : 0; const dz = on ? -t * 300 : -off * 300 - (1 - Math.exp(-(t - off) * 2)) * 120;
      return { z: Z + dz, el: <g key={'lc' + i}>{on ? <HeadBeam c={c} X={X} Z={Z + dz} id={'lo' + i} len={1600} o={1.1} /> : null}<Car c={c} X={X} Z={Z + dz} col={col} t={t} id="lo" on={on} /></g> }; }),
      ...Array.from({ length: 10 }, (_, i) => ({ z: 900 + i * 450, el: <Walker key={'cw' + i} c={c} X={(i % 2 ? 1 : -1) * (860 + hash(i) * 200)} Z={900 + i * 450} t={t} seed={i + 70} dir={i % 2 ? -1 : 1} back={false} /> })),
      ...H.map(([w, X], i) => ({ z: 250 + i * 25, el: <InWorld key={w} c={c} who={w} X={X + (1 - look) * t * 40} Z={250 + i * 25} t={t} walk={look < .5 ? 1 : 0} seed={i + 1} dark={.6} outfit={OUT(w)} back={look > .5} hx={look < .5 ? .8 : 0} expr="shock" /> }))]} />
  </Street3D></g></Frame2></AbsoluteFill>); };

// ── 27. ТЁМНЫЙ САМОСВАЛ: без фар и без мотора, виден только во вспышках мигалки, уже в 15–20 м; склейки с лицами ──
const CUTS: [number, number, Who | null][] = [[0, .7, null], [.7, 1.0, 'dias'], [1.0, 1.6, null], [1.6, 1.85, 'beka'], [1.85, 2.4, null], [2.4, 2.65, 'alish'], [2.65, 9, null]];
export const TruckDark: React.FC<ShotP> = ({ t, T, dur }) => { const [, , w] = CUTS.find(([a, b]) => t >= a && t < b) || CUTS[0]; const fl = Math.sin(t * 16) > .2; const red = Math.sin(t * 8) > 0;
  if (w) return (<AbsoluteFill><Close t={t} T={T} who={w} expr="shock" look={[0, -.1]} s={2.1} bg={[1500, 900]} outfit={OUT(w)} key2="td" out ots={null} />
    <AbsoluteFill style={{ background: red ? '#ff2a40' : '#2a5aff', opacity: fl ? .22 : .06, mixBlendMode: 'screen' }} /></AbsoluteFill>);
  return (<AbsoluteFill><AbsoluteFill style={{ filter: `brightness(${fl ? .95 : .4})` }}><Truck t={t} T={T} dur={dur} dark z0={2200} /></AbsoluteFill>
    <AbsoluteFill style={{ background: red ? '#ff2a40' : '#2a5aff', opacity: fl ? .2 : .05, mixBlendMode: 'screen' }} /></AbsoluteFill>); };
