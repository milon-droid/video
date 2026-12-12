// «Блэкаут» с.2 v7 — сцены по сценарию пользователя (ep2-scenario-v7.md): намёк на свёрток, люди пригибаются от рёва,
// хаос на проспекте (собаки и голуби, кошки, бегущий и плачущий ребёнок, работники супермаркета, люлька мойщиков, французские
// туристы, троллейбус и кондуктор, терминал, официант с чайником, женщина с арбузом, вставшая пробка).
// Фоны — 3D-подложки проспекта (тот же город, «живописная» обработка CEL), люди — тем же ригом, что герои.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person, Who, LOOKS, lightOf } from '../s1/rig';
import { CloseArm } from '../s1/arm';
import { Flock } from '../s1/plates';
import { Frame2, ShotP } from './common2';
import { P, Cam, ease, clamp, lerp, hash, handheld, InWorld, Walker, Car, HeadBeam, Torch, shake, walkRig, walkArms, mix } from './kit';
import { Street3D } from './sets2';
import { PLATES } from './plates';
import { Close } from './ShotsA2';
import { VO_AT } from './timeline.mjs';
import { Depth, crowd } from './ShotsB2';

const Z: React.FC<{ z: number; x?: number; y?: number; children: React.ReactNode }> = ({ z, x = 540, y = 960, children }) =>
  <g transform={`translate(${x},${y}) scale(${z}) translate(${-x},${-y})`}>{children}</g>;
const Grade: React.FC<{ o?: number }> = ({ o = .35 }) => <rect width={1080} height={1920} fill="#0a1236" opacity={o} style={{ mixBlendMode: 'multiply' } as any} />;
const Vig: React.FC = () => <><defs><radialGradient id="e2vg" cx=".5" cy=".5" r=".75"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".75" /></radialGradient></defs><rect width={1080} height={1920} fill="url(#e2vg)" /></>;
const OUT = (w: Who) => (w === 'dias' ? 'jacket' : undefined) as 'jacket' | undefined;

