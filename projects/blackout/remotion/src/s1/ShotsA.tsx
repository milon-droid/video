// с.1 v6, планы 1–10: хук → заставка → фасад → кухня → часы мамы → Алихан → дедушкины часы → утюг → чат → прожог
import React from 'react'; import { SKYW } from '../s2/flat/moon';
import { AbsoluteFill } from 'remotion';
import { clamp, ease, handheld, io, lerp, mix, out, shake, spr, win, noise } from '../anim';
import { Frame, tk, ShotP } from './common';
import { VO_AT, D as VD } from './timeline.mjs';
import { Person, Phone, PhoneGlow, LOOKS, lightOf, AruAvatar, RigDefs } from './rig';
import { Back } from './ShotsB';
import { CloseArm } from './arm';
import { Wisps } from './props';
import { Kitchen, Facade, CityView, Layer, View, Crows, IronBoard, IronItem, Hallway } from './sets';
import { ChatScreen, WatchFace, ARU_HIST, glass, Corners, Shine, WHO_COL } from './ui';
import { DoshMacro } from './cook';
import { Studio, Lower, TvFrame, Glitch } from './tv';
import { usePlates, PImg, Cam, Flock, FlockShadows, TreeShadow, Landmark, WaveCity, flick } from './plates';

// ── 1. ХУК: лицо в темноте, «Не доставлено» в очках, «5 минут», удар в дверь, перемотка ──
// v13 (ТЗ финальных правок): хук без закадра — экстренный выпуск «Оставайтесь дома…» → ТВ резко гаснет, звук обрывается →
// темнота и тишина → три удара в дверь → Бека шёпотом «Вы кого-нибудь ждёте?» → «БЛЭКАУТ» (заставка). Кто за дверью — не показываем.
export const HK = { off: 2.9, k: [3.4, 3.58, 3.76, 3.94, 4.12], /* v17: тишина 0,5 с после обрыва, потом стук */ beka: 4.4, door: [5.5, 6.15] as [number, number], creak: 5.6, light: 5.9, boom: 7.6 }; // v14: диктор в панике 3 с, затем обрыв
export const Hook: React.FC<ShotP> = ({ t, T }) => {
  const col = clamp((t - HK.off) / .32); const [hx, hy] = handheld(t, 3, 'hk');
  const hit = HK.k.reduce((m, k) => Math.max(m, t > k && t < k + .3 ? Math.exp(-(t - k) * 14) : 0), 0);
  if (t < HK.off + .4) return (<AbsoluteFill><Frame bg="#020306">
    {(() => { /* v18: «свет горит на заднем фоне, потом вместе с ТВ затухает» — лампа мигает и гаснет на обрыве эфира */
      const lamp = t < HK.off ? 1 : t < HK.off + .3 ? (Math.sin((t - HK.off) * 70) > 0 ? .7 : .15) * (1 - (t - HK.off) / .3) : 0;
      return <><g style={{ filter: 'blur(12px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 1500, cy: 850, z: 1.25 }} routerRed dark={lerp(.88, .08, lamp)} /></g><rect width={1080} height={1920} fill="#000" opacity={lerp(.55, .12, lamp)} />
        <rect width={1080} height={1920} fill="#ffd9a0" opacity={.08 * lamp} style={{ mixBlendMode: 'screen' } as any} /></>; })()}
    {/* v14: «паника в репортаже»: камера рывками наезжает, диктор дрожит, графика мигает, эфир сбоит, красные вспышки на комнату */}
    {(() => { const pz = .45 + .55 * clamp(t / HK.off), jx = noise('hkj', t, 13) * 12 * pz, jy = noise('hkk', t, 13) * 8 * pz; const red = Math.sin(t * 13) > .2 ? 1 : 0;
      const z = lerp(1.0, 1.2, ease(t, 0, HK.off)) + (t > 1.2 ? .04 : 0) + (t > 2.3 ? .05 : 0);
      return <><g transform={`translate(540,800) scale(${z}) translate(-540,-800)`}><TvFrame x={76 + hx + jx} y={430 + hy + jy} s={.86} collapse={col}>
        <Studio t={t} talk={tk('anchor', T)} expr={t < 1.2 ? 'worried' : 'shock'} sh={pz} /><Lower t={t} title="ЭКСТРЕННЫЙ ВЫПУСК" ticker="ОСТАВАЙТЕСЬ ДОМА · НЕ ВЫХОДИТЕ НА УЛИЦУ · ОСТАВАЙТЕСЬ ДОМА · " panic={1} />
        <rect width={1080} height={760} fill="#ff1020" opacity={.16 * red} /><Glitch t={t} k={pz} /></TvFrame></g>
        <rect width={1080} height={1920} fill="#ff1a2a" opacity={.1 * red * (1 - col)} /></>; })()}
  </Frame></AbsoluteFill>);
  // V7 (правка 0:04–0:07: «источник угрозы за кадром»): короткая вставка — наша дверь изнутри: свет под дверью, ручка дёргается, дверь со скрипом приоткрывается, из щели бьёт свет
  if (t >= HK.door[0] && t < HK.door[1]) { const dt = t - HK.door[0], D = HK.door[1] - HK.door[0];
    const handle = win(dt, 0, .12) * (1 - win(dt, .3, .45)); const gap = ease(t, HK.creak, HK.door[1] - .1, io) * 1.6; const z = lerp(1.04, 1.13, dt / D);
    const jx = noise('hdj', t, 14) * 6, jy = noise('hdk', t, 14) * 5;
    return (<AbsoluteFill><Frame bg="#000"><svg width={1080} height={1920}>
      <g transform={`translate(${jx},${jy}) translate(540,1000) scale(${z}) translate(-540,-1000)`}>
        <Hallway t={t} hits={[]} beam={0} handle={handle} under={.55 + .35 * gap + .1 * Math.sin(t * 40)} />
        {/* щель у ручки: тёплый клин света в тёмную прихожую, пыль в луче */}
        <path d={`M830,380 L${830 - gap * 46},392 L${830 - gap * 46},1668 L830,1680Z`} fill="#000" opacity={.85 * gap} />
        <rect x={826 - gap * 10} y={380} width={4 + gap * 16} height={1300} fill="#fff3d0" opacity={.95 * gap} />
        <path d={`M836,380 L${836 + gap * 240},${380 - gap * 120} L${836 + gap * 520},1920 L836,1680Z`} fill="#ffe9b0" opacity={.22 * gap} style={{ filter: 'blur(28px)' }} />
        <path d={`M830,1686 L${830 - gap * 600},1920 L${830 + gap * 400},1920Z`} fill="#ffe9b0" opacity={.3 * gap} style={{ filter: 'blur(18px)' }} />
        {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={850 + ((i * 53) % 9) * 22 * gap} cy={500 + ((i * 131) % 1100) - dt * 60} r={2 + (i % 3)} fill="#fff6e0" opacity={.6 * gap} />)}
      </g>
      <rect width={1080} height={1920} fill="#000" opacity={.25} />
    </svg></Frame></AbsoluteFill>); }
  // v17 (правка пользователя): камера стоит у двери и смотрит в квартиру. После стука трое поворачиваются к двери (к нам);
  // дверь за камерой приоткрывается — фонарь бьёт от зрителя: лица освещены спереди, длинные тени назад на стену. Наезд на Беку.
  const turn = ease(t, HK.k[0] + .05, HK.k[2] + .35, io);
  const slit = ease(t, HK.creak, HK.light + .1); const fl = t < HK.light ? 0 : t < HK.boom ? ease(t, HK.light, HK.light + .15) * (.9 + .1 * Math.max(0, noise('fl', t, 20))) : 0;
  const bt = t - HK.boom, boom = bt > 0 ? Math.exp(-bt * 7) : 0, dead = bt > .35 ? 1 : 0; const push = ease(t, HK.beka - .1, HK.beka + 1.3, io) * .8 + ease(t, HK.beka + 1.3, HK.boom, io) * .2; // v18: тревожный трясущийся наезд до крупного Беки
  const lit = fl * (1 - dead); const sk = boom * 26;
  const trem = push * (1 - dead); const v: View = { cx: lerp(1310, 1150, push) + noise('hkx', t, 9) * 26 * trem, cy: lerp(1000, 690, push) + noise('hky', t, 11) * 18 * trem, z: lerp(.54, 1.95, push) };
  const L = { dark: lerp(.86, .28, lit), dir: lit > .3 ? [.22, -.12] as [number, number] : undefined };
  const look = (side: number): [number, number] => [lerp(side, 0, turn), lerp(-.05, 0, turn)];
  const sh = (x: number, y: number, s: number) => <g opacity={.8 * lit}><ellipse cx={x} cy={y - 40} rx={120 * s} ry={140 * s} fill="#000" style={{ filter: 'blur(26px)' }} /><path d={`M${x - 260 * s},${y + 520 * s} Q${x},${y + 40 * s} ${x + 260 * s},${y + 520 * s}Z`} fill="#000" style={{ filter: 'blur(30px)' }} /></g>;
  return (<AbsoluteFill><Frame bg="#000">
    <g transform={`translate(${hit * Math.sin(t * 90) * 10 + Math.sin(t * 97) * sk},${hit * 6 + Math.cos(t * 83) * sk})`} opacity={1 - ease(bt, .2, .45)}>
      <Kitchen ironUp={false} t={t} v={v} dark={lerp(.92, .82, lit)} noTv mid={<>
        {/* длинные тени героев на задней стене — свет от камеры, тени выше и крупнее героев */}
        <Layer v={v}>{sh(660, 520, 1.25)}{sh(1150, 500, 1.3)}{sh(1990, 520, 1.25)}</Layer>
        <Trio t={t} T={T} v={v} L={L} alik={{ hx: lerp(.7, .1, turn), look: look(.6), expr: 'focus', arms: [{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }] }}
          beka={{ hx: lerp(-.6, .05, turn), look: look(-.7), expr: turn > .5 ? 'shock' : 'neutral', arms: [{ hand: [-30, 360], pose: 'phone_grip', item: 'phone', glow: '#6f8cc8', wrist: 20 }, { hand: [96, 545], pose: 'relaxed' }] }}
          dias={{ hx: lerp(-.7, -.1, turn), look: look(-.6), expr: turn > .5 ? 'worried' : 'neutral' }} /></>} />
      {/* свет фонаря из двери за камерой: тёплое пятно на героях, края комнаты в темноте, пыль в луче */}
      {lit > 0 && <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' } as any}>
        <defs><radialGradient id="hkPool" cx=".5" cy=".42" r=".55"><stop offset="0" stopColor="#ffe9c4" stopOpacity=".5" /><stop offset=".55" stopColor="#ffd9a0" stopOpacity=".14" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#hkPool)" opacity={lit} />
        {Array.from({ length: 16 }, (_, i) => { const u = ((t * .1 + i * .063) % 1); return <circle key={i} cx={540 + Math.sin(i * 2.3) * 380 + Math.sin(i + t) * 20} cy={1700 - u * 1300} r={2 + (i % 3)} fill="#fff6e0" opacity={.45 * lit * Math.sin(u * Math.PI)} />; })}</svg>}
      {/* щель двери: клин света входит слева снизу (дверь за спиной камеры) */}
      {slit > 0 && !dead && <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><path d={`M0,1920 L0,${1920 - slit * 900} L${slit * 520},1920Z`} fill="#ffe9c4" opacity={.14 * slit} style={{ filter: 'blur(30px)' }} /></svg>}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><defs><radialGradient id="hkVig" cx=".5" cy=".45" r=".75"><stop offset=".45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".85" /></radialGradient></defs><rect width={1080} height={1920} fill="url(#hkVig)" /></svg>
    </g>
    {/* удар тока: искры летят от двери (снизу, от камеры) в комнату */}
    {bt > 0 && bt < .6 && <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: 22 }, (_, i) => { const ang = -Math.PI * .85 + (i / 22) * Math.PI * .7, d = bt * (700 + (i % 5) * 160); const x = 540 + Math.cos(ang) * d, y = 1900 + Math.sin(ang) * d + bt * bt * 900;
      return <line key={i} x1={x} y1={y} x2={x - Math.cos(ang) * 40} y2={y - Math.sin(ang) * 40} stroke="#cfe8ff" strokeWidth={5} opacity={1 - bt / .6} />; })}</svg>}
    <AbsoluteFill style={{ background: '#dcecff', opacity: boom * .9 }} />
  </Frame></AbsoluteFill>);
};

