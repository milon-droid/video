// Формат 2 «Мың нүкте» — 1000 точек = 1000 голов, цвет = клуб, 8 пустых в конце
import React from 'react';
import {Caps, F, Fit, Stage, at, ease, useT} from './kit';

export const CLUBS: [string, number, string][] = [['Спортинг', 5, '#19B45A'], ['Ман. Юнайтед', 145, '#F0263C'], ['Реал', 450, '#FFFFFF'], ['Ювентус', 101, '#8E97A8'], ['Әл-Наср', 145, '#FFD21F'], ['Португалия', 146, '#FF7A2F']];
const col: string[] = CLUBS.flatMap(([, n, c]) => Array<string>(n).fill(c));
const C = 25, S = 33, X0 = 540 - (C * S) / 2 + S / 2, Y0 = 226;
const pos = (i: number) => [X0 + (i % C) * S, Y0 + Math.floor(i / C) * S];
const club = (n: number) => { let s = 0; for (const [name, k] of CLUBS) { s += k; if (n < s) return name; } return ''; };
export const F2: React.FC = () => {
  const t = useT(); const one = at('f2', 4), go = at('f2', 8), end = at('f2', 13);
  // камера: первая точка → всё поле → 8 пустых
  const z1 = ease(t, one - 0.25, one + 0.35) - ease(t, go - 0.25, go + 0.45); const z2 = ease(t, end + 0.15, end + 0.95);
  const z = 1 + z1 * 6 + z2 * 2.3; const [ax, ay] = z2 > 0 ? pos(995) : pos(512);
  const k = Math.max(z1, z2); const tx = (540 - ax) * k, ty = ((z2 > 0 ? 1000 : 900) - ay) * k;
  const n = Math.floor(ease(t, go, end + 0.1, 0, 992, (x) => x * x * (3 - 2 * x)));
  return (
    <Stage bg="#101114">
      <div style={{position: 'absolute', inset: 0, transform: `translate(${tx}px,${ty}px) scale(${z})`, transformOrigin: `${ax}px ${ay}px`}}>
        <svg width={1080} height={1920}>
          {Array.from({length: 1000}, (_, i) => {
            const [x, y] = pos(i); const born = ease(t, -0.5 + (i % C + Math.floor(i / C)) * 0.008, -0.2 + (i % C + Math.floor(i / C)) * 0.008);
            const lit = i < n || (i === 512 && t > one && t < go); const fresh = lit && t > go && n - i < 26 && n < 992; const empty = i >= 992 && n >= 992;
            const pulse = empty ? 1 + 0.18 * Math.sin(t * 9 - i) : 1;
            return <circle key={i} cx={x} cy={y} r={(fresh ? 15 : 11.5) * born * pulse} fill={lit ? col[i] : empty ? '#101114' : '#33363d'} stroke={empty ? '#FF2E63' : 'none'} strokeWidth={3} />;
          })}
        </svg>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 200, background: 'linear-gradient(#101114 78%, transparent)'}} />
      <div style={{position: 'absolute', left: 115, right: 115, top: 92, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: F.fira, fontWeight: 800, color: '#fff', fontSize: 96, lineHeight: 1}}>
        <span style={{fontVariantNumeric: 'tabular-nums'}}>{t < go ? (t > one ? 1 : 0) : n}</span><span style={{fontSize: 62, color: t > go ? col[Math.min(991, n)] : '#101114'}}>{club(n)}</span><span style={{color: '#6d727d', fontSize: 62}}>/ 1000 гол</span>
      </div>
      {t > end + 0.75 && <div style={{position: 'absolute', left: 90, width: 900, top: 1140, opacity: ease(t, end + 0.75, end + 1)}}><Fit text="8 гол қалды" w={820} font={F.fira} weight={800} max={190} style={{color: '#FF2E63', textAlign: 'center', textShadow: '0 0 60px #101114, 0 0 30px #101114, 0 0 14px #101114'}} /></div>}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 345, background: 'linear-gradient(transparent, #101114 16%)'}} />
      <Caps id="f2" font={F.fira} hot="#FFD21F" y={1610} size={76} />
    </Stage>
  );
};
