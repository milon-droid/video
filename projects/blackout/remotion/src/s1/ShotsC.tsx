// с.1 v6, планы 25–34: блэкаут → волна тьмы → «Я иду» → признание и сообщение без сети → тишина → стук → глазок → титр → CTA
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, ease, handheld, io, lerp, mix, out, shake, spr, win, noise } from '../anim';
import { Frame, tk, ShotP } from './common';
import { Person, Phone, PhoneGlow } from './rig';
import { Kitchen, CityView, Layer, View, Hallway } from './sets';
import { ChatScreen } from './ui';
import { Studio, Lower, TvFrame, MapNews } from './tv';
import { Back } from './ShotsB';
import { Trio } from './ShotsA';
import { CLUE_TOTAL } from './timeline.mjs';
import { usePlates, Cam, Landmark, WaveCity, flick } from './plates';

// ── 25. БЛЭКАУТ: ТВ схлопывается в полосу и точку; гаснут монитор, люстра, утюг; лица от телефонов ──
export const Off: React.FC<ShotP> = ({ t, T }) => {
  if (t < .55) return (<AbsoluteFill><Frame bg="#04060c"><TvFrame x={20} y={420} s={.963} collapse={win(t, 0, .5)}><Studio t={t} talk expr="worried" /><Lower t={t} /></TvFrame></Frame></AbsoluteFill>);
  const d1 = t > .55 ? 1 : 0, d2 = t > .85, d3 = t > 1.15; const dark = d3 ? 1 : d2 ? .8 : .55;
  const v: View = { cx: 1180, cy: 1000, z: lerp(.62, .7, ease(t, 1.2, 5.4)), dx: lerp(200, -160, ease(t, 0, 5.4)), dy: lerp(-80, 40, ease(t, 0, 5.4)) }; const ph = ease(t, 1.8, 2.6);
  const L = { dark };
  return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <Kitchen t={t} v={v} dark={dark} monitor={!d1} ironOn={d3 ? 0 : 1} swing={.2}
      mid={<><Trio t={t} T={T} v={v} L={L} beka={{ expr: 'shock', rimId: 'rimCold', arms: [{ hand: [-60, 330], grip: 'phone', item: <Phone on={ph} /> }, { hand: [80, 450] }] }} alik={{ expr: 'worried', hx: .1, look: [0, -.4], rimId: 'rimCold', arms: [{ hand: [-30, 340], grip: 'phone', item: <Phone on={ph} /> }, { hand: [80, 440] }] }}
        dias={{ expr: 'worried', hx: -.3, rimId: 'rimCold', arms: [{ hand: [-30, 330], grip: 'phone', item: <Phone on={ph} /> }, { hand: [150, 420] }] }} />
        <Layer v={v}>{ph > 0 && [[560 - 20, 800 + 310], [1150 - 60, 760 + 330], [1760 - 30, 600 + 310]].map(([x, y], i) => <PhoneGlow key={i} x={x} y={y} r={420} o={.5 * ph} />)}</Layer></>} />
  </Frame></AbsoluteFill>);
};

