// с.1 v6, планы 1–10: хук → заставка → фасад → кухня → часы мамы → Алихан → дедушкины часы → утюг → чат → прожог
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, ease, handheld, io, lerp, mix, out, shake, spr, win, noise } from '../anim';
import { Frame, tk, ShotP } from './common';
import { Person, Phone, PhoneGlow, LOOKS, lightOf, AruAvatar } from './rig';
import { CloseArm } from './arm';
import { Wisps } from './props';
import { Kitchen, Facade, CityView, Layer, View, Crows, IronBoard } from './sets';
import { ChatScreen, WatchFace, Dossier } from './ui';
import { MapNews, TVW, TVH } from './tv';
import { usePlates, PImg, Cam, Flock, FlockShadows, TreeShadow, Landmark, WaveCity, flick } from './plates';

// ── 1. ХУК: лицо в темноте, «Не доставлено» в очках, «5 минут», удар в дверь, перемотка ──
// v12: «хук слабоват» — холодное открытие: карта, ровная линия тьмы идёт прямо на Алматы (0–1.3 с) → Диас, свет гаснет в кадре → стук → «5 минут» → перемотка
const HookMap: React.FC<{ t: number }> = ({ t }) => {
  const fr = lerp(.12, .8, ease(t, 0, 1.25, (x: number) => x)); const z = lerp(1.75, 2.0, t / 1.3); const gl = t > 1.15 ? (Math.sin(t * 90) > 0 ? 1 : 0) : 0;
  const p = spr(t, .55, { damping: 11, stiffness: 180 });
  return (<AbsoluteFill style={{ background: '#050a16' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <g transform={`translate(${540 + gl * 30},860) scale(${z}) translate(${-lerp(700, 860, t / 1.3)},${-TVH / 2 + 20})`}><MapNews t={t} front={fr} highlight="Алматы" /></g>
    <rect width={1080} height={1920} fill="url(#hkV)" /><defs><radialGradient id="hkV" cx=".5" cy=".45" r=".75"><stop offset=".55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={.85} /></radialGradient></defs>
    {gl > 0 && <rect y={700} width={1080} height={80} fill="#ff3b5c" opacity={.25} />}
  </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', transform: `scale(${lerp(1.4, 1, p)})`, opacity: t > .55 ? 1 : 0 }}>
      <span style={{ display: 'inline-block', padding: '10px 26px', background: '#e5383b', fontFamily: 'Unb', fontWeight: 900, fontSize: 54, color: '#fff', letterSpacing: 1, whiteSpace: 'nowrap', boxShadow: '0 0 40px rgba(229,56,59,.6)' }}>СЛЕДУЮЩИЙ — АЛМАТЫ</span></div>
    <div style={{ position: 'absolute', left: 60, top: 250, fontFamily: 'JBM', fontWeight: 800, fontSize: 44, color: '#ff6b6b' }}>● 20:03</div>
  </AbsoluteFill>); };
export const Hook: React.FC<ShotP> = ({ t }) => {
  if (t < 1.3) return <HookMap t={t} />;
  const rw = win(t, 4.4, 5.4); const off = t >= 2.1; const [hx, hy, hr] = handheld(t, 5, 'hk'); const z = lerp(1.0, 1.12, ease(t, 0, 3.8)); // свет гаснет в кадре
  const knock = t > 2.7; const [kx, ky] = shake(t, 2.7, 14, .4); const [k2x, k2y] = shake(t, 2.95, 14, .4);
  const swing = 1 + (knock ? 1.5 : 0);
  const v: View = { cx: 1300, cy: 900, z: .62, dx: hx + kx + k2x, dy: hy + ky + k2y };
  const words = 'До глобального блэкаута оставалось'; const typed = words.slice(0, Math.round(words.length * win(t, 3.3, 3.8)));
  const five = spr(t, 3.95, { damping: 9, stiffness: 160 });
  const warm = ease(rw, .55, 1, io);
  return (<AbsoluteFill>
    <Frame bg="#03050b" rim="#8fc8ff">
      <g transform={`translate(540,960) scale(${z}) rotate(${hr}) translate(-540,-960)`}>
        <g style={{ filter: 'blur(5px)' }}><Kitchen ironUp={false} t={t} v={v} dark={off ? 1 - warm : .1} swing={swing} noTable monitor={false} ironOn={0} /></g>
        {/* v8: светлее (серость от темноты, но не «вампир»), телефон поднимается к лицу, на стук — рывок к двери */}
        <Person who="dias" x={540 + hx + (knock ? 18 : 0)} y={900 + hy} s={1.9} t={t} expr={knock ? 'shock' : 'worried'} look={knock ? [1, -.2] : [0, .8]} hx={knock ? .3 : lerp(-.12, 0, ease(t, 0, 2))} tilt={knock ? 4 : lerp(-3, 0, ease(t, 0, 2))}
          L={{ dark: off ? .34 * (1 - warm) : .04, tv: off ? .25 * (1 - warm) : 0 }} rimId="rimCold"
          arms={[{ hand: knock ? [lerp(-30, -80, ease(t, 2.7, 3.05)), lerp(250, 420, ease(t, 2.7, 3.15))] : [lerp(-10, -30, ease(t, 1.3, 2.2)), lerp(380, 250, ease(t, 1.3, 2.2, io))], pose: 'phone_grip', item: 'phone', glow: '#cfe6ff', wrist: 25 },
            { hand: knock ? [140, 300] : [96, 545], pose: knock ? 'open_palm' : 'relaxed', hint: knock ? [1, .6] : undefined }]} />
        <PhoneGlow x={540} y={1500} r={700} o={off ? .42 * (1 - warm) : .12} />
      </g>
      {/* «Не доставлено» — пуш-баннер сверху, не на лице */}
      {warm < .5 && (() => { const p = spr(t, 1.4, { damping: 14 }); const er = t > 1.85; return <g transform={`translate(540,${lerp(140, 330, p)})`} opacity={p * (1 - win(t, 2.9, 3.2))}>
        <rect x={-400} y={-62} width={800} height={124} rx={34} fill="#141822" opacity={.92} stroke="#2a3040" strokeWidth={2} />
        <g transform="translate(-338,0)"><AruAvatar r={38} /></g>
        <text x={-284} y={-14} fontFamily="Rub" fontWeight={700} fontSize={32} fill="#f2f4f8">Аружан ❤️</text>
        <text x={-284} y={30} fontFamily="Rub" fontWeight={500} fontSize={28} fill={er ? '#ff7a7a' : '#9aa3b5'}>{er ? '⚠ Не доставлено' : 'Отправка…'}</text>
        <text x={370} y={-14} textAnchor="end" fontFamily="Rub" fontSize={24} fill="#7d8597">20:03</text></g>; })()}
      {/* перемотка: полосы VHS, сдвиг */}
      {rw > 0 && rw < 1 && Array.from({ length: 9 }, (_, i) => { const y = ((i * 211 + t * 2400) % 2100) - 100; return <rect key={i} x={0} y={y} width={1080} height={10 + (i % 3) * 14} fill={i % 2 ? '#fff' : '#ff3b5c'} opacity={.12 + .1 * Math.sin(i + t * 30)} />; })}
      {rw > 0 && <rect width={1080} height={1920} fill="#ffb35a" opacity={warm * .35} style={{ mixBlendMode: 'overlay' } as any} />}
    </Frame>
    {/* текст рассказчика */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, textAlign: 'center', opacity: t < 3.25 ? 0 : 1 - win(t, 4.9, 5.15) }}>
      <div style={{ fontFamily: 'Rub', fontWeight: 700, fontSize: 46, color: '#e9eef8', letterSpacing: 1, textShadow: '0 0 20px #000, 0 3px 0 #000' }}>{typed}<span style={{ opacity: t < 3.9 && Math.floor(t * 3) % 2 ? 1 : 0 }}>|</span></div>
      {t > 3.95 && <div style={{ marginTop: 6, fontFamily: 'Unb', fontWeight: 900, fontSize: 120, color: '#ff3b3b', transform: `scale(${lerp(1.35, 1, five)})`, textShadow: '0 0 40px rgba(255,40,40,.7), 0 8px 0 #000', letterSpacing: -2 }}>5 МИНУТ</div>}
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
  usePlates(['historic-street-clean.jpg']);
  const tilt = ease(t, .2, 5.2, io); const [hx, hy] = handheld(t, 2, 'fc');
  return (<AbsoluteFill style={{ background: '#0a1028' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <Cam z={lerp(1.42, 1.18, tilt)} px={lerp(.58, .62, tilt) + hx / 3000} py={lerp(.72, .38, tilt) + hy / 3000} r={lerp(1.2, -.6, tilt)}><PImg src="historic-street-clean.jpg" /><TreeShadow t={t} x={1120} y={360} s={1.15} />
      {/* окно кухни на 2 этаже: тёплый свет чуть дышит */}
      <rect x={846} y={600} width={46} height={84} fill="#ffcf7a" opacity={.25 + .12 * Math.sin(t * 3)} style={{ mixBlendMode: 'screen' } as any} /></Cam>
    {/* сотни ворон: поток над городом на юг, к горам; близкие проносятся мимо камеры */}
    <FlockShadows t={t} t0={-.6} n={170} dx={1} dy={-.42} />
    <Flock t={t} t0={-.6} n={170} dx={1} dy={-.42} />
    <rect width={1080} height={1920} fill="#0a1236" opacity={.12} />
  </svg></AbsoluteFill>);
};

// персонажи кухни: координаты мира
const BEKA = { x: 1150, y: 760, s: 1 }, ALIK = { x: 560, y: 924, s: .95 }, DIAS = { x: 1760, y: 810, s: .95 };
type K = { t: number; T: number; L?: any; beka?: any; alik?: any; dias?: any };
export const Trio: React.FC<K & { v: View }> = ({ t, T, v, L = {}, beka = {}, alik = {}, dias = {} }) => (<Layer v={v}>
  {alik !== false && <Person who="alik" {...ALIK} pose="sit" t={t} hx={-.65} expr="focus" talk={tk('alik', T)} seed={2} L={L} arms={[{ hand: [-150, 410 + Math.sin(t * 17) * 4], pose: 'relaxed', view: 'back', curlAdd: 14 }, { hand: [-30, 420 + Math.sin(t * 19 + 1) * 4], pose: 'relaxed', view: 'back', curlAdd: 14 }]} {...alik} />}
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
    <Kitchen ironUp={false} t={t} v={v} mid={<Trio t={t} T={T} v={v} beka={{ expr: 'grin', arms: [{ hand: [kx - 40, 500], pose: 'cup_grip', item: 'cup' }, { hand: [100, 545], pose: 'relaxed' }] }} />}
      front={<Layer v={v} f={1.06}>{Array.from({ length: 3 }, (_, i) => <g key={i}>{Array.from({ length: 3 }, (_, j) => { const p = (t * .6 + j / 3 + i * .2) % 1; return <ellipse key={j} cx={820 + i * 260 + Math.sin(p * 8 + i) * 20} cy={1400 - p * 300} rx={30 + p * 30} ry={20 + p * 20} fill="#fff" opacity={.22 * (1 - p)} />; })}</g>)}
        <path d={`M${1150 + kx - 60},${1290} q-10,60 ${-20},${120}`} stroke="#cfe6ff" strokeWidth={8} opacity={pour < .7 ? .6 : 0} fill="none" /></Layer>} />
  </Frame>
    {/* v12: досье со шкалами вместо бирок */}
    <Dossier t={t} a={.5} b={2.2} x={40} y={300} name="АЛИХАН" role="всё объясняет логикой" col="#ff9a7a" rows={[{ label: 'ЛОГИКА', v: 10 }, { label: 'ПАНИКА', v: 1 }, { label: 'СОН ПЕРЕД РУБЕЖКОЙ', v: 2 }]} />
    <Dossier t={t} a={2.3} b={4.0} x={40} y={300} name="БЕКА" role="шутит, пока может" col="#7fb2ff" rows={[{ label: 'ЮМОР', v: 10 }, { label: 'СМЕЛОСТЬ', v: 3 }, { label: 'ПЕРЕЗВАНИВАЕТ МАМЕ', v: 1, txt: '«потом»' }]} />
    <Dossier t={t} a={4.1} b={5.9} x={40} y={300} name="ДИАС" role="пишет «ок» вместо чувств" col="#ffd27a" rows={[{ label: 'ЧУВСТВА ВСЛУХ', v: 1 }, { label: 'ПОДВЁЛ АРУЖАН', v: 2, txt: '2 раза' }, { label: 'ЛЮБИТ АРУЖАН', v: 10, txt: 'засекречено' }]} />
  </AbsoluteFill>);
};

// ── 5. ЧАСЫ БЕКИ: «Мама» → сбросил → «Перезвоню» ──
export const WatchShot: React.FC<ShotP> = ({ t, T }) => {
  const mode = t < 1.15 ? 'call' : t < 2.4 ? 'missed' : 'missed'; const sw = ease(t, .95, 1.2);
  const [hx, hy] = handheld(t, 4, 'w');
  return (<AbsoluteFill><Frame bg="#140e0c">
    <g style={{ filter: 'blur(14px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 1150, cy: 1100, z: 1.4 }} /></g>
    <rect width={1080} height={1920} fill="#000" opacity={.35} />
    <g transform={`translate(${470 + hx},${880 + hy}) rotate(-8)`}>
      {/* v9: крупный план тем же ригом — рукав Беки, манжета, ремешок огибает запястье, кисть продолжается после часов */}
      <CloseArm a={[-640, 10]} w={[330, -6]} r={190} cuff={.36} sleeve={LOOKS.beka.top} skin={LOOKS.beka.skin} pose="watch_check" view="back" flip={-1} lt={lightOf({})} id="wa">
        <g transform="rotate(90) scale(.6)"><WatchFace t={t} mode={mode as any} vib={t < 1} wrist={232} /></g></CloseArm>
      {/* палец другой руки смахивает уведомление */}
      <g opacity={t > .7 && t < 1.7 ? 1 : 0}><CloseArm a={[lerp(760, 300, sw), lerp(620, 420, sw)]} w={[lerp(420, -20, sw), lerp(300, 110, sw)]} r={120} cuff={.5} sleeve={LOOKS.beka.top} skin={LOOKS.beka.skin} pose="phone_tap" view="back" flip={1} lt={lightOf({})} id="wb" /></g>
    </g>
    {t > 1.2 && <g opacity={win(t, 1.2, 1.4)}><circle cx={630} cy={860} r={230} fill="none" stroke="#ff6b6b" strokeWidth={4} opacity={.0} /></g>}
  </Frame></AbsoluteFill>);
};

// ── 6. АЛИХАН: формулы (v12: без доширака, руки как в общем плане) ──
export const AlikShot: React.FC<ShotP> = ({ t, T }) => {
  const v: View = { cx: 470, cy: 960, z: lerp(1.05, 1.12, t / 3.4) }; const put = ease(t, .9, 1.4);
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen ironUp={false} t={t} v={v} noTable mid={<Layer v={v}><Person who="alik" x={640} y={880} s={1} pose="sit" t={t} hx={-.55} expr="annoyed" talk={tk('alik', T)} seed={2} arms={[{ hand: [-80, 520], pose: 'relaxed', view: 'back', curlAdd: 10 }, { hand: [80, 525], pose: 'relaxed', view: 'back', curlAdd: 10 }]} />
</Layer>} />
  </Frame></AbsoluteFill>);
};

// ── 7. ДЕДУШКИНЫ ЧАСЫ: заводит, подносит к уху ──
export const GrandpaShot: React.FC<ShotP> = ({ t, T }) => {
  // v12: «руки пропали, когда часы рассматривал» — крупный план как у часов Беки (CloseArm): рука поперёк кадра, часы на ремешке, другая рука заводит
  if (t < 1.8) return (<AbsoluteFill><Frame bg="#1a1210">
    <g style={{ filter: 'blur(6px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 900, cy: 800, z: 1.1 }} noTable /></g>
    <rect width={1080} height={1920} fill="#1a0c06" opacity={.3} />
    <Person who="alik" x={600} y={760} s={1.6} t={t} hx={-.15} expr={tk('alik', T) ? 'focus' : 'neutral'} talk={tk('alik', T)} seed={2} look={[-.6, 0]}
      arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [100, 545], pose: 'relaxed' }]} />
  </Frame></AbsoluteFill>);
  const [hx, hy] = handheld(t, 4, 'gp'); const tw = t > 2.1 && t < 3.6 ? Math.sin(t * 14) * 8 : 0; const sec = Math.floor(t * 2) * 6;
  return (<AbsoluteFill><Frame bg="#140e0c">
    <g style={{ filter: 'blur(14px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 900, cy: 900, z: 1.4 }} noTable /></g>
    <rect width={1080} height={1920} fill="#000" opacity={.35} />
    <g transform={`translate(${470 + hx},${880 + hy}) rotate(-8)`}>
      <CloseArm a={[-640, 10]} w={[330, -6]} r={190} cuff={.36} sleeve={LOOKS.alik.top} skin={LOOKS.alik.skin} pose="watch_check" view="back" flip={-1} lt={lightOf({})} id="ga" band="#5a3a20">
        <g transform="rotate(90)">
          {/* v12: по фото пользователя — «Победа»: стальной корпус, кремовый циферблат, арабские цифры, малая секундная стрелка вместо «6» */}
          <defs><linearGradient id="pbCase" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#eef0f2" /><stop offset=".45" stopColor="#9aa0a6" /><stop offset="1" stopColor="#5d6268" /></linearGradient>
            <radialGradient id="pbDial" cx=".45" cy=".4" r=".7"><stop offset="0" stopColor="#f3e9cf" /><stop offset="1" stopColor="#d9c8a0" /></radialGradient></defs>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v], i) => <rect key={i} x={u * 62 - 9} y={v * 112 - 16} width={18} height={32} rx={6} fill="url(#pbCase)" />)}
          <circle r={122} fill="url(#pbCase)" /><rect x={118} y={-15} width={20} height={30} rx={5} fill="url(#pbCase)" />{[0, 1, 2, 3].map(i => <rect key={i} x={121 + i * 4} y={-15} width={1.5} height={30} fill="#55595e" />)}
          <circle r={106} fill="url(#pbDial)" /><circle r={99} fill="none" stroke="#3a2e22" strokeWidth={1.2} /><circle r={91} fill="none" stroke="#3a2e22" strokeWidth={1.2} />
          {Array.from({ length: 60 }, (_, i) => <rect key={i} x={-.7} y={-99} width={1.4} height={8} fill="#3a2e22" transform={`rotate(${i * 6})`} />)}
          {[1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].map(n => { const an = n * 30 / 57.3; return <text key={n} x={Math.sin(an) * 72} y={-Math.cos(an) * 72 + 9} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={26} fill="#2a2018">{n}</text>; })}
          <text y={-34} textAnchor="middle" fontFamily="Rub" fontWeight={600} fontSize={13} fill="#2a2018" letterSpacing={1}>ПОБЕДА</text>
          <g transform="translate(0,46)"><circle r={22} fill="#e6d8b5" stroke="#3a2e22" strokeWidth={1.2} />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-.6} y={-21} width={1.2} height={4} fill="#3a2e22" transform={`rotate(${i * 30})`} />)}
            <path d="M0,4 L0,-18" stroke="#1a1410" strokeWidth={1.8} transform={`rotate(${sec})`} /><circle r={2.5} fill="#1a1410" /></g>
          <path d="M0,8 L0,-60" stroke="#1a1410" strokeWidth={6} strokeLinecap="round" transform="rotate(-4)" /><path d="M0,10 L0,-86" stroke="#1a1410" strokeWidth={4} strokeLinecap="round" transform="rotate(118)" /><circle r={7} fill="#1a1410" />
          <ellipse cx={-34} cy={-52} rx={44} ry={16} fill="#fff" opacity={.2} transform="rotate(-30)" /></g></CloseArm>
      {/* другая рука заводит часы за головку */}
      <CloseArm a={[700, 520]} w={[lerp(440, 410, ease(t, 1.8, 2.1)), 110 + tw * .3]} r={110} cuff={.5} sleeve={LOOKS.alik.top} skin={LOOKS.alik.skin} pose="pinch" view="3q" flip={1} wrist={tw} lt={lightOf({})} id="gb" />
    </g>
  </Frame></AbsoluteFill>);
};

