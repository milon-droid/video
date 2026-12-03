// с.1 v6, планы 1–10: хук → заставка → фасад → кухня → часы мамы → Алихан → дедушкины часы → утюг → чат → прожог
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, ease, handheld, io, lerp, mix, out, shake, spr, win, noise } from '../anim';
import { Frame, tk, ShotP } from './common';
import { Person, Phone, PhoneGlow, LOOKS, lightOf } from './rig';
import { CloseArm } from './arm';
import { Kitchen, Facade, CityView, Layer, View, Crows } from './sets';
import { ChatScreen, WatchFace } from './ui';
import { usePlates, PImg, Cam, Flock, Landmark, WaveCity, flick } from './plates';

// ── 1. ХУК: лицо в темноте, «Не доставлено» в очках, «5 минут», удар в дверь, перемотка ──
export const Hook: React.FC<ShotP> = ({ t }) => {
  const rw = win(t, 3.9, 5.4); const [hx, hy, hr] = handheld(t, 5, 'hk'); const z = lerp(1.0, 1.12, ease(t, 0, 3.8));
  const knock = t > 3.05; const [kx, ky] = shake(t, 3.05, 14, .4); const [k2x, k2y] = shake(t, 3.3, 14, .4);
  const swing = 1 + (knock ? 1.5 : 0);
  const v: View = { cx: 1300, cy: 900, z: .62, dx: hx + kx + k2x, dy: hy + ky + k2y };
  const words = 'До конца света оставалось'; const typed = words.slice(0, Math.round(words.length * win(t, 1.1, 1.9)));
  const five = spr(t, 2.25, { damping: 9, stiffness: 160 });
  const warm = ease(rw, .55, 1, io);
  return (<AbsoluteFill>
    <Frame bg="#03050b" rim="#8fc8ff">
      <g transform={`translate(540,960) scale(${z}) rotate(${hr}) translate(-540,-960)`}>
        <g style={{ filter: 'blur(5px)' }}><Kitchen t={t} v={v} dark={1 - warm} swing={swing} noTable monitor={false} ironOn={0} /></g>
        {/* v8: светлее (серость от темноты, но не «вампир»), телефон поднимается к лицу, на стук — рывок к двери */}
        <Person who="dias" x={540 + hx + (knock ? 18 : 0)} y={900 + hy} s={1.9} t={t} expr={knock ? 'shock' : 'worried'} look={knock ? [1, -.2] : [0, .8]} hx={knock ? .3 : lerp(-.12, 0, ease(t, 0, 2))} tilt={knock ? 4 : lerp(-3, 0, ease(t, 0, 2))}
          L={{ dark: lerp(.28, .36, ease(t, 0, 3)) * (1 - warm), tv: .25 * (1 - warm) }} rimId="rimCold"
          arms={[{ hand: knock ? [lerp(-30, -80, ease(t, 3.05, 3.4)), lerp(250, 420, ease(t, 3.05, 3.5))] : [lerp(-10, -30, ease(t, 0, 1.4)), lerp(380, 250, ease(t, 0, 1.4, io))], pose: 'phone_grip', item: 'phone', glow: '#cfe6ff', wrist: 25 },
            { hand: knock ? [140, 300] : [96, 545], pose: knock ? 'open_palm' : 'relaxed', hint: knock ? [1, .6] : undefined }]} />
        <PhoneGlow x={540} y={1500} r={700} o={.42 * (1 - warm)} />
      </g>
      {/* «Не доставлено» — пуш-баннер сверху, не на лице */}
      {warm < .5 && (() => { const p = spr(t, .5, { damping: 14 }); const er = t > 1.0; return <g transform={`translate(540,${lerp(140, 330, p)})`} opacity={p * (1 - win(t, 3.0, 3.3))}>
        <rect x={-400} y={-62} width={800} height={124} rx={34} fill="#141822" opacity={.92} stroke="#2a3040" strokeWidth={2} />
        <circle cx={-338} cy={0} r={36} fill="#c98ab0" /><text x={-338} y={13} textAnchor="middle" fontFamily="Rub" fontWeight={800} fontSize={36} fill="#fff">А</text>
        <text x={-284} y={-14} fontFamily="Rub" fontWeight={700} fontSize={32} fill="#f2f4f8">Аружан</text>
        <text x={-284} y={30} fontFamily="Rub" fontWeight={500} fontSize={28} fill={er ? '#ff7a7a' : '#9aa3b5'}>{er ? '⚠ Не доставлено' : 'Отправка…'}</text>
        <text x={370} y={-14} textAnchor="end" fontFamily="Rub" fontSize={24} fill="#7d8597">20:03</text></g>; })()}
      {/* перемотка: полосы VHS, сдвиг */}
      {rw > 0 && rw < 1 && Array.from({ length: 9 }, (_, i) => { const y = ((i * 211 + t * 2400) % 2100) - 100; return <rect key={i} x={0} y={y} width={1080} height={10 + (i % 3) * 14} fill={i % 2 ? '#fff' : '#ff3b5c'} opacity={.12 + .1 * Math.sin(i + t * 30)} />; })}
      {rw > 0 && <rect width={1080} height={1920} fill="#ffb35a" opacity={warm * .35} style={{ mixBlendMode: 'overlay' } as any} />}
    </Frame>
    {/* текст рассказчика */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', opacity: 1 - win(t, 3.8, 4.1) }}>
      <div style={{ fontFamily: 'Rub', fontWeight: 700, fontSize: 52, color: '#e9eef8', letterSpacing: 1, textShadow: '0 0 20px #000, 0 3px 0 #000' }}>{typed}<span style={{ opacity: t < 2.2 && Math.floor(t * 3) % 2 ? 1 : 0 }}>|</span></div>
      {t > 2.25 && <div style={{ marginTop: 6, fontFamily: 'Unb', fontWeight: 900, fontSize: 150, color: '#ff3b3b', transform: `scale(${lerp(2.2, 1, five)})`, textShadow: '0 0 40px rgba(255,40,40,.7), 0 8px 0 #000', letterSpacing: -2 }}>5 МИНУТ</div>}
    </div>
    {rw > 0 && <div style={{ position: 'absolute', left: 60, top: 260, fontFamily: 'JBM', fontWeight: 800, fontSize: 64, color: '#fff', textShadow: '0 0 20px #000', opacity: rw < 1 ? 1 : 0 }}>◀◀ {rw < .9 ? `20:0${Math.max(0, 3 - Math.floor(rw * 4))}` : '19:58'}</div>}
  </AbsoluteFill>);
};

// ── 2. ЗАСТАВКА: «БЛЭКАУТ» из окон, ровная линия тьмы идёт с запада на восток ──
export const Title: React.FC<ShotP> = ({ t }) => {
  const sweep = ease(t, 1.55, 2.55, io); const front = lerp(-80, 1180, sweep); const sub = spr(t, .15, { damping: 13 }); const z = lerp(1.08, 1, ease(t, 0, 4));
  const flashL = (t > 1.6 && t < 2.6 && Math.sin(t * 37) > .7) ? 1 : 0;
  return (<AbsoluteFill style={{ background: '#05070e' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <pattern id="winP" width={26} height={30} patternUnits="userSpaceOnUse"><rect width={26} height={30} fill="#1a1206" /><rect x={5} y={6} width={15} height={18} fill="#ffc25a" /><rect x={5} y={6} width={15} height={8} fill="#ffe7b0" /></pattern>
        <pattern id="winOff" width={26} height={30} patternUnits="userSpaceOnUse"><rect width={26} height={30} fill="#0a0c14" /><rect x={5} y={6} width={15} height={18} fill="#141a2c" /></pattern>
        <clipPath id="litC"><rect x={front} y={0} width={1200} height={1920} /></clipPath><clipPath id="offC"><rect x={-200} y={0} width={front + 200} height={1920} /></clipPath>
        <linearGradient id="frontG" x1="0" x2="1"><stop offset="0" stopColor="#9fc8ff" stopOpacity="0" /><stop offset=".8" stopColor="#cfe2ff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity=".9" /></linearGradient>
      </defs>
      <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
        {/* v9: верх кадра не пустой — звёзды и ЛЭП через всё небо; огоньки на проводах гаснут вместе с фронтом */}
        {Array.from({ length: 90 }, (_, j) => <circle key={'s' + j} cx={(j * 151) % 1080} cy={(j * 97) % 640} r={1 + (j % 3) * .8} fill="#dfe8ff" opacity={.25 + .35 * Math.abs(Math.sin(t * 2 + j))} />)}
        {[[-60, 120], [540, 170], [1140, 120]].map(([x, y], j) => <g key={'p' + j} transform={`translate(${x},${y})`} stroke="#2a3350" strokeWidth={6} fill="none"><path d="M-40,300 L0,0 L40,300 M-28,200 L28,200 M-18,120 L18,120 M-60,40 L60,40 M-50,90 L50,90" /></g>)}
        {[40, 90].map((dy, j) => <g key={'w' + j}><path d={`M-100,${160 + dy} Q240,${260 + dy} 480,${210 + dy} M600,${210 + dy} Q840,${260 + dy} 1180,${160 + dy}`} stroke="#3a4466" strokeWidth={3} fill="none" />
          {Array.from({ length: 7 }, (_, q) => { const x = 60 + q * 160; const on = x > front; return <circle key={q} cx={x} cy={200 + dy + Math.sin(q) * 14} r={on ? 7 : 5} fill={on ? '#ffcf6a' : '#2a3044'} opacity={on ? .7 + .3 * Math.sin(t * 6 + q) : 1} />; })}</g>)}
        {sweep > 0 && sweep < 1 && Array.from({ length: 6 }, (_, q) => <circle key={'sp' + q} cx={front + (q - 3) * 6} cy={260 + ((t * 900 + q * 70) % 140)} r={3} fill="#fff" />)}
        <g clipPath="url(#litC)"><svg x={0} y={1080} width={1080} height={840} viewBox="0 0 1080 840"><CityView t={t} w={1080} h={840} /></svg></g>
        <g clipPath="url(#offC)"><svg x={0} y={1080} width={1080} height={840} viewBox="0 0 1080 840"><CityView t={t} w={1080} h={840} dark={1} /></svg></g>
        <text x={540} y={860} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={210} letterSpacing={-6} fill="url(#winP)" clipPath="url(#litC)">БЛЭК</text>
        <text x={540} y={1060} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={210} letterSpacing={-6} fill="url(#winP)" clipPath="url(#litC)">АУТ</text>
        <g clipPath="url(#offC)"><text x={540} y={860} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={210} letterSpacing={-6} fill="url(#winOff)" stroke="#e5383b" strokeWidth={3}>БЛЭК</text>
          <text x={540} y={1060} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={210} letterSpacing={-6} fill="url(#winOff)" stroke="#e5383b" strokeWidth={3}>АУТ</text></g>
        {sweep > 0 && sweep < 1 && <><rect x={front - 260} y={0} width={260} height={1920} fill="url(#frontG)" /><path d={`M${front},0 L${front},1920`} stroke="#fff" strokeWidth={4} />
          {flashL ? <path d={`M${front - 40},300 l40,90 l-30,20 l50,120 l-40,30 l60,140`} stroke="#eaf2ff" strokeWidth={5} fill="none" /> : null}</>}
      </g>
      {/* компас: З → В */}
      <g opacity={win(t, 1.3, 1.6) * (1 - win(t, 3.4, 3.9))} transform="translate(540,1240)"><text x={-300} y={14} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={40} fill="#cfe2ff">З</text><text x={300} y={14} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={40} fill="#cfe2ff">В</text>
        <path d="M-250,0 L250,0 m-30,-18 l30,18 l-30,18" stroke="#cfe2ff" strokeWidth={5} fill="none" /></g>
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 480, textAlign: 'center', opacity: sub, transform: `translateY(${(1 - sub) * 30}px)` }}>
      <div style={{ fontFamily: 'Unb', fontWeight: 700, fontSize: 34, letterSpacing: 10, color: '#ff6b6b' }}>СЕРИЯ 1</div>
      <div style={{ marginTop: 10, fontFamily: 'Rub', fontWeight: 800, fontSize: 64, color: '#f4f1ea', letterSpacing: 2 }}>ТЕНЬ НАД АЛМАТЫ</div></div>
    <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: Math.max(0, 1 - t * 4) * .9 }} />
  </AbsoluteFill>);
};