// ── 26. ВОЛНА v8: ориентиры гаснут по очереди — КБТУ → «Казахстан» → Вознесенский собор; затем вся панорама с запада на восток ──
export const LM = [
  { lit: 'kbtu-lit.jpg', dark: 'kbtu-blackout.jpg', name: 'КБТУ', sub: 'Толе би · 20:03:12', a: 0, off: 1.25, py: .42 },
  { lit: 'hotel-kazakhstan-lit.jpg', dark: 'hotel-kazakhstan-blackout.jpg', name: 'ГОСТИНИЦА «КАЗАХСТАН»', sub: 'Абая · 20:03:14', a: 1.7, off: 2.95, py: .3 },
  { lit: 'ascension-cathedral-lit.jpg', dark: 'ascension-cathedral-blackout.jpg', name: 'ВОЗНЕСЕНСКИЙ СОБОР', sub: 'парк 28 панфиловцев · 20:03:16', a: 3.4, off: 4.65, py: .4 },
];
export const Wave: React.FC<ShotP> = ({ t }) => {
  usePlates([...LM.flatMap(l => [l.lit, l.dark]), 'city-lit.jpg', 'city-blackout.jpg']);
  const [hx, hy] = handheld(t, 2, 'wv');
  const i = LM.findIndex((l, k) => t >= l.a && (k === LM.length - 1 ? t < 5.1 : t < LM[k + 1].a));
  if (i >= 0) { const l = LM[i], lt = t - l.a; const on = flick(t, l.off, i);
    return (<AbsoluteFill><Frame bg="#03050b"><Cam z={lerp(1.08, 1.2, ease(lt, 0, 1.7))} px={.5 + hx / 2500} py={l.py + hy / 2500} r={lerp(-.6, .4, lt / 1.7)}><Landmark lit={l.lit} dark={l.dark} on={on} /></Cam>
      {t >= l.off && <rect width={1080} height={1920} fill="#9fc8ff" opacity={Math.max(0, .25 - (t - l.off) * 1.2)} />}</Frame>
      <div style={{ position: 'absolute', left: 60, top: 250, opacity: win(lt, .1, .35) }}>
        <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 44, color: on ? '#ffe2a8' : '#7d8597', letterSpacing: 1, textShadow: '0 3px 12px #000' }}>{l.name}</div>
        <div style={{ marginTop: 6, fontFamily: 'JBM', fontWeight: 700, fontSize: 26, color: '#cfd6e4', textShadow: '0 2px 8px #000' }}>{l.sub}</div></div>
    </AbsoluteFill>); }
  const lt = t - 5.1; const k = ease(lt, .2, 1.9, (x: number) => x);
  return (<AbsoluteFill><Frame bg="#03050b">
    <Cam z={lerp(1.15, 1.05, ease(lt, 0, 2.5))} px={.5 + hx / 2500} py={.45 + hy / 2500}><WaveCity lit="city-lit.jpg" dark="city-blackout.jpg" k={k} t={t} id="wvm" />
      {/* звёзды проступают, когда город погас */}
      {Array.from({ length: 70 }, (_, j) => { const x = (j * 157) % 1080, y = (j * 89) % 520; return <circle key={j} cx={x} cy={y} r={1 + (j % 3) * .7} fill="#fff" opacity={clamp((k * 1.15 - x / 1080)) * (.4 + .4 * Math.sin(t * 3 + j))} />; })}</Cam>
    <Back who="dias" x={900} y={1500} s={1.5} t={t} />
  </Frame>
    <div style={{ position: 'absolute', left: 60, top: 250, fontFamily: 'Unb', fontWeight: 800, fontSize: 34, color: '#cfe2ff', opacity: win(lt, .1, .4) * (1 - win(lt, 2.0, 2.4)) }}>З ━━━━━━━━━━━━▶ В</div>
  </AbsoluteFill>);
};

