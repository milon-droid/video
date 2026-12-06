// с.1 v6, планы 25–34: блэкаут → волна тьмы → «Я иду» → признание и сообщение без сети → тишина → стук → глазок → титр → CTA
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { clamp, ease, handheld, io, lerp, mix, out, shake, spr, win, noise } from '../anim';
import { Frame, tk, ShotP } from './common';
import { Person, Phone, PhoneGlow } from './rig';
import { Kitchen, CityView, Layer, View, Hallway } from './sets';
import { ChatScreen, ARU_HIST, ARU_TAXI } from './ui';
import { Studio, Lower, TvFrame, MapNews } from './tv';
import { Back, JetBody, JetFlame } from './ShotsB';
import { Trio } from './ShotsA';
import { CLUE_TOTAL } from './timeline.mjs';
import { usePlates, Cam, Landmark, WaveCity, Districts, softOff, WavingFlag } from './plates';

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
        <Layer v={v}>{ph > 0 && [[560 - 20, 800 + 310], [1150 - 60, 760 + 330], [1760 - 30, 600 + 310]].map(([x, y], i) => <PhoneGlow key={i} x={x} y={y} r={420} o={.5 * ph} />)}</Layer></>} />
    {/* V7d-2: мигалка = звук сирены (timeline off), не свет: вспышки по комнате пользователь не понял — убраны */}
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
/* V7d: «флаг должен быстрее двигаться, когда самолёт летит мимо» — порыв: скорость волны ×2.6 и размах ×1.7 на пролёте, потом затухает */
const gust = (t: number, a: number, off: number) => win(t, a + .2, a + .6) * (1 - win(t, off + .5, off + 1.6));
const flagT = (t: number, a: number, off: number) => { let w = t; const n = 40, dt = t / n; for (let i = 0; i < n; i++) w += 1.6 * gust((i + .5) * dt, a, off) * dt; return w; };
export const Wave: React.FC<ShotP> = ({ t }) => {
  usePlates([...LM.flatMap(l => [l.lit, l.dark]), 'city-lit.jpg', 'city-blackout.jpg']);
  const [hx, hy] = handheld(t, 2, 'wv'); const D = WAVE_DIST, W = WAVE_WIDE;
  const wk = ease(t, W.a + .3, W.b - .5, (x: number) => x);
  const seg = (a: number, b: number) => t >= a && t < b;
  return (<AbsoluteFill><Frame bg="#03050b">
    {LM.map((l, i) => { if (!seg(l.a, l.b)) return null; const lt = t - l.a; const w = whip(lt, i % 2 ? -1 : 1); const [jx, jy, jz] = jolt(t, l.off);
      return <g key={i} transform={`translate(${w.x + jx},${jy})`} style={w.blur > .5 ? { filter: `blur(${w.blur}px)` } : undefined}><Cam z={lerp(1.08, 1.26, out(clamp(lt / (l.b - l.a)))) * jz} px={.5 + hx / 2500} py={l.py + hy / 2500} r={lerp(-.6, .6, clamp(lt / 2))}><Landmark lit={l.lit} dark={l.dark} on={softOff(t, l.off)} />{i === 0 && <WavingFlag lit={l.lit} dark={l.dark} on={softOff(t, l.off)} t={flagT(t, l.a, l.off)} amp={1 + .7 * gust(t, l.a, l.off)} id="kbf" />}</Cam></g>; })}
    {/* V7: «пролетающий самолёт с КБТУ до Собора» — тот же истребитель без огней пролетает каждый ориентир слева направо, свет гаснет вслед за ним */}
    {LM.map((l, i) => { if (i > 0 || !seg(l.a, l.b)) return null; /* V7b: «самолёт только у КБТУ», слева направо */ const k = clamp((t - l.a - .05) / (l.off + .35 - l.a)); if (k <= 0 || k >= 1) return null;
      /* V7: «разные траектории»: КБТУ — слева направо с набором высоты; «Казахстан» — справа налево сверху вниз, близко; собор — по диагонали из глубины, растёт */
      const TR = [{ x0: -320, x1: 1950, y0: 600, y1: 290, s0: 2.6, s1: 2.6, r: -9, d: 1 }, { x0: 1420, x1: -360, y0: 260, y1: 560, s0: 3.4, s1: 3.4, r: -12, d: -1 }, { x0: 160, x1: 1300, y0: 200, y1: 700, s0: 1.2, s1: 4.4, r: 22, d: 1 }][i];
      const x = lerp(TR.x0, TR.x1, k), y = lerp(TR.y0, TR.y1, k) + Math.sin(t * 7) * 4, sc = lerp(TR.s0, TR.s1, k * k);
      return <g key={'j' + i}><g transform={`translate(${x},${y}) scale(${sc * TR.d},${sc}) rotate(${TR.r})`}><JetFlame t={t} /></g><g transform={`translate(${x},${y}) scale(${sc * TR.d},${sc}) rotate(${TR.r})`} style={{ filter: 'brightness(.6) drop-shadow(0 4px 8px rgba(255,200,120,.3))' }}><JetBody t={t} /></g>
        <path d={`M${x - 90 * sc * TR.d},${y + 8} Q${x - 230 * sc * TR.d},${y + 30 - (TR.y1 - TR.y0) * .25} ${x - 420 * sc * TR.d},${y + 70 - (TR.y1 - TR.y0) * .5}`} stroke="#9fb4d8" strokeWidth={12} opacity={.1} fill="none" style={{ filter: 'blur(6px)' }} /></g>; })}
    {/* районы: камера ведёт по городу слева направо, кварталы гаснут полосами */}
    {seg(D.a, D.b) && (() => { const w = whip(t - D.a, -1); return <g transform={`translate(${w.x},0)`} style={w.blur > .5 ? { filter: `blur(${w.blur}px)` } : undefined}><Cam z={1.75} px={lerp(.36, .62, clamp((t - D.a) / (D.b - D.a))) + hx / 2500} py={.47 + hy / 2500}><Districts lit="city-lit.jpg" dark="city-blackout.jpg" t={t} t0={D.t0} step={D.step} n={6} id="dst" /></Cam></g>; })()}
    {t >= W.a && (() => { const w = whip(t - W.a, 1); return <g transform={`translate(${w.x},0)`} style={w.blur > .5 ? { filter: `blur(${w.blur}px)` } : undefined}><Cam z={lerp(1.18, 1.05, ease(t, W.a, W.b))} px={.5 + hx / 2500} py={.45 + hy / 2500}><WaveCity lit="city-lit.jpg" dark="city-blackout.jpg" k={wk} t={t} id="wvm" />
      {Array.from({ length: 70 }, (_, j) => { const x = (j * 157) % 1080, y = (j * 89) % 520; return <circle key={j} cx={x} cy={y} r={1 + (j % 3) * .7} fill="#fff" opacity={clamp((wk * 1.15 - x / 1080)) * (.4 + .4 * Math.sin(t * 3 + j))} />; })}</Cam>
      <Back who="alik" x={900} y={1500} s={1.5} t={t} /></g>; })()}{/* V5: «на 2:16 должен стоять Алихан» */}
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
export const GO_K = 1.4; // V7d: старое «Третьего» 7.1 с → новое ~5.0 с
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
const ZP = [451, 1316]; // точка наезда — пузырь «с запада» (экранные координаты)
const FACE_CUTS: [number, number, string, [number, number]][] = [[0, 1.3, 'focus', [0, .6]], [3.5, 4.5, 'worried', [0, .5]], [5.8, 6.4, 'shock', [0, .5]], [9.9, 99, 'sad', [0, .4]]]; // V6: «с запада» — +2.3 (≈1.9 с) на сообщение, красная рамка и наезд;
const PhoneFace: React.FC<{ t: number; lt: number; T: number; expr: string; look: [number, number]; flash: number }> = ({ t, lt, T, expr, look, flash }) => { const [hx, hy] = handheld(t, 2.5, 'pf');
  return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <g style={{ filter: 'blur(12px)' }}><Kitchen t={t} v={{ cx: 1700, cy: 800, z: 1.4 }} dark={1} /></g>
    <g transform={`translate(${540 + hx},${700 + hy}) scale(${lerp(1, 1.07, clamp(lt / 2))}) translate(-540,-700)`}>
      <Person who="dias" x={540} y={760} s={2.0} t={t} hx={-.05} expr={expr as any} talk={tk('dias', T)} seed={1} look={look} L={{ dark: .95 }} rimId="rimCold"
        arms={[{ hand: [-60, 470], pose: 'relaxed' }, { hand: [50, 330], pose: 'phone_grip', item: 'phone', wrist: -20 }]} /></g>
    <PhoneGlow x={600} y={1500} r={900} o={.55 + flash * .4} />
  </Frame></AbsoluteFill>); };
export const Confess: React.FC<ShotP> = ({ t: t0, T }) => {
  const t = t0 < 3.3 ? t0 : Math.max(3.3, t0 - 1.0); // V6: «2:37 — пишет, и сразу кадр меняется» — +1.0 на «Не доставлено» (время событий сдвинуто)
  { const c = FACE_CUTS.find(([a, b]) => t >= a && t < b); if (c) return <PhoneFace t={t} lt={t - c[0]} T={T} expr={c[2]} look={c[3]} flash={t >= 4.6 && t < 4.8 ? 1 : 0} />; }
  const [hx, hy, hr] = handheld(t0, 3, 'cf'); const fl = t >= 4.6 && t < 7.4; const flashK = t >= 4.6 && t < 4.8 ? 1 - (t - 4.6) * 5 : 0;
  return (<AbsoluteFill><Frame bg="#03050b">
    <g style={{ filter: 'blur(14px)' }}><Kitchen t={t} v={{ cx: 1600, cy: 900, z: 1.2 }} dark={1} /></g>
    {(() => { const zk = ease(t, 6.9, 7.8, io); const Z = lerp(1, 1.6, zk); const P = [ZP[0], ZP[1]], Q = [lerp(P[0], 540, zk), lerp(P[1], 820, zk)];
      return <g transform={`translate(${Q[0]},${Q[1]}) scale(${Z}) translate(${-P[0]},${-P[1]})`}>
    <g transform={`translate(${125 + hx},${-30 + hy}) scale(1.12)`}>{/* v16c: телефон чуть меньше — субтитр под ним, не на поле ввода */}
      <ChatScreen t={t} clock="20:03" net={0} flash={fl} hl2={ease(t, 7.0, 7.5)} msgs={[
        ...ARU_HIST, ...ARU_TAXI,
        { side: 'out', text: ['Ты видела самолёт?', 'У вас нормально?'], at: -1, time: '20:01', st: 'fail' },
        { side: 'out', text: ['Я давно хотел сказать.', 'Ты мне очень нравишься'], at: 2.6, time: '20:03', st: 'wait', stAt: [[3.2, 'fail'], [4.75, 'one']] },
        { side: 'in', text: ['Не выходи из дома.'], at: 5.0, time: '20:02' },
        { side: 'in', text: ['Мы видели, что идёт', 'с запада'], at: 6.4, time: '20:02', hl2: true },
      ]} typing={{ text: 'Я давно хотел сказать. Ты мне очень нравишься', a: .3, b: 2.4, del: [2.55, 2.6] }} />
    </g></g>; })()}
    <rect width={1080} height={1920} fill="#bfe8ff" opacity={flashK * .5} />
  </Frame>
    {/* v16c: надпись «на полсекунды появилась сеть» убрана — это теперь слова рассказчика (n17) */}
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
      {/* V4: «слева Диас, в центре Бека, справа Алихан» */}
      <g transform={`translate(0,${flinch('dias')})`}><Back who="dias" x={150} y={1560} s={1.35} t={t} turn={tk('dias', T) ? .6 : handle > .3 ? .3 : 0} /></g>
      <g transform={`translate(0,${flinch('alik')})`}><Back who="alik" x={930} y={1580} s={1.4} t={t} turn={tk('alik', T) ? -.6 : 0} /></g>
      <g transform={`translate(0,${flinch('beka')})`}><Back who="beka" x={540} y={1640} s={1.45} t={t} turn={tk('beka', T) ? -.4 : 0} /></g>
    </g>
    <Pulse t={t} bpm={t > 4.4 ? 130 : 96} />
  </Frame></AbsoluteFill>);
};
// красный пульс по краям кадра в такт сердцу
export const Pulse: React.FC<{ t: number; bpm: number; o?: number }> = ({ t, bpm, o = 1 }) => { const ph = (t * bpm / 60) % 1; const beat = Math.exp(-ph * 9) + .6 * Math.exp(-Math.max(0, ph - .18) * 12) * (ph > .18 ? 1 : 0);
  return <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><defs><radialGradient id="pulseR" cx=".5" cy=".5" r=".72"><stop offset=".55" stopColor="#ff0a1a" stopOpacity={0} /><stop offset="1" stopColor="#ff0a1a" stopOpacity={.5} /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#pulseR)" opacity={o * (.25 + .75 * beat)} /></svg>; };

// ── 32. ГЛАЗОК v17 (правка: «кадр с глазком очень простой»): вид «рыбьим глазом» на лестничную площадку — перила, ступени вниз,
// соседняя дверь с номером, аварийная лампа мигает. Площадка пустая; лампа гаснет — когда загорается, у двери на полу тень. Кто — не видно.
/* V7d: четырёхугольник с рёбрами, выгнутыми от центра (рыбий глаз) */
const fq = (...p: [number, number][]) => { const bow = (a: [number, number], b: [number, number]) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, r = Math.hypot(mx, my) || 1, k = .1 * r; return `Q${(mx + mx / r * k).toFixed(1)},${(my + my / r * k).toFixed(1)} ${b[0]},${b[1]}`; };
  return `M${p[0][0]},${p[0][1]} ` + p.map((q, i) => bow(q, p[(i + 1) % p.length])).join(' ') + 'Z'; };
export const Peep: React.FC<ShotP> = ({ t }) => {
  const k = ease(t, 0, .8); const R = lerp(260, 470, k); // v18: «аварийная лампа — сказать нарратору; мерцает и замыкает»: ровно → мерцание → искры, вспышка, темнота → слабо дрожит, у двери тень
  const PF = 1.2, PS = 2.2, PB = 2.9; const base = .75 + .25 * Math.max(0, noise('pl', t, 14));
  const lamp = t < PF ? base : t < PS ? (noise('plf', t, 30) > (t - PF) / (PS - PF) * .9 - .3 ? base : .05) : t < PS + .12 ? 1.6 : t < PB ? 0 : (noise('plb', t, 22) > .1 ? .35 : .08);
  const spark = t > PS && t < PS + .7 ? t - PS : -1; const shadow = t > PB ? ease(t, PB, PB + .4) : 0;
  const fog = .25 + .2 * Math.sin(t * 1.6);
  return (<AbsoluteFill style={{ background: '#000' }}><svg width={1080} height={1920}>
    <defs><clipPath id="ppC"><circle cx={540} cy={900} r={R} /></clipPath>
      <radialGradient id="ppLamp" cx=".5" cy=".18" r=".7"><stop offset="0" stopColor="#ffe2a0" stopOpacity={.55} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
      <radialGradient id="ppEdge" cx=".5" cy=".5" r=".5"><stop offset=".62" stopColor="#000" stopOpacity={0} /><stop offset=".92" stopColor="#000" stopOpacity={.85} /><stop offset="1" stopColor="#000" /></radialGradient>
      <radialGradient id="ppFog" cx=".5" cy=".5" r=".5"><stop offset=".7" stopColor="#c8d0dc" stopOpacity={0} /><stop offset="1" stopColor="#c8d0dc" stopOpacity={.35} /></radialGradient>
      <filter id="ppFish"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={1} seed={3} result="n" /><feColorMatrix in="n" type="saturate" values="0" /><feComposite in="SourceGraphic" in2="n" operator="arithmetic" k1={0} k2={1} k3={.06} k4={0} /></filter></defs>
    <g clipPath="url(#ppC)"><g transform={`translate(540,900) scale(${R / 470})`}><g filter="url(#ppFish)">
      {/* V7d: «улучши рисовку» — подъезд в перспективе «рыбьего глаза»: все рёбра выгнуты наружу (fq) */}
      <rect x={-520} y={-520} width={1040} height={1040} fill="#0d0c0b" />
      <path d={fq([-520, -520], [520, -520], [230, -190], [-230, -190])} fill="#24221f" />{/* потолок */}
      <path d={fq([-230, -190], [230, -190], [230, 140], [-230, 140])} fill="#5d574c" />{/* дальняя стена: побелка */}
      <path d={fq([-230, 10], [230, 10], [230, 140], [-230, 140])} fill="#2c4640" />{/* масляная краска снизу */}
      <path d={fq([-230, 8], [230, 8], [230, 14], [-230, 14])} fill="#16241f" />
      <path d={fq([-520, -520], [-230, -190], [-230, 140], [-520, 520])} fill="#4a453c" />{/* левая стена */}
      <path d={fq([-520, 150], [-230, 10], [-230, 140], [-520, 520])} fill="#243a35" />
      <path d={fq([520, -520], [230, -190], [230, 140], [520, 520])} fill="#3e3a33" />{/* правая стена */}
      <path d={fq([520, 150], [230, 10], [230, 140], [520, 520])} fill="#203430" />
      <path d={fq([-520, 520], [-230, 140], [230, 140], [520, 520])} fill="#2a241e" />{/* пол */}
      {Array.from({ length: 7 }, (_, i) => { const u = (i + 1) / 8, y = lerp(140, 520, u * u), x = lerp(230, 520, u * u); return <path key={'fl' + i} d={`M${-x},${y} Q0,${y + 18 * u} ${x},${y}`} stroke="#1a1612" strokeWidth={2 + u * 3} fill="none" />; })}
      {Array.from({ length: 9 }, (_, i) => { const f = -1 + i / 4; return <path key={'fv' + i} d={`M${f * 230},140 Q${f * 330},330 ${f * 560},540`} stroke="#1a1612" strokeWidth={3} fill="none" />; })}
      {Array.from({ length: 12 }, (_, i) => { const u = ((i * 37) % 11) / 11, v = ((i * 53) % 13) / 13; return <ellipse key={'dirt' + i} cx={lerp(-300, 300, u)} cy={lerp(200, 470, v)} rx={14 + v * 20} ry={5 + v * 7} fill="#000" opacity={.18} />; })}
      {/* соседская дверь 47 на левой стене: дерматин с гвоздиками, табличка, ручка, коврик */}
      <path d={fq([-470, -250], [-300, -150], [-300, 150], [-470, 330])} fill="#3b2418" stroke="#120a06" strokeWidth={8} />
      {Array.from({ length: 4 }, (_, i) => Array.from({ length: 5 }, (_, j) => { const u = (i + .5) / 4, v = (j + .5) / 5; const x = lerp(-460, -310, u), y = lerp(lerp(-240, 320, v), lerp(-145, 145, v), u);
        return <circle key={`st${i}${j}`} cx={x} cy={y} r={lerp(5, 3.4, u)} fill="#8a6a3a" opacity={.8} />; }))}
      <g transform="translate(-385,-95) rotate(14) skewY(10)"><rect x={-30} y={-20} width={60} height={40} rx={5} fill="#c9b07a" stroke="#6a5328" strokeWidth={3} /><text y={12} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={30} fill="#2a1e10">47</text></g>
      <ellipse cx={-322} cy={30} rx={7} ry={11} fill="#b8963e" /><rect x={-334} y={26} width={22} height={7} rx={3} fill="#d4b058" />
      <path d={fq([-470, 350], [-290, 175], [-180, 190], [-380, 430])} fill="#3a2c22" opacity={.9} />
      {/* лестница вниз справа и перила */}
      {Array.from({ length: 6 }, (_, i) => <path key={'s' + i} d={`M${150 + i * 34},${150 + i * 44} Q${330 + i * 26},${146 + i * 48} 520,${156 + i * 54}`} stroke="#0b0a09" strokeWidth={12} fill="none" />)}
      <path d="M140,40 Q330,30 520,130" stroke="#6a5236" strokeWidth={16} fill="none" strokeLinecap="round" /><path d="M140,46 Q330,38 520,138" stroke="#a5835a" strokeWidth={3} fill="none" opacity={.6} />
      {Array.from({ length: 8 }, (_, i) => <path key={'b' + i} d={`M${150 + i * 48},${42 + i * i * 1.8} L${160 + i * 54},${165 + i * 32}`} stroke="#2c2620" strokeWidth={6} />)}
      {/* электрощиток с открытой дверцей и проводами */}
      <path d={fq([40, -120], [150, -116], [150, 40], [40, 36])} fill="#55544e" stroke="#1d1d1b" strokeWidth={4} />
      <path d={fq([150, -116], [196, -100], [196, 50], [150, 40])} fill="#3d3c38" />
      {Array.from({ length: 4 }, (_, i) => <rect key={'ab' + i} x={56 + i * 22} y={-90} width={14} height={34} rx={2} fill="#222" />)}
      <path d="M70,-120 Q60,-200 10,-240 M110,-120 Q122,-220 170,-260 M90,40 Q96,90 70,140" stroke="#0f0f0e" strokeWidth={6} fill="none" />
      <text x={-140} y={-40} fontFamily="Int" fontWeight={700} fontSize={26} fill="#2a2620" opacity={.55} transform="rotate(-4 -140 -40)">ЭТАЖ 4</text>
      {/* аварийная лампа сверху: мигает, гаснет на полсекунды */}
      <path d={`M-160,-232 L160,-232 L${300 + 60 * lamp},420 L${-300 - 60 * lamp},420Z`} fill="#ffe2a0" opacity={.07 * lamp} style={{ filter: 'blur(14px)' }} />
      <rect x={-62} y={-262} width={124} height={40} rx={12} fill="#1b1a18" /><rect x={-52} y={-254} width={104} height={26} rx={8} fill={lamp > .1 ? '#ffe9b0' : '#2a2620'} opacity={.95} />
      {Array.from({ length: 5 }, (_, i) => <line key={'cg' + i} x1={-48 + i * 24} y1={-256} x2={-48 + i * 24} y2={-226} stroke="#111" strokeWidth={3} />)}
      <rect x={-520} y={-520} width={1040} height={1040} fill="url(#ppLamp)" opacity={lamp} style={{ mixBlendMode: 'screen' } as any} />
      <rect x={-520} y={-520} width={1040} height={1040} fill="#000" opacity={.55 * (1 - lamp)} />
      {/* тень у самой двери: кто-то стоит вплотную, ниже обзора */}
      {spark >= 0 && Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 + i, d = spark * (180 + (i % 4) * 60), x = Math.cos(a) * d, y = -235 + Math.sin(a) * d * .6 + spark * spark * 500;
        return <line key={i} x1={x} y1={y} x2={x - Math.cos(a) * 18} y2={y - Math.sin(a) * 12} stroke="#fff3c0" strokeWidth={4} opacity={1 - spark / .7} />; })}
      {shadow > 0 && <ellipse cx={20} cy={430} rx={240 * shadow} ry={80 * shadow} fill="#000" opacity={.75} style={{ filter: 'blur(18px)' }} />}
    </g></g></g>
    {/* стекло: виньетка-бочка, блик, запотевание от дыхания по краю */}
    <circle cx={540} cy={900} r={R} fill="url(#ppEdge)" /><circle cx={540} cy={900} r={R} fill="url(#ppFog)" opacity={fog} />
    <ellipse cx={540 - R * .35} cy={900 - R * .45} rx={R * .22} ry={R * .08} fill="#fff" opacity={.12} transform={`rotate(-30 ${540 - R * .35} ${900 - R * .45})`} />
    <circle cx={540} cy={900} r={R + 10} fill="none" stroke="#2a2418" strokeWidth={22} />
  </svg><Pulse t={t} bpm={140} /></AbsoluteFill>);
};