// ── 2. ЗАСТАВКА: «БЛЭКАУТ» из окон, ровная линия тьмы идёт с запада на восток ──
// dead: доля мёртвых лампочек в буквах (S2+: в каждой серии больше), stopX: где фронт тьмы остановился, darkCity: город внизу уже тёмный
export const Title: React.FC<ShotP & { ser?: string; name?: string; dead?: number; stopX?: number; darkCity?: boolean }> = ({ t, ser = 'СЕРИЯ 1', name = 'ТЕНЬ НАД АЛМАТЫ', dead = 0, stopX = 1180, darkCity = false }) => {
  const sweep = stopX < 1180 ? ease(t, .5, 1.5, io) : ease(t, 1.55, 2.55, io); const wd = SKYW.on; const front = wd ? lerp(-900, stopX >= 1180 ? 2000 : -900 + (stopX + 80) * 2.3, sweep) : lerp(-80, stopX, sweep); /* горизонталь: город и провода шире кадра */
  const hsh = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return v - Math.floor(v); }; const sub = spr(t, .15, { damping: 13 }); const z = lerp(1.08, 1, ease(t, 0, 4));
  const flashL = (t > 1.6 && t < 2.6 && Math.sin(t * 37) > .7) ? 1 : 0;
  return (<AbsoluteFill style={{ background: '#05070e' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <pattern id="winP" width={26} height={30} patternUnits="userSpaceOnUse"><rect width={26} height={30} fill="#1a1206" /><rect x={5} y={6} width={15} height={18} fill="#ffc25a" /><rect x={5} y={6} width={15} height={8} fill="#ffe7b0" /></pattern>
        <pattern id="winOff" width={26} height={30} patternUnits="userSpaceOnUse"><rect width={26} height={30} fill="#0a0c14" /><rect x={5} y={6} width={15} height={18} fill="#141a2c" /></pattern>
        <clipPath id="litC"><rect x={front} y={0} width={wd ? 3200 : 1200} height={1920} /></clipPath><clipPath id="offC"><rect x={wd ? -1100 : -200} y={0} width={front + (wd ? 1100 : 200)} height={1920} /></clipPath>
        <linearGradient id="frontG" x1="0" x2="1"><stop offset="0" stopColor="#9fc8ff" stopOpacity="0" /><stop offset=".8" stopColor="#cfe2ff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity=".9" /></linearGradient>
      </defs>
      <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
        {/* v9: верх кадра не пустой — звёзды и ЛЭП через всё небо; огоньки на проводах гаснут вместе с фронтом */}
        {Array.from({ length: wd ? 220 : 90 }, (_, j) => <circle key={'s' + j} cx={wd ? (j * 151) % 2800 - 860 : (j * 151) % 1080} cy={(j * 97) % 640} r={1 + (j % 3) * .8} fill="#dfe8ff" opacity={.25 + .35 * Math.abs(Math.sin(t * 2 + j))} />)}
        {[[-60, 120], [540, 170], [1140, 120], ...(wd ? [[-660, 170], [1740, 170]] : [])].map(([x, y], j) => <g key={'p' + j} transform={`translate(${x},${y})`} stroke="#2a3350" strokeWidth={6} fill="none"><path d="M-40,300 L0,0 L40,300 M-28,200 L28,200 M-18,120 L18,120 M-60,40 L60,40 M-50,90 L50,90" /></g>)}
        {[40, 90].map((dy, j) => <g key={'w' + j}><path d={`M-100,${160 + dy} Q240,${260 + dy} 480,${210 + dy} M600,${210 + dy} Q840,${260 + dy} 1180,${160 + dy}`} stroke="#3a4466" strokeWidth={3} fill="none" />
          {Array.from({ length: 7 }, (_, q) => { const x = 60 + q * 160; const on = x > front; return <circle key={q} cx={x} cy={200 + dy + Math.sin(q) * 14} r={on ? 7 : 5} fill={on ? '#ffcf6a' : '#2a3044'} opacity={on ? .7 + .3 * Math.sin(t * 6 + q) : 1} />; })}</g>)}
        {sweep > 0 && sweep < 1 && Array.from({ length: 6 }, (_, q) => <circle key={'sp' + q} cx={front + (q - 3) * 6} cy={260 + ((t * 900 + q * 70) % 140)} r={3} fill="#fff" />)}
        <g clipPath="url(#litC)">{(wd ? [0, -1, 1] : [0]).map(q => <g key={q} transform={q ? `translate(${q < 0 ? 1 : 2159},0) scale(-1,1)` : undefined}><svg x={0} y={1080} width={1080} height={840} viewBox="0 0 1080 840"><CityView t={t} w={1080} h={840} moon={!q} dark={darkCity ? 1 : undefined} /></svg></g>)}</g>
        <g clipPath="url(#offC)">{(wd ? [0, -1, 1] : [0]).map(q => <g key={q} transform={q ? `translate(${q < 0 ? 1 : 2159},0) scale(-1,1)` : undefined}><svg x={0} y={1080} width={1080} height={840} viewBox="0 0 1080 840"><CityView t={t} w={1080} h={840} moon={!q} dark={1} /></svg></g>)}</g>
        {darkCity && <rect x={0} y={1080} width={1080} height={840} fill="#03040a" opacity={.72} />}
        <text x={540} y={860} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={210} letterSpacing={-6} fill="url(#winP)" clipPath="url(#litC)">БЛЭК</text>
        <text x={540} y={1060} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={210} letterSpacing={-6} fill="url(#winP)" clipPath="url(#litC)">АУТ</text>
        {dead > 0 && <><clipPath id="txtC"><text x={540} y={860} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={210} letterSpacing={-6}>БЛЭК</text><text x={540} y={1060} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={210} letterSpacing={-6}>АУТ</text></clipPath>
          <g clipPath="url(#litC)"><g clipPath="url(#txtC)">{Array.from({ length: 42 * 16 }, (_, k) => { const i = k % 42, j = Math.floor(k / 42); const h = hsh(i, j); if (h > dead) return null;
            const blink = h > dead * .8 && Math.sin(t * 23 + i * 3.1 + j) > .2; return <rect key={k} x={i * 26} y={690 + j * 30} width={26} height={30} fill={blink ? '#6b4a1a' : '#0d1018'} />; })}</g></g></>}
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
      <div style={{ fontFamily: 'Unb', fontWeight: 700, fontSize: 34, letterSpacing: 10, color: '#ff6b6b' }}>{ser}</div>
      <div style={{ marginTop: 10, fontFamily: 'Rub', fontWeight: 800, fontSize: 64, color: '#f4f1ea', letterSpacing: 2 }}>{name}</div></div>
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
  </svg>
    {/* V5: «дать знать, что история про студентов КБТУ» — геометка с «пином», выскакивает со звуком */}
    {(() => { const k = spr(t, .7, { damping: 12, stiffness: 180 }); const g = 1 - ease(t, 4.2, 4.6); if (t < .7 || g <= 0) return null;
      return <div style={{ position: 'absolute', left: 650, top: 149, transform: `translateY(-50%) scale(${k})`, transformOrigin: '20px 50%', opacity: g, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px 10px 14px', borderRadius: 14, background: 'rgba(12,22,58,.88)', border: '2px solid #ffc62e', boxShadow: '0 8px 24px rgba(0,0,0,.45)', whiteSpace: 'nowrap' }}>{/* V5: в одну линию с HUD «АЛМАТЫ», без повтора «Алматы» */}
        <svg width={30} height={38} viewBox="0 0 32 40"><path d="M16,1 C7,1 2,8 2,15 C2,25 16,39 16,39 C16,39 30,25 30,15 C30,8 25,1 16,1Z" fill="#ffc62e" /><circle cx={16} cy={15} r={6} fill="#0c163a" /></svg>
        <div><div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 34, color: '#ffc62e', letterSpacing: 1, lineHeight: 1 }}>АБАЯ 101</div>
          <div style={{ fontFamily: 'Int', fontWeight: 600, fontSize: 18, color: '#dfe6ff', marginTop: 5, clipPath: `inset(0 ${(1 - ease(t, 1.0, 1.6)) * 100}% 0 0)` }}>Съёмная квартира студентов КБТУ</div></div></div>; })()}
  </AbsoluteFill>);
};

// персонажи кухни: координаты мира
export const TF = 1.04; // v16b: глубина стола/стульев/сидящих (стол сдвинут вперёд)
const BEKA = { x: 1150, y: 760, s: 1 }, ALIK = { x: 560, y: 1040, s: 1 }, DIAS = { x: 1990, y: 760, s: 1 }; // v16b: Алихан снова за своим столом с монитором (сидит), рост у всех одинаковый
type K = { t: number; T: number; L?: any; beka?: any; alik?: any; dias?: any };
// v16: «Алихан готовится к рубежке — показать»: сидит за столом, ноутбук с учебным сайтом, пишет в тетради, смотрит в экран.
// study=false — реакция (смотрит на остальных), руки остаются на столе
// стулья у стола (v16: «поставь около стола стулья») — спинки за столом
// v16b: «стулья будто приклеены — должно быть три отдельных»: узкие, с промежутками, спинки за столом
// v16b: размеры в масштабе комнаты (1 м ≈ 640 старых ед., пол 1760): спинка до ≈ 90 см, сиденье ≈ 45 см — задвинуты под стол (столешница ≈ 75 см)
export const Chairs: React.FC<{ xs?: number[] }> = ({ xs = [790, 1150, 1510] }) => (<g>{xs.map((x, i) => <g key={i} transform={`translate(${x},1180)`}>
  <rect x={-86} y={0} width={16} height={580} rx={6} fill="#4a2e1c" /><rect x={70} y={0} width={16} height={580} rx={6} fill="#4a2e1c" />
  <rect x={-92} y={-6} width={184} height={34} rx={12} fill="#6e4a2e" /><rect x={-84} y={90} width={168} height={12} rx={5} fill="#5a3a24" />
  <rect x={-100} y={286} width={200} height={26} rx={9} fill="#7a5232" /><rect x={-100} y={286} width={200} height={7} rx={3} fill="#8e643e" />
  <rect x={-96} y={310} width={18} height={270} rx={6} fill="#5a3a24" /><rect x={78} y={310} width={18} height={270} rx={6} fill="#5a3a24" /><rect x={-88} y={470} width={176} height={10} rx={4} fill="#4a2e1c" /></g>)}</g>);
// v16b: ноутбука нет («че богатые что ли»): Алихан приносит к столу записку-шпаргалку — на неё проливается доширак
export const AlikNote: React.FC<{ v: View; wet?: number; on?: number }> = ({ v, wet = 0, on = 1 }) => on <= 0 ? null : (<Layer v={v} f={TF}>
  <g transform={`translate(${1190 - (1 - on) * 60},${850 - (1 - on) * 120}) scale(1)`} opacity={clamp(on * 3)}>
    <path d="M-200,402 L-70,398 L-56,434 L-212,438Z" fill="#f6f3ea" stroke="#d8d0c0" strokeWidth={1.5} />
    {[0, 1, 2, 3].map(i => <path key={i} d={`M${-196 + i * 1.5},${408 + i * 7} l${[86, 70, 92, 50][i]},-1`} stroke="#1d3fa8" strokeWidth={2.2 + wet * 3} opacity={1 - wet * .5} />)}
    {wet > 0 && <><path d="M-190,404 L-80,400 L-66,432 L-204,436Z" fill="#e0a848" opacity={.55 * wet} /><ellipse cx={-130} cy={436} rx={100 * wet} ry={9 * wet} fill="#e0a848" opacity={.6} /></>}
  </g></Layer>);
// ноутбук и тетрадь Алихана на столе — рисуются поверх столешницы (Kitchen front); wet — тетрадь залита бульоном
export const AlikDesk: React.FC<{ t: number; v: View; L?: any; wet?: number; x?: number; y?: number; s?: number }> = ({ t, v, L = {}, wet = 0, x = ALIK.x, y = ALIK.y, s = ALIK.s }) => { const line = (t * .9) % 1; const scr = (L.dark ?? 0) < .5 ? 1 : .4;
  return (<Layer v={v}>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* тетрадь в клетку: строчки дописываются */}
      <path d="M-210,404 L-60,404 L-50,432 L-224,432Z" fill="#f6f3ea" /><path d="M-137,404 L-137,432" stroke="#c9b8a0" strokeWidth={3} />
      {wet > 0 && <><path d="M-200,406 L-70,406 L-62,430 L-214,430Z" fill="#e0a848" opacity={.55 * wet} /><ellipse cx={-120} cy={430} rx={110 * wet} ry={10 * wet} fill="#e0a848" opacity={.6} /></>}
      {[0, 1, 2].map(i => <path key={i} d={`M${-206 + i * 2},${410 + i * 7} l${i < 2 ? 60 : 60 * line},0`} stroke="#1d3fa8" strokeWidth={2.5 + wet * 3} opacity={1 - wet * .5} />)}
      {/* ноутбук: крышка спиной к камере, светится лого; свет экрана — на лицо */}
      <path d="M-6,408 L176,408 L168,272 L2,272Z" fill="#a9afb9" /><path d="M-6,408 L176,408 L172,398 L-2,398Z" fill="#7d838e" /><circle cx={86} cy={334} r={12} fill="#fff" opacity={.75 * scr} />
      <ellipse cx={30} cy={10} rx={120} ry={110} fill="#bfe0ff" opacity={.16 * scr} style={{ mixBlendMode: 'screen' } as any} />
    </g>
  </Layer>); };
