// Формат 1 «Қарымта» — бумажный коллаж: прошлогоднее поражение ч/б → рывок бумаги → победа в цвете
import React from 'react';
import {Abs, Caps, Credit, F, Fit, Pic, Stage, at, ease, shake, usePop, useT} from './kit';

const Y = '#FFD21F', B = '#0B2FA8', PAPER = '#ECEAE4';
const torn = (seed: number, amp = 26) => {
  const p: string[] = []; const n = 26;
  for (let i = 0; i <= n; i++) p.push(`${(i / n) * 100}% ${((Math.sin(i * 12.9 + seed) * 43758.5) % 1 + 1) % 1 * amp}px`);
  for (let i = n; i >= 0; i--) p.push(`${(i / n) * 100}% calc(100% - ${((Math.sin(i * 7.7 + seed * 3) * 24634.6) % 1 + 1) % 1 * amp}px)`);
  return `polygon(${p.join(',')})`;
};
const Dots: React.FC<{c: string; o: number}> = ({c, o}) => <div style={{position: 'absolute', inset: 0, opacity: o, backgroundImage: `radial-gradient(${c} 32%, transparent 34%)`, backgroundSize: '18px 18px'}} />;
const Cup: React.FC<{w: number}> = ({w}) => (
  <svg width={w} viewBox="0 0 200 270">
    <g stroke="#1b1600" strokeWidth="5" strokeLinejoin="round">
      <path d="M52 40C6 34 6 112 66 122M148 40c46-6 46 72-14 82" fill="none" stroke="#1b1600" strokeWidth="20" />
      <path d="M52 40C6 34 6 112 66 122M148 40c46-6 46 72-14 82" fill="none" stroke="#e9b100" strokeWidth="10" />
      <path d="M44 20h112c2 74-14 118-46 132v36h-20v-36C58 138 42 94 44 20z" fill="#ffcf24" />
      <path d="M112 24h40c0 60-12 100-34 118z" fill="#d99a00" stroke="none" />
      <ellipse cx="100" cy="20" rx="58" ry="12" fill="#fff0a8" />
      <path d="M70 188h60l12 26H58z" fill="#ffcf24" /><rect x="46" y="214" width="108" height="42" rx="4" fill="#20242c" />
    </g>
  </svg>
);
export const F1: React.FC = () => {
  const t = useT(); const rival = at('f1', 8), cup = at('f1', 11), turn = at('f1', 12);
  const rip = ease(t, turn - 0.12, turn + 0.3); const a = usePop(rival), c = usePop(cup), r = usePop(turn + 0.15), s1 = usePop(turn + 0.55), s2 = usePop(at('f1', 15));
  const sx = shake(t, turn, 22) + shake(t, turn + 0.55, 12);
  return (
    <Stage bg={PAPER}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${sx}px, ${sx * 0.5}px)`}}>
        {/* прошлый год: серая бумага */}
        <Dots c="#b9b6ae" o={0.55} />
        <Abs x={-40} y={150} w={1160} h={560} r={-3} style={{background: '#26282c', clipPath: torn(2)}}>
          <Fit text="2025" w={1000} font={F.sofia} max={620} style={{color: '#3f434a', textAlign: 'center', marginTop: 10}} />
        </Abs>
        <Abs x={30} y={390 - t * 5} s={1.0 + t * 0.018} style={{transformOrigin: '50% 60%', filter: 'grayscale(1) contrast(1.15) drop-shadow(0 18px 0 rgba(0,0,0,.18))'}}><Pic src="c18.png" w={1010} /></Abs>
        <Credit text="Архив фото, 2008" y={196} />
        {a > 0.01 && <Abs x={70} y={1175} w={940} r={-2.5} s={a} style={{background: '#fff', padding: '18px 34px', clipPath: torn(5, 14)}}>
          <Fit text="ӘЛ-НАСР — ӘЛ-АХЛИ" w={860} font={F.sofia} max={170} style={{color: '#17181b', textAlign: 'center'}} /></Abs>}
        {c > 0.01 && <Abs x={50} y={750} s={c} r={8 + Math.sin(t * 5) * 3}><Cup w={280} /></Abs>}
        {/* победа: жёлто-синий лист накрывает снизу */}
        {rip > 0 && <div style={{position: 'absolute', left: -40, width: 1160, top: 1960 - rip * 2010, height: 2080, background: Y, clipPath: torn(9, 60)}}>
          <Dots c={B} o={0.13} />
          <Abs x={0} y={250} w={1160} h={860} r={4} style={{background: B, clipPath: torn(4)}} />
          <Abs x={90} y={215} w={980} s={0.7 + 0.3 * s1} o={Math.min(1, s1)}><Fit text="3:1" w={940} font={F.sofia} max={400} style={{color: '#fff', textAlign: 'center'}} /></Abs>
          <Abs x={200} y={655 + (1 - r) * 700} s={1 + ease(t, turn, turn + 3, 0, 0.07)} style={{filter: 'drop-shadow(0 0 0 #fff) drop-shadow(10px 0 0 #fff) drop-shadow(-10px 0 0 #fff) drop-shadow(0 -10px 0 #fff) drop-shadow(16px 22px 0 rgba(0,0,0,.25))'}}><Pic src="c3.png" w={760} /></Abs>
          {s2 > 0.01 && <Abs x={600} y={1190} w={470} r={-9} s={s2} style={{background: '#E3122B', color: '#fff', padding: '16px 26px', boxShadow: '12px 14px 0 rgba(0,0,0,.25)'}}><Fit text="992-ГОЛ" w={418} font={F.sofia} max={200} style={{textAlign: 'center'}} /></Abs>}
          <Credit text="Фото: Португалия құрамасы, 2025" color="#1b1600" x={100} y={190} />
        </div>}
      </div>
      <Caps id="f1" font={F.sofia} weight={900} size={92} hot={t > turn ? '#FFD21F' : '#fff'} color={t > turn ? '#fff' : '#b9bcc4'} box={t > turn ? B : '#17181b'} y={1470} />
    </Stage>
  );
};
