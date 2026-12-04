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
import { Trio, AlikNote } from './ShotsA';
import { CLUE_TOTAL } from './timeline.mjs';
import { usePlates, Cam, Landmark, WaveCity, Districts, softOff } from './plates';

// ── 25. БЛЭКАУТ: ТВ схлопывается в полосу и точку; гаснут монитор, люстра, утюг; лица от телефонов ──
export const Off: React.FC<ShotP> = ({ t, T }) => {
  if (t < .8) return (<AbsoluteFill><Frame bg="#04060c"><TvFrame x={76} y={430} s={.86} collapse={win(t, .05, .78)}><Studio t={t} talk expr="worried" /><Lower t={t} /></TvFrame></Frame></AbsoluteFill>);
  const d1 = t > .8 ? 1 : 0, d2 = t > 1.05, d3 = t > 1.3; const dark = d3 ? 1 : d2 ? .8 : .55;
  // v11: реакции и диалог после блэкаута: вздрог → Бека про маму → Алихан «Тихо. Слушайте» (ладонь вверх, все замирают и смотрят вверх) → наезд на Диаса
  const flinch = d3 ? Math.max(0, 1 - (t - 1.3) * 4) : 0; const hush = ease(t, 3.15, 3.5); const push = 0; // v14: короче, «Тихо. Слушайте» уходит в темноту волны
  const v: View = { cx: lerp(lerp(1330, 1060, hush), 1700, push), cy: lerp(1000, 900, push), z: lerp(lerp(.6, .64, ease(t, 1.2, 5.4)) + hush * .06, 1.15, push), dx: lerp(lerp(60, -60, ease(t, 0, 5.4)) * (1 - hush), 0, push) + flinch * 14 * Math.sin(t * 60) /* v16c: Алихан стоит со всеми — в кадре */, dy: lerp(lerp(-80, 40, ease(t, 0, 5.4)), 0, push) };
  const ph = ease(t, 1.8, 2.6); const L = { dark }; const up: [number, number] = [0, -.9];
  return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <Kitchen t={t} v={v} routerRed dark={dark} monitor={!d1} ironOn={d3 ? 0 : 1} swing={.2 + flinch}
      mid={<><Trio t={t} T={T} v={v} L={L}
        beka={{ expr: hush > .5 ? 'worried' : tk('beka', T) || (t > 1.6 && t < 3.8) ? 'sad' : 'shock', y: 760 + flinch * 30, look: hush > .5 ? up : [.2, .9], rimId: 'rimCold', arms: [{ hand: [-60, 340], pose: 'phone_grip', item: 'phone', itemOn: ph, wrist: 30 }, { hand: [100, 545], pose: 'relaxed' }] }}
        alik={{ expr: hush > .2 ? 'focus' : 'worried', hx: hush > .2 ? .2 : t > 1.8 ? .5 : .1, look: hush > .2 ? up : t > 1.8 ? [1, -.2] : [0, -.4], rimId: 'rimCold',
          arms: hush > .2 ? [{ hand: [-40, 340], pose: 'phone_grip', item: 'phone', itemOn: ph, wrist: 30 }, { hand: [150, lerp(420, 60, hush)], pose: 'stop', hint: [1, .6] }] : [{ hand: [-40, 340], pose: 'phone_grip', item: 'phone', itemOn: ph, wrist: 30 }, { hand: [100, 545], pose: 'relaxed' }] }}
        dias={{ expr: t > 5.4 ? 'sad' : hush > .5 ? 'worried' : 'shock', hx: t > 5.4 ? -.1 : -.3, look: hush > .5 ? up : t > 5.4 ? [0, .9] : [-.6, .2], rimId: 'rimCold', arms: [{ hand: [-40, 330], pose: 'phone_grip', item: 'phone', itemOn: ph, wrist: 30 }, { hand: [100, 545], pose: 'relaxed' }] }} />
        <Layer v={v}>{ph > 0 && [[560 - 20, 800 + 310], [1150 - 60, 760 + 330], [1760 - 30, 600 + 310]].map(([x, y], i) => <PhoneGlow key={i} x={x} y={y} r={420} o={.5 * ph} />)}</Layer></>} front={<AlikNote v={v}  wet={1} />} />
  </Frame></AbsoluteFill>);
};

