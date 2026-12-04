import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person, RigDefs, setDiasHv } from './rig';
const N = ['A · текстурный кроп', 'Б · шторки на пробор', 'В · косая чёлка + андеркат', 'Г · короткий фейд', 'Д · волнистая укладка', 'Е · зачёс назад'];
const One: React.FC<{ hv: number; x: number; y: number }> = ({ hv, x, y }) => { setDiasHv(hv); return <Person who="dias" x={x} y={y} s={1.15} t={1} expr="neutral" hx={.15} hv={hv} noBody />; };
export const DiasV: React.FC = () => (<AbsoluteFill style={{ background: 'linear-gradient(#7a5a46,#3a2620)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
  {N.map((n, i) => { const x = 270 + (i % 2) * 540, y = 330 + Math.floor(i / 2) * 600; return <g key={i}><One hv={i} x={x} y={y} /><text x={x} y={y + 250} textAnchor="middle" fontFamily="Rub" fontWeight={700} fontSize={40} fill="#fff">{n}</text></g>; })}
</svg></AbsoluteFill>);
// v16: лица Беки и Диаса крупно — свет / темнота / луч
export const Faces: React.FC = () => (<AbsoluteFill style={{ background: 'linear-gradient(#7a5a46,#3a2620)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
  {([['dias', 'neutral', 0], ['dias', 'smile', 0], ['beka', 'grin', 0], ['aru', 'smile', 0], ['dias', 'worried', 0], ['alik', 'focus', 0]] as const).map(([w, e, d], i) => { const x = 270 + (i % 2) * 540, y = 380 + Math.floor(i / 2) * 600;
    return <Person key={i} who={w as any} x={x} y={y} s={1.25} t={1} expr={e as any} hx={i === 4 ? .5 : .15} L={{ dark: d }} />; })}
</svg></AbsoluteFill>);
