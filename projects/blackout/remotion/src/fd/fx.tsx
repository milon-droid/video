// филлер v2: эффекты поверх кадра (дождь, листья, пылинки в луче, бумажки, эхо смеха) и предметы в руке (зонт, записка, шапка)
import React from 'react';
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
export const Note: React.FC<{ s?: number; text?: boolean; at?: 'grip' | 'center' }> = ({ s = 1, text = true, at = 'grip' }) => <g transform={`scale(${s}) ${at === 'grip' ? 'translate(4,52) ' : ''}rotate(-6)`}><rect x={-60} y={-60} width={120} height={120} fill="#FFE45A" stroke="#D8B830" strokeWidth={3} />
  <path d="M-60,40 L-40,60" stroke="#D8B830" strokeWidth={3} />{text && <><text x={0} y={-14} textAnchor="middle" fontFamily="Rub" fontWeight={600} fontSize={22} fill="#2A2A6A" style={{ fontStyle: 'italic' }}>Спасибо,</text>
  <text x={0} y={16} textAnchor="middle" fontFamily="Rub" fontWeight={600} fontSize={22} fill="#2A2A6A" style={{ fontStyle: 'italic' }}>Диас 🙂</text></>}</g>;
export const Notebooks: React.FC<{ at?: 'grip' | 'center' }> = ({ at = 'grip' }) => <g transform={at === 'grip' ? 'translate(105,30)' : undefined}><rect x={-130} y={-30} width={260} height={30} rx={4} fill="#3A6AB0" /><rect x={-124} y={-56} width={250} height={26} rx={4} fill="#C83A3A" /><rect x={-118} y={-78} width={240} height={22} rx={4} fill="#EEE" /></g>;
export const BeanieItem: React.FC = () => <g><path d="M-70,20 Q-76,-60 0,-66 Q76,-60 70,20Z" fill="#B8782A" /><rect x={-74} y={8} width={148} height={26} rx={8} fill="#9A6020" /></g>;