// ── 26. ВОЛНА v9: ориентиры гаснут по очереди (без подписей), кадры перетекают наплывом; районы гаснут один за другим; вся панорама с запада ──
export const LM = [
  { lit: 'kbtu-lit.jpg', dark: 'kbtu-blackout.jpg', a: 0, b: 2.0, off: 1.3, py: .42 },
  { lit: 'hotel-kazakhstan-lit.jpg', dark: 'hotel-kazakhstan-blackout.jpg', a: 2.0, b: 3.6, off: 2.9, py: .36 },
  { lit: 'ascension-cathedral-lit.jpg', dark: 'ascension-cathedral-blackout.jpg', a: 3.6, b: 5.2, off: 4.5, py: .4 },
];
const fadeWin = (t: number, a: number, b: number, f = .4) => clamp((t - a) / f) * clamp((b - t) / f);
// v10 «динамичнее монтажом»: жёсткие склейки с рывком камеры (вход сбоку + смаз), наезд, на щелчке света — толчок кадра
export const WAVE_DIST = { a: 5.2, b: 7.4, t0: 5.3, step: .36 }, WAVE_WIDE = { a: 7.4, b: 9.8 };
const whip = (lt: number, dir = 1) => { const k = 1 - out(clamp(lt / .2)); return { x: k * 160 * dir, blur: k * 10 }; };
const jolt = (t: number, at: number) => { const k = t > at && t < at + .35 ? Math.exp(-(t - at) * 12) : 0; return [Math.sin(t * 90) * 14 * k, Math.cos(t * 77) * 10 * k, 1 + .04 * k] as const; };
export const Wave: React.FC<ShotP> = ({ t }) => {
  usePlates([...LM.flatMap(l => [l.lit, l.dark]), 'city-lit.jpg', 'city-blackout.jpg']);
  const [hx, hy] = handheld(t, 2, 'wv'); const D = WAVE_DIST, W = WAVE_WIDE;
  const wk = ease(t, W.a + .3, W.b - .5, (x: number) => x);
  const seg = (a: number, b: number) => t >= a && t < b;
  return (<AbsoluteFill><Frame bg="#03050b">
    {LM.map((l, i) => { if (!seg(l.a, l.b)) return null; const lt = t - l.a; const w = whip(lt, i % 2 ? -1 : 1); const [jx, jy, jz] = jolt(t, l.off);
      return <g key={i} transform={`translate(${w.x + jx},${jy})`} style={w.blur > .5 ? { filter: `blur(${w.blur}px)` } : undefined}><Cam z={lerp(1.08, 1.26, out(clamp(lt / (l.b - l.a)))) * jz} px={.5 + hx / 2500} py={l.py + hy / 2500} r={lerp(-.6, .6, clamp(lt / 2))}><Landmark lit={l.lit} dark={l.dark} on={softOff(t, l.off)} /></Cam></g>; })}
    {/* районы: камера ведёт по городу слева направо, кварталы гаснут полосами */}
    {seg(D.a, D.b) && (() => { const w = whip(t - D.a, -1); return <g transform={`translate(${w.x},0)`} style={w.blur > .5 ? { filter: `blur(${w.blur}px)` } : undefined}><Cam z={1.75} px={lerp(.36, .62, clamp((t - D.a) / (D.b - D.a))) + hx / 2500} py={.47 + hy / 2500}><Districts lit="city-lit.jpg" dark="city-blackout.jpg" t={t} t0={D.t0} step={D.step} n={6} id="dst" /></Cam></g>; })()}
    {t >= W.a && (() => { const w = whip(t - W.a, 1); return <g transform={`translate(${w.x},0)`} style={w.blur > .5 ? { filter: `blur(${w.blur}px)` } : undefined}><Cam z={lerp(1.18, 1.05, ease(t, W.a, W.b))} px={.5 + hx / 2500} py={.45 + hy / 2500}><WaveCity lit="city-lit.jpg" dark="city-blackout.jpg" k={wk} t={t} id="wvm" />
      {Array.from({ length: 70 }, (_, j) => { const x = (j * 157) % 1080, y = (j * 89) % 520; return <circle key={j} cx={x} cy={y} r={1 + (j % 3) * .7} fill="#fff" opacity={clamp((wk * 1.15 - x / 1080)) * (.4 + .4 * Math.sin(t * 3 + j))} />; })}</Cam>
      <Back who="dias" x={900} y={1500} s={1.5} t={t} /></g>; })()}
    {/* вспышка-склейка: 2 кадра светлее на каждом стыке */}
    {[2.0, 3.6, D.a, W.a].map((c, i) => t >= c && t < c + .07 ? <rect key={i} width={1080} height={1920} fill="#cfe2ff" opacity={.35} /> : null)}
  </Frame>
    <div style={{ position: 'absolute', left: 60, top: 250, fontFamily: 'Unb', fontWeight: 800, fontSize: 34, color: '#cfe2ff', opacity: fadeWin(t, W.a + .2, W.b - .6) }}>З ━━━━━━━━━━━━▶ В</div>
  </AbsoluteFill>);
};

