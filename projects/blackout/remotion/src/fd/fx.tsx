// филлер v2: эффекты поверх кадра (дождь, листья, пылинки в луче, бумажки, эхо смеха) и предметы в руке (зонт, записка, шапка)
import React from 'react';
import { FT } from './ftext';
import { Person, Who } from '../s1/rig';

const h = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
// дождь: косые штрихи разной глубины + брызги у земли
export const Rain: React.FC<{ t: number; n?: number; o?: number; slant?: number; ground?: number }> = ({ t, n = 140, o = .5, slant = .18, ground = 1700 }) => (<g opacity={o}>
  {Array.from({ length: n }, (_, i) => { const d = .4 + h(i) * .6, sp = 2600 * d, L = 40 + 70 * d; const y = ((h(i, 2) * 2400 + t * sp) % 2400) - 300; const x = h(i, 3) * 1300 - 110 + y * slant;
    return <line key={i} x1={x} y1={y} x2={x - L * slant} y2={y - L} stroke="#DCE8F4" strokeWidth={1 + d * 1.6} opacity={.35 + d * .5} strokeLinecap="round" />; })}
  {Array.from({ length: 22 }, (_, i) => { const k = (t * 3 + h(i, 5)) % 1; return <ellipse key={'s' + i} cx={h(i, 6) * 1080} cy={ground + h(i, 7) * 200} rx={4 + k * 16} ry={1.5 + k * 4} fill="none" stroke="#DCE8F4" strokeWidth={1.5} opacity={.6 * (1 - k)} />; })}</g>);
// осенние листья тополя
export const Leaves: React.FC<{ t: number; n?: number }> = ({ t, n = 18 }) => (<g>{Array.from({ length: n }, (_, i) => { const y = ((h(i) * 2200 + t * (120 + h(i, 2) * 90)) % 2200) - 200; const x = h(i, 3) * 1080 + Math.sin(t * 1.5 + i) * 60; const r = t * 120 * (h(i, 4) - .5) * 4;
  return <path key={i} transform={`translate(${x},${y}) rotate(${r}) scale(${.6 + h(i, 5) * .8})`} d="M0,-14 Q10,-4 0,14 Q-10,-4 0,-14Z" fill={['#D8A030', '#C8782A', '#E8C050'][i % 3]} opacity={.85} />; })}</g>);
// пылинки в солнечном луче (окно слева)
export const Dust: React.FC<{ t: number; n?: number; box?: [number, number, number, number] }> = ({ t, n = 40, box = [0, 300, 700, 1300] }) => (<g>{Array.from({ length: n }, (_, i) => { const x = box[0] + h(i) * box[2] + Math.sin(t * .4 + i) * 30, y = box[1] + ((h(i, 2) * box[3] + t * 12 * (h(i, 3) - .3)) % box[3]);
  return <circle key={i} cx={x} cy={y} r={1.5 + h(i, 4) * 2.5} fill="#FFF4D0" opacity={.25 + .45 * (.5 + .5 * Math.sin(t * 2 + i))} />; })}</g>);
// бумажки/конфетти от смеха класса
export const PaperBits: React.FC<{ t: number; t0?: number; n?: number }> = ({ t, t0 = 0, n = 16 }) => { const k = t - t0; if (k < 0) return null; return (<g>{Array.from({ length: n }, (_, i) => {
  const vx = (h(i) - .5) * 700, vy = -500 - h(i, 2) * 500; const x = 540 + h(i, 3) * 300 - 150 + vx * k, y = 900 + vy * k + 900 * k * k; if (y > 2000) return null;
  return <rect key={i} x={x} y={y} width={22} height={16} rx={2} fill={i % 3 ? '#F4F0E4' : '#CFE0F4'} transform={`rotate(${k * 400 * (h(i, 4) - .5)},${x + 11},${y + 8})`} opacity={.9} />; })}</g>); };