// ── НАМЁК: взгляд Нурсултана бегает → вставка: в кармане грязной куртки — свёрток, рука заталкивает его глубже ──
export const Hint: React.FC<ShotP> = ({ t, T }) => {
  if (t < 1.25) { const dart = Math.sin(t * 7) > 0 ? -.45 : .35;
    return (<AbsoluteFill><Close t={t} T={T} who="alish" expr={t < .5 ? 'worried' : 'focus'} look={[t < .5 ? dart : lerp(.1, -.55, ease(t, .5, 1.1)), .12]} s={2.35} y={720} bg={[1700, 860]} push={.22} ots={null}
      arms={[{ hand: [-120, 560], pose: 'relaxed' }, { hand: [110, 520], pose: 'relaxed' }]} /></AbsoluteFill>); }
  const k = t - 1.25; const [hx, hy] = handheld(t, 3, 'hint'); const push = ease(k, .35, 1.0); const L = LOOKS.alish;
  return (<AbsoluteFill style={{ background: '#0c0e0a' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><linearGradient id="hj" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5a6240" /><stop offset="1" stopColor="#2a2e1c" /></linearGradient>
      <radialGradient id="hl" cx=".35" cy=".4" r=".7"><stop offset="0" stopColor="#ffd9a0" stopOpacity=".38" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      <pattern id="hp" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="46" height="46" fill="#7a1e22" /><circle cx="23" cy="23" r="9" fill="none" stroke="#d8a83a" strokeWidth="4" /><path d="M0,0 L46,46" stroke="#4a0e14" strokeWidth="6" /></pattern></defs>
    <g transform={`translate(${hx},${hy}) scale(${1 + k * .03})`}>
      {/* ткань куртки: складки, грязь, шов кармана */}
      <rect x={-40} y={-40} width={1160} height={2000} fill="url(#hj)" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-60 + i * 140},-40 Q${40 + i * 140},${900 + (i % 3) * 80} ${-20 + i * 150},1980`} stroke="#1c2012" strokeWidth={26} fill="none" opacity={.35} style={{ filter: 'blur(10px)' }} />)}
      {[[260, 420, 90], [760, 1240, 120], [420, 1560, 70], [880, 520, 60]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * .6} fill="#3a2e1c" opacity={.55} style={{ filter: 'blur(8px)' }} />)}
      <path d="M120,980 L980,840" stroke="#1a1c10" strokeWidth={10} strokeDasharray="22 14" opacity={.8} />
      {/* карман: щель и свёрток, торчит край ткани с золотой нитью */}
      <path d="M150,1080 Q560,1010 960,960 L980,1010 Q560,1080 170,1140Z" fill="#14160c" />
      <g clipPath="url(#hcp)"><g transform={`translate(545,1060) scale(1.6) translate(-545,-1060) translate(0,${push * 110})`}>
        <path d="M330,1090 Q420,930 560,950 Q690,960 760,1060 L760,1240 L330,1240Z" fill="url(#hp)" />
        <path d="M330,1090 Q420,930 560,950 Q690,960 760,1060" fill="none" stroke="#2a0608" strokeWidth={6} />
        <circle cx={600 + Math.sin(t * 3) * 4} cy={1000} r={10} fill="#ffe08a" opacity={.5 + .5 * Math.max(0, Math.sin(t * 9))} style={{ filter: 'blur(3px)' }} />
      </g></g>
      <clipPath id="hcp"><path d="M0,0 H1080 V1060 Q560,1080 170,1140 L0,1150Z" /></clipPath>
      <path d="M150,1080 Q560,1010 960,960" stroke="#3a4026" strokeWidth={14} fill="none" />
    </g>
    {/* рука Нурсултана заталкивает свёрток — через риг CloseArm */}
    <g transform={`translate(${600 + hx},${lerp(760, 960, push) + hy})`}>
      <CloseArm a={[620, -760]} w={[40, -40]} r={150} cuff={.4} sleeve={L.top} skin={L.skin} pose="open_palm" view="back" flip={-1} lt={lightOf({ dark: .4 })} id="hint" />
    </g>
    <rect width={1080} height={1920} fill="url(#hl)" style={{ mixBlendMode: 'screen' } as any} /><Vig />
  </svg></AbsoluteFill>); };

// ── ПРИГНУЛИСЬ: тень самолёта проносится по проспекту, люди приседают, закрывая головы ──
export const Duck: React.FC<ShotP> = ({ t }) => { const c: Cam = PLATES.avenue.cam(1.2); const [sx, sy] = shake(t, 0, 1.4, 10);
  const sh = ease(t, .05, 1.1); const ppl: [Who, number, number][] = [['c1', -150, 170], ['g4', 200, 230], ['c3', -380, 380], ['c4', 380, 470], ['g2', -40, 620], ['c2', 560, 760], ['g5', -560, 900]];
  return (<AbsoluteFill><Frame2 bg="#05070e" id="du"><g transform={`translate(${sx},${sy})`}><Z z={1.4} y={1380}><Street3D id="avenue" t={1.2} bright={.9}>
    <Depth items={[...crowd(c, t * .2, 30, 3, 900, 4200),
      ...ppl.map(([w, X, Zz], i) => { const d = clamp((sh * 1.3 - i * .06)); const down = d > .45;
        return { z: Zz, el: <InWorld key={w + i} c={c} who={w} X={X} Z={Zz} t={t} seed={i + 30} dark={.45} expr="shock" look={[0, -.6]} pose={down ? 'crouch' : 'stand'}
          arms={down ? [{ hand: [-70, 150], pose: 'open_palm', view: 'back', hint: [-1, -.3] }, { hand: [80, 170], pose: 'open_palm', view: 'back', hint: [1, -.3] }] : [{ hand: [-160, 300], pose: 'open_palm' }, { hand: [150, 320], pose: 'open_palm' }]} /> }; })]} />
  </Street3D></Z>
    {/* тень истребителя: тёмный клин скользит сверху вниз по всему кадру */}
    <g style={{ mixBlendMode: 'multiply', filter: 'blur(26px)' } as any} opacity={.6}><path transform={`translate(${lerp(200, 700, sh)},${lerp(-700, 2400, sh)}) rotate(160) scale(3.2)`} d="M0,-160 L40,-20 L170,40 L170,70 L40,50 L30,130 L70,160 L70,180 L0,165 L-70,180 L-70,160 L-30,130 L-40,50 L-170,70 L-170,40 L-40,-20Z" fill="#020208" /></g>
    <Grade o={.3} /><Vig /></g></Frame2></AbsoluteFill>); };

// ── СОБАКИ И ГОЛУБИ ──
export const Dog: React.FC<{ x: number; y: number; s: number; t: number; dir: 1 | -1; col: string; bark: number; seed: number }> = ({ x, y, s, t, dir, col, bark, seed }) => {
  const b = Math.max(0, Math.sin(t * 13 + seed * 2)) * bark; const st = Math.sin(t * 6 + seed) * 4; const lop = seed % 2 === 0; // v8 п.11: две разные собаки — вислоухая с кольцом-хвостом и пятном / остроухая
  const leg = (lx: number, ph: number) => <path d={`M${lx},40 L${lx + Math.sin(t * 13 + ph) * 6 * bark},110`} stroke={col} strokeWidth={17} strokeLinecap="round" />;
  return (<g transform={`translate(${x},${y}) scale(${s * dir},${s})`}><ellipse cx={0} cy={112} rx={90} ry={12} fill="#000" opacity={.45} />
    {leg(-55, 0)}{leg(-35, 1)}{leg(42, 2)}{leg(62, 3)}
    {lop ? <path d={`M-72,-10 Q-130,${-40 - st * 2} -96,${-70 - st * 2} Q-70,-80 -84,-46`} stroke={col} strokeWidth={13} fill="none" strokeLinecap="round" /> : <path d={`M-70,${-st * .3} Q-120,${-60 - st * 3} -110,${-80 - st * 4}`} stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" />}
    <path d="M-80,0 Q-80,-40 -20,-42 L50,-40 Q90,-35 88,10 Q85,50 40,52 L-50,52 Q-82,48 -80,0Z" fill={col} />{lop && <ellipse cx={58} cy={18} rx={26} ry={30} fill="#e8dcc4" opacity={.85} />}
    <g transform={`translate(80,${-30 - b * 6}) rotate(${-b * 18})`}>
      <path d="M-10,-10 Q0,-60 40,-55 Q70,-50 78,-28 L96,-20 Q100,-8 92,-2 L60,0 Q20,20 -10,10Z" fill={col} />
      <path d={`M60,0 L94,${6 + b * 22} L66,${8 + b * 10}Z`} fill="#3a1010" opacity={b > .2 ? 1 : 0} />
      {lop ? <path d="M4,-48 Q-22,-40 -18,4 Q-6,8 10,-30Z" fill={mix(col, '#000000', .35)} /> : <path d="M8,-46 L-4,-84 L28,-56Z" fill={col} />}<circle cx={50} cy={-36} r={5} fill="#ffe8b0" /><circle cx={96} cy={-20} r={6} fill="#111" />
    </g></g>); };
export const Dogs: React.FC<ShotP> = ({ t }) => { const c: Cam = PLATES.avenue.cam(2.2); const [hx, hy] = handheld(t, 4, 'dg');
  return (<AbsoluteFill><Frame2 bg="#05070e" id="dg"><g transform={`translate(${hx},${hy})`}><Z z={1.18} y={1300}><Street3D id="avenue" t={2.2} bright={.95}>
    <Depth items={[...crowd(c, t, 40, 4, 500, 4200),
      { z: 330, el: <InWorld key="p1" c={c} who="c4" X={-260} Z={330} t={t} walk={.0001} seed={41} dark={.75} expr="shock" look={[.4, -.3]} arms={[{ hand: [-170, 330], pose: 'open_palm' }, { hand: [120, 560], pose: 'relaxed' }]} /> }]} />
  </Street3D>
    <Dog x={330} y={1520} s={.95} t={t} dir={1} col="#8a6a44" bark={1} seed={1} /><Dog x={740} y={1590} s={1.1} t={t + .2} dir={-1} col="#3a3430" bark={1} seed={2} /></Z>
    {/* голуби срываются с карниза целыми стаями */}
    <g style={{ filter: 'blur(.6px)' }}><Flock t={t} n={140} t0={.75} dx={1} dy={-.5} color="#14141c" /></g>
    <Grade o={.25} /><Vig /></g></Frame2></AbsoluteFill>); };

// ── КОШКИ: ныряют под припаркованные машины, одна путается в ногах прохожего ──
const Cat: React.FC<{ x: number; y: number; s: number; t: number; dir: 1 | -1; col: string; run?: boolean; arch?: number }> = ({ x, y, s, t, dir, col, run = true, arch = 0 }) => {
  const p = run ? t * 20 : 0; const a = arch * 30;
  return (<g transform={`translate(${x},${y}) scale(${s * dir},${s})`}><ellipse cx={0} cy={56} rx={60} ry={8} fill="#000" opacity={.4} />
    {[-34, -20, 26, 40].map((lx, i) => <path key={i} d={`M${lx},10 L${lx + Math.sin(p + i * 1.6) * 16},54`} stroke={col} strokeWidth={9} strokeLinecap="round" />)}
    <path d={`M-48,0 Q-50,${-26 - a} 0,${-30 - a} Q46,${-28 - a} 50,-4 Q48,16 0,16 Q-46,16 -48,0Z`} fill={col} />
    <path d={`M-46,-6 Q-90,${-20 - a * 2} -78,${-70 - a}`} stroke={col} strokeWidth={8} fill="none" strokeLinecap="round" />
    <g transform="translate(52,-18)"><circle r={22} fill={col} /><path d="M-14,-14 L-10,-36 L2,-18Z M6,-18 L16,-36 L18,-12Z" fill={col} /><circle cx={10} cy={-4} r={4} fill="#c8f060" /></g></g>); };
export const Cats: React.FC<ShotP> = ({ t }) => { const c: Cam = { ...PLATES.avenue.cam(3.2) }; const [hx, hy] = handheld(t, 4, 'ct');
  const tang = ease(t, .9, 1.4); const st = Math.sin(clamp((t - .9) / .6) * Math.PI) * 9;
  return (<AbsoluteFill><Frame2 bg="#05070e" id="ct"><g transform={`translate(${hx},${hy})`}><Z z={1.55} y={1500}><Street3D id="avenue" t={3.2} bright={.9}>
    <Depth items={[...crowd(c, t, 26, 5, 600, 4200),
      { z: 520, el: <Car key="pk" c={c} X={-470} Z={520} col="#5a5a64" front={false} on={0} t={t} id="ct" /> },
      { z: 420, el: <InWorld key="pp" c={c} who="g3" X={-60 + t * 60} Z={420} t={t} walk={tang < .3 ? 1 : 0} seed={51} dark={.7} expr={tang > .2 ? 'shock' : 'worried'} lean={st} look={[0, .5]}
        arms={tang > .2 ? [{ hand: [-200, 230], pose: 'open_palm', hint: [-1, -.3] }, { hand: [150, 470], pose: 'open_palm', hint: [1, .5] }] : undefined} /> }]} />
  </Street3D>
    <Cat x={lerp(820, 300, ease(t, 0, .8))} y={1500} s={1} t={t} dir={-1} col="#c8843a" />
    <Cat x={lerp(980, 380, ease(t, .2, 1.1))} y={1530} s={.9} t={t} dir={-1} col="#2a2624" />
    {/* третья — между ног прохожего, выгибает спину */}<Cat x={lerp(700, 560, ease(t, .5, 1.1)) + Math.sin(t * 9) * 12} y={1560} s={1.15} t={t} dir={t > 1.2 ? 1 : -1} col="#8a8a8a" run={t < 1.2 || t > 1.6} arch={t > 1.15 && t < 1.6 ? 1 : 0} /></Z>
    <Grade o={.28} /><Vig /></g></Frame2></AbsoluteFill>); };

// ── БЕГУЩИЙ МУЖЧИНА + ПЛАЧУЩИЙ РЕБЁНОК ──
export const Runner: React.FC<ShotP> = ({ t, T }) => { const c: Cam = PLATES.avenue.cam(2.8);
  if (t < 1.0) return (<AbsoluteFill><Frame2 bg="#05070e" id="rn"><Z z={1.12} y={1250}><Street3D id="avenue" t={2.8} bright={.95}>
    <Depth items={[...crowd(c, t, 36, 6, 500, 4200),
      { z: 1300 - t * 900, el: <InWorld key="rm" c={c} who="c2" X={260} Z={1300 - t * 900} t={t} walk={1} sp={3.6} seed={61} dark={.72} expr="shock" look={[.9, -.1]} hx={.9} lean={-6} /> }]} />
  </Street3D></Z><Grade o={.25} /><Vig /></Frame2></AbsoluteFill>);
  const k = t - 1.0; const sob = Math.sin(k * 14) * .5 + .5; const mo = ease(t, VO_AT('b6') - (T - t) + .3, VO_AT('b6') - (T - t) + 1.0); // v11: Бека задержался — из толпы мать
  return (<AbsoluteFill><Close t={k} T={T} who="kid" expr="sad" look={[0, -.25]} s={2.2} y={820 + sob * 10} bg={[1500, 900]} push={.05} key2="kd" out ots={null}
    arms={[{ hand: [-90, 200], pose: 'fist', view: 'back', hint: [-1, .3] }, { hand: [130, 560], pose: 'relaxed' }]} />
    {/* слёзы и силуэты взрослых, проходящих мимо */}<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {[0, 1].map(i => <ellipse key={i} cx={470 + i * 150} cy={760 + ((k * 260 + i * 80) % 160)} rx={6} ry={12} fill="#cfe8ff" opacity={.7} />)}
      {mo > 0 && <Person who="g3" x={lerp(-260, 250, mo)} y={830} s={2.3} t={t} expr="shock" seed={71} look={[.6, .2]} L={{ dark: .45 }} rimId="rimWarm" lean={-6 * mo}
        arms={[{ hand: [lerp(120, 330, mo), 420], pose: 'open_palm', hint: [1, .3] }, { hand: [lerp(60, 300, mo), 620], pose: 'open_palm', hint: [1, .6] }]} />}
      {mo === 0 && [0, 1].map(i => { const x = lerp(-300, 1400, ((k + i * .55) / 1.2) % 1); return <ellipse key={'s' + i} cx={x} cy={1100} rx={210} ry={900} fill="#030308" opacity={.85} style={{ filter: 'blur(14px)' }} />; })}
    </svg></AbsoluteFill>); };

// ── СУПЕРМАРКЕТ: из тёмных дверей выходят работники в фартуках и бейджах ──
const Apron: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-80,380 L80,380 L95,800 L-95,800Z" fill="#c83a2a" opacity={.92} /><path d="M-80,380 L-60,260 M80,380 L60,260" stroke="#c83a2a" strokeWidth={10} />
  <rect x={30} y={420} width={44} height={28} rx={4} fill="#f4f0e4" /><rect x={36} y={428} width={30} height={4} fill="#444" /><rect x={36} y={436} width={22} height={4} fill="#888" /></g>;
export const Shop: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 3, 'sh'); const out = ease(t, .1, 1.3);
  return (<AbsoluteFill><Frame2 bg="#05070e" id="sh"><g transform={`translate(${hx},${hy})`}>
    <g style={{ filter: 'blur(5px) brightness(.8)' }}><Z z={1.3} y={1100}><Street3D id="avenue" t={1.6} fg={false} /></Z></g>
    {/* фасад: тёмная витрина, раздвижные двери, вывеска без подсветки */}
    <rect x={0} y={260} width={1080} height={1240} fill="#14161e" />
    <rect x={40} y={300} width={1000} height={150} fill="#1e2a22" /><text x={540} y={405} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={96} fill="#3a4a3e" letterSpacing={8}>СУПЕРМАРКЕТ</text>
    {[[60, 480, 300], [720, 480, 300]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={760} fill="#0a0c12" stroke="#3a3e48" strokeWidth={10} />
      {Array.from({ length: 4 }, (_, j) => <rect key={j} x={x + 20} y={y + 60 + j * 170} width={w - 40} height={14} fill="#2a2c34" />)}</g>)}
    <rect x={380} y={480} width={320} height={1020} fill="#020204" />
    {/* v8: внутри не «чёрная дыра» — силуэты стеллажей и зелёная табличка выхода */}{[0, 1, 2].map(i => <rect key={'sh' + i} x={400 + i * 100} y={620 + i * 20} width={70} height={700 - i * 40} fill="#0c1014" stroke="#1a2228" strokeWidth={3} />)}<rect x={480} y={520} width={120} height={44} rx={6} fill="#1f8a4a" opacity={.75} /><text x={540} y={552} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#d8ffe4" opacity={.85}>ВЫХОД</text><rect x={380 - out * 150} y={480} width={160} height={1020} fill="#1a2030" opacity={.55} stroke="#4a5060" strokeWidth={6} />
    <rect x={540 + out * 150} y={480} width={160} height={1020} fill="#1a2030" opacity={.55} stroke="#4a5060" strokeWidth={6} />
    <rect x={0} y={1500} width={1080} height={420} fill="#0c0d12" />
    {/* работники: один выходит, второй выглядывает из дверей */}
    <g style={{ filter: 'brightness(.8)' }}><Person who="clerk" x={lerp(500, 380, out)} y={lerp(830, 880, out)} s={.74} t={t} expr="worried" look={[-.5, -.2]} hx={-.4} rimId="rimCold" seed={71}
      arms={[{ hand: [-150, 470], pose: 'open_palm', hint: [-1, .4] }, { hand: [150, 470], pose: 'open_palm', hint: [1, .4] }]} />
      <Apron x={lerp(500, 380, out)} y={lerp(830, 880, out)} s={.74} />
      <Person who="melon" x={640} y={800} s={.66} t={t} expr="shock" look={[.6, -.1]} rimId="rimCold" seed={72} arms={[{ hand: [-100, 560], pose: 'relaxed' }, { hand: [150, 160], pose: 'phone_grip', item: 'phoneScreen', itemOn: 1, hint: [1, -.2] }]} />
      <Apron x={640} y={800} s={.66} /></g>
    <Torch x={640 + 150 * .66} y={800 + 160 * .66} ang={Math.PI * .95} len={500} w={.25} id="sh2" o={.5} />
    <Torch x={1200} y={1200} ang={Math.PI * 1.08} len={900} w={.3} id="sh" o={.6} />
    <Grade o={.3} /><Vig /></g></Frame2></AbsoluteFill>); };

// ── ЛЮЛЬКА МОЙЩИКОВ на стеклянном фасаде: подъёмник встал, рабочие висят в воздухе ──
export const Cradle: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 2, 'cr'); const sw = Math.sin(t * 1.6) * 3;
  const tilt = (x: number, y: number) => [540 + (x - 540) * (1 - y / 4200), y] as const;
  return (<AbsoluteFill style={{ background: '#070a14' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><g transform={`translate(${hx},${hy})`}>
    <defs><linearGradient id="crg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1c2a44" /><stop offset=".6" stopColor="#0c1220" /><stop offset="1" stopColor="#141c30" /></linearGradient></defs>
    {/* стеклянная многоэтажка снизу вверх: сетка панелей в перспективе, в стекле — отражение облаков */}
    <path d={`M${tilt(-200, 2000)[0]},2000 L${tilt(-200, 0)[0]},0 L${tilt(1280, 0)[0]},0 L${tilt(1280, 2000)[0]},2000Z`} fill="url(#crg)" />
    {Array.from({ length: 16 * 22 }, (_, j) => { const i = j % 16, r = Math.floor(j / 16); const x0 = -200 + i * 98, x1 = x0 + 98; const y0 = 2000 - Math.pow(r / 21, .8) * 2000, y1 = 2000 - Math.pow((r + 1) / 21, .8) * 2000;
      const v = hash(j * 1.7); return <path key={'p' + j} d={`M${tilt(x0, y0)[0]},${y0} L${tilt(x1, y0)[0]},${y0} L${tilt(x1, y1)[0]},${y1} L${tilt(x0, y1)[0]},${y1}Z`} fill={v > .8 ? '#26385a' : v > .4 ? '#141e34' : '#0c1424'} opacity={.9} />; })}
    {Array.from({ length: 16 }, (_, i) => { const x = -200 + i * 98; return <line key={'v' + i} x1={tilt(x, 2000)[0]} y1={2000} x2={tilt(x, 0)[0]} y2={0} stroke="#05080e" strokeWidth={7} />; })}
    {Array.from({ length: 22 }, (_, i) => { const y = 2000 - Math.pow(i / 21, .8) * 2000; return <line key={'h' + i} x1={tilt(-200, y)[0]} y1={y} x2={tilt(1280, y)[0]} y2={y} stroke="#05080e" strokeWidth={6} />; })}
    {[[300, 600, 260], [760, 300, 200], [500, 1400, 300]].map(([x, y, r], i) => <ellipse key={i} cx={x + t * 8} cy={y} rx={r} ry={r * .35} fill="#4a5a7a" opacity={.22} style={{ filter: 'blur(30px)' }} />)}
    {/* тросы и люлька */}
    <g transform={`rotate(${sw} 540 -200)`}>
      <line x1={330} y1={-50} x2={330} y2={980} stroke="#c8c8d0" strokeWidth={4} /><line x1={750} y1={-50} x2={750} y2={980} stroke="#c8c8d0" strokeWidth={4} />
      <g transform="translate(0,0)">
        <Person who="wash" x={420} y={500} s={.5} t={t} expr="worried" look={[.6, -.2]} talk={t > .4 && t < 1.4} rimId="rimCold" seed={81} arms={[{ hand: [-140, 420], pose: 'fist', hint: [-1, .3] }, { hand: [160, 300], pose: 'open_palm', hint: [1, .2] }]} />
        <Person who="c4" x={660} y={505} s={.5} t={t} expr="shock" look={[-.6, .1]} hx={-.3} talk={t > 1.4} rimId="rimCold" seed={82} arms={[{ hand: [-160, 300], pose: 'open_palm', hint: [-1, .3] }, { hand: [140, 420], pose: 'fist' }]} />
        <rect x={290} y={880} width={500} height={110} fill="#c8a23a" stroke="#3a3020" strokeWidth={8} /><rect x={290} y={780} width={500} height={14} fill="#c8a23a" />
        {[0, 1, 2, 3, 4, 5].map(i => <line key={i} x1={300 + i * 96} y1={790} x2={300 + i * 96} y2={880} stroke="#c8a23a" strokeWidth={8} />)}
        <rect x={300} y={900} width={140} height={60} fill="#2a2a30" /><circle cx={330} cy={930} r={10} fill="#3a1010" />
      </g></g>
    {/* снизу — головы людей, задравших голову */}
    {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={80 + i * 160 + hash(i) * 40} cy={1880 - hash(i + 3) * 40} rx={80} ry={95} fill="#030308" />)}
    <Torch x={540} y={1900} ang={-Math.PI / 2 - .05} len={1400} w={.2} id="cr" o={.5} />
  </g><Vig /></svg></AbsoluteFill>); };

// ── ФРАНЦУЗСКИЕ ТУРИСТЫ: останавливаются прямо перед ребятами, спрашивают по-английски ──
export const Tour: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 3, 'tu'); const ar = ease(t, 0, .4); const talk = t > .3 && t < 3.6;
  return (<AbsoluteFill><Frame2 bg="#05070e" id="tu"><g transform={`translate(${hx},${hy})`}>
    <g style={{ filter: 'blur(6px) brightness(.85)' }}><Z z={1.25} y={1150}><Street3D id="avenue" t={2.5} fg={false} /></Z></g>
    <Person who="tour2" x={lerp(900, 760, ar)} y={700} s={.95} t={t} expr="worried" look={[-.4, .1]} rimId="rimCold" seed={91}
      arms={[{ hand: [-90, 560], pose: 'relaxed' }, { hand: [60, 330], pose: 'phone_grip', item: 'phoneScreen', itemOn: .6, hint: [1, .5] }]} />
    <Person who="tour1" x={lerp(180, 360, ar)} y={640} s={1.05} t={t} expr="worried" look={[.2, 0]} talk={talk} rimId="rimCold" seed={92}
      arms={[{ hand: [-210, 160], pose: 'open_palm', hint: [-1, .2] }, { hand: [120, 300 + Math.sin(t * 3) * 25], pose: 'open_palm', hint: [1, .5] }]} />
    {/* плечо Диаса на переднем плане */}<ellipse cx={1020} cy={1750} rx={300} ry={360} fill="#151a28" />
    <Torch x={1060} y={1500} ang={Math.PI * 1.16} len={900} w={.26} id="tu" o={.7} />
    <Grade o={.25} /><Vig /></g></Frame2>
    {/* перевод под английской репликой */}
    {t > .35 && <div style={{ position: 'absolute', left: 70, right: 70, top: 1700, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 44, lineHeight: 1.2, color: '#fff', background: 'rgba(8,10,16,.72)', borderRadius: 18, padding: '14px 22px', textShadow: '0 2px 8px #000', opacity: ease(t, .35, .6) }}>{/* v8: перевод крупно, на плашке — читается с телефона */}
      Извините… что происходит? Ни света, ни вайфая… это нормально?</div>}</AbsoluteFill>); };

// ── ТРОЛЛЕЙБУС: штанги слетели и искрят, пассажиры высыпают, кондуктор бежит за безбилетником ──
const Trolleybus: React.FC<{ t: number }> = ({ t }) => { const sp = Math.sin(t * 31) > .3;
  return (<g>
    <line x1={-400} y1={190} x2={1500} y2={150} stroke="#7a808c" strokeWidth={5} /><line x1={-400} y1={250} x2={1500} y2={210} stroke="#7a808c" strokeWidth={5} />{/* v8: контактная сеть видна — это троллейбус, не фургон */}
    {/* корпус */}
    <path d="M-60,560 L840,520 Q900,520 905,580 L920,1180 L-60,1220Z" fill="#c8c4b8" /><path d="M-60,560 L840,520 Q900,520 905,580 L907,640 L-60,680Z" fill="#a8a498" />
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-30 + i * 170} y={690} width={140} height={230} fill="#0e1018" />)}
    <rect x={260} y={700} width={150} height={470} fill="#06070a" /><rect x={260 - ease(t, 0, .3) * 60} y={700} width={70} height={470} fill="#1a1e28" opacity={.7} />
    <rect x={-60} y={980} width={980} height={50} fill="#2a6ab0" /><rect x={-60} y={1170} width={980} height={60} fill="#3a3a40" />
    {[110, 760].map((x, i) => <g key={i}><circle cx={x} cy={1230} r={78} fill="#111" /><circle cx={x} cy={1230} r={34} fill="#555" /></g>)}
    {/* штанги: одна задрана вверх, вторая висит, на конце — искры */}
    <rect x={470} y={500} width={110} height={26} rx={6} fill="#5a5e68" /><line x1={500} y1={510} x2={980} y2={180} stroke="#8a8e98" strokeWidth={11} /><line x1={540} y1={510} x2={1060} y2={470} stroke="#8a8e98" strokeWidth={11} />
    {sp && <g style={{ mixBlendMode: 'screen' } as any}><circle cx={980} cy={180} r={36} fill="#bfe8ff" opacity={.9} style={{ filter: 'blur(6px)' }} />
      {Array.from({ length: 9 }, (_, i) => { const a = hash(i + Math.floor(t * 30)) * Math.PI * 2, r = 40 + hash(i * 7 + Math.floor(t * 30)) * 90; return <line key={i} x1={980} y1={180} x2={980 + Math.cos(a) * r} y2={180 + Math.sin(a) * r + r * .4} stroke="#e8f6ff" strokeWidth={3} />; })}</g>}
    {sp && <rect width={1080} height={1920} fill="#9ad8ff" opacity={.06} />}
  </g>); };
export const Trolley: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 4, 'tb'); const run = ease(t, .9, 4.2);
  const pax: [Who, number, number][] = [['g2', 300, .1], ['c1', 360, .35], ['g6', 320, .6]];
  return (<AbsoluteFill><Frame2 bg="#05070e" id="tb"><g transform={`translate(${hx},${hy})`}>
    <g style={{ filter: 'brightness(.75)' }}><Z z={1.1} y={1150}><Street3D id="avenue" t={3.6} fg={false} /></Z></g>
    <g transform="translate(140,420) scale(.72)" style={{ filter: 'brightness(.6) saturate(.8)' }}><Trolleybus t={t} /></g>
    {pax.map(([w, x, d], i) => { const k = ease(t, d, d + .7); return <Person key={w} who={w} x={x + 90 + k * (120 + i * 150)} y={980 + k * 120} s={.36 + k * .06} t={t} expr="worried" look={[.5, 0]} rimId="rimCold" seed={100 + i} /> })}
    {/* безбилетник убегает, кондуктор — за ним, машет руками и кричит */}
    <Person who="thief" x={lerp(640, 1300, ease(t, .15, 1.5))} y={lerp(1100, 1180, ease(t, .15, 1.5))} s={.55} t={t} expr="grin" look={[-.9, 0]} hx={-.8} seed={111} rimId="rimCold"
      rig={walkRig(t, LOOKS.thief.sw, 3.4, 0, 1.3)} arms={walkArms(t, LOOKS.thief.sw, 3.4, 0, 0, 1.4)} />
    <Person who="cond" x={lerp(330, 900, run)} y={lerp(1060, 1180, run)} s={.66} t={t} expr="annoyed" look={[.8, -.1]} talk={t > .8} seed={112} rimId="rimCold"
      rig={walkRig(t, LOOKS.cond.sw, 2.8, .5, run > 0 && run < 1 ? 1.2 : .3)}
      arms={[{ hand: [-120 + Math.sin(t * 5) * 70, -40 + Math.abs(Math.sin(t * 5)) * 40], pose: 'open_palm', view: 'palm', hint: [-1, -.3] }, walkArms(t, LOOKS.cond.sw, 2.8, .5, 0, 1.2)[1]]} />
    <Grade o={.28} /><Vig /></g></Frame2></AbsoluteFill>); };

// ── ТЕРМИНАЛ: карту прикладывают снова и снова, экран мёртвый ──
export const Term: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 3, 'tm'); const tap = Math.max(0, Math.sin(t * Math.PI / .4 - .5)); const L = LOOKS.c3;
  const card = <g transform="rotate(-8)"><rect x={-110} y={-70} width={220} height={140} rx={14} fill="#2a5ab0" /><rect x={-80} y={-30} width={46} height={34} rx={6} fill="#d8b860" /><rect x={-80} y={30} width={150} height={10} fill="#8ab0e8" /></g>;
  return (<AbsoluteFill style={{ background: '#08090e' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><g transform={`translate(${hx},${hy})`}>
    <rect x={0} y={1180} width={1080} height={740} fill="#2a1e16" />
    {/* терминал: тёмный экран, кнопки, ни одного огонька */}
    <g transform="translate(540,1120) rotate(-6)"><rect x={-210} y={-380} width={420} height={680} rx={48} fill="#1c1d22" /><rect x={-170} y={-330} width={340} height={230} rx={14} fill="#06070a" />
      <text x={0} y={-200} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} fill="#1a1c22">· · ·</text>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-150 + (i % 3) * 110} y={-50 + Math.floor(i / 3) * 80} width={80} height={56} rx={10} fill="#2c2e34" />)}</g>
    <g transform={`translate(${560 - tap * 20},${lerp(700, 860, tap)})`}><CloseArm a={[-640, -700]} w={[-40, -30]} r={140} cuff={.4} sleeve={L.top} skin={L.skin} pose="pinch" view="back" flip={1} lt={lightOf({ dark: .5, dir: [-.6, -.8] })} id="tm" item={card} /></g>
    <Torch x={-100} y={300} ang={.9} len={1500} w={.3} id="tm" o={.6} />
  </g><Vig /></svg></AbsoluteFill>); };

// ── ОФИЦИАНТ с горячим чайником у тёмного кафе ──
export const Tea: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 3, 'te');
  const pot = <g><path d="M-46,10 Q-50,-60 0,-62 Q50,-60 46,10" stroke="#9a968c" strokeWidth={12} fill="none" />
    <path d="M-95,120 Q-100,20 0,18 Q100,20 95,120 Q90,190 0,192 Q-90,190 -95,120Z" fill="#e4e0d6" /><path d="M-95,120 Q-90,190 0,192 Q90,190 95,120 Q60,170 0,172 Q-60,170 -95,120Z" fill="#b4b0a6" />
    <ellipse cx={0} cy={22} rx={50} ry={12} fill="#c8c4ba" /><circle cx={0} cy={10} r={10} fill="#a8a49a" />
    <path d="M-88,110 Q-150,90 -170,30 L-150,24 Q-138,70 -84,84Z" fill="#d4d0c6" /><path d="M-40,90 Q0,70 40,90" stroke="#8a3a2a" strokeWidth={8} fill="none" /></g>;
  return (<AbsoluteFill><Frame2 bg="#05070e" id="te"><g transform={`translate(${hx},${hy})`}>
    <g style={{ filter: 'blur(5px) brightness(.8)' }}><Z z={1.35} y={1200}><Street3D id="avenue" t={0.8} fg={false} /></Z></g>
    <rect x={0} y={300} width={430} height={1300} fill="#1a1410" /><rect x={40} y={380} width={350} height={500} fill="#0a0806" /><text x={215} y={360} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={58} fill="#4a3a28">КАФЕ</text>
    {[[90, 1000], [300, 1040]].map(([x, y], i) => <g key={i}><rect x={x - 70} y={y} width={140} height={14} fill="#3a2a1c" /><rect x={x - 6} y={y} width={12} height={180} fill="#3a2a1c" /></g>)}
    <Person who="waiter" x={620} y={620} s={1.0} t={t} expr="worried" look={[Math.sin(t * 2.4) * .6, -.1]} rimId="rimCold" seed={121}
      arms={[{ hand: [-110, 560], pose: 'relaxed' }, { hand: [170, 420], pose: 'fist', item: pot, itemUpright: true, hint: [1, .5] }]} />
    {/* пар от чайника */}{Array.from({ length: 5 }, (_, i) => { const k = ((t * .8 + i * .2) % 1); return <ellipse key={i} cx={630 + Math.sin(t * 2 + i) * 20} cy={1080 - k * 320} rx={30 + k * 50} ry={40 + k * 40} fill="#e8eef8" opacity={.25 * (1 - k)} style={{ filter: 'blur(12px)' }} />; })}
    <Torch x={1150} y={700} ang={Math.PI * .95} len={900} w={.32} id="te" o={.6} />
    <Grade o={.25} /><Vig /></g></Frame2></AbsoluteFill>); };

// ── ЖЕНЩИНА С АРБУЗОМ посреди улицы, вокруг машины и люди ──
export const Melon: React.FC<ShotP> = ({ t }) => { const c: Cam = PLATES.avenue.cam(1.8); const [hx, hy] = handheld(t, 3, 'ml');
  return (<AbsoluteFill><Frame2 bg="#05070e" id="ml"><g transform={`translate(${hx},${hy})`}><Z z={1.9} x={560} y={1330}><Street3D id="avenue" t={1.8}>
    <Depth items={[...crowd(c, t, 30, 7, 900, 4200),
      ...[[-380, 1500, '#6a6a70'], [380, 1300, '#2a3a5a'], [-360, 2600, '#5a2a2a']].map(([X, Zz, col], i) => ({ z: +Zz, el: <g key={'mc' + i}><HeadBeam c={c} X={+X} Z={+Zz} id="ml" o={.8} /><Car c={c} X={+X} Z={+Zz} col={'' + col} t={t} id="ml" /></g> })),
      ...[0, 1, 2].map(i => ({ z: 420 + i * 160, el: <Walker key={'mw' + i} c={c} X={lerp(-700, 700, ((t * .35 + i * .33) % 1)) * (i % 2 ? 1 : -1)} Z={420 + i * 160} t={t} seed={130 + i} dir={i % 2 ? 1 : -1} /> })),
      { z: 560, el: <InWorld key="mel" c={c} who="melon" X={20} Z={250} t={t} walk={.0001} seed={131} dark={.68} expr="worried" look={[Math.sin(t * 2) * .5, -.1]}
        arms={[{ hand: [-120, 470], pose: 'open_palm', view: 'palm', hint: [-1, .5] }, { hand: [120, 480], pose: 'open_palm', view: 'palm', hint: [1, .5] }]} /> },
      { z: 235, el: <g key="wm">{(() => { const [x, yf, k] = P(c)(20, 0, 250); const sc = k * 175 / 1130; const y = yf - (1022 - 500) * sc, r = 150 * sc; return <g><circle cx={x} cy={y} r={r} fill="#2a6a2a" />{[-.6, -.2, .2, .6].map(d => <path key={d} d={`M${x + d * r},${y - r * Math.sqrt(1 - d * d)} Q${x + d * r * 1.2},${y} ${x + d * r},${y + r * Math.sqrt(1 - d * d)}`} stroke="#123a12" strokeWidth={r * .12} fill="none" />)}<ellipse cx={x - r * .35} cy={y - r * .4} rx={r * .25} ry={r * .12} fill="#fff" opacity={.18} /></g>; })()}</g> }]} />
  </Street3D></Z><Grade o={.25} /><Vig /></g></Frame2></AbsoluteFill>); };

// ── ВСТАВШАЯ ПРОБКА: светофор не горит, машины стоят с фарами, пешеходы бегут прямо перед бамперами ──
export const Traffic: React.FC<ShotP> = ({ t }) => { const c: Cam = PLATES.avenue.cam(3.0); const [hx, hy] = handheld(t, 3, 'tf');
  const cars: [number, number, string][] = [[-200, 700, '#8a8a90'], [200, 820, '#2a3a5a'], [-200, 1500, '#5a2a2a'], [200, 1650, '#3a4a3a'], [-200, 2400, '#6a6a70'], [200, 2600, '#2a2a30'], [-200, 3400, '#7a6a50'], [200, 3600, '#4a4a5a']];
  return (<AbsoluteFill><Frame2 bg="#05070e" id="tf"><g transform={`translate(${hx},${hy})`}><Street3D id="avenue" t={3.0}>
    <Depth items={[...crowd(c, t, 30, 8, 600, 4200),
      ...cars.map(([X, Zz, col], i) => ({ z: Zz, el: <g key={'tc' + i}><HeadBeam c={c} X={X} Z={Zz} id="tf" len={700} o={.9} /><Car c={c} X={X} Z={Zz} col={col} t={t} id="tf" brake={1} /></g> })),
      ...Array.from({ length: 6 }, (_, i) => { const Zz = 560 + (i % 3) * 820 - 40; const k = ((t * .45 + i * .27) % 1);
        return { z: Zz, el: <Walker key={'tw' + i} c={c} X={lerp(-900, 900, i % 2 ? 1 - k : k)} Z={Zz} t={t} seed={140 + i} run={1} dir={i % 2 ? -1 : 1} back={false} /> }; })]} />
  </Street3D>
    {/* мёртвый светофор на переднем плане */}<g><rect x={890} y={300} width={22} height={1700} fill="#0e0f14" /><rect x={830} y={300} width={140} height={360} rx={20} fill="#16171d" />
      {[0, 1, 2].map(i => <circle key={i} cx={900} cy={370 + i * 110} r={40} fill="#0a0a0e" stroke="#26272e" strokeWidth={6} />)}</g>
    <Grade o={.25} /><Vig /></g></Frame2></AbsoluteFill>); };

// ── КАРТОЧКА НУРСУЛТАНА: проездной метро — «Байконур», поезд встал ──
const MetroCard: React.FC<{ t: number; a: number }> = ({ t, a }) => { if (t < a) return null; const k = ease(t, a, a + .35); const st = ['Райымбек', 'Жибек Жолы', 'Алмалы', 'Абай', 'Байконур'];
  const run = ease(t, a + .2, a + 1.1); const stop = t > a + 1.1;
  return (<div style={{ position: 'absolute', left: 560, top: 860, width: 480, transform: `translateX(${(1 - k) * 120}px) rotate(4deg)`, opacity: k, borderRadius: 30, background: 'linear-gradient(160deg,#1a1c22,#0b0c10)', border: '4px solid #2a2e36', padding: '22px 26px', boxShadow: '0 20px 40px rgba(0,0,0,.6)', fontFamily: 'JBM', fontWeight: 800, color: '#f2efe8' }}>
    <div style={{ fontSize: 20, letterSpacing: 3, color: '#e5383b' }}>● МЕТРО · 20:03</div>
    <div style={{ fontFamily: 'Unb', fontWeight: 900, fontSize: 52, marginTop: 6 }}>НУРСУЛТАН</div>
    <div style={{ fontSize: 22, color: '#9aa0ac' }}>друг · живёт в Калкамане</div>
    <svg width={420} height={110} style={{ display: 'block', marginTop: 12 }}><line x1={20} y1={40} x2={400} y2={40} stroke="#3a3e48" strokeWidth={10} strokeLinecap="round" />
      <line x1={20} y1={40} x2={20 + 380 * run * .92} y2={40} stroke="#e5383b" strokeWidth={10} strokeLinecap="round" />
      {st.map((s, i) => <g key={s}><circle cx={20 + i * 95} cy={40} r={11} fill={i * 95 <= 380 * run * .92 ? '#e5383b' : '#3a3e48'} stroke="#0b0c10" strokeWidth={4} />
        <text x={20 + i * 95} y={90} textAnchor="middle" fontSize={i === 4 ? 19 : 15} fill={i === 4 ? '#f2efe8' : '#7a808c'} fontFamily="JBM" fontWeight={800}>{s}</text></g>)}
      {stop && <rect x={20 + 380 * .92 - 16} y={24} width={32} height={32} rx={6} fill="#0b0c10" stroke="#e5383b" strokeWidth={4} opacity={Math.sin(t * 18) > 0 ? 1 : .3} />}</svg>
    {stop && <div style={{ marginTop: 8, fontSize: 25, color: '#e5383b' }}>✕ поезд встал · свет погас</div>}
  </div>); };
export const Tag7: React.FC<ShotP> = ({ t, T }) => { const br = Math.sin(t * 8) * .5 + .5;
  return (<AbsoluteFill><Close t={t} T={T} who="alish" expr={t < 1.0 ? 'shock' : 'worried'} look={[.3, .1]} s={2.0} y={720 + br * 12} bg={[1700, 860]} push={.08}
    arms={[{ hand: [-120, 560], pose: 'relaxed' }, { hand: [100, 300], pose: 'fist', hint: [1, -.2] }]} /><MetroCard t={t} a={.25} /></AbsoluteFill>); };