// ── 3. ФАСАД: подъём камеры к окну 3 этажа, вороны молча летят на восток ──
export const FacadeShot: React.FC<ShotP> = ({ t }) => {
  usePlates(['historic-street.jpg']);
  const tilt = ease(t, .2, 5.2, io); const [hx, hy] = handheld(t, 2, 'fc');
  return (<AbsoluteFill style={{ background: '#0a1028' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <Cam z={lerp(1.42, 1.18, tilt)} px={lerp(.58, .62, tilt) + hx / 3000} py={lerp(.72, .38, tilt) + hy / 3000} r={lerp(1.2, -.6, tilt)}><PImg src="historic-street.jpg" />
      {/* окно кухни на 2 этаже: тёплый свет чуть дышит */}
      <rect x={846} y={600} width={46} height={84} fill="#ffcf7a" opacity={.25 + .12 * Math.sin(t * 3)} style={{ mixBlendMode: 'screen' } as any} /></Cam>
    {/* сотни ворон: поток над городом на юг, к горам; близкие проносятся мимо камеры */}
    <Flock t={t} t0={-.6} n={620} dx={1} dy={-.42} />
    <rect width={1080} height={1920} fill="#0a1236" opacity={.12} />
  </svg></AbsoluteFill>);
};

// персонажи кухни: координаты мира
const BEKA = { x: 1150, y: 760, s: 1 }, ALIK = { x: 560, y: 924, s: .95 }, DIAS = { x: 1760, y: 810, s: .95 };
type K = { t: number; T: number; L?: any; beka?: any; alik?: any; dias?: any };
export const Trio: React.FC<K & { v: View }> = ({ t, T, v, L = {}, beka = {}, alik = {}, dias = {} }) => (<Layer v={v}>
  {alik !== false && <Person who="alik" {...ALIK} pose="sit" t={t} hx={-.65} expr="focus" talk={tk('alik', T)} seed={2} L={L} arms={[{ hand: [-170, 330], pose: 'relaxed', curlAdd: 10 }, { hand: [-60, 360], pose: 'relaxed', curlAdd: 10 }]} {...alik} />}
  {beka !== false && <Person who="beka" {...BEKA} t={t} expr="smile" talk={tk('beka', T)} seed={3} L={L} {...beka} />}
  {dias !== false && <Person who="dias" {...DIAS} t={t} hx={-.2} expr="neutral" talk={tk('dias', T)} seed={1} L={L} arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 400], pose: 'phone_grip', item: 'phone', itemOn: .3, wrist: -30 }]} {...dias} />}
