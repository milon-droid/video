// Кошкодевочки (чиби) и облачко мыслей — v15 (2026-12-01, «пусть ГГ задумается… кошки-девушки там его гладят, целуют»)
import React from 'react';
import { Glow } from '../bg/Bg';

// чиби-кошкодевочка v2 (2026-12-01, «кошек девушек покрасивее»): аниме-глаза с бликами и ресницами, чёлка прядями, блик на волосах,
// пушистые ушки, платье горничной с рюшами и бантом, колокольчик, хвост с пушистым кончиком. Начало — низ платья по центру;
// pet 0…1 — гладит (рука вверх), kiss 0…1 — тянется поцеловать (глаза закрыты, губки)
export const CatGirl: React.FC<{ x: number; y: number; s?: number; t: number; hair: string; dress: string; flip?: boolean; pet?: number; kiss?: number; eyes?: string }> = ({ x, y, s = 1, t, hair, dress, flip, pet = 0, kiss = 0, eyes = '#5ac8ff' }) => {
  const tail = Math.sin(t * 4 + x) * 18, hand = pet * Math.sin(t * 9) * 14, lean = kiss * 14, blinkC = kiss > .3 || (t % 3.1) < .1, id = 'cg' + Math.round(x);
  const eye = (sd: number) => { const cx = sd * 26; return blinkC ? <path key={sd} d={`M${cx - 15},-168 Q${cx},-178 ${cx + 15},-168`} stroke="#2a1a40" strokeWidth={5} fill="none" strokeLinecap="round" /> : (<g key={sd}>
    <ellipse cx={cx} cy={-168} rx={15} ry={20} fill="#fff" /><ellipse cx={cx} cy={-165} rx={13} ry={17} fill={`url(#${id}i)`} /><ellipse cx={cx} cy={-163} rx={6} ry={9} fill="#1a1030" />
    <circle cx={cx - 5} cy={-174} r={5} fill="#fff" /><circle cx={cx + 5} cy={-158} r={2.5} fill="#fff" />
    <path d={`M${cx - 17},-180 Q${cx},-192 ${cx + 17},-182`} stroke="#2a1a40" strokeWidth={5} fill="none" strokeLinecap="round" /><path d={`M${cx + sd * 15},-184 l${sd * 8},-6`} stroke="#2a1a40" strokeWidth={3} strokeLinecap="round" /></g>); };
  return (<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${-lean})`}>
    <defs><radialGradient id={`${id}i`} cx=".5" cy=".7"><stop offset="0" stopColor="#ffffff" /><stop offset=".35" stopColor={eyes} /><stop offset="1" stopColor="#1a3a7a" /></radialGradient>
      <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".35" /><stop offset=".3" stopColor={hair} stopOpacity="0" /></linearGradient></defs>
    {/* хвост с пушистым кончиком */}
    <path d={`M30,-40 C90,-60 ${110 + tail},-140 ${80 + tail},-190`} stroke={hair} strokeWidth={16} fill="none" strokeLinecap="round" /><circle cx={80 + tail} cy={-196} r={14} fill="#fff" />
    {/* платье горничной: юбка-колокол с рюшами, фартук, бант */}
    <path d="M-66,0 Q-60,-60 -38,-110 Q0,-124 38,-110 Q60,-60 66,0 Z" fill={dress} />
    {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-60 + i * 20} cy={2} r={11} fill="#fff" />)}
    <path d="M-26,-96 L26,-96 L34,-14 Q0,-6 -34,-14 Z" fill="#fff" opacity={.95} /><path d="M-34,-14 Q0,-6 34,-14" stroke="#ffb8d0" strokeWidth={4} fill="none" />
    {/* рука: гладит или к груди */}
    <path d={`M-30,-100 Q${-80 - pet * 30},${-140 - pet * 90} ${-96 - pet * 40},${-150 - pet * 150 + hand}`} stroke={dress} strokeWidth={18} fill="none" strokeLinecap="round" />
    <circle cx={-96 - pet * 40} cy={-150 - pet * 150 + hand} r={12} fill="#ffe8d8" />
    {/* волосы сзади */}
    <path d="M-64,-176 Q-80,-90 -50,-80 L50,-80 Q80,-90 64,-176 Z" fill={hair} />
    <circle cx={0} cy={-168} r={60} fill="#ffe8d8" />
    {/* ушки пушистые */}
    {[-1, 1].map(sd => <g key={sd} transform={`rotate(${sd * Math.sin(t * 3) * 4} ${sd * 40} -230)`}><path d={`M${sd * 22},-222 Q${sd * 44},-300 ${sd * 66},-286 Q${sd * 74},-246 ${sd * 60},-206 Z`} fill={hair} /><path d={`M${sd * 32},-226 Q${sd * 48},-280 ${sd * 60},-270 Q${sd * 64},-244 ${sd * 54},-216 Z`} fill="#ffc8dc" /><path d={`M${sd * 40},-236 l${sd * 6},-14 M${sd * 46},-232 l${sd * 8},-10`} stroke="#fff" strokeWidth={3} /></g>)}
    {/* чёлка прядями и блик */}
    <path d="M-64,-170 Q-70,-238 0,-240 Q70,-238 64,-170 Q56,-196 40,-186 Q34,-206 18,-196 Q8,-214 -6,-194 Q-20,-210 -30,-188 Q-44,-200 -50,-180 Q-58,-190 -64,-170 Z" fill={hair} />
    <path d="M-64,-170 Q-70,-238 0,-240 Q70,-238 64,-170 Q56,-196 40,-186 Q34,-206 18,-196 Q8,-214 -6,-194 Q-20,-210 -30,-188 Q-44,-200 -50,-180 Q-58,-190 -64,-170 Z" fill={`url(#${id}h)`} />
    <path d="M-40,-222 Q-10,-234 20,-228" stroke="#fff" strokeWidth={6} opacity={.5} fill="none" strokeLinecap="round" />
    {[-1, 1].map(eye)}
    <ellipse cx={-38} cy={-146} rx={12} ry={6} fill="#ff8aa8" opacity={.6} /><ellipse cx={38} cy={-146} rx={12} ry={6} fill="#ff8aa8" opacity={.6} />
    {kiss > .3 ? <path d="M-14,-138 Q-8,-146 -4,-138 Q-8,-132 -14,-138 Z" fill="#e5386a" /> : <path d="M-9,-140 Q-4,-134 0,-140 Q4,-134 9,-140" stroke="#2a1a40" strokeWidth={3} fill="none" strokeLinecap="round" />}
    {/* ошейник с колокольчиком и бант в волосах */}
    <path d="M-22,-110 Q0,-102 22,-110" stroke="#e5386a" strokeWidth={7} fill="none" /><circle cx={0} cy={-100} r={8} fill="#ffd23f" stroke="#b8860b" strokeWidth={2} />
    <g transform="translate(40,-226)"><path d="M0,0 L-18,-12 L-18,12 Z M0,0 L18,-12 L18,12 Z" fill="#ff6aa8" /><circle r={5} fill="#ff3a8a" /></g>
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