// ── 8. УТЮГ: Диас гладит, телефон вибрирует ──
export const IronShot: React.FC<ShotP> = ({ t, T }) => {
  const v: View = { cx: 1700, cy: 880, z: lerp(1.1, 1.2, t / 3.2) }; const ir = Math.sin(t * 3) * 50; const vib = t > .9 && t < 1.5;
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen ironUp={false} t={t} v={v} noTable noBoard front={<Layer v={v}><g transform="translate(1487,1247) scale(1.29)"><IronBoard t={t} ix={92 + ir / 1.29} phone={{ x: 350, lit: t > .9 ? 1 : 0, vib }} /></g></Layer>} mid={<Layer v={v}><Person who="dias" x={1760} y={810} s={.95} t={t} hx={-.1} lean={1.5 + ir * .05} tilt={ir * .05} look={t > 1 ? [.6, .9] : [-.2, .9]} expr={t > 1.6 ? 'smile' : 'focus'} seed={1}
      arms={[{ hand: [-150, 452], pose: 'open_palm', view: 'back' }, { hand: [-56 + ir * 1.05, 372], pose: 'fist', hint: [1, .6] }]} />
    </Layer>} />
  </Frame></AbsoluteFill>);
};

// ── 9. ЧАТ «Аружан»: старое «больше не позову» → «уже в такси» → признание стёрто → «Ок, выхожу» ──
export const ChatShot: React.FC<ShotP> = ({ t, T, clock }: any) => {
  const [hx, hy, hr] = handheld(t, 3, 'ch'); const z = lerp(1, 1.05, ease(t, 0, 6.6));
  const conf = 'Я весь день думал о тебе. Если честно, я давно хотел сказать…';
  return (<AbsoluteFill><Frame bg="#100c0a">
    <g style={{ filter: 'blur(16px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 1700, cy: 900, z: 1.3 }} /></g><rect width={1080} height={1920} fill="#000" opacity={.4} />
    <g transform={`translate(${77 + hx},${-20 + hy}) rotate(${hr}) scale(${1.25 * z})`}>
      <ChatScreen t={t} clock={t < 5.5 ? '19:59' : '20:00'} net={1} msgs={[
        { side: 'in', text: ['Если опять отменишь —', 'больше не позову 😤'], at: -1, time: 'позавчера', old: true },
        { side: 'in', text: ['Уже в такси 🚕'], at: .6, time: '19:59' },
        { side: 'in', text: ['Буду у кафе на Арбате', 'через полчаса'], at: 1.2, time: '19:59' },
        { side: 'out', text: ['Ок, выхожу через 5 минут 🙂'], at: 5.5, time: '20:00', st: 'sent', stAt: [[6.0, 'read']] },
      ]} typing={{ text: conf, a: 1.6, b: 3.1, del: [3.4, 4.2], text2: 'Ок, выхожу через 5 минут 🙂', a2: 4.4, b2: 5.3, clear: 5.5 }} />
    </g>
    {/* палец зависает над «отправить» */}
    {t > 6.0 && t < 6.5 && <circle cx={850} cy={1590} r={50} fill="#e6b08a" opacity={.0} />}
  </Frame>
    {t > 3.2 && t < 4.4 && <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', opacity: win(t, 3.2, 3.4) }}><span style={{ display: 'inline-block', padding: '12px 30px', borderRadius: 14, background: 'rgba(10,12,20,.85)', border: '2px solid #ffc65a', boxShadow: '0 0 20px #ffc65a55', fontFamily: 'Rub', fontWeight: 800, fontSize: 46, color: '#ffc65a' }}>…стирает</span></div>}
  </AbsoluteFill>);
};

// ── 10. ПРОЖОГ: дымок, пятно на воротнике, «Ну конечно…» ──
export const BurnShot: React.FC<ShotP> = ({ t, T }) => {
  // v11: тот же утюг и доска, что в глажке; Диас поднимает утюг — на рубашке чёрный силуэт подошвы; утюг ставит на пятку (так и стоит дальше)
  const v: View = { cx: 1760, cy: 900, z: lerp(1.55, 1.65, t / 3) }; const up = ease(t, .25, .75, io); const burn = ease(t, .3, .7);
  const IX = 95, hold = t < .95; const hp: [number, number] = hold ? [lerp(-64, -190, up), lerp(370, 365, up)] : [lerp(-190, -120, ease(t, .95, 1.3)), lerp(365, 400, ease(t, .95, 1.3))];
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen ironUp={false} t={t} v={v} noTable noBoard front={<Layer v={v}><g transform="translate(1487,1247) scale(1.29)"><IronBoard t={t} ix={IX} ironOn={1} up={up} burn={burn} />
      {t > .3 && <g opacity={ease(t, .3, .6)}><Wisps t={t} x={IX + 60} y={14} n={4} h={260} w={9} col="#7a7068" o={.8} speed={.45} seed={2} /></g>}</g></Layer>}
      mid={<Layer v={v}>
      <Person who="dias" x={1760} y={810} s={.95} t={t} hx={-.05} look={[-.3, .95]} expr={t > .5 ? 'shock' : 'focus'} talk={tk('dias', T)} seed={1}
        arms={[{ hand: hp, pose: hold ? 'fist' : 'point_down' }, { hand: [100, 440], pose: 'relaxed' }]} />
    </Layer>} />
  </Frame></AbsoluteFill>);
};