</Layer>);
const Tag: React.FC<{ t: number; at: number; x: number; y: number; name: string; note: string; col: string }> = ({ t, at, x, y, name, note, col }) => { const k = spr(t, at, { damping: 14 }); if (t < at) return null;
  return (<div style={{ position: 'absolute', left: x, top: y, transform: `scale(${k})`, transformOrigin: '0 50%' }}>
    <div style={{ display: 'inline-block', padding: '8px 18px', background: 'rgba(6,8,14,.78)', borderLeft: `6px solid ${col}`, borderRadius: 6 }}>
      <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 30, color: col, letterSpacing: 2 }}>{name}</div>
      <div style={{ fontFamily: 'Rub', fontWeight: 600, fontSize: 24, color: '#e8e4dc' }}>{note}</div></div></div>); };

// ── 4. КУХНЯ: Бека разливает кипяток, как бармен; бирки героев ──
export const KitchenShot: React.FC<ShotP> = ({ t, T }) => {
  const z = lerp(.64, .72, ease(t, 0, 5.2, io)); const cx = lerp(1130, 1100, ease(t, 0, 5)); const v: View = { cx, cy: 1000, z, dx: lerp(-110, 200, ease(t, 0, 5.2, io)), dy: lerp(-60, 30, ease(t, 0, 5.2, io)) };
  const pour = (t % 1.7) / 1.7; const kx = lerp(-90, 120, Math.floor(t / 1.7) % 3 / 2);
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen t={t} v={v} mid={<Trio t={t} T={T} v={v} beka={{ expr: 'grin', arms: [{ hand: [kx - 40, 500], pose: 'cup_grip', item: 'cup' }, { hand: [100, 545], pose: 'relaxed' }] }} />}
      front={<Layer v={v} f={1.06}>{Array.from({ length: 3 }, (_, i) => <g key={i}>{Array.from({ length: 3 }, (_, j) => { const p = (t * .6 + j / 3 + i * .2) % 1; return <ellipse key={j} cx={820 + i * 260 + Math.sin(p * 8 + i) * 20} cy={1400 - p * 300} rx={30 + p * 30} ry={20 + p * 20} fill="#fff" opacity={.22 * (1 - p)} />; })}</g>)}
        <path d={`M${1150 + kx - 60},${1290} q-10,60 ${-20},${120}`} stroke="#cfe6ff" strokeWidth={8} opacity={pour < .7 ? .6 : 0} fill="none" /></Layer>} />
  </Frame>
    <Tag t={t} at={1.2} x={40} y={420} name="АЛИХАН" note="всё объясняет логикой" col="#ff9a7a" />
    <Tag t={t} at={1.9} x={380} y={600} name="БЕКА" note="шутит, пока может" col="#7fb2ff" />
    <Tag t={t} at={2.6} x={640} y={330} name="ДИАС" note="пишет «ок» вместо чувств" col="#ffd27a" />
  </AbsoluteFill>);
};