// ── 27. «Я ИДУ»: Диас срывает куртку, свитер падает; Алихан в дверях ──
export const Go: React.FC<ShotP> = ({ t, T }) => {
  const alik = tk('alik', T); const grab = ease(t, .2, .8); const [hx, hy] = handheld(t, 4, 'go');
  if (alik) return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <rect x={260} y={200} width={560} height={1700} fill="#0c0e16" /><rect x={240} y={180} width={600} height={1740} fill="none" stroke="#1a1c26" strokeWidth={30} />
    <Person who="alik" x={540 + hx} y={760 + hy} s={1.7} t={t} expr="annoyed" talk seed={2} look={[0, .1]} L={{ dark: 1 }} rimId="rimCold" arms={[{ hand: [-240, 200], grip: 'open' }, { hand: [80, 420], grip: 'phone', item: <Phone /> }]} />
    <PhoneGlow x={640} y={1500} r={700} o={.4} />
  </Frame></AbsoluteFill>);
  return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <g style={{ filter: 'blur(6px)' }}><Kitchen t={t} v={{ cx: 1600, cy: 900, z: 1.1 }} dark={1} /></g>
    <Person who="dias" x={540 + hx} y={800 + hy} s={1.6} t={t} hx={-.1} expr={t > 4 ? 'focus' : 'worried'} talk={tk('dias', T)} seed={1} look={[-.3, 0]} L={{ dark: .9 }} rimId="rimCold" outfit={grab > .9 ? 'jacket' : 'base'}
      arms={[{ hand: [lerp(-330, -120, grab), lerp(300, 380, grab)], grip: 'hold', item: grab < .9 ? <path d="M-60,0 L60,0 L80,220 L-80,220Z" fill="#2C3A52" /> : undefined }, { hand: [90, 330], grip: 'phone', item: <Phone /> }]} />
    {/* горчичный свитер падает */}
    <g transform={`translate(${lerp(220, 160, win(t, .4, 1.2))},${lerp(1100, 1820, ease(t, .4, 1.2, (x: number) => x * x))}) rotate(${lerp(0, 50, win(t, .4, 1.2))})`}><path d="M-90,-60 L90,-60 L110,80 L-110,80Z" fill="#7a5a14" /><path d="M-90,-60 L-150,40 M90,-60 L150,40" stroke="#7a5a14" strokeWidth={40} /></g>
    <PhoneGlow x={680} y={1340} r={700} o={.45} />
  </Frame></AbsoluteFill>);
};

// ── 28. ПРИЗНАНИЕ: «Ты мне очень нравишься» → не доставлено → вспышка сети → «Не выходи из дома» ──
export const Confess: React.FC<ShotP> = ({ t, T }) => {
  const [hx, hy, hr] = handheld(t, 3, 'cf'); const fl = t >= 4.6 && t < 7.4; const flashK = t >= 4.6 && t < 4.8 ? 1 - (t - 4.6) * 5 : 0;
  return (<AbsoluteFill><Frame bg="#03050b">
    <g style={{ filter: 'blur(14px)' }}><Kitchen t={t} v={{ cx: 1600, cy: 900, z: 1.2 }} dark={1} /></g>
    <g transform={`translate(${77 + hx},${-40 + hy}) rotate(${hr}) scale(1.25)`}>
      <ChatScreen t={t} clock="20:03" net={0} flash={fl} msgs={[
        { side: 'out', text: ['Ок, выхожу через 5 минут 🙂'], at: -1, time: '20:00', st: 'read' },
        { side: 'out', text: ['Ты видела самолёт?', 'У вас нормально?'], at: -1, time: '20:01', st: 'fail' },
        { side: 'out', text: ['Я давно хотел сказать.', 'Ты мне очень нравишься'], at: 2.6, time: '20:03', st: 'wait', stAt: [[3.2, 'fail'], [4.75, 'one']] },
        { side: 'in', text: ['Не выходи из дома.'], at: 5.0, time: '20:02' },
        { side: 'in', text: ['Мы видели, что идёт', 'с запада'], at: 6.4, time: '20:02' },
      ]} typing={{ text: 'Я давно хотел сказать. Ты мне очень нравишься', a: .3, b: 2.4, del: [2.55, 2.6] }} />
    </g>
    <rect width={1080} height={1920} fill="#bfe8ff" opacity={flashK * .5} />
  </Frame>
    {t > 4.7 && t < 7.4 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1760, textAlign: 'center', fontFamily: 'Rub', fontWeight: 700, fontSize: 40, color: '#7dffb0', textShadow: '0 2px 8px #000' }}>на полсекунды появилась сеть</div>}
  </AbsoluteFill>);
};