// ── 27. «Я ИДУ»: Диас срывает куртку, свитер падает; Алихан в дверях ──
// v16c: «2:15 кадр только на Диасе почти 10 секунд — меняй кадры: общий, средний, крупняки друзей, логично»
const GoFace: React.FC<{ t: number; lt: number; T: number; who: 'beka' | 'alik'; look: [number, number] }> = ({ t, lt, T, who, look }) => { const [hx, hy] = handheld(t, 3, 'gf' + who);
  return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <g style={{ filter: 'blur(8px)' }}><Kitchen t={t} v={{ cx: who === 'beka' ? 1150 : 700, cy: 900, z: 1.2 }} dark={1} /></g>
    <g transform={`translate(${540 + hx},${960 + hy}) scale(${lerp(1, 1.06, clamp(lt / 1.2))}) translate(-540,-960)`}>
      <Person who={who} x={540} y={900} s={1.85} t={t} hx={look[0] * .4} expr={who === 'beka' ? 'worried' : 'focus'} talk={tk(who, T)} seed={who === 'beka' ? 3 : 2} look={look} L={{ dark: .9 }} rimId="rimCold"
        arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }]} /></g>
    <PhoneGlow x={540} y={1700} r={600} o={.25} />
  </Frame></AbsoluteFill>); };