// ── 5. ЧАСЫ БЕКИ: «Мама» → сбросил → «Перезвоню» ──
export const WatchShot: React.FC<ShotP> = ({ t, T }) => {
  const mode = t < 1.15 ? 'call' : t < 2.4 ? 'missed' : 'missed'; const sw = ease(t, .95, 1.2);
  const [hx, hy] = handheld(t, 4, 'w');
  return (<AbsoluteFill><Frame bg="#140e0c">
    <g style={{ filter: 'blur(14px)' }}><Kitchen t={t} v={{ cx: 1150, cy: 1100, z: 1.4 }} /></g>
    <rect width={1080} height={1920} fill="#000" opacity={.35} />
    <g transform={`translate(${540 + hx},${860 + hy}) rotate(-8)`}>
      {/* v9: крупный план тем же ригом — рукав Беки, манжета, ремешок огибает запястье, кисть продолжается после часов */}
      <CloseArm a={[-640, 10]} w={[330, -6]} r={150} cuff={.36} sleeve={LOOKS.beka.top} skin={LOOKS.beka.skin} pose="watch_check" view="back" flip={-1} lt={lightOf({})} id="wa" band="#101218">
        <g transform="rotate(90) translate(0,0)"><WatchFace t={t} mode={mode as any} vib={t < 1} /></g></CloseArm>
      {/* палец другой руки смахивает уведомление */}
      <g opacity={t > .7 && t < 1.7 ? 1 : 0}><CloseArm a={[lerp(760, 300, sw), lerp(620, 420, sw)]} w={[lerp(420, -20, sw), lerp(300, 110, sw)]} r={120} cuff={.5} sleeve={LOOKS.beka.top} skin={LOOKS.beka.skin} pose="phone_tap" view="back" flip={1} lt={lightOf({})} id="wb" /></g>
    </g>
    {t > 1.2 && <g opacity={win(t, 1.2, 1.4)}><circle cx={630} cy={860} r={230} fill="none" stroke="#ff6b6b" strokeWidth={4} opacity={.0} /></g>}
  </Frame></AbsoluteFill>);
};

