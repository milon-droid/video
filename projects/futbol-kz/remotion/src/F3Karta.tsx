// Формат 3 «Пенальду ма?» — тактическая доска; точки — настоящие координаты ударов (StatsBomb Open Data)
import React from 'react';
import {evolvePath} from '@remotion/paths';
import goals from './goals.json';
import {Abs, Caps, F, Fit, Stage, at, ease, usePop, useT} from './kit';

const K = 12.4, X = (y: number) => 540 + (y - 40) * K, Y = (x: number) => 330 + (120 - x) * K * 1.5;
const open = goals.filter((g) => !g.p), pens = goals.filter((g) => g.p); const line = {fill: 'none', stroke: '#EAF6EA', strokeWidth: 5, opacity: 0.85};
export const F3: React.FC = () => {
  const t = useT(); const pen = at('f3', 2), turn = at('f3', 5); const q = usePop(-0.4), s = usePop(turn + 2.55, 18);
  const cam = ease(t, turn - 0.2, turn + 0.7); const T0 = turn + 0.35, D = 1.9;
  const shown = open.filter((_, i) => t > T0 + (i / open.length) * D).length;
  return (
    <Stage bg="#0E5A35">
      <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 500px', transform: `scale(${1.85 - cam * 0.57 + t * 0.012}) translateY(${(1 - cam) * 120}px)`}}>
        {Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', left: -400, right: -400, top: -60 + i * 186, height: 93, background: '#0C5030'}} />)}
        <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>
          <rect x={X(0)} y={Y(120)} width={80 * K} height={1700} {...line} />
          <rect x={X(18)} y={Y(120)} width={44 * K} height={18 * K * 1.5} {...line} /><rect x={X(30)} y={Y(120)} width={20 * K} height={6 * K * 1.5} {...line} />
          <path d={`M${X(32)} ${Y(102)}Q540 ${Y(94)} ${X(48)} ${Y(102)}`} {...line} />
          <rect x={X(36)} y={Y(120) - 62} width={8 * K} height={62} fill="#fff" fillOpacity={0.14} stroke="#fff" strokeWidth={9} />
          {pens.map((g, i) => { const p = ease(t, pen + i * 0.05, pen + 0.35 + i * 0.05); const d = `M540 ${Y(108)}L${X(g.ey)} ${Y(120)}`; return <path key={i} d={d} fill="none" stroke="#FF5D8F" strokeWidth={4} opacity={0.75} {...evolvePath(p, d)} />; })}
          <circle cx={540} cy={Y(108)} r={14 + 10 * Math.abs(Math.sin(t * 6)) * (1 - cam)} fill="#FF5D8F" />
          {open.map((g, i) => {
            const b = T0 + (i / open.length) * D, p = ease(t, b, b + 0.35); if (p <= 0) return null;
            const x = X(g.y), y = Y(g.x), ex = X(g.ey), ey = Y(120); const d = `M${x} ${y}Q${(x + ex) / 2 + (x - ex) * 0.25} ${(y + ey) / 2 - 40} ${ex} ${ey}`;
            return <g key={i}><path d={d} fill="none" stroke="#FFE14A" strokeWidth={4} opacity={0.55} {...evolvePath(p, d)} /><circle cx={x} cy={y} r={11 + (1 - p) * 26} fill="#FFE14A" stroke="#0E5A35" strokeWidth={3} /></g>;
          })}
        </svg>
      </div>
      {t < turn + 0.1 && <Abs x={60} y={1130} w={960} r={-4} s={q * (1 - ease(t, turn - 0.15, turn + 0.1))}><Fit text="«ПЕНАЛЬДУ»?" w={960} font={F.shantell} weight={800} max={250} style={{color: '#fff', textAlign: 'center'}} /></Abs>}
      {t > turn && <div style={{position: 'absolute', left: 70, right: 70, top: 1110, display: 'flex', justifyContent: 'space-between', fontFamily: F.shantell, fontWeight: 800, opacity: ease(t, turn, turn + 0.3)}}>
        {[[pens.length, 'пенальти', '#FF5D8F'], [shown, 'ойыннан', '#FFE14A']].map(([n, l, c]) => <div key={l as string} style={{color: c as string, textAlign: 'center', width: 440}}><div style={{fontSize: 190, lineHeight: 1}}>{n}</div><div style={{fontSize: 62}}>{l}</div></div>)}
      </div>}
      {s > 0.01 && <Abs x={70} y={1430} w={940} s={s} r={-1.5} style={{background: '#FFE14A', borderRadius: 18, padding: '20px 34px', color: '#0C3A23'}}><Fit text="992 голдың 186-сы ғана" w={872} font={F.shantell} weight={800} max={92} style={{textAlign: 'center'}} /><Fit text="пенальтиден" w={872} font={F.shantell} weight={800} max={92} style={{textAlign: 'center'}} /></Abs>}
      <Caps id="f3" font={F.shantell} hot="#FFE14A" size={78} until={turn + 2.5} />
      <Abs x={70} y={112} style={{fontFamily: F.robotoc, fontWeight: 700, fontSize: 28, color: '#d6ead9'}}>Дерек: StatsBomb Open Data, ашық базадағы 56 гол</Abs>
    </Stage>
  );
};