export const StudyAlik: React.FC<{ t: number; T: number; L?: any; study?: boolean; expr?: any; look?: [number, number]; hx?: number; x?: number; y?: number; s?: number; arms?: any; rimId?: string }> = ({ t, T, L = {}, study: st0, expr, look, hx, arms, rimId, x = ALIK.x, y = ALIK.y, s = ALIK.s }) => {
  const study = st0 ?? !look; const wr = study ? Math.sin(t * 9) * 5 : 0, line = study ? (t * .9) % 1 : 0; const scr = (L.dark ?? 0) < .5 ? 1 : .4;
  return (<g>
    <Person who="alik" x={x} y={y} s={s} pose="sit" t={t} hx={hx ?? (study ? .3 : -.2)} expr={expr ?? 'focus'} talk={tk('alik', T)} seed={2} L={L} look={look ?? (study ? [.5, .8] : [-.4, -.1])}
      rimId={rimId} arms={arms || [{ hand: [-120 + wr, 418], pose: 'fist', view: 'back', item: <g transform="rotate(-30)"><rect x={-3} y={-46} width={7} height={60} rx={3} fill="#1d3fa8" /><path d="M-3,14 L4,14 L0.5,24Z" fill="#222" /></g> }, { hand: [70, 404], pose: 'relaxed', view: 'back', curlAdd: 18 }]} />
  </g>); };