// ── 6. АЛИХАН: формулы, Бека ставит доширак прямо на клавиатуру ──
export const AlikShot: React.FC<ShotP> = ({ t, T }) => {
  const v: View = { cx: 470, cy: 960, z: lerp(1.05, 1.12, t / 3.4) }; const put = ease(t, .9, 1.4);
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen t={t} v={v} noTable mid={<Layer v={v}><Person who="alik" x={640} y={880} s={1} pose="sit" t={t} hx={-.55} expr="annoyed" talk={tk('alik', T)} seed={2} arms={[{ hand: [-210, 300], pose: 'relaxed', curlAdd: 10 }, { hand: [-130, 330], pose: 'relaxed', curlAdd: 10 }]} />
      <g transform={`translate(${lerp(760, 470, put)},${lerp(1100, 1240, put)})`}><path d="M-80,0 L80,0 L66,120 L-66,120Z" fill="#c8202c" /><ellipse rx={78} ry={18} fill="#e8c87a" /><path d="M-80,0 L80,0 L80,14 L-80,14Z" fill="#f5d04a" />
        <g opacity={1 - win(t, 1.6, 2.0)}><CloseArm a={[340, 40]} w={[96, 60]} r={34} cuff={.5} sleeve={LOOKS.beka.top} skin={LOOKS.beka.skin} pose="cup_grip" view={100} flip={1} lt={lightOf({})} id="bk" /></g></g></Layer>} />
  </Frame></AbsoluteFill>);
};