// ── 33. ТИТР v11: крупно дверь; под ней полоска света и тени чьих-то ног; на каждый удар в дверь влетает слово, дверь вздрагивает, сыплется пыль ──
const END_HITS = [.12, .62, 1.12];
/* V7f-2 (CTA поверх двери): cta — 0…1 надпись с кровью уменьшается и уезжает наверх; ctaMode — без «ЧАСТЬ 2 →» и без ухода в темноту */
export const End: React.FC<ShotP & { cta?: number; ctaMode?: boolean }> = ({ t, cta = 0, ctaMode = false }) => {
  const last = END_HITS.filter(h => h <= t).pop() ?? -9; const k = Math.max(0, 1 - (t - last) * 5); const [jx, jy] = [Math.sin(t * 90) * 14 * k, Math.cos(t * 71) * 10 * k];
  const slam = (h: number) => t < h ? 0 : 1; const sc = (h: number) => t < h ? 2 : lerp(1.5, 1, clamp((t - h) / .08));
  const feet = ease(t, .3, 1.6); const red = t > END_HITS[2] ? 1 : 0;
  return (<AbsoluteFill style={{ background: '#000' }}><svg width={1080} height={1920}>
    <defs><linearGradient id="enDoor" x1="0" x2="1"><stop offset="0" stopColor="#140d08" /><stop offset=".5" stopColor="#24170e" /><stop offset="1" stopColor="#100a06" /></linearGradient>
      <linearGradient id="enGap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9b0" stopOpacity={.0} /><stop offset="1" stopColor="#ffe9b0" stopOpacity={.35} /></linearGradient></defs>
    <g transform={`translate(${jx},${jy})`}>
      {/* v17 (правка: «дверь с надписью КТО-ТО СТУЧИТ — другая»): наша дверь из кадра «дверь» (Hallway), свет под дверью и тени ног */}
      <Hallway t={t} hits={END_HITS} beam={.35} under={.85 + .15 * Math.sin(t * 30)} />
      {[0, 1].map(i => <rect key={i} x={lerp(760, 380, feet) + i * 150 + (i ? Math.sin(t * 6) * 6 : 0)} y={1676} width={110} height={10} fill="#000" />)}
      {/* пыль от ударов */}
      {Array.from({ length: 26 }, (_, i) => { const h = END_HITS[i % 3]; if (t < h) return null; const a = t - h, x = 60 + ((i * 397) % 960); return <circle key={i} cx={x + Math.sin(i + a * 3) * 10} cy={-20 + a * a * 900 + (i % 5) * 20} r={2 + (i % 3)} fill="#c9b48a" opacity={Math.max(0, .7 - a * .5)} />; })}
      <g transform={`translate(540,${lerp(860, 205, cta)}) scale(${lerp(1, .4, cta)}) translate(-540,-860)`}>
      {/* слова влетают на ударах */}
      <g style={{ filter: `drop-shadow(0 0 ${20 + k * 40}px rgba(229,56,59,.8))` }}>
        <text x={540} y={760} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={170} fill={red ? '#ff2a2a' : '#e5383b'} opacity={slam(END_HITS[0])} transform={`translate(540,700) scale(${sc(END_HITS[0])}) translate(-540,-700)`}>КТО-ТО</text>
        <text x={540} y={960} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={170} fill={red ? '#ff2a2a' : '#e5383b'} opacity={slam(END_HITS[1])} transform={`translate(540,900) scale(${sc(END_HITS[1])}) translate(-540,-900)`}>СТУЧИТ</text></g>
      {/* v18: «надпись красная — пускай кровь течёт»: после удара с низа букв стекают капли разной длины */}
      {[[0, 760, [200, 268, 372, 455, 590, 700, 812, 880]], [1, 960, [212, 300, 395, 470, 560, 655, 760, 860]]].map(([w, by, xs]) => { const h = END_HITS[w as number]; if (t < h + .1) return null;
        return (xs as number[]).map((x, i) => { const sp = .5 + ((i * 37 + (w as number) * 11) % 10) / 10, dl = ((i * 53) % 7) * .05; const a = clamp((t - h - .1 - dl) / 1.6); const len = (30 + ((i * 71) % 9) * 26) * (1 - Math.pow(1 - a, 2)) * sp + 6; const wd = 7 + (i % 3) * 4;
          return <g key={`${w}-${i}`} fill="#b0101a"><rect x={x - wd / 2} y={(by as number) - 14} width={wd} height={len + 4} rx={wd / 2} /><ellipse cx={x} cy={(by as number) - 10 + len} rx={wd * .8} ry={wd} /><ellipse cx={x - wd * .2} cy={(by as number) - 12 + len} rx={wd * .2} ry={wd * .35} fill="#ff8a8a" opacity={.6} /></g>; }); })}
      </g>
    </g>
    <text x={540} y={1800} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={54} fill="#f4f1ea" letterSpacing={4} opacity={ctaMode ? 0 : win(t, 1.4, 1.6)}>ЧАСТЬ 2 →</text>
  </svg><Pulse t={t} bpm={150} o={.8} /><AbsoluteFill style={{ background: '#000', opacity: ctaMode ? 0 : ease(t, 1.75, 2.2) }} />{/* V6: «резкий обрыв» — уход в темноту перед CTA */}</AbsoluteFill>);
};