// v16b: проверка «ноги ниже пола» (пользователь: Бека за столом, а ноги перед столом): стопы героя должны стоять на полу (старые коорд. 1760)
const floorCheck = (who: string, o: any, d: { y: number; s: number }) => { if (!o || typeof o !== 'object') return; const y = o.y ?? d.y, s = o.s ?? d.s, p = o.pose || 'stand';
  const foot = y + (p === 'stand' ? 1000 : p === 'sit' ? 850 : 880) * s; if (Math.abs(foot - 1760) > 40 && !o.noFloor) throw new Error(`floorCheck: ${who} стопы на ${foot.toFixed(0)}, пол 1760 (поза ${p}) — герой провалится/повиснет`); };
export const Trio: React.FC<K & { v: View }> = ({ t, T, v, L = {}, beka = {}, alik = {}, dias = {} }) => { floorCheck('beka', beka, BEKA); floorCheck('dias', dias, DIAS); const dsit = !!dias && (dias as any).pose === 'sit'; const adesk = !!alik && typeof alik === 'object' && (Object.keys(alik).length === 0 || (alik as any).desk); /* v16c: за компом только в начале, дальше стоит со всеми */ return (<><Layer v={v}>
  {alik !== false && adesk && <g>
  {/* v16b: «сделай его сидящим» + «за компом спиной»: Алихан на стуле спиной к нам, лицом к монитору, печатает */}
    <Back who="alik" x={ALIK.x - 70} y={ALIK.y - 80 - ((alik as any).shrug || 0)} s={.82} t={t} turn={(alik as any).turn ?? (-.6 + Math.sin(t * .45) * .05)} col rim="#ffd9a0" arms={false} sit dark={(L as any).dark ?? 0} />{/* v17: «Алихан дёргается» — без дрожи */}
    <g transform={`translate(${ALIK.x - 70},${ALIK.y - 80}) scale(.82)`}>{/* V7g: «будто там нет места где сидеть» — стул со спины: спинка на двух стойках, под ней видно сиденье (шире спинки, с толщиной), ножки до пола */}
      {/* V7g-2: «будто не сидит» — сиденье на уровне таза (закрывает низ рубашки и бёдра), спинка на сиденье, голени ≈ высоте стула */}<rect x={-150} y={360} width={300} height={170} rx={18} fill="#6e4a2e" /><rect x={-150} y={360} width={300} height={20} rx={10} fill="#8a5e3a" /><rect x={-140} y={520} width={24} height={70} fill="#5e3e27" /><rect x={116} y={520} width={24} height={70} fill="#5e3e27" /><path d="M-196,610 L196,610 L178,584 L-178,584Z" fill="#9a6a42" /><rect x={-196} y={608} width={392} height={40} rx={8} fill="#7a5232" /><rect x={-196} y={642} width={392} height={10} rx={4} fill="#4e321e" /><rect x={-196} y={652} width={392} height={26} fill="#000" opacity={.25} /><rect x={-182} y={650} width={26} height={270} fill="#5a3a24" /><rect x={156} y={650} width={26} height={270} fill="#5a3a24" /><ellipse cx={0} cy={922} rx={220} ry={16} fill="#000" opacity={.35} /></g></g>}
  {dias !== false && !dsit && <Person who="dias" {...DIAS} t={t} hx={-.2} expr="neutral" talk={tk('dias', T)} seed={1} L={L} arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 400], pose: 'phone_grip', item: 'phone', itemOn: .3, wrist: -30 }]} {...dias} />}

</Layer><Layer v={v} f={TF}>
  <Chairs />
  {dias !== false && dsit && <Person who="dias" {...DIAS} t={t} hx={-.2} expr="neutral" talk={tk('dias', T)} seed={1} L={L} arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 400], pose: 'phone_grip', item: 'phone', itemOn: .3, wrist: -30 }]} {...dias} />} {/* v16b: сидящий Диас — на глубине стола, а не за ним */}
  {alik && typeof alik === 'object' && alik.face && !alik.come && <Person who="alik" {...ALIK} pose="sit" t={t} hx={-.65} expr="focus" talk={tk('alik', T)} seed={2} L={L} {...alik} />}
  {alik && typeof alik === 'object' && !adesk && !alik.come && !alik.face && <Person who="alik" x={660} y={760} s={1} t={t} hx={.25} expr="neutral" talk={tk('alik', T)} seed={2} L={L} {...alik} />}
  {alik && alik.come && <Person who="alik" t={t} seed={2} L={L} talk={tk('alik', T)} {...alik} />}
  {beka !== false && <Person who="beka" {...BEKA} t={t} expr="smile" talk={tk('beka', T)} seed={3} L={L} {...beka} />}
</Layer></>); };
const Tag: React.FC<{ t: number; at: number; x: number; y: number; name: string; note: string; col: string }> = ({ t, at, x, y, name, note, col }) => { const k = spr(t, at, { damping: 14 }); if (t < at) return null;
  return (<div style={{ position: 'absolute', left: x, top: y, transform: `scale(${k})`, transformOrigin: '0 50%' }}>
    <div style={{ display: 'inline-block', padding: '8px 18px', background: 'rgba(6,8,14,.78)', borderLeft: `6px solid ${col}`, borderRadius: 6 }}>
      <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 30, color: col, letterSpacing: 2 }}>{name}</div>
      <div style={{ fontFamily: 'Rub', fontWeight: 600, fontSize: 24, color: '#e8e4dc' }}>{note}</div></div></div>); };

