import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person, RigDefs, setDiasHv, LOOKS } from './rig';
const N = ['adventurer short07', 'adventurer short16', 'adventurer short08', 'lorelei variant29', 'lorelei variant18', 'lorelei variant05'];
const One: React.FC<{ hv: number; x: number; y: number }> = ({ hv, x, y }) => { setDiasHv(hv); return <Person who="dias" x={x} y={y} s={1.15} t={1} expr="neutral" hx={.15} hv={hv} />; };
export const DiasV: React.FC = () => (<AbsoluteFill style={{ background: 'linear-gradient(#7a5a46,#3a2620)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
  {N.map((n, i) => { const x = 270 + (i % 2) * 540, y = 330 + Math.floor(i / 2) * 600; return <g key={i}><One hv={i + 17} x={x} y={y} /><text x={x} y={y + 250} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={40} fill="#fff">{n}</text></g>; })}
</svg></AbsoluteFill>);
// v16: лица Беки и Диаса крупно — свет / темнота / луч
export const Faces: React.FC = () => (<AbsoluteFill style={{ background: 'linear-gradient(#7a5a46,#3a2620)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
  {([['dias', 'neutral', 0], ['dias', 'smile', 0], ['beka', 'grin', 0], ['aru', 'smile', 0], ['dias', 'worried', 0], ['alik', 'focus', 0]] as const).map(([w, e, d], i) => { const x = 270 + (i % 2) * 540, y = 380 + Math.floor(i / 2) * 600;
    return <Person key={i} who={w as any} x={x} y={y} s={1.25} t={1} expr={e as any} hx={i === 4 ? .5 : .15} L={{ dark: d }} />; })}
</svg></AbsoluteFill>);
// v16: Алихан и Бека с причёсками DiceBear
const Grid: React.FC<{ who: 'alik' | 'beka' | 'alish'; ks: string[] }> = ({ who, ks }) => (<AbsoluteFill style={{ background: 'linear-gradient(#7a5a46,#3a2620)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
  {ks.map((k, i) => { const n = Math.ceil(ks.length / 2), h = 1920 / n, x = 270 + (i % 2) * 540, y = h * Math.floor(i / 2) + h * .48;
    return <g key={i}><Person who={k === 'b:beka' ? 'beka' : who} x={x} y={y} s={h / 520} t={1} expr="neutral" hx={.15} dbh={k === 'b:beka' ? undefined : k} /><text x={x} y={y + h * .42} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={34} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">{(k[0] === 'a' ? 'adventurer ' : 'lorelei ') + k.slice(2)}</text></g>; })}
</svg></AbsoluteFill>);
export const AlikV: React.FC = () => (<AbsoluteFill style={{ background: 'linear-gradient(#7a5a46,#3a2620)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
  <Person who="dias" x={300} y={420} s={1.6} t={1} expr="neutral" hx={.15} /><Person who="dias" x={800} y={420} s={1.6} t={1} expr="smile" hx={-.3} />
  {(['beka', 'alik', 'dias'] as const).map((w, i) => <Person key={w} who={w} x={190 + i * 350} y={1300} s={1.05} t={1} expr="neutral" hx={.1} />)}
</svg></AbsoluteFill>);
export const NursV: React.FC = () => <Grid who="alish" ks={['a:nshort09', 'b:beka']} />;
export const BekaV: React.FC = () => <Grid who="beka" ks={['a:short14', 'l:variant14', 'a:short18', 'l:variant18', 'a:short19', 'l:variant19']} />;
import { CookTV } from './cook';
export const TvGrid: React.FC = () => (<AbsoluteFill style={{ background: '#111' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  {Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${(i % 2) * 540 + 10},${Math.floor(i / 2) * 380 + 10}) scale(1.95)`}><CookTV t={21 + i * 8 + 4.5} /></g>)}
</svg></AbsoluteFill>);
import { Kitchen } from './sets';
import { Trio } from './ShotsA';
// v16b: проверка «все трое сидят за столом»
export const SeatTest: React.FC = () => { const v = { cx: 1150, cy: 1000, z: .95, dy: 40 };
  return (<AbsoluteFill style={{ background: '#1a1210' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
    <Kitchen ironUp={false} noBoard t={1} v={v} mid={<Trio t={1} T={-1} v={v} beka={{ pose: 'sit', y: 910, expr: 'smile' }} dias={{ pose: 'sit', x: 1510, y: 910, hx: -.2, arms: [{ hand: [-96, 420], pose: 'relaxed' }, { hand: [96, 420], pose: 'relaxed' }] }}
      alik={{ face: true, x: 790, y: 910, hx: .2, arms: [{ hand: [-96, 420], pose: 'relaxed' }, { hand: [96, 420], pose: 'relaxed' }] }} />} /></svg></AbsoluteFill>); };

// 2026-12-15: Нурсултан ≠ Бека — варианты лица (причёска 09)
const NV: [string, any][] = [['A: круглее + очки', { jaw: 1.1, glasses: true, skin: '#A86E46' }], ['B: усики, смуглее', { jaw: 1.08, stache: '#22160E', skin: '#A86E46' }],
  ['C: узкое V + очки', { vline: true, glasses: true }], ['D: широкое + усики + очки', { jaw: 1.12, stache: '#22160E', glasses: true, skin: '#B07448' }], ['сейчас', {}]];
const base = { ...LOOKS.alish };
const NOne: React.FC<{ o: any; x: number; y: number }> = ({ o, x, y }) => { LOOKS.alish = { ...base, ...o }; return <Person who="alish" x={x} y={y} s={1.15} t={1} expr="neutral" hx={.15} />; };
export const NursFace: React.FC = () => (<AbsoluteFill style={{ background: 'linear-gradient(#7a5a46,#3a2620)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
  {NV.map(([n, o], i) => { const x = 270 + (i % 2) * 540, y = 330 + Math.floor(i / 2) * 620; return <g key={i}><NOne o={o} x={x} y={y} /><text x={x} y={y + 270} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={36} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">{n}</text></g>; })}
  <Person who="beka" x={810} y={1570} s={1.15} t={1} expr="neutral" hx={.15} /><text x={810} y={1840} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={36} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">Бека</text>
</svg></AbsoluteFill>);