// ── 7. ДЕДУШКИНЫ ЧАСЫ: заводит, подносит к уху ──
export const GrandpaShot: React.FC<ShotP> = ({ t, T }) => {
  const ear = ease(t, 1.8, 2.6); const v: View = { cx: 560, cy: 900, z: 1.5 };
  return (<AbsoluteFill><Frame bg="#1a1210">
    <g style={{ filter: 'blur(6px)' }}><Kitchen t={t} v={{ cx: 900, cy: 800, z: 1.1 }} noTable /></g>
    <rect width={1080} height={1920} fill="#1a0c06" opacity={.3} />
    <Person who="alik" x={600} y={760} s={1.6} t={t} hx={-.15} tilt={lerp(0, -5, ear)} expr={tk('alik', T) ? 'focus' : 'neutral'} talk={tk('alik', T)} seed={2}
      look={ear > .5 ? [-.4, .9] : [-.6, 0]} arms={[{ hand: [lerp(-96, -10, ear), lerp(545, 300, ear)], pose: ear > .4 ? 'watch_check' : 'relaxed', view: ear > .4 ? 'back' : undefined }, { hand: [100, 545], pose: 'relaxed' }]} />
    {/* циферблат крупно, вставкой */}
    <g transform="translate(300,1450)" opacity={win(t, 2.8, 3.1)}>
      <circle r={180} fill="#d8c08a" stroke="#6a5030" strokeWidth={14} /><circle r={160} fill="#f6efe0" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-4} y={-150} width={8} height={24} fill="#3a2a1a" transform={`rotate(${i * 30})`} />)}
      <text y={-60} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={22} fill="#6a5030">ПОБЕДА</text>
      <path d={`M0,0 L0,-100`} stroke="#222" strokeWidth={8} strokeLinecap="round" transform="rotate(-6)" /><path d="M0,0 L0,-130" stroke="#222" strokeWidth={5} strokeLinecap="round" transform="rotate(60)" />
      <path d="M0,20 L0,-140" stroke="#c0392b" strokeWidth={3} transform={`rotate(${Math.floor(t) * 6})`} /><circle r={10} fill="#222" /></g>
  </Frame></AbsoluteFill>);
};

// ── 8. УТЮГ: Диас гладит, телефон вибрирует ──
export const IronShot: React.FC<ShotP> = ({ t, T }) => {
  const v: View = { cx: 1700, cy: 880, z: lerp(1.1, 1.2, t / 3.2) }; const ir = Math.sin(t * 3) * 50; const vib = t > .9 && t < 1.5;
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen t={t} v={v} noTable noIron mid={<Layer v={v}><Person who="dias" x={1760} y={810} s={.95} t={t} hx={-.1} look={t > 1 ? [.6, .9] : [-.2, .9]} expr={t > 1.6 ? 'smile' : 'focus'} seed={1}
      arms={[{ hand: [lerp(-20, -40, .5) + ir, 410], pose: 'fist' }, { hand: [160, 440], pose: 'open_palm', view: 'back' }]} />
      <g transform={`translate(${1980 + (vib ? Math.sin(t * 80) * 4 : 0)},1255) rotate(-10)`}><rect x={-30} y={-50} width={60} height={100} rx={10} fill="#111" /><rect x={-25} y={-44} width={50} height={88} rx={6} fill={t > .9 ? '#cfe6ff' : '#222'} /></g>
      <g transform={`translate(${1730 + ir},1211)`}><path d="M0,40 L130,40 Q140,0 80,-6 L20,-6 Q-20,10 0,40Z" fill="#e6e6ea" /><path d="M40,-6 Q60,-40 100,-6" fill="none" stroke="#5a7ab0" strokeWidth={12} /></g>
      {[0, 1, 2].map(i => { const p = (t * .7 + i / 3) % 1; return <ellipse key={i} cx={1790 + ir + Math.sin(p * 9) * 14} cy={1195 - p * 140} rx={18 + p * 24} ry={12 + p * 16} fill="#fff" opacity={.3 * (1 - p)} />; })}
    </Layer>} />
  </Frame></AbsoluteFill>);
};