const Chip: React.FC<{ t: number; a: number; b: number; name: string; note: string; col: string }> = ({ t, a, b, name, note, col }) => { if (t < a || t > b + .3) return null;
  const k = spr(t, a, { damping: 14, stiffness: 200 }); const gone = out(win(t, b, b + .25));
  return (<div style={{ position: 'absolute', left: 48, top: 300, transform: `translateX(${(1 - k) * -120 + gone * -140}px)`, opacity: clamp(k * 1.6) * (1 - gone) }}>
    <div style={{ display: 'inline-block', padding: '10px 20px 12px', background: 'rgba(6,8,14,.8)', borderLeft: `8px solid ${col}`, borderRadius: 8 }}>
      <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 38, color: col, letterSpacing: 2, lineHeight: 1.1 }}>{name}</div>
      <div style={{ fontFamily: 'Rub', fontWeight: 700, fontSize: 28, color: '#f1ece2', whiteSpace: 'nowrap' }}>{note}</div></div></div>); };

// v15: «бирки — на крупных планах, красивее и ассоциативнее»: у каждого своя вещь-бирка
const pop = (t: number, a: number, b: number) => { const k = spr(t, a, { damping: 12, stiffness: 170 }), g = out(win(t, b, b + .3)); return { k, g, on: t >= a && t <= b + .3 }; };
// Алихан — листок в клетку из конспекта к рубежке: имя маркером, формула вместо характера
const AlikTag: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const { k, g, on } = pop(t, a, b); if (!on) return null; const w = ease(t, a + .3, a + 1.0);
  return (<div style={{ position: 'absolute', left: 60, top: 270, transform: `translateY(${(1 - k) * -80 + g * -60}px) rotate(${lerp(-12, -4, k)}deg)`, opacity: clamp(k * 1.5) * (1 - g) }}>
    <div style={{ width: 430, padding: '20px 26px 22px', background: '#f6f3ea', backgroundImage: 'linear-gradient(#c9d8ee 1px, transparent 1px), linear-gradient(90deg, #c9d8ee 1px, transparent 1px)', backgroundSize: '26px 26px', boxShadow: '0 14px 30px rgba(0,0,0,.55)', borderLeft: '4px solid #e57373' }}>
      <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 46, color: '#1d3fa8', letterSpacing: 1 }}>АЛИХАН</div>
      <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 34, color: '#1a1a22', marginTop: 6, whiteSpace: 'nowrap', clipPath: `inset(0 ${(1 - w) * 100}% 0 0)` }}>логика &gt; паника</div>
      <svg width={380} height={16} style={{ display: 'block', marginTop: 4 }}><path d={`M4,10 Q120,2 ${4 + 370 * w},9`} stroke="#e53935" strokeWidth={5} fill="none" strokeLinecap="round" /></svg>
      <div style={{ fontFamily: 'Rub', fontWeight: 600, fontSize: 24, color: '#555', marginTop: 6 }}>знает ответ раньше препода</div>{/* V5: «текст повторяет его слова — лучше охарактеризуй» */}</div></div>); };
// Бека — чек из «ресторана У Беки»: шутки бесплатно, перезвонить маме — «потом»
const BekaTag: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const { k, g, on } = pop(t, a, b); if (!on) return null; const pr = ease(t, a, a + .7);
  const row = (l: string, r: string, c = '#222') => <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JBM', fontWeight: 700, fontSize: 26, color: c, marginTop: 6 }}><span>{l}</span><span>{r}</span></div>;
  return (<div style={{ position: 'absolute', left: 600, top: 230, transform: `translateY(${g * -60}px) rotate(5deg)`, opacity: (1 - g), clipPath: `inset(0 0 ${(1 - pr) * 100}% 0)` }}>
    <div style={{ width: 390, padding: '22px 24px 30px', background: '#fbfaf5', boxShadow: '0 14px 30px rgba(0,0,0,.55)', clipPath: 'polygon(0 0,100% 0,100% 96%,95% 100%,90% 96%,85% 100%,80% 96%,75% 100%,70% 96%,65% 100%,60% 96%,55% 100%,50% 96%,45% 100%,40% 96%,35% 100%,30% 96%,25% 100%,20% 96%,15% 100%,10% 96%,5% 100%,0 96%)' }}>
      <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 22, color: '#666', textAlign: 'center', letterSpacing: 2 }}>РЕСТОРАН «У БЕКИ»</div>
      <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 48, color: '#1a1a1a', textAlign: 'center', marginTop: 4 }}>БЕКА</div>
      <div style={{ borderTop: '3px dashed #999', margin: '10px 0 4px' }} />
      {row('шутки', '∞')}{row('смелость', '3/10')}{row('перезвонить маме', 'ПОТОМ', '#d32f2f')}
      <div style={{ borderTop: '3px dashed #999', margin: '10px 0 0' }} /></div></div>); };
// Диас — его же пузырь «ок» в мессенджере; под ним стёртое настоящее
const DiasTag: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const { k, g, on } = pop(t, a, b); if (!on) return null; const er = ease(t, a + .6, a + 1.3);
  /* V7c: «жёлтая надпись на жёлтом фоне, не бросается; вычеркнутый и белый текст тоже» — тёмная карточка под всей биркой; «фон как у тебя в приложении» — обои переписки chWall (ui.tsx) */
  return (<div style={{ position: 'absolute', left: 50, top: 270, padding: '18px 30px 22px', borderRadius: 26, background: `#0f1218 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Crect width='120' height='120' fill='%230f1218'/%3E%3Cg fill='none' stroke='%23232a36' stroke-width='3'%3E%3Ccircle cx='20' cy='24' r='7'/%3E%3Cpath d='M70,20 l14,0 l-7,12Z'/%3E%3Cpath d='M30,80 q10,-12 20,0 t20,0'/%3E%3Crect x='86' y='76' width='16' height='16' rx='4'/%3E%3C/g%3E%3C/svg%3E") 0 0 / 110px 110px`, border: '2px solid rgba(255,210,122,.55)', boxShadow: '0 16px 36px rgba(0,0,0,.6)', transform: `scale(${.6 + .4 * k}) translateY(${g * -60}px)`, transformOrigin: '0 0', opacity: clamp(k * 1.5) * (1 - g) }}>
    <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 64, color: '#ffd27a', textShadow: '0 3px 10px #000', letterSpacing: 2 }}>ДИАС</div>
    <div style={{ display: 'inline-block', marginTop: 10, padding: '16px 34px', borderRadius: '36px 36px 10px 36px', background: '#2f7cf6', fontFamily: 'Int', fontWeight: 700, fontSize: 60, color: '#fff', boxShadow: '0 10px 24px rgba(0,0,0,.5)' }}>ок <span style={{ fontSize: 22, opacity: .85 }}>✓✓</span></div>
    <div style={{ marginTop: 12, fontFamily: 'Rub', fontWeight: 700, fontSize: 36, color: '#fff', whiteSpace: 'nowrap' }}>
      <span style={{ textDecoration: er > 0 ? 'line-through' : 'none', textDecorationColor: '#ff5a4f', textDecorationThickness: 5, color: '#ff9e94', opacity: 1 - er * .25 }}>я по тебе скучаю</span> <span style={{ color: '#fff' }}>→ пишет «ок»</span></div></div>); };