// ── 29. «…Как оно дошло?» — Диас поднимает глаза; Бека — на часах всё ещё «Пропущенный: Мама» ──
export const How: React.FC<ShotP> = ({ t, T }) => { const up = ease(t, .1, .6);
  return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <Person who="beka" x={860} y={760} s={1.1} t={t} hx={-.5} expr="sad" seed={3} look={[-.8, .4]} L={{ dark: 1 }} rimId="rimCold" arms={[{ hand: [-160, 300], grip: 'fist' }, { hand: [80, 420] }]} />
    <g transform="translate(700,1150) scale(.55)" opacity={.9}><rect x={-170} y={-150} width={340} height={300} rx={80} fill="#0d0e12" /><text y={-20} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={36} fill="#ff6b6b">Пропущенный</text><text y={40} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={56} fill="#fff">Мама</text></g>
    <Person who="dias" x={360} y={900} s={1.7} t={t} hx={.25} expr="shock" talk={tk('dias', T)} seed={1} look={[lerp(0, .7, up), lerp(.8, -.2, up)]} L={{ dark: .9 }} rimId="rimCold" glare="url(#glassBlue)" arms={[{ hand: [-40, 520], grip: 'phone', item: <Phone /> }, { hand: [70, 540] }]} />
    <PhoneGlow x={330} y={1800} r={800} o={.45} />
  </Frame></AbsoluteFill>); };

export const Black: React.FC<ShotP> = () => <AbsoluteFill style={{ background: '#000' }} />;

// ── 31. СТУК: частые отчаянные удары, луч фонарика Беки дрожит на двери ──
const HITS = [0, .22, .42, .6, .78, .98, 1.15, 1.3, 1.5, 1.68, 3.0, 3.25, 3.5];
export const Door: React.FC<ShotP> = ({ t, T }) => {
  const turn = ease(t, .05, .35); const who = tk('alik', T) ? 'alik' : 'dias';
  return (<AbsoluteFill><Frame bg="#000" rim="#ffe9b0">
    <svg width={1080} height={1920}><g transform={`translate(540,800) scale(${lerp(1, 1.15, ease(t, 0, 7))}) translate(-540,-800)`}><Hallway t={t} hits={HITS} beam={win(t, .1, .4)} /></g></svg>
    <Back who="alik" x={150} y={1560} s={1.35} t={t} turn={tk('alik', T) ? .6 : 0} /><Back who="dias" x={540} y={1640} s={1.45} t={t} turn={tk('dias', T) ? -.4 : 0} /><Back who="beka" x={930} y={1580} s={1.4} t={t} />
    <path d={`M960,1500 L${560 + Math.sin(t * 7) * 12},900`} stroke="#fff3d0" strokeWidth={90} opacity={.08 * win(t, .1, .4)} strokeLinecap="round" />
  </Frame></AbsoluteFill>);
};

// ── 32. ГЛАЗОК: за дверью абсолютная темнота ──
export const Peep: React.FC<ShotP> = ({ t }) => {
  const k = ease(t, 0, .8);
  return (<AbsoluteFill style={{ background: '#000' }}><svg width={1080} height={1920}>
    <defs><radialGradient id="pp" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#0c0e14" /><stop offset=".85" stopColor="#05060a" /><stop offset="1" stopColor="#000" /></radialGradient></defs>
    <circle cx={540} cy={900} r={lerp(200, 430, k)} fill="url(#pp)" stroke="#2a2418" strokeWidth={20} />
    {/* темнота «дышит»: едва заметное шевеление */}
    <circle cx={540 + noise('px', t, .6) * 40} cy={900 + noise('py', t, .6) * 30} r={120 + Math.sin(t * 2) * 10} fill="#11141c" opacity={.35 * win(t, 1.0, 2.0)} style={{ filter: 'blur(30px)' }} />
    <path d="M240,900 Q540,860 840,900" stroke="#fff" strokeWidth={2} opacity={.05} />
  </svg></AbsoluteFill>);
};