// ── 34. CTA v11: три бирки «ДЕЛО БЛЭКАУТ» (как улики) падают на нитке по очереди: лайк / коммент / подписка ──
export const CTA_ITEMS = [{ at: .1, y: 330, ic: '♥', big: 'ЛАЙК', small: 'если идти за Аружан', stamp: 'ИДТИ', col: '#d62a4a' },
  { at: .55, y: 820, ic: '💬', big: 'КОММЕНТ', small: 'если остаться дома', stamp: 'ОСТАТЬСЯ', col: '#b3261e' },
  { at: 1.0, y: 1310, ic: '🔔', big: 'ПОДПИСКА', small: 'чисто для поддержки', stamp: '+1', col: '#2a5ab3' }];
/* V7f-2 (CTA-варианты): бирки отдельно от фона; foc — подсветка каждой (0…1, как фокус в тройном экране), pin — приколоты к доске вместо нитки */
export const CtaTags: React.FC<{ t: number; foc?: number[]; pin?: boolean; items?: typeof CTA_ITEMS }> = ({ t, foc, pin, items = CTA_ITEMS }) => {
  const kraft = '#d8c296', ink = '#2a1d10', red = '#b3261e';
  return (<>{items.map((it, i) => { const a = t - it.at; if (a < 0) return null; const drop = pin ? 1 : spr(t, it.at, { damping: 9, stiffness: 140 }); const sw = pin ? 0 : Math.sin(a * 5.5) * 6 * Math.exp(-a * 1.6); const st = spr(t, it.at + .35, { damping: 10, stiffness: 260 });
      const slap = pin ? spr(t, it.at, { damping: 11, stiffness: 220 }) : 1; const f = foc ? foc[i] : 1;
      return (<div key={i} style={{ position: 'absolute', left: 110, top: it.y, transform: `scale(${1 + .05 * (foc ? f : 0)})`, transformOrigin: '540px 95px' }}>
        {!pin && <div style={{ position: 'absolute', left: 52, top: -500, width: 3, height: 500, background: '#e9e2d2', opacity: .7 * (.4 + .6 * f), transform: `translateY(${(drop - 1) * 400}px)` }} />}
        <div style={{ position: 'relative', width: 860, opacity: pin ? clamp(slap * 3) : 1, transform: `translateY(${(drop - 1) * 400}px) rotate(${sw - (i - 1) * 1.5}deg) scale(${pin ? lerp(1.35, 1, slap) : 1})`, transformOrigin: pin ? '430px 95px' : '52px 0' }}>
          <div style={{ background: `linear-gradient(170deg, #e6d3aa, ${kraft} 60%, #c8ae7c)`, clipPath: 'polygon(40px 0,100% 0,100% 100%,40px 100%,0 calc(100% - 40px),0 40px)', padding: '26px 30px 30px 100px', boxShadow: foc ? `0 12px 30px rgba(0,0,0,.6), 0 0 ${60 * f}px rgba(255,214,140,${.55 * f})` : '0 12px 30px rgba(0,0,0,.6)', display: 'flex', alignItems: 'center', gap: 28 }}>
            <div style={{ position: 'absolute', left: 40, top: 58, width: 30, height: 30, borderRadius: 15, background: '#1a120a', boxShadow: 'inset 0 0 0 6px #b89a64' }} />
            <div style={{ width: 120, height: 120, borderRadius: 60, background: it.col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, color: '#fff', flexShrink: 0, transform: (foc ? f > .5 : i === 0) ? `scale(${1 + .1 * Math.max(0, Math.sin(a * 7))})` : undefined }}>{it.ic}</div>
            <div><div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 22, color: red, letterSpacing: 2 }}>ДЕЛО «БЛЭКАУТ» · ВЫБОР {i + 1}</div>
              <div style={{ marginTop: 6, fontFamily: 'Unb', fontWeight: 900, fontSize: 62, color: ink, lineHeight: 1 }}>{it.big}</div>
              <div style={{ marginTop: 8, fontFamily: 'JBM', fontWeight: 700, fontSize: 36, color: ink, lineHeight: 1.15 }}>— {it.small}</div></div></div>
          <div style={{ position: 'absolute', right: 26, bottom: -24, padding: '4px 14px', border: `5px solid ${red}`, borderRadius: 8, color: red, fontFamily: 'Unb', fontWeight: 900, fontSize: 32, letterSpacing: 3,
            transform: `rotate(-8deg) scale(${lerp(2.2, 1, st)})`, opacity: a > .35 ? .9 : 0, background: 'rgba(216,194,150,.5)' }}>{it.stamp}</div>
          {pin && <div style={{ position: 'absolute', left: 420, top: -14, width: 34, height: 34, borderRadius: 17, background: 'radial-gradient(circle at 35% 35%, #ff6a6a, #a3121a 70%)', boxShadow: '0 6px 8px rgba(0,0,0,.6)' }} />}
          {foc && <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: .55 * (1 - f), clipPath: 'polygon(40px 0,100% 0,100% 100%,40px 100%,0 calc(100% - 40px),0 40px)' }} />}
        </div></div>); })}</>);
};
export const Cta: React.FC<ShotP> = ({ t }) => (<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #1a1510 0%, #050403 70%)' }}>
    <CtaTags t={t} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1760, textAlign: 'center', fontFamily: 'Unb', fontWeight: 800, fontSize: 36, color: '#e5383b', letterSpacing: 6, opacity: win(t, 1.8, 2.1) }}>БЛЭКАУТ · ЧАСТЬ 2 СКОРО</div>
    <AbsoluteFill style={{ background: '#000', opacity: 1 - ease(t, 0, .4) }} />{/* V6: CTA проявляется из темноты */}
  </AbsoluteFill>);