// ── 4. КУХНЯ: Бека разливает кипяток, как бармен; бирки героев ──
const IRX = 0, IRK = .6, DHX = -90, DLX = 130;
export const KitchenShot: React.FC<ShotP> = (p) => <KitchenView {...p} zs={1} />;
// v18: доширак — наезд из общего плана в стакан Беки → крупный детальный стакан → (KitchenShot) отъезд обратно
export const DoshShot: React.FC<ShotP> = ({ t, T, dur }) => { // v18d: «зум-аут быстрее и без обрыва — от дошика сразу к общему»: одна камера, крупный рисунок стакана тает в стакане на кухне
  const u = ease(t, .25, 1.45, io); const Z = Math.exp(lerp(Math.log(11), 0, u)); /* 9 → 1: масштаб «кухни» */
  /* V4: «зазумь то, что у нас» — без отдельного рисунка: камера отъезжает от того же стакана на кухне */
  return (<AbsoluteFill><KitchenView t={t - dur} T={T} dur={dur} zs={Z} /></AbsoluteFill>);
};
const KitchenView: React.FC<ShotP & { zs: number }> = ({ t, T, zs }) => {
  const z = lerp(.56, .6, ease(t, 0, 5.2, io)); const cx = lerp(1130, 1100, ease(t, 0, 5)); const v: View = { cx, cy: 1000, z, dx: lerp(-130, -110, ease(t, 0, 5.2, io)), dy: lerp(-60, 30, ease(t, 0, 5.2, io)) };
  const pour = (t % 1.7) / 1.7; const kx = lerp(-90, 120, Math.floor(t / 1.7) % 3 / 2);
  /* V7 (правка 0:23–0:28 «оживить слушающих»): на «Шутит, даже когда не смешно» Диас отрывается от утюга, смотрит на Беку и с усмешкой качает головой;
     на «Готовит — только по телевизору» Алихан оборачивается от ноутбука к Беке и пожимает плечами; Бека довольно покачивает головой */
  const dg = 0, ag = win(t, 2.0, 2.35) * (1 - win(t, 3.6, 3.95)), bt = win(t, 2.2, 2.5) * (1 - win(t, 3.4, 3.7));
  const ir = Math.sin(t * 2.6) * 70 * (1 - .75 * dg); /* v17: Диас гладит правой рукой, левая придерживает рубашку; Бека мешает лапшу вилкой */
  const zk = (zs - 1) / 1.8; /* линейно по zs: точка стакана остаётся в центре */ /* v18: наезд/отъезд центрирован на стакане Беки */
  return (<AbsoluteFill style={{ transform: `translate(${lerp(417, 540, Math.min(1, zk)) - zs * 417}px,${lerp(1045, 960, Math.min(1, zk)) - zs * 1045}px) scale(${zs})`, transformOrigin: '0 0' }}><Frame bg="#1a1210">
    <Kitchen ironUp={false} t={t} v={v} mt={t} ironX={IRX + ir * IRK} mid={<Trio t={t} T={T} v={v}
      beka={{ expr: 'grin', look: [-.2, .7], tilt: 5 * bt * Math.sin(t * 3), arms: [{ hand: [-70, 500], pose: 'cup_grip', view: 'back' }, { hand: [70, 440], pose: 'relaxed', view: 'back' }] }}
      alik={{ desk: true, turn: lerp(-.6, .8, ag), shrug: 22 * Math.max(0, Math.sin((t - 2.55) * 7)) * win(t, 2.5, 2.6) * (1 - win(t, 3.0, 3.1)) }}
      dias={{ hx: -.35, look: [-.6, .8], expr: 'focus', /* V7b: «Диас в начале не реагирует на шутку Беки» — гладит, не поднимая глаз */ arms: [{ hand: [DHX + ir, 440], pose: 'fist', hint: [-1, .6] }, { hand: [DLX, 470], pose: 'open_palm', view: 'back' }] }} />}
      front={<><Layer v={v} f={1.06}>{Array.from({ length: 3 }, (_, i) => <g key={i}>{Array.from({ length: 3 }, (_, j) => { const p = (t * .6 + j / 3 + i * .2) % 1; return <ellipse key={j} cx={820 + i * 260 + Math.sin(p * 8 + i) * 20} cy={1400 - p * 300} rx={30 + p * 30} ry={20 + p * 20} fill="#fff" opacity={.22 * (1 - p)} />; })}</g>)}
        </Layer></>} />
  </Frame>
  </AbsoluteFill>);
};