export const Go: React.FC<ShotP> = ({ t, T }) => {
  const grab = ease(t, 2.1, 2.7); const [hx, hy] = handheld(t, 4, 'go');
  // 0–1.9 средний Диас «без связи» → 1.9–3.3 общий: хватает куртку, пацаны оборачиваются → 3.3–4.3 крупно Бека → 4.3–6.2 Диас ближе → 6.2–7.1 крупно Алихан → Диас «Третьего не будет»
  if (t >= 1.9 && t < 3.3) { const v: View = { cx: 1380, cy: 980, z: lerp(.56, .6, (t - 1.9) / 1.4), dx: 0, dy: -40 }; const L = { dark: .9 };
    return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff"><Kitchen t={t} v={v} routerRed dark={1} ironOn={0}
      mid={<Trio t={t} T={T} v={v} L={L} beka={{ expr: 'worried', look: [1, 0], hx: .5, rimId: 'rimCold' }} alik={{ expr: 'worried', look: [1, -.1], hx: .5, rimId: 'rimCold' }}
        dias={{ expr: 'focus', hx: -.3, look: [-.3, 0], rimId: 'rimCold', arms: [{ hand: [lerp(-330, -110, grab), lerp(300, 530, grab)], pose: 'fist', hint: [-1, .3] }, { hand: [110, 450], pose: 'phone_grip', item: 'phone', wrist: -20, hint: [1, .9] }] }} />} />
    </Frame></AbsoluteFill>); }
  if (t >= 3.3 && t < 4.3) return <GoFace t={t} lt={t - 3.3} T={T} who="beka" look={[.6, -.1]} />;
  if (t >= 6.2 && t < 7.1) return <GoFace t={t} lt={t - 6.2} T={T} who="alik" look={[.6, -.1]} />;
  const close = t >= 4.3 ? 1 : 0; const z = close ? lerp(1.15, 1.25, clamp((t - 4.3) / 3.9)) : 1;
  return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <g style={{ filter: 'blur(6px)' }}><Kitchen t={t} v={{ cx: 1600, cy: 900, z: 1.1 }} dark={1} /></g>
    <g transform={`translate(540,${close ? 700 : 960}) scale(${z}) translate(-540,${close ? -700 : -960})`}>
    <Person who="dias" x={540 + hx} y={800 + hy} s={1.6} t={t} hx={-.1} expr={t > 4 ? 'focus' : 'worried'} talk={tk('dias', T)} seed={1} look={[-.3, 0]} L={{ dark: .9 }} rimId="rimCold"
      arms={[{ hand: close ? [-110, 530] : [-330, 300], pose: 'fist', hint: [-1, .3] }, { hand: [110, 450], pose: 'phone_grip', item: 'phone', wrist: -20, hint: [1, .9] }]} /></g> {/* v13: кисти не сводить у живота */}
    <PhoneGlow x={680} y={1340} r={700} o={.45} />
  </Frame></AbsoluteFill>);
};

// ── 28. ПРИЗНАНИЕ: «Ты мне очень нравишься» → не доставлено → вспышка сети → «Не выходи из дома» ──
// v16c: «на телефоне кадре 8 секунд — с монтажом что-то придумай, чтобы не висели»: экран ↔ лицо Диаса в свете телефона
const FACE_CUTS: [number, number, string, [number, number]][] = [[0, 1.3, 'focus', [0, .6]], [3.5, 4.5, 'worried', [0, .5]], [5.8, 6.4, 'shock', [0, .5]], [7.6, 99, 'sad', [0, .4]]];
const PhoneFace: React.FC<{ t: number; lt: number; T: number; expr: string; look: [number, number]; flash: number }> = ({ t, lt, T, expr, look, flash }) => { const [hx, hy] = handheld(t, 2.5, 'pf');
  return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <g style={{ filter: 'blur(12px)' }}><Kitchen t={t} v={{ cx: 1700, cy: 800, z: 1.4 }} dark={1} /></g>
    <g transform={`translate(${540 + hx},${700 + hy}) scale(${lerp(1, 1.07, clamp(lt / 2))}) translate(-540,-700)`}>
      <Person who="dias" x={540} y={760} s={2.0} t={t} hx={-.05} expr={expr as any} talk={tk('dias', T)} seed={1} look={look} L={{ dark: .95 }} rimId="rimCold"
        arms={[{ hand: [-60, 470], pose: 'relaxed' }, { hand: [50, 330], pose: 'phone_grip', item: 'phone', wrist: -20 }]} /></g>
    <PhoneGlow x={600} y={1500} r={900} o={.55 + flash * .4} />
  </Frame></AbsoluteFill>); };