// ── 33. ТИТР: «КТО-ТО СТУЧИТ», «ЧАСТЬ 2 →»; последние три удара ──
export const End: React.FC<ShotP> = ({ t }) => {
  const hits = [.2, 1.0, 1.8]; const last = hits.filter(h => h <= t).pop() ?? -9; const k = Math.max(0, 1 - (t - last) * 5);
  return (<AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center', display: 'flex', flexDirection: 'column' }}>
    <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 110, color: '#e5383b', letterSpacing: -2, transform: `scale(${1 + k * .06}) translateX(${k * 8 * Math.sin(t * 90)}px)`, textShadow: `0 0 ${30 + k * 40}px rgba(229,56,59,.7)`, opacity: win(t, .15, .3), textAlign: 'center', lineHeight: 1 }}>КТО-ТО<br />СТУЧИТ</div>
    <div style={{ marginTop: 60, fontFamily: 'Unb', fontWeight: 800, fontSize: 54, color: '#f4f1ea', opacity: win(t, 1.9, 2.2), letterSpacing: 4 }}>ЧАСТЬ 2 →</div>
  </AbsoluteFill>);
};

// ── 34. CTA: три фонарика в темноте по очереди высвечивают лайк, коммент и подписку ──
export const Cta: React.FC<ShotP> = ({ t }) => {
  const items = [{ at: .2, x: 540, y: 560, ic: '♥', big: 'ЛАЙК', small: 'если досидел до конца в темноте', col: '#ff4a6a' },
    { at: 1.4, x: 540, y: 960, ic: '💬', big: 'КТО СТУЧИТ?', small: `твоя версия + сколько улик нашёл из ${CLUE_TOTAL}`, col: '#ffc65a' },
    { at: 2.6, x: 540, y: 1360, ic: '🔔', big: 'ПОДПИСКА', small: 'часть 2 — когда дадут свет', col: '#7fb2ff' }];
  return (<AbsoluteFill style={{ background: '#020306' }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><defs><radialGradient id="ctaB"><stop offset="0" stopColor="#fff3d0" stopOpacity=".5" /><stop offset=".5" stopColor="#ffe9b0" stopOpacity=".15" /><stop offset="1" stopColor="#ffe9b0" stopOpacity="0" /></radialGradient></defs>
      {items.map((it, i) => { const k = t > it.at ? clamp((t - it.at) * 6) * (.92 + .08 * Math.sin(t * 9 + i)) : 0; return <g key={i}><path d={`M${[180, 540, 900][i]},1920 L${it.x - 300},${it.y} L${it.x + 300},${it.y}Z`} fill="#fff3d0" opacity={k * .05} /><ellipse cx={it.x} cy={it.y} rx={470} ry={190} fill="url(#ctaB)" opacity={k} /></g>; })}
    </svg>
    {items.map((it, i) => { const k = spr(t, it.at + .05, { damping: 12, stiffness: 160 }); return (<div key={i} style={{ position: 'absolute', left: 90, width: 900, top: it.y - 120, display: 'flex', alignItems: 'center', gap: 34, opacity: t > it.at ? 1 : 0, transform: `scale(${.7 + .3 * k})` }}>
      <div style={{ width: 170, height: 170, borderRadius: 85, background: it.col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, color: '#fff', boxShadow: `0 0 50px ${it.col}`, transform: i === 0 && t > 4 ? `scale(${1 + .12 * Math.max(0, Math.sin((t - 4) * 8))})` : undefined }}>{it.ic}</div>
      <div><div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 60, color: '#fff', lineHeight: 1 }}>{it.big}</div><div style={{ marginTop: 10, fontFamily: 'Rub', fontWeight: 600, fontSize: 34, color: '#d8d2c4', lineHeight: 1.15 }}>{it.small}</div></div></div>); })}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1650, textAlign: 'center', fontFamily: 'Unb', fontWeight: 800, fontSize: 36, color: '#e5383b', letterSpacing: 6, opacity: win(t, 3.6, 4.0) }}>БЛЭКАУТ · ЧАСТЬ 2 СКОРО</div>
  </AbsoluteFill>);
};

export const MAP_C: Record<string, React.FC<any>> = { off: Off, wave: Wave, go: Go, confess: Confess, how: How, black: Black, door: Door, peep: Peep, end: End, cta: Cta };