const PA: [number, number] = [430, 664], PW: [number, number] = [195, 364]; /* точка нажатия на экран часов */
// ── 5. ЧАСЫ БЕКИ: «Мама» → сбросил → «Перезвоню» ──
export const WatchShot: React.FC<ShotP> = ({ t, T }) => {
  const mode = t < 1.15 ? 'call' : t < 2.4 ? 'missed' : 'missed'; const sw = ease(t, .95, 1.2);
  const [hx, hy] = handheld(t, 4, 'w');
  return (<AbsoluteFill><Frame bg="#140e0c">
    <g style={{ filter: 'blur(14px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 1150, cy: 1100, z: 1.4 }} /></g>
    <rect width={1080} height={1920} fill="#000" opacity={.35} />
    <g transform={`translate(${470 + hx},${880 + hy}) scale(1.7) rotate(-8)`}>
      {/* v9: крупный план тем же ригом — рукав Беки, манжета, ремешок огибает запястье, кисть продолжается после часов */}
      <CloseArm a={[-640, 10]} w={[330, -6]} r={190} cuff={.36} sleeve={LOOKS.beka.top} skin={LOOKS.beka.skin} pose="watch_check" view="back" flip={-1} lt={lightOf({})} id="wa">
        <g transform="rotate(90) scale(.6)"><WatchFace t={t} mode={mode as any} vib={t < 1} wrist={232} /></g></CloseArm>
      {/* V5: «пальцем нажал на часы — видно, что сбросил, потом руки убери»: рука входит снизу справа, палец жмёт на экран, рука уходит из кадра */}
      {(() => { const k = ease(t, .5, .92, io) * (1 - ease(t, 1.3, 1.7, io)); if (k <= 0) return null; const pr = win(t, .95, 1.05) * (1 - win(t, 1.12, 1.22)) * 14;
        const A: [number, number] = [lerp(980, PA[0], k), lerp(980, PA[1], k)], W: [number, number] = [lerp(780, PW[0], k) - pr * .54, lerp(780, PW[1], k) - pr * .84];
        return <CloseArm a={A} w={W} r={120} cuff={.5} sleeve={LOOKS.beka.top} skin={LOOKS.beka.skin} pose="phone_tap" view="back" flip={1} lt={lightOf({})} id="wb" />; })()}
    </g>
    {t > 1.2 && <g opacity={win(t, 1.2, 1.4)}><circle cx={630} cy={860} r={230} fill="none" stroke="#ff6b6b" strokeWidth={4} opacity={.0} /></g>}
  </Frame><BekaTag t={t} a={1.9} b={4.0} /></AbsoluteFill>);
};

// ── 6. АЛИХАН (v16: «не рассказывай — покажи»): экран ноутбука — учебный портал, рубежка завтра в 9:00 → тетрадь, пишет формулу ──
const NOTE = 'lim sin x / x = 1';
export const AlikShot: React.FC<ShotP> = ({ t, T }) => {
  const sw = 2.6; const scroll = ease(t, .3, 2.2, io) * 120; const [hx, hy] = handheld(t, 2, 'al'); const n = Math.floor(clamp((t - sw - .1) / 1.3) * NOTE.length); // v16b: «сначала просто спиной» — монитор + Алихан со спины, потом крупно лицо («думает»)
  if (t < sw) return (<AbsoluteFill style={{ background: '#0c0e14' }}>{/* v16c: «дизайн плохой, тексты лезут друг в друга» — одна вкладка, без прокрутки под шапку, курсор на полях */}
    <div style={{ position: 'absolute', left: 90 + hx, top: 300 + hy, width: 900, height: 880, transform: `scale(${lerp(1, 1.05, t / sw)}) rotate(-1.5deg)`, background: '#f4f6fa', borderRadius: 18, overflow: 'hidden', boxShadow: '0 0 160px rgba(140,190,255,.35)', border: '14px solid #1c1f27' }}>
      <div style={{ height: 64, background: '#e3e7ee', display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', fontFamily: 'Int', fontSize: 24, color: '#333', fontWeight: 600 }}>
        {['#ff5f57', '#febc2e', '#28c840'].map(c => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
        <div style={{ marginLeft: 16, padding: '8px 18px', borderRadius: 10, background: '#fff' }}>Moodle · Высшая математика</div></div>
      <div style={{ padding: '44px 60px', fontFamily: 'Int' }}>
        <div style={{ fontSize: 26, color: '#1d3fa8', fontWeight: 700, letterSpacing: 1 }}>1 КУРС · ВЫСШАЯ МАТЕМАТИКА</div>
        <div style={{ fontSize: 60, fontWeight: 800, color: '#111', marginTop: 14, lineHeight: 1.05 }}>Рубежный контроль №1</div>
        <div style={{ display: 'inline-block', marginTop: 22, padding: '12px 22px', background: '#ffe2e0', color: '#c62828', fontSize: 34, fontWeight: 800, borderRadius: 10 }}>завтра 09:00 · осталось 13 ч</div>
        <div style={{ marginTop: 34 }}>{['Замечательные пределы', 'Производная сложной функции', 'Интеграл по частям', 'Ряды Тейлора'].map((x, i) => { const done = i === 0 || (i === 1 && t > 1.4);
          return <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 34, color: done ? '#888' : '#222', padding: '14px 0', borderBottom: '2px solid #e2e6ee' }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, border: '3px solid ' + (done ? '#2e9b5a' : '#9aa3b2'), background: done ? '#2e9b5a' : 'transparent', color: '#fff', fontSize: 26, lineHeight: '30px', textAlign: 'center', flexShrink: 0 }}>{done ? '✓' : ''}</div>
            <span style={{ textDecoration: done ? 'line-through' : 'none' }}>{x}</span></div>; })}</div>
        <div style={{ fontFamily: 'JBM', fontSize: 38, color: '#1d3fa8', marginTop: 34 }}>lim<sub style={{ fontSize: 22 }}>x→0</sub> sin x / x = 1</div></div></div>
    {/* v17: «курсор не очень» — системная стрелка с обводкой и тенью; ведёт к пункту и кликает (галочка ставится в 1,4 с) */}
    <svg width={60} height={70} viewBox="0 0 30 35" style={{ position: 'absolute', left: lerp(880, 165, ease(t, .4, 1.3, io)) + hx, top: lerp(1040, 762, ease(t, .4, 1.3, io)) + hy, transform: `scale(${t > 1.3 && t < 1.45 ? .85 : 1})`, filter: 'drop-shadow(2px 3px 2px rgba(0,0,0,.45))' }}>
      <path d="M2,2 L2,26 L8,20.5 L12.5,30 L16.5,28.2 L12,18.8 L20,18.8Z" fill="#fff" stroke="#111" strokeWidth={1.8} strokeLinejoin="round" /></svg>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><RigDefs id="rimCold" rim="#cfe4ff" />
      <ellipse cx={540} cy={1000} rx={700} ry={600} fill="#bfe0ff" opacity={.12} /><Back who="alik" x={560 + hx * 1.5} y={1480} s={1.75} t={t} turn={Math.sin(t * .9) * .25} /></svg>
  </AbsoluteFill>);
  if (T >= VO_AT('n4') + VD.n4 * .55) return <PlanShot t={t} T={T} dur={0} />; /* V7: «У него всегда есть план — другой кадр, как он учится» */
  const lt = t - sw;
  return (<AbsoluteFill><Frame bg="#0c0e14">
    <g style={{ filter: 'blur(14px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 700, cy: 820, z: 1.4 }} /></g><rect width={1080} height={1920} fill="#000" opacity={.35} />
    <Person who="alik" x={540 + hx} y={820 + hy} s={1.85} t={t} hx={.35 + Math.sin(lt * 1.3) * .15} tilt={Math.sin(lt * .9) * 4} expr="focus" talk={tk('alik', T)} seed={2} look={lt < 1.2 ? [.6, .2] : lt < 2.2 ? [-.3, -.2] : [.2, -.5]} L={{ dark: .25, tv: .6 }} rimId="rimCold"
      arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }]} />
  </Frame><AlikTag t={t} a={sw + .3} b={sw + 2.8} /></AbsoluteFill>);
};

// ── 7. ДЕДУШКИНЫ ЧАСЫ: заводит, подносит к уху ──
export const GrandpaShot: React.FC<ShotP & { stopAt?: number; resumeAt?: number; hm?: [number, number] }> = ({ t, T, stopAt, resumeAt, hm = [-4, 118] /* с.2: стрелки часов (часовая, минутная) в градусах */ }) => {
  // v12: «руки пропали, когда часы рассматривал» — крупный план как у часов Беки (CloseArm): рука поперёк кадра, часы на ремешке, другая рука заводит
  if (t < 1.8) return (<AbsoluteFill><Frame bg="#1a1210">
    <g style={{ filter: 'blur(6px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 900, cy: 800, z: 1.1 }} noTable /></g>
    <rect width={1080} height={1920} fill="#1a0c06" opacity={.3} />
    <Person who="alik" x={600} y={760} s={1.6} t={t} hx={-.15} expr={tk('alik', T) ? 'focus' : 'neutral'} talk={tk('alik', T)} seed={2} look={[-.4, .5]}
      arms={[{ hand: [50, 270], pose: 'watch_check', view: 'back' }, { hand: [96, 545], pose: 'relaxed' }]} />{/* v16c: «рука нормально, как ранее, и видны часы» */}
  </Frame></AbsoluteFill>);
  const [hx, hy] = handheld(t, 4, 'gp'); const tw = stopAt == null && t > 2.1 && t < 3.6 ? Math.sin(t * 14) * 8 : 0; /* v17: stopAt — часы встают: секундная дёргается и замирает */
  const sec = stopAt == null ? Math.floor(t * 2) * 6 : Math.floor(Math.min(t, stopAt) * 2) * 6 + (resumeAt != null && t >= resumeAt ? (Math.floor((t - resumeAt) * 2) + 1) * 6 : t > stopAt && t < stopAt + .5 ? Math.sin((t - stopAt) * 40) * 3 * (1 - (t - stopAt) / .5) : 0); /* V7c: resumeAt — «Встанут, но не сейчас» — снова тикают */
  return (<AbsoluteFill><Frame bg="#140e0c">
    <g style={{ filter: 'blur(14px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 900, cy: 900, z: 1.4 }} noTable /></g>
    <rect width={1080} height={1920} fill="#000" opacity={.35} />
    <g transform={`translate(${470 + hx},${880 + hy}) scale(1.7) rotate(-8)`}>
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
          <path d="M0,8 L0,-60" stroke="#1a1410" strokeWidth={6} strokeLinecap="round" transform={`rotate(${hm[0]})`} /><path d="M0,10 L0,-86" stroke="#1a1410" strokeWidth={4} strokeLinecap="round" transform={`rotate(${hm[1]})`} /><circle r={7} fill="#1a1410" />
          <ellipse cx={-34} cy={-52} rx={44} ry={16} fill="#fff" opacity={.2} transform="rotate(-30)" /></g></CloseArm>
      {/* другая рука заводит часы за головку */}
      {stopAt == null && <CloseArm a={[700, 520]} w={[lerp(440, 410, ease(t, 1.8, 2.1)), 110 + tw * .3]} r={110} cuff={.5} sleeve={LOOKS.alik.top} skin={LOOKS.alik.skin} pose="pinch" view="3q" flip={1} wrist={tw} lt={lightOf({})} id="gb" />}
    </g>
  </Frame></AbsoluteFill>);
};

// ── 8. УТЮГ: Диас гладит, телефон вибрирует ──
export const IronShot: React.FC<ShotP> = ({ t, T }) => {
  const v: View = { cx: 1700, cy: 880, z: lerp(1.1, 1.2, t / 3.2) }; const ir = Math.sin(t * 3) * 50; const vib = t > .9 && t < 1.5;
  const dias = <Person who="dias" x={1760} y={810} s={.95} t={t} hx={-.1} lean={1.5 + ir * .05} tilt={ir * .05} look={t > 1 ? [.6, .9] : [-.2, .9]} expr={t > 1.6 ? 'smile' : 'focus'} seed={1}
      arms={[{ hand: [-162 + ir * 1.05, 418 + ir * .38], pose: 'fist', hint: [-1, .6] }, { hand: [90, 472], pose: 'open_palm', view: 'back', wrist: 70 }]} />;
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen ironUp={false} t={t} v={v} noTable noBoard mid={<Layer v={v}>{dias}</Layer>} front={<Layer v={v}><g transform="translate(1487,1247) scale(1.29)"><IronBoard t={t} ix={20 + ir / 1.29} noIron phone={{ x: 350, lit: t > .9 ? 1 : 0, vib }} /></g>
      {/* v18: «утюг в одном месте, руки в другом» — руки поверх доски: та же фигура, обрезанная по верхний край доски */}
      {/* v18d: «утюг за одежду уходит» — утюг отдельно поверх рубашки, в точке хвата кулака (замерено: x = 1617 + 0,963·ir, y = 1229), кулак рисуется поверх ручки */}
      <g transform={`translate(${1617 + .963 * ir},1229) scale(.866)`}><IronItem t={t} /></g>
      <defs><clipPath id="irTop"><rect x={0} y={0} width={4000} height={1268} /></clipPath></defs><g clipPath="url(#irTop)">{dias}</g></Layer>} />
  </Frame></AbsoluteFill>);
};


// ── 9. ЧАТ «Аружан»: старое «больше не позову» → «уже в такси» → признание стёрто → «Ок, выхожу» ──
const CZ = 2.6; /* длительность приближения в начале чата (время плана) */
export const ChatShot: React.FC<ShotP> = ({ t: t0, T, clock }: any) => {
  /* V5: «подводил уже дважды — выдели зумом его сообщения»: первые CZ с — камера на двух его «не смогу» (обведены), потом прежняя сцена */
  const t = t0 - CZ; const zk = ease(t0, 0, .5, io) * (1 - ease(t0, CZ - .45, CZ + .15, io)); const Zc = lerp(1, 1.7, zk);
  const [hx, hy, hr] = handheld(t0, 3, 'ch'); const z = lerp(1, 1.05, ease(t, 0, 6.6));
  const conf = 'Я весь день думал о тебе. Если честно, я давно хотел сказать…';
  return (<AbsoluteFill><Frame bg="#100c0a">
    <g style={{ filter: 'blur(16px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 1700, cy: 900, z: 1.3 }} /></g><rect width={1080} height={1920} fill="#000" opacity={.4} />
    <g transform={`translate(${lerp(592, 540, zk)},${lerp(683, 760, zk)}) scale(${Zc}) translate(-592,-683)`}><g transform={`translate(${160 + hx},${70 + hy}) scale(${.98 * z})`}>
      <ChatScreen t={t} hl={zk} clock={t < 5.5 ? '19:59' : '20:00'} net={1} msgs={[
        ...ARU_HIST,
        { side: 'in', text: ['Уже в такси 🚕'], at: .6, time: '19:59' },
        { side: 'in', text: ['Буду у кафе на Арбате', 'через полчаса'], at: 1.2, time: '19:59' },
        { side: 'out', text: ['Ок, выхожу через 5 минут 🙂'], at: 5.5, time: '20:00', st: 'sent', stAt: [[6.0, 'read']] },
      ]} typing={{ text: conf, a: 1.6, b: 3.1, del: [3.4, 4.2], text2: 'Ок, выхожу через 5 минут 🙂', a2: 4.4, b2: 5.3, clear: 5.5 }} />
    </g></g>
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
  </Frame><DiasTag t={t} a={.4} b={2.8} /></AbsoluteFill>);
};


// ── V7: «У него всегда есть план» — Алихан за столом учится: лампа, ноутбук, тетрадь, над столом доска с планом на стикерах (пункты зачёркиваются) ──
const PLAN = [['ПН', 'пределы'], ['ВТ', 'производные'], ['СР', 'интегралы'], ['ЧТ', 'ряды'], ['ПТ', 'рубежка']];
export const PlanShot: React.FC<ShotP> = ({ t, T }) => {
  const t0 = VO_AT('n4') + VD.n4 * .55; const lt = Math.max(0, T - t0); const v: View = { cx: 520, cy: 760, z: lerp(1.45, 1.58, clamp(lt / 3)) }; /* спиной за своим столом, как во всей серии; на «план» оборачивается к доске */
  const done = Math.min(PLAN.length - 1, 2 + Math.floor(lt / .9));
  return (<AbsoluteFill><Frame bg="#140f0c">
    <Kitchen ironUp={false} t={t} v={v} mid={<>
      <Trio t={t} T={T} v={v} beka={false} dias={false} alik={{ desk: true, turn: -.6 + .35 * win(lt, .9, 1.2) * (1 - win(lt, 1.9, 2.2)) }} /></>} />
  </Frame>
    {/* V7: «оставь как табличка, просто дать знать, что это не элемент декора» — доска со стикерами поверх кадра (графика, не на стене):
        выпрыгивает пружиной, белая обводка, тень, бирка «ПЛАН АЛИХАНА» в стиле серии; дни зачёркиваются, галочки */}
    {(() => { const col = WHO_COL.alik, k = spr(lt, 0, { damping: 12, stiffness: 200 });
      return <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(540,520) scale(${.6 + .4 * k}) rotate(${(1 - k) * -8 - 2}) translate(-540,-520)`} opacity={clamp(k * 1.6)}>
          <rect x={150} y={330} width={780} height={400} rx={18} fill="#000" opacity={.45} transform="translate(14,22)" style={{ filter: 'blur(14px)' }} />
          <rect x={150} y={330} width={780} height={400} rx={18} fill="#fff" />
          <rect x={162} y={342} width={756} height={376} rx={12} fill="#a8743f" stroke="#5a3a1c" strokeWidth={8} />
          <rect x={170} y={350} width={740} height={360} rx={8} fill="#b98450" opacity={.6} />
          <g transform="translate(190,300)"><rect width={410} height={64} rx={8} fill="#16171b" /><rect width={12} height={64} fill={col} /><rect x={380} width={30} height={64} fill="url(#planHz)" />
            <defs><pattern id="planHz" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={6} height={12} fill="#ffc400" /><rect x={6} width={6} height={12} fill="#111" /></pattern></defs>
            <text x={30} y={44} fontFamily="Unb" fontWeight={900} fontSize={30} fill={col} letterSpacing={1}>ПЛАН АЛИХАНА</text></g>
          {PLAN.map(([d, w], i) => { const x = 195 + i * 145, y = 430 + (i % 2) * 34, last = i === PLAN.length - 1, ok = i < done;
            const ik = out(win(lt, .15 + i * .08, .45 + i * .08));
            return <g key={i} transform={`translate(${x + 62},${y + 62}) scale(${ik}) rotate(${i % 2 ? 4 : -4}) translate(-62,-62)`}>
              <rect width={124} height={124} fill="#000" opacity={.25} transform="translate(5,7)" />
              <rect width={124} height={124} fill={last ? '#ff8a8a' : ['#fff27a', '#9ee6a8', '#8fd0ff', '#ffc27a'][i % 4]} />
              <circle cx={62} cy={8} r={8} fill="#c62828" />
              <text x={62} y={50} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={32} fill="#222">{d}</text>
              <text x={62} y={86} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={last ? 16 : 18} fill="#222">{last ? 'РУБЕЖКА' : w}</text>
              {last && <text x={62} y={108} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={18} fill="#8a1010">09:00</text>}
              {ok && <path d={`M12,80 L${12 + 100 * clamp((lt - (i - 2) * .9 + 1) / .3)},74`} stroke="#c62828" strokeWidth={6} strokeLinecap="round" />}
              {ok && <path d="M80,100 l10,10 l22,-26" stroke="#2e9b5a" strokeWidth={8} fill="none" strokeLinecap="round" />}
            </g>; })}
          {/* нитка связывает кнопки стикеров по порядку дней, провисает между ними; кнопки поверх нитки */}
          {(() => { const pins = PLAN.map((_, i) => { const x = 195 + i * 145, y = 430 + (i % 2) * 34, a = (i % 2 ? 4 : -4) / 57.3; return [x + 62 + 54 * Math.sin(a), y + 62 - 54 * Math.cos(a)]; });
            const n = PLAN.reduce((m, _, i) => out(win(lt, .15 + i * .08, .45 + i * .08)) > .9 ? i + 1 : m, 0);
            return <>{pins.slice(1, n).map(([x2, y2], j) => { const [x1, y1] = pins[j]; return <path key={j} d={`M${x1},${y1} Q${(x1 + x2) / 2},${Math.max(y1, y2) + 34} ${x2},${y2}`} stroke="#c62828" strokeWidth={4} fill="none" />; })}
              {pins.slice(0, n).map(([x, y], i) => <g key={'p' + i}><circle cx={x} cy={y} r={10} fill="#c62828" /><circle cx={x - 3} cy={y - 3} r={3} fill="#ff9a9a" /></g>)}</>; })()}
        </g></svg>; })()}
  </AbsoluteFill>);
};

// ── V7: «Сам он — из Атырау» — крупно Бека на кухне (тот же свет и стакан), довольная улыбка, лёгкий наезд ──
export const BekaAtShot: React.FC<ShotP> = ({ t, T }) => {
  const v: View = { cx: 1150, cy: 700, z: lerp(1.75, 1.9, ease(t, 0, 2.4, io)) };
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen ironUp={false} t={t} v={v} mt={t} mid={<Trio t={t} T={T} v={v}
      beka={{ expr: 'smile', look: [0, 0], tilt: 3 * Math.sin(t * 2), arms: [{ hand: [-70, 500], pose: 'cup_grip', view: 'back' }, { hand: [70, 440], pose: 'relaxed', view: 'back' }] }} />} />
  </Frame></AbsoluteFill>);
};
