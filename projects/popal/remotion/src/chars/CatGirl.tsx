// Кошкодевочки (чиби) и облачко мыслей — v15 (2026-12-01, «пусть ГГ задумается… кошки-девушки там его гладят, целуют»)
import React from 'react';
import { Glow } from '../bg/Bg';

// чиби-кошкодевочка: начало — низ платья по центру; pet 0…1 — рука гладит (вытянута влево), kiss — тянется губами (0…1)
export const CatGirl: React.FC<{ x: number; y: number; s?: number; t: number; hair: string; dress: string; flip?: boolean; pet?: number; kiss?: number }> = ({ x, y, s = 1, t, hair, dress, flip, pet = 0, kiss = 0 }) => {
  const tail = Math.sin(t * 4 + x) * 18, hand = pet * Math.sin(t * 9) * 14, lean = kiss * 14;
  return (<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${-lean})`}>
    <path d={`M30,-40 C90,-60 ${110 + tail},-140 ${80 + tail},-190`} stroke={hair} strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M-60,0 L-40,-110 Q0,-130 40,-110 L60,0 Z" fill={dress} /><path d="M-60,0 Q0,14 60,0" stroke="#fff" strokeWidth={8} fill="none" opacity={.8} />
    <path d={`M-30,-100 Q${-80 - pet * 30},${-140 - pet * 90} ${-96 - pet * 40},${-150 - pet * 150 + hand}`} stroke="#ffe2c8" strokeWidth={16} fill="none" strokeLinecap="round" />
    <circle cx={-96 - pet * 40} cy={-150 - pet * 150 + hand} r={11} fill="#ffe2c8" />
    <path d="M-60,-170 Q-70,-80 -40,-90 L40,-90 Q70,-80 60,-170 Z" fill={hair} />
    <circle cx={0} cy={-170} r={62} fill="#ffe2c8" />
    <path d="M-66,-176 Q-60,-250 0,-246 Q60,-250 66,-176 Q40,-210 20,-200 Q0,-220 -20,-200 Q-40,-210 -66,-176 Z" fill={hair} />
    {[-1, 1].map(sd => <g key={sd}><path d={`M${sd * 30},-226 L${sd * 58},-290 L${sd * 64},-212 Z`} fill={hair} /><path d={`M${sd * 38},-228 L${sd * 56},-272 L${sd * 58},-222 Z`} fill="#ffb8d0" /></g>)}
    {/* глаза-дуги ^ ^ (довольные), румянец, ротик-котик или поцелуй */}
    {[-1, 1].map(sd => <path key={sd} d={`M${sd * 24 - 12},-170 Q${sd * 24},-186 ${sd * 24 + 12},-170`} stroke="#2a1a40" strokeWidth={5} fill="none" strokeLinecap="round" />)}
    <ellipse cx={-36} cy={-150} rx={12} ry={7} fill="#ff8aa8" opacity={.7} /><ellipse cx={36} cy={-150} rx={12} ry={7} fill="#ff8aa8" opacity={.7} />
    {kiss > .3 ? <ellipse cx={-8} cy={-140} rx={7} ry={8} fill="#e5386a" /> : <path d="M-10,-142 Q-5,-136 0,-142 Q5,-136 10,-142" stroke="#2a1a40" strokeWidth={3} fill="none" />}
    <circle cx={0} cy={-104} r={9} fill="#ffd23f" stroke="#b8860b" strokeWidth={2} />
  </g>); };

// облачко мыслей: пухлое облако + три кружка-«хвоста» к голове (hx, hy); k — появление 0…1
export const ThoughtCloud: React.FC<{ x: number; y: number; w: number; h: number; hx: number; hy: number; k: number; t: number; children?: React.ReactNode }> = ({ x, y, w, h, hx, hy, k, t, children }) => {
  if (k <= 0) return null; const puffs = 11, wob = (i: number) => Math.sin(t * 2 + i) * 6;
  return (<g opacity={Math.min(1, k * 1.5)}>
    {[0, 1, 2].map(i => { const u = (i + 1) / 4, cx = hx + (x - hx) * u * .8, cy = hy + (y + h / 2 - hy) * u; return <circle key={i} cx={cx} cy={cy} r={(14 + i * 12) * Math.min(1, k * 3 - i * .4)} fill="#fff" stroke="#c8b8e8" strokeWidth={4} />; })}
    <g transform={`translate(${x},${y}) scale(${.4 + .6 * k})`}>
      <Glow x={0} y={0} r={Math.max(w, h) * .75} c="#ffd0f0" o={.5} id="thG" />
      {Array.from({ length: puffs }, (_, i) => { const a = i / puffs * 6.283; return <circle key={i} cx={Math.cos(a) * w / 2 * .86} cy={Math.sin(a) * h / 2 * .82} r={Math.min(w, h) * .24 + wob(i)} fill="#fff" stroke="#c8b8e8" strokeWidth={5} />; })}
      {Array.from({ length: puffs }, (_, i) => { const a = i / puffs * 6.283; return <circle key={'i' + i} cx={Math.cos(a) * w / 2 * .86} cy={Math.sin(a) * h / 2 * .82} r={Math.min(w, h) * .24 + wob(i) - 5} fill="#fff" />; })}
      <ellipse cx={0} cy={0} rx={w / 2 * .9} ry={h / 2 * .86} fill="#fff" />
      <ellipse cx={0} cy={0} rx={w / 2 * .86} ry={h / 2 * .8} fill="#fff0fa" />
      {children}
    </g></g>); };

// сердечко, вылетает и тает
export const Heart: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => k <= 0 || k >= 1 ? null : (
  <path transform={`translate(${x + Math.sin(k * 9) * 14},${y - k * 140}) scale(${s * (.6 + k * .6)})`} d="M0,10 C-30,-14 -20,-40 0,-24 C20,-40 30,-14 0,10 Z" fill="#ff4a8a" opacity={1 - k} />);