// эхо смеха: серый кадр + полупрозрачные лица смеющихся по краям, лёгкая дрожь (k — сила 0…1)
const ECHO_WHO: Who[] = ['timur', 'k4', 'k3', 'k2', 'k6', 'k1'];
export const EchoFaces: React.FC<{ t: number; k: number }> = ({ t, k }) => k <= 0 ? null : (<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
  <defs><radialGradient id="echoV" cx=".5" cy=".5" r=".7"><stop offset=".45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".8" /></radialGradient></defs>
  <rect width={1080} height={1920} fill="url(#echoV)" opacity={k} />
  {ECHO_WHO.map((w, i) => { const a = i / ECHO_WHO.length * 6.283 + t * .35; const x = 540 + Math.cos(a) * 470, y = 900 + Math.sin(a) * 760; const s = 1.1 + .25 * Math.sin(t * 7 + i);
    return <g key={w} opacity={k * .55} style={{ filter: 'grayscale(1) blur(1.5px)' }}><Person who={w} x={x} y={y - 60} s={s} t={t * 3} expr="grin" talk seed={i} noBody /></g>; })}</svg>);

// предметы в руке (единицы Person)
export const Umbrella: React.FC<{ open?: number }> = ({ open = 1 }) => <g><line x1={0} y1={20} x2={0} y2={-420} stroke="#2A2A30" strokeWidth={10} /><path d="M0,30 q0,30 -24,24" stroke="#2A2A30" strokeWidth={9} fill="none" />
  <path d={`M${-300 * open},-330 Q0,${-560} ${300 * open},-330 Q${225 * open},-360 ${150 * open},-335 Q${75 * open},-365 0,-335 Q${-75 * open},-365 ${-150 * open},-335 Q${-225 * open},-360 ${-300 * open},-330Z`} fill="#1E3A7A" stroke="#0E1E4A" strokeWidth={5} />
  {[-150, 0, 150].map(x => <line key={x} x1={0} y1={-455} x2={x * open} y2={-336} stroke="#2E4A8A" strokeWidth={4} />)}</g>;
