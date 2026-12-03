// Призыв «отыграй очко»: табло 4:0, на like / comment / follow у YOU щёлкает +1, итог 4:3 — «STILL LOSING TO A CHICKEN».
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, eout, pop } from './lib';

type K = { like: number; com: number; fol: number; four: number; still: number; loser: number };
const Icon: React.FC<{ kind: number }> = ({ kind }) => kind === 0
  ? <path d="M0,30 C-60,-10 -50,-60 -20,-60 C-6,-60 0,-48 0,-40 C0,-48 6,-60 20,-60 C50,-60 60,-10 0,30 Z" fill="#ff3b5c" stroke="#000" strokeWidth={6} transform="scale(1.3)" />
  : kind === 1
    ? <g><path d="M-60,-50 L60,-50 C74,-50 80,-44 80,-30 L80,20 C80,34 74,40 60,40 L-10,40 L-40,66 L-36,40 L-60,40 C-74,40 -80,34 -80,20 L-80,-30 C-80,-44 -74,-50 -60,-50 Z" fill="#4fd9ff" stroke="#000" strokeWidth={6} />{[-35, 0, 35].map((x) => <circle key={x} cx={x} cy={-5} r={9} fill="#000" />)}</g>
    : <g><rect x={-125} y={-46} width={250} height={92} rx={46} fill="#ffd23f" stroke="#000" strokeWidth={6} /><text x={0} y={15} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={38} fill="#111" textLength={190} lengthAdjust="spacingAndGlyphs">+ FOLLOW</text></g>;

export const CtaBoard: React.FC<{ t: number; u: number; k: K }> = ({ t, u, k }) => {
  const steps = [k.like, k.com, k.fol]; const you = steps.filter((s) => u >= s).length;
  const last = steps.filter((s) => u >= s).slice(-1)[0] ?? -9; const bump = Math.exp(-Math.max(0, u - last) * 7) * (you ? 1 : 0);
  const kin = eout(clamp(u / .3)); const four = u >= k.four ? Math.exp(-(u - k.four) * 6) : 0; const st = clamp((u - k.still) / .2);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: '#000', opacity: .45 * kin }} />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 330, transform: `translateY(${(1 - kin) * -700}px) scale(${1 + four * .08}) rotate(-1.5deg)`, background: 'linear-gradient(#1b1d29,#10111a)', border: '8px solid #ffd23f', borderRadius: 30, padding: '20px 30px 26px', boxShadow: '0 18px 0 rgba(0,0,0,.5)' }}>
        <div style={{ textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 30, color: '#ff6b6b', letterSpacing: 4 }}>{you ? `BONUS ROUND · ${you}/3` : 'BONUS ROUND'}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Mont', fontWeight: 900, color: '#fff' }}>
          <span style={{ fontSize: 60, color: '#ffd23f' }}>MIKE</span>
          <span style={{ fontSize: 150, lineHeight: 1 }}>4<span style={{ margin: '0 18px' }}>:</span><span style={{ display: 'inline-block', color: '#ff6b6b', transform: `scale(${1 + bump * .6})` }}>{you}</span></span>
          <span style={{ fontSize: 60, color: '#ff6b6b' }}>YOU</span>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {steps.map((s, i) => { const kk = pop(clamp((u - s) / .35)); if (u < s) return null;
          return <g key={i} transform={`translate(${200 + i * 330},${760}) scale(${kk}) rotate(${(i - 1) * 6})`}><Icon kind={i} />
            <text x={0} y={140} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={60} fill="#7dffa5" stroke="#000" strokeWidth={10} paintOrder="stroke fill">+1</text></g>; })}
      </svg>
      {u >= k.com && (() => { const q = eout(clamp((u - k.com) / .3)); return <div style={{ position: 'absolute', top: 1660, left: 60, right: 60, textAlign: 'center', transform: `translateY(${(1 - q) * 200}px)`, opacity: q }}>
        <span style={{ display: 'inline-block', fontFamily: 'Mont', fontWeight: 900, fontSize: 46, color: '#111', background: '#4fd9ff', padding: '10px 26px 14px', border: '6px solid #000', borderRadius: 18 }}>25¢ TO SEE HIM — WOULD YOU PAY?</span></div>; })()}
      {st > 0 && <div style={{ position: 'absolute', top: 1000, width: '100%', textAlign: 'center', transform: `scale(${2 - st}) rotate(-4deg)`, opacity: st }}>
        <span style={{ display: 'inline-block', fontFamily: 'Mont', fontWeight: 900, fontSize: 56, color: "#fff", background: "#111", padding: '8px 28px 12px', border: '6px solid #ffd23f', borderRadius: 14 }}>STILL LOSING TO A CHICKEN</span></div>}
      {u >= k.loser && (() => { const s = clamp((u - k.loser) / .12); return <div style={{ position: 'absolute', top: 1140, width: '100%', textAlign: 'center', transform: `scale(${3 - 2 * eout(s)}) rotate(-12deg)`, opacity: s }}>
        <span style={{ display: 'inline-block', fontFamily: 'Alfa', fontSize: 170, color: '#e8301c', padding: '0 34px 10px', border: '14px solid #e8301c', borderRadius: 22, letterSpacing: 6, opacity: .92, mixBlendMode: 'normal', textShadow: '0 0 2px #e8301c', maskImage: 'repeating-radial-gradient(circle at 30% 40%, #000 0 9px, rgba(0,0,0,.75) 9px 12px)', WebkitMaskImage: 'repeating-radial-gradient(circle at 30% 40%, #000 0 9px, rgba(0,0,0,.75) 9px 12px)' }}>LOSER</span></div>; })()}
    </AbsoluteFill>
  );
};