// ── 9. ЧАТ «Аружан»: старое «больше не позову» → «уже в такси» → признание стёрто → «Ок, выхожу» ──
export const ChatShot: React.FC<ShotP> = ({ t, T, clock }: any) => {
  const [hx, hy, hr] = handheld(t, 3, 'ch'); const z = lerp(1, 1.06, ease(t, 0, 11));
  const conf = 'Я весь день думал о тебе. Если честно, я давно хотел сказать…';
  return (<AbsoluteFill><Frame bg="#100c0a">
    <g style={{ filter: 'blur(16px)' }}><Kitchen t={t} v={{ cx: 1700, cy: 900, z: 1.3 }} /></g><rect width={1080} height={1920} fill="#000" opacity={.4} />
    <g transform={`translate(${77 + hx},${-20 + hy}) rotate(${hr}) scale(${1.25 * z})`}>
      <ChatScreen t={t} clock={t < 9.6 ? '19:59' : '20:00'} net={1} msgs={[
        { side: 'in', text: ['Если опять отменишь —', 'больше не позову 😤'], at: -1, time: 'позавчера', old: true },
        { side: 'in', text: ['Уже в такси 🚕'], at: 1.4, time: '19:59' },
        { side: 'in', text: ['Буду у кафе на Арбате', 'через полчаса'], at: 2.6, time: '19:59' },
        { side: 'out', text: ['Ок, выхожу через 5 минут 🙂'], at: 9.6, time: '20:00', st: 'sent', stAt: [[10.1, 'read']] },
      ]} typing={{ text: conf, a: 3.6, b: 6.0, del: [6.4, 7.6], text2: 'Ок, выхожу через 5 минут 🙂', a2: 8.0, b2: 9.4 }} />
    </g>
    {/* палец зависает над «отправить» */}
    {t > 6.0 && t < 6.5 && <circle cx={850} cy={1590} r={50} fill="#e6b08a" opacity={.0} />}
  </Frame>
    {t > 6.0 && t < 7.7 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1720, textAlign: 'center', fontFamily: 'Rub', fontWeight: 700, fontSize: 40, color: '#ffc65a', textShadow: '0 2px 8px #000', opacity: win(t, 6.0, 6.3) }}>…стирает. По одной букве.</div>}
  </AbsoluteFill>);
};

// ── 10. ПРОЖОГ: дымок, пятно на воротнике, «Ну конечно…» ──
export const BurnShot: React.FC<ShotP> = ({ t, T }) => {
  const v: View = { cx: 1760, cy: 800, z: lerp(1.5, 1.6, t / 3) }; const lift = ease(t, .2, .7);
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen t={t} v={v} noTable noIron mid={<Layer v={v}>
      <Person who="dias" x={1760} y={810} s={.95} t={t} hx={-.05} look={[0, .9]} expr={t > .6 ? 'annoyed' : 'focus'} talk={tk('dias', T)} seed={1} arms={[{ hand: [-40, lerp(410, 330, lift)], pose: 'fist' }, { hand: [80, 430], pose: 'point_down' }]} />
      <g transform={`translate(1700,${lerp(1211, 1145, lift)})`}><path d="M0,40 L130,40 Q140,0 80,-6 L20,-6 Q-20,10 0,40Z" fill="#e6e6ea" /><path d="M40,-6 Q60,-40 100,-6" fill="none" stroke="#5a7ab0" strokeWidth={12} /></g>
      <path d="M1560,1240 L1700,1240 L1700,1260 L1560,1260Z" fill="#cfe0f5" /><ellipse cx={1660} cy={1250} rx={36} ry={10} fill="#6a3a1a" opacity={win(t, .3, .8)} />
      {[0, 1, 2, 3].map(i => { const p = ((t - .2) * .8 + i / 4) % 1; return t > .2 && <ellipse key={i} cx={1660 + Math.sin(p * 10 + i) * 18} cy={1235 - p * 200} rx={14 + p * 30} ry={10 + p * 18} fill="#8a8a8a" opacity={.4 * (1 - p)} />; })}
    </Layer>} />
  </Frame></AbsoluteFill>);
};