// v3 (2026-12-12, «проваливается в руку»): предмет рисуется от точки хвата (0,0) — записку держат за верхний край, тело уходит от кисти (+y)
// записка «Спасибо, Диас» — синей ручкой от руки (2026-12-13). old — та же бумажка через 7 лет: выцвела, сгибы крест-накрест (носит в чехле), надорван угол, чернила бледнее
// размер: записка-стикер ≈ ладонь (2026-12-13: «стикер это как ладонь человека»). В руке персонажа (at='grip') s ≤ .6, иначе PROP-ошибка в layercheck.
export const NOTE_GRIP_MAX = .6;
export const Note: React.FC<{ s?: number; text?: boolean; at?: 'grip' | 'center'; old?: boolean }> = ({ s = 1, text = true, at = 'grip', old = false }) => {
  if (at === 'grip' && s > NOTE_GRIP_MAX) console.warn(`PROP записка в руке s=${s} > ${NOTE_GRIP_MAX} (больше ладони)`);
  // v5e («ещё потрепаннее, 7 лет лежит»): пожелтела к краям, рваный край, оторван угол, сгиб надорван и подклеен скотчем, кофейное кольцо, чернила выцвели и поплыли
  const paper = old ? '#DCC584' : '#FFE45A', edge = old ? '#9A8450' : '#D8B830', ink = old ? '#4A5A8A' : '#1D3FA8', io = old ? .58 : .95;
  const body = old ? 'M-57,-58 L-40,-60 L-22,-58 L-6,-61 L12,-59 L30,-61 L38,-57 L44,-46 L52,-44 L58,-36 L60,-20 L58,-2 L61,14 L59,32 L60,48 L56,58 L38,60 L20,57 L4,60 L-14,58 L-30,61 L-44,58 L-52,60 L-60,52 L-58,36 L-61,18 L-59,4 L-62,-2 L-58,-10 L-61,-26 L-58,-42 L-61,-52Z' : 'M-60,-60 L60,-60 L60,60 L-60,60Z';
  return <g transform={`scale(${s}) ${at === 'grip' ? 'translate(4,52) ' : ''}rotate(-6)`}>
    {old && <defs><radialGradient id="noteAge" cx=".45" cy=".45" r=".7"><stop offset="0" stopColor="#F2E2A8" stopOpacity={.55} /><stop offset=".6" stopColor="#C8A860" stopOpacity={0} /><stop offset="1" stopColor="#7A5A28" stopOpacity={.55} /></radialGradient></defs>}
    <path d={body} fill={paper} stroke={edge} strokeWidth={old ? 2 : 3} strokeLinejoin="round" />
    {old ? <g>{/* старение к краям */}<path d={body} fill="url(#noteAge)" />
      {/* сгибы вчетверо + диагональ, вытертые до белёсого */}
      <path d="M-60,1 L60,-1 M1,-60 L-1,59 M-56,-54 L54,52" stroke="#8A7440" strokeWidth={2.2} opacity={.6} /><path d="M-60,3.5 L60,1.5 M3.5,-60 L1.5,59" stroke="#FFF4D0" strokeWidth={2.4} opacity={.55} />
      <path d="M-60,-1 L-34,0" stroke="#5A4420" strokeWidth={1.4} opacity={.8} />{/* надрыв по сгибу */}
      <rect x={-58} y={-8} width={34} height={16} fill="#F4F0D8" opacity={.38} stroke="#E8E0C0" strokeWidth={1} transform="rotate(-3)" />{/* скотч поверх надрыва */}
      {/* оторванный угол справа сверху — тёмная тень под ним */}<path d="M38,-57 L44,-46 L52,-44" stroke="#6A5020" strokeWidth={1.6} fill="none" opacity={.7} />
      {/* кофейное кольцо, пятна, графит от чехла */}
      <circle cx={30} cy={34} r={15} fill="none" stroke="#8A6030" strokeWidth={2.6} opacity={.3} /><ellipse cx={-36} cy={40} rx={9} ry={6} fill="#7A5A28" opacity={.22} />
      <rect x={-50} y={-50} width={100} height={100} rx={20} fill="none" stroke="#6A6A70" strokeWidth={3} opacity={.12} />{/* след от чехла телефона */}
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-50 + ((i * 37) % 100)} cy={-48 + ((i * 53) % 96)} r={.9 + (i % 3) * .5} fill="#5A4A30" opacity={.35} />)}
      <path d="M-57,-58 Q-30,-55 -6,-61 Q20,-56 38,-57" stroke="#FFF6D8" strokeWidth={2.5} fill="none" opacity={.45} /></g>
      : <path d="M-60,40 L-40,60" stroke={edge} strokeWidth={3} />}
    {text && <g fill={ink} opacity={io} fontFamily="HandC, HandL" fontWeight={600} style={old ? { filter: 'blur(.5px)' } : undefined}>
      <FT mw={106} x={-52} y={-16} fontSize={29} transform="rotate(-4)">Спасибо,</FT>
      <FT mw={90} x={-46} y={26} fontSize={36} transform="rotate(-3)">Диас</FT>
      <g transform="translate(44,14) rotate(-8) scale(.85)" stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round"><path d="M-12,-2 C-13,-14 11,-15 12,-2 C13,10 -10,13 -12,0" /><path d="M-5,-5 l0,2 M5,-5 l0,2" /><path d="M-6,3 Q0,8 6,3" /></g>
      <path d="M-40,40 Q-10,36 30,40" stroke={ink} strokeWidth={2.5} fill="none" opacity={.6} strokeLinecap="round" /></g>}
  </g>; };
export const Notebooks: React.FC<{ at?: 'grip' | 'center' }> = ({ at = 'grip' }) => <g transform={at === 'grip' ? 'translate(105,30)' : undefined}><rect x={-130} y={-30} width={260} height={30} rx={4} fill="#3A6AB0" /><rect x={-124} y={-56} width={250} height={26} rx={4} fill="#C83A3A" /><rect x={-118} y={-78} width={240} height={22} rx={4} fill="#EEE" /></g>;
export const BeanieItem: React.FC = () => <g><path d="M-70,20 Q-76,-60 0,-66 Q76,-60 70,20Z" fill="#B8782A" /><rect x={-74} y={8} width={148} height={26} rx={8} fill="#9A6020" /></g>;