export const Confess: React.FC<ShotP> = ({ t, T }) => {
  { const c = FACE_CUTS.find(([a, b]) => t >= a && t < b); if (c) return <PhoneFace t={t} lt={t - c[0]} T={T} expr={c[2]} look={c[3]} flash={t >= 4.6 && t < 4.8 ? 1 : 0} />; }
  const [hx, hy, hr] = handheld(t, 3, 'cf'); const fl = t >= 4.6 && t < 7.4; const flashK = t >= 4.6 && t < 4.8 ? 1 - (t - 4.6) * 5 : 0;
  return (<AbsoluteFill><Frame bg="#03050b">
    <g style={{ filter: 'blur(14px)' }}><Kitchen t={t} v={{ cx: 1600, cy: 900, z: 1.2 }} dark={1} /></g>
    <g transform={`translate(${125 + hx},${-30 + hy}) rotate(${hr}) scale(1.12)`}>{/* v16c: телефон чуть меньше — субтитр под ним, не на поле ввода */}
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
    {t > 4.7 && t < 5.8 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1760, textAlign: 'center', fontFamily: 'Rub', fontWeight: 700, fontSize: 40, color: '#7dffb0', textShadow: '0 2px 8px #000' }}>на полсекунды появилась сеть</div>}
  </AbsoluteFill>);
};

// ── 29. «…Как оно дошло?» — Диас поднимает глаза; Бека — на часах всё ещё «Пропущенный: Мама» ──
export const How: React.FC<ShotP> = ({ t, T }) => { const up = ease(t, .1, .6);
  return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <Person who="beka" x={860} y={760} s={1.1} t={t} hx={-.5} expr="sad" seed={3} look={[-.8, .4]} L={{ dark: 1 }} rimId="rimCold" arms={[{ hand: [-20, 300], pose: 'watch_check', view: 'back' }, { hand: [100, 545], pose: 'relaxed' }]} />
    <g transform="translate(700,1150) scale(.55)" opacity={.9}><rect x={-170} y={-150} width={340} height={300} rx={80} fill="#0d0e12" /><text y={-20} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={36} fill="#ff6b6b">Пропущенный</text><text y={40} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={56} fill="#fff">Мама</text></g>
    <Person who="dias" x={360} y={900} s={1.7} t={t} hx={.25} expr="shock" talk={tk('dias', T)} seed={1} look={[lerp(0, .7, up), lerp(.8, -.2, up)]} L={{ dark: .9 }} rimId="rimCold" glare="url(#glassBlue)" arms={[{ hand: [-40, 470], pose: 'phone_grip', item: 'phone', wrist: 30 }, { hand: [96, 545], pose: 'relaxed' }]} />
    <PhoneGlow x={330} y={1800} r={800} o={.45} />
  </Frame></AbsoluteFill>); };

export const Black: React.FC<ShotP> = () => <AbsoluteFill style={{ background: '#000' }} />;