// ── v17: Алихан у окна — весь город тёмный, по проспекту ползут фары; ребята позади оглядываются ──
const CARS = Array.from({ length: 6 }, (_, i) => ({ y: i % 2 ? 1268 : 1252, /* v18b: «машины летают» — только по дороге, одна полоса на направление */ sp: 60 + (i * 37) % 70, ph: (i * 173) % 1200, dir: i % 2 ? 1 : -1 }));
export const AW_WIDE = 1.0; /* V7d: было 1.7 — «очень медленно» */ const AWX = 1110, AWY = 560; /* V7g: «поставь его в левой части окна — в следующем кадре он стоит слева» (было 1330) */
export const AlikWin: React.FC<ShotP> = ({ t: t0, T }) => { usePlates(['city-blackout.jpg']); const [hx, hy] = handheld(t0, 2, 'aw');
  // v18: «сначала общим — Алихан стоит спиной, смотрит в окно, затем этот кадр»
  // v18b: «общий план — интерьер, все трое видны, Алихан ближе к окну; Диас не у гладильни»
  if (t0 < AW_WIDE) { const v: View = { cx: 1280, cy: 960, z: lerp(.6, .64, ease(t0, 0, AW_WIDE, io)), dx: 20, dy: -40 }; const L = { dark: 1 };
    return (<AbsoluteFill><Frame bg="#03050b" rim="#8fc8ff">
    <Kitchen t={t0} v={v} routerRed dark={1} monitor={false} ironOn={0}
      mid={<><Layer v={v}><Back who="alik" x={AWX} y={AWY} s={.92} t={t0} turn={Math.sin(t0 * .7) * .08} rim="#bcd0ff" col dark={.8} /></Layer>
        <Trio t={t0} T={T} v={v} L={L} alik={false}
          beka={{ pose: 'sit', y: 910, x: 900, expr: 'sad', look: [.3, .9], rimId: 'rimCold', arms: [{ hand: [-60, 340], pose: 'phone_grip', item: 'phone', itemOn: .4, wrist: 30 }, { hand: [100, 470], pose: 'relaxed' }] }}
          dias={{ x: 1640, expr: 'worried', hx: -.4, look: [-.8, -.1], rimId: 'rimCold', arms: [{ hand: [-40, 330], pose: 'phone_grip', item: 'phone', itemOn: .4, wrist: 30 }, { hand: [100, 545], pose: 'relaxed' }] }} /></>} />
  </Frame></AbsoluteFill>); }
  const t = t0 - AW_WIDE; const z = lerp(1.0, 1.06, t / 3.4);
  return (<AbsoluteFill><Frame bg="#03050a" rim="#9fb8ff">
    <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
      <Cam z={1.25} px={.5} py={.5}><PImg2 src="city-blackout.jpg" /></Cam>
      <rect width={1080} height={1920} fill="#02040a" opacity={.35} />
      {/* фары: пары огоньков ползут по улице, свет — единственный в городе */}
      {CARS.map((c, i) => { const x = c.dir > 0 ? ((c.ph + t * c.sp) % 1300) - 110 : 1190 - ((c.ph + t * c.sp) % 1300); return <g key={i}>
        <ellipse cx={x + c.dir * 40} cy={c.y} rx={70} ry={10} fill={c.dir > 0 ? '#fff4d0' : '#ff3a2a'} opacity={.18} style={{ filter: 'blur(6px)' }} />
        <circle cx={x} cy={c.y} r={4} fill={c.dir > 0 ? '#fff8e0' : '#ff4a3a'} /><circle cx={x + 12} cy={c.y} r={4} fill={c.dir > 0 ? '#fff8e0' : '#ff4a3a'} /></g>; })}
      {/* рама окна, как на кухне */}
      <rect x={0} y={0} width={1080} height={1920} fill="none" stroke="#1c1e24" strokeWidth={60} /><path d="M540,0 L540,1300 M0,445 L1080,445" stroke="#1c1e24" strokeWidth={30} />
      <rect x={0} y={1300} width={1080} height={620} fill="#06070b" />
    </g>
    {/* Алихан у стекла в профиль — смотрит на улицу; лицо в холодном отсвете */}
    <rect width={1080} height={1920} fill="url(#awSh)" /><defs><linearGradient id="awSh" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".75" /><stop offset=".55" stopColor="#000" stopOpacity="0" /></linearGradient></defs>
    <Person who="alik" x={300 + hx} y={900 + hy} s={1.7} t={t} hx={lerp(.45, .7, ease(t, .2, 1.2, io))} look={[1, lerp(.25, .1, ease(t, .2, 1.2))]} expr="focus" talk={tk('alik', T)} seed={2} L={{ dark: .55, dir: [.6, -.2] }} rimId="rimCold"
      arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }]} />
  </Frame></AbsoluteFill>); };
const PImg2: React.FC<{ src: string }> = ({ src }) => <image href={staticFile('v6/' + src)} width={1080} height={1920} preserveAspectRatio="xMidYMid slice" />;
export const MAP_C: Record<string, React.FC<any>> = { awin: AlikWin, off: Off, wave: Wave, go: (p: ShotP) => <Go {...p} t={p.t * GO_K} /> /* V7d: реплики плотнее — монтаж Go сжат */, confess: Confess, how: How, black: Black, door: Door, peep: Peep, end: End, cta: Cta };
