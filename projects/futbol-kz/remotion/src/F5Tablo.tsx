// Формат 5 «Қалды: 8» — светодиодное табло; серия: обновляется после каждого гола
import React from 'react';
import {Abs, Caps, F, Stage, at, ease, shake, usePop, useT} from './kit';

const LED = '#FF4A1C', DIM = '#2a1712';
export const F5: React.FC = () => {
  const t = useT(); const left = at('f5', 5), when = at('f5', 8), calc = at('f5', 10); const p = usePop(-0.12), up = ease(t, when - 0.2, when + 0.35);
  const roll = t < 0.9 ? 8 : t < left ? Math.round(ease(t, 0.95, left - 0.15, 61, 8)) : 8; const rows: [string, string, string][] = [['27.12', 'Әл-Васл', 'Азия ЧЛ'], ['01.01', 'Әл-Хилал', 'Дерби']];
  return (
    <Stage bg="#1C2026">
      {/* ферма и прожекторы */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>{Array.from({length: 13}, (_, i) => <path key={i} d={`M${i * 90 - 20} 150l45 90 45-90M${i * 90 - 20} 150h90M${i * 90 + 25} 240h90`} stroke="#4b535f" strokeWidth={9} fill="none" />)}
        {[190, 540, 890].map((x, i) => <g key={x}><circle cx={x} cy={195} r={40} fill="#fff6dc" /><path d={`M${x - 34} 215L${x - 230 + Math.sin(t * 1.3 + i) * 60} 1920h460L${x + 34} 215z`} fill="#fff6dc" opacity={0.06} /></g>)}
        <path d="M210 240v70M870 240v70" stroke="#4b535f" strokeWidth={16} /></svg>
      <Abs x={50 + shake(t, 0, 18)} y={300} w={980} h={1130} style={{background: '#0B0807', border: '16px solid #3a4049', borderRadius: 22, overflow: 'hidden', fontFamily: F.handjet, fontWeight: 700, color: LED, textShadow: `0 0 26px ${LED}88`}}>
        <div style={{position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${DIM} 30%, transparent 33%)`, backgroundSize: '14px 14px'}} />
        <Abs x={0} y={30} w={948} style={{textAlign: 'center', fontSize: 104, lineHeight: 1, color: '#FFD9A0'}}>МЫҢҒА ДЕЙІН</Abs>
        <Abs x={0} y={90 + up * 45} w={948} s={(0.6 + 0.4 * p) * (1 - up * 0.5)} style={{textAlign: 'center', fontSize: 1000, lineHeight: 0.92, transformOrigin: '50% 0'}}>{roll}</Abs>
        <div style={{opacity: up, position: 'absolute', left: 50, right: 50, top: 620}}>
          {rows.map(([d, n, c], i) => <div key={d} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: `5px dotted ${LED}77`, padding: '14px 0', fontSize: 92, lineHeight: 1, opacity: ease(t, when + i * 0.3, when + 0.25 + i * 0.3)}}><span>{d}</span><span style={{color: '#FFD9A0'}}>{n}</span><span style={{fontSize: 56}}>{c}</span></div>)}
          <div style={{borderTop: `5px dotted ${LED}77`, paddingTop: 22, textAlign: 'center', fontSize: 128, lineHeight: 1, color: '#7CFF6B', textShadow: '0 0 26px #7CFF6B88', opacity: ease(t, calc, calc + 0.15)}}>НАУРЫЗ 2027?</div>
        </div>
      </Abs>
      <Caps id="f5" font={F.robotoc} hot="#FF7A4A" size={84} y={1480} />
    </Stage>
  );
};