// ── 31. СТУК: частые отчаянные удары, луч фонарика Беки дрожит на двери ──
const HITS = [0, .22, .42, .6, .78, .98, 1.15, 1.3, 1.5, 1.68, 3.0, 3.25, 3.5];
export const Door: React.FC<ShotP> = ({ t, T }) => {
  // v10 тревожнее: камера вздрагивает на ударах, силуэты дёргаются, ручку дёргают снаружи, красный пульс сердца
  const last = HITS.filter(h => h <= t).pop() ?? -9; const k = Math.max(0, 1 - (t - last) * 5); const [jx, jy] = [Math.sin(t * 80) * 10 * k, Math.cos(t * 67) * 8 * k];
  const handle = win(t, 4.4, 4.75) - win(t, 5.25, 5.6) + (t > 4.75 && t < 5.25 ? Math.sin(t * 40) * .12 : 0);
  const flinch = (who: string) => (tk(who, T) ? 0 : -k * 14);
  return (<AbsoluteFill><Frame bg="#000" rim="#ffe9b0">
    <g transform={`translate(${jx},${jy})`}>
      <svg width={1080} height={1920}><g transform={`translate(540,800) scale(${lerp(1, 1.18, ease(t, 0, 7))}) translate(-540,-800)`}><Hallway t={t} hits={HITS} beam={win(t, .1, .4)} handle={handle} /></g></svg>
      <g transform={`translate(0,${flinch('alik')})`}><Back who="alik" x={150} y={1560} s={1.35} t={t} turn={tk('alik', T) ? .6 : 0} /></g>
      <g transform={`translate(0,${flinch('dias')})`}><Back who="dias" x={540} y={1640} s={1.45} t={t} turn={tk('dias', T) ? -.4 : handle > .3 ? .2 : 0} /></g>
      <g transform={`translate(0,${flinch('beka')})`}><Back who="beka" x={930} y={1580} s={1.4} t={t} turn={tk('beka', T) ? -.6 : 0} /></g>
    </g>
    <Pulse t={t} bpm={t > 4.4 ? 130 : 96} />
  </Frame></AbsoluteFill>);
};
// красный пульс по краям кадра в такт сердцу
export const Pulse: React.FC<{ t: number; bpm: number; o?: number }> = ({ t, bpm, o = 1 }) => { const ph = (t * bpm / 60) % 1; const beat = Math.exp(-ph * 9) + .6 * Math.exp(-Math.max(0, ph - .18) * 12) * (ph > .18 ? 1 : 0);
  return <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><defs><radialGradient id="pulseR" cx=".5" cy=".5" r=".72"><stop offset=".55" stopColor="#ff0a1a" stopOpacity={0} /><stop offset="1" stopColor="#ff0a1a" stopOpacity={.5} /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#pulseR)" opacity={o * (.25 + .75 * beat)} /></svg>; };

// ── 32. ГЛАЗОК: за дверью абсолютная темнота ──
export const Peep: React.FC<ShotP> = ({ t }) => {
  const k = ease(t, 0, .8);
  return (<AbsoluteFill style={{ background: '#000' }}><svg width={1080} height={1920}>
    <defs><radialGradient id="pp" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#0c0e14" /><stop offset=".85" stopColor="#05060a" /><stop offset="1" stopColor="#000" /></radialGradient></defs>
    <circle cx={540} cy={900} r={lerp(200, 430, k)} fill="url(#pp)" stroke="#2a2418" strokeWidth={20} />
    {/* темнота «дышит»: едва заметное шевеление */}
    <circle cx={540 + noise('px', t, .6) * 40} cy={900 + noise('py', t, .6) * 30} r={120 + Math.sin(t * 2) * 10} fill="#11141c" opacity={.35 * win(t, 1.0, 2.0)} style={{ filter: 'blur(30px)' }} />
    <path d="M240,900 Q540,860 840,900" stroke="#fff" strokeWidth={2} opacity={.05} />
    {/* v10: за дверью кто-то проходит — тень перекрывает глазок */}
    <clipPath id="ppC"><circle cx={540} cy={900} r={lerp(200, 430, k)} /></clipPath>
    <g clipPath="url(#ppC)"><ellipse cx={lerp(-200, 1300, ease(t, 2.0, 2.55))} cy={900} rx={260} ry={520} fill="#000" opacity={t > 2.0 && t < 2.6 ? .92 : 0} style={{ filter: 'blur(14px)' }} /></g>
  </svg><Pulse t={t} bpm={140} /></AbsoluteFill>);
};

// ── 33. ТИТР v11: крупно дверь; под ней полоска света и тени чьих-то ног; на каждый удар в дверь влетает слово, дверь вздрагивает, сыплется пыль ──
const END_HITS = [.12, .62, 1.12];
export const End: React.FC<ShotP> = ({ t }) => {
  const last = END_HITS.filter(h => h <= t).pop() ?? -9; const k = Math.max(0, 1 - (t - last) * 5); const [jx, jy] = [Math.sin(t * 90) * 14 * k, Math.cos(t * 71) * 10 * k];
  const slam = (h: number) => t < h ? 0 : 1; const sc = (h: number) => t < h ? 2 : lerp(1.5, 1, clamp((t - h) / .08));
  const feet = ease(t, .3, 1.6); const red = t > END_HITS[2] ? 1 : 0;
  return (<AbsoluteFill style={{ background: '#000' }}><svg width={1080} height={1920}>
    <defs><linearGradient id="enDoor" x1="0" x2="1"><stop offset="0" stopColor="#140d08" /><stop offset=".5" stopColor="#24170e" /><stop offset="1" stopColor="#100a06" /></linearGradient>
      <linearGradient id="enGap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9b0" stopOpacity={.0} /><stop offset="1" stopColor="#ffe9b0" stopOpacity={.35} /></linearGradient></defs>
    <g transform={`translate(${jx},${jy})`}>
      <rect x={-40} y={-40} width={1160} height={1640} fill="url(#enDoor)" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 190 + 60},-40 L${i * 190 + 60},1600`} stroke="#000" strokeWidth={4} opacity={.5} />)}
      {[[180, 260, 720, 560], [180, 920, 720, 560]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={6} fill="none" stroke="#0a0604" strokeWidth={12} opacity={.7} />)}
      <circle cx={540} cy={520} r={16} fill="#5a4a30" /><circle cx={540} cy={520} r={7} fill="#000" />
      {/* щель под дверью: свет и тени двух ног, подходят ближе */}
      <rect x={-40} y={1600} width={1160} height={22} fill="#ffe9b0" opacity={.75 + .15 * Math.sin(t * 30)} /><rect x={-40} y={1540} width={1160} height={60} fill="url(#enGap)" />
      {[0, 1].map(i => <rect key={i} x={lerp(980, 420, feet) + i * 150 + (i ? Math.sin(t * 6) * 6 : 0)} y={1600} width={110} height={22} fill="#000" />)}
      <rect x={-40} y={1622} width={1160} height={340} fill="#050403" />
      {/* пыль от ударов */}
      {Array.from({ length: 26 }, (_, i) => { const h = END_HITS[i % 3]; if (t < h) return null; const a = t - h, x = 60 + ((i * 397) % 960); return <circle key={i} cx={x + Math.sin(i + a * 3) * 10} cy={-20 + a * a * 900 + (i % 5) * 20} r={2 + (i % 3)} fill="#c9b48a" opacity={Math.max(0, .7 - a * .5)} />; })}
      {/* слова влетают на ударах */}
      <g style={{ filter: `drop-shadow(0 0 ${20 + k * 40}px rgba(229,56,59,.8))` }}>
        <text x={540} y={760} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={170} fill={red ? '#ff2a2a' : '#e5383b'} opacity={slam(END_HITS[0])} transform={`translate(540,700) scale(${sc(END_HITS[0])}) translate(-540,-700)`}>КТО-ТО</text>
        <text x={540} y={960} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={170} fill={red ? '#ff2a2a' : '#e5383b'} opacity={slam(END_HITS[1])} transform={`translate(540,900) scale(${sc(END_HITS[1])}) translate(-540,-900)`}>СТУЧИТ</text></g>
      {t > END_HITS[2] && <path d="M540,1000 l-30,90 l40,40 l-50,110 l30,60" stroke="#e5383b" strokeWidth={6} fill="none" opacity={.8} strokeDasharray={600} strokeDashoffset={600 * (1 - clamp((t - END_HITS[2]) * 6))} />}
    </g>
    <text x={540} y={1800} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={54} fill="#f4f1ea" letterSpacing={4} opacity={win(t, 1.4, 1.6)}>ЧАСТЬ 2 →</text>
  </svg><Pulse t={t} bpm={150} o={.8} /></AbsoluteFill>);
};

// ── 34. CTA v11: три бирки «ДЕЛО БЛЭКАУТ» (как улики) падают на нитке по очереди: лайк / коммент / подписка ──
export const Cta: React.FC<ShotP> = ({ t }) => {
  const kraft = '#d8c296', ink = '#2a1d10', red = '#b3261e';
  const items = [{ at: .1, y: 330, ic: '♥', big: 'ЛАЙК', small: 'если идти за Аружан', stamp: 'ИДТИ', col: '#d62a4a' },
    { at: .55, y: 820, ic: '💬', big: 'КОММЕНТ', small: 'если остаться дома', stamp: 'ОСТАТЬСЯ', col: '#b3261e' },
    { at: 1.0, y: 1310, ic: '🔔', big: 'ПОДПИСКА', small: 'чисто для поддержки', stamp: '+1', col: '#2a5ab3' }];
  return (<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #1a1510 0%, #050403 70%)' }}>
    {items.map((it, i) => { const a = t - it.at; if (a < 0) return null; const drop = spr(t, it.at, { damping: 9, stiffness: 140 }); const sw = Math.sin(a * 5.5) * 6 * Math.exp(-a * 1.6); const st = spr(t, it.at + .35, { damping: 10, stiffness: 260 });
      return (<div key={i} style={{ position: 'absolute', left: 110, top: it.y }}>
        <div style={{ position: 'absolute', left: 52, top: -500, width: 3, height: 500, background: '#e9e2d2', opacity: .7, transform: `translateY(${(drop - 1) * 400}px)` }} />
        <div style={{ position: 'relative', width: 860, transform: `translateY(${(drop - 1) * 400}px) rotate(${sw - (i - 1) * 1.5}deg)`, transformOrigin: '52px 0' }}>
          <div style={{ background: `linear-gradient(170deg, #e6d3aa, ${kraft} 60%, #c8ae7c)`, clipPath: 'polygon(40px 0,100% 0,100% 100%,40px 100%,0 calc(100% - 40px),0 40px)', padding: '26px 30px 30px 100px', boxShadow: '0 12px 30px rgba(0,0,0,.6)', display: 'flex', alignItems: 'center', gap: 28 }}>
            <div style={{ position: 'absolute', left: 40, top: 58, width: 30, height: 30, borderRadius: 15, background: '#1a120a', boxShadow: 'inset 0 0 0 6px #b89a64' }} />
            <div style={{ width: 120, height: 120, borderRadius: 60, background: it.col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, color: '#fff', flexShrink: 0, transform: i === 0 ? `scale(${1 + .1 * Math.max(0, Math.sin(a * 7))})` : undefined }}>{it.ic}</div>
            <div><div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 22, color: red, letterSpacing: 2 }}>ДЕЛО «БЛЭКАУТ» · ВЫБОР {i + 1}</div>
              <div style={{ marginTop: 6, fontFamily: 'Unb', fontWeight: 900, fontSize: 62, color: ink, lineHeight: 1 }}>{it.big}</div>
              <div style={{ marginTop: 8, fontFamily: 'JBM', fontWeight: 700, fontSize: 36, color: ink, lineHeight: 1.15 }}>— {it.small}</div></div></div>
          <div style={{ position: 'absolute', right: 26, bottom: -24, padding: '4px 14px', border: `5px solid ${red}`, borderRadius: 8, color: red, fontFamily: 'Unb', fontWeight: 900, fontSize: 32, letterSpacing: 3,
            transform: `rotate(-8deg) scale(${lerp(2.2, 1, st)})`, opacity: a > .35 ? .9 : 0, background: 'rgba(216,194,150,.5)' }}>{it.stamp}</div>
        </div></div>); })}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1760, textAlign: 'center', fontFamily: 'Unb', fontWeight: 800, fontSize: 36, color: '#e5383b', letterSpacing: 6, opacity: win(t, 1.8, 2.1) }}>БЛЭКАУТ · ЧАСТЬ 2 СКОРО</div>
  </AbsoluteFill>);
};

export const MAP_C: Record<string, React.FC<any>> = { off: Off, wave: Wave, go: Go, confess: Confess, how: How, black: Black, door: Door, peep: Peep, end: End, cta: Cta };
