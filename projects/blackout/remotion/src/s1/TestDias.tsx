import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person, RigDefs, setDiasHv } from './rig';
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
const Grid: React.FC<{ who: 'alik' | 'beka'; ks: string[] }> = ({ who, ks }) => (<AbsoluteFill style={{ background: 'linear-gradient(#7a5a46,#3a2620)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
  {ks.map((k, i) => { const n = Math.ceil(ks.length / 2), h = 1920 / n, x = 270 + (i % 2) * 540, y = h * Math.floor(i / 2) + h * .48;
    return <g key={i}><Person who={who} x={x} y={y} s={h / 520} t={1} expr="neutral" hx={.15} dbh={k} /><text x={x} y={y + h * .42} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={34} fill="#fff" stroke="#000" strokeWidth={6} paintOrder="stroke">{(k[0] === 'a' ? 'adventurer ' : 'lorelei ') + k.slice(2)}</text></g>; })}
</svg></AbsoluteFill>);
export const AlikV: React.FC = () => <Grid who="alik" ks={['a:short03', 'l:variant03', 'a:short05', 'l:variant05', 'a:short18', 'l:variant18', 'a:short17', 'l:variant17', 'a:short02', 'l:variant02']} />;
export const BekaV: React.FC = () => <Grid who="beka" ks={['a:short11', 'a:short01', 'a:short04', 'l:variant01', 'l:variant03', 'l:variant08']} />;
