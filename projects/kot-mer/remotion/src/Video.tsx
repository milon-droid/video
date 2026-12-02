// CAT MAYOR — хук (проба): кабинет 2.5D → лизание лапы → «20 лет» → диван.
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, clamp, eio, eout, lerp, pop } from './lib';
import { Layer, Stage } from './Stage';
import { Chair, Desk, Dust, OfficeBack, Rays, officeCam } from './Office';
import { CouchBack, CouchBelly, CouchLegs, Phone, couchCam } from './Couch';
import { Cat } from './Cat';

// слова голоса: [слово, старт]
export const WORDS: [string, number][] = [['A', 0], ['cat', .16], ['had', .5], ['a', .72], ['better', .82], ['career', 1.0], ['than', 1.46], ['you.', 1.7],
  ['And', 2.44], ['he', 2.94], ['licked', 3.08], ['his', 3.38], ['own', 3.52], ['ass', 3.66], ['at', 3.98], ['work.', 4.14],
  ['TWENTY', 4.9], ['FUCKING', 5.18], ['YEARS', 5.56], ['in', 6.0], ['office.', 6.22],
  ['Meanwhile,', 6.88], ["you've", 7.32], ['been', 7.52], ['"starting', 7.74], ['Monday"', 8.28], ['since', 8.8], ['2019.', 9.22]];
const HL = new Set(['cat', 'better', 'career', 'ass', 'TWENTY', 'FUCKING', 'YEARS', 'Monday"', '2019.', 'you.']);
const GROUPS = [[0, 8], [8, 16], [16, 21], [21, 28]];
export const HOOK_DUR = Math.round(10.4 * FPS);

const Caps: React.FC<{ t: number; y?: number }> = ({ t, y = 1500 }) => {
  const gi = GROUPS.findIndex(([a, b], i) => t >= WORDS[a][1] - .05 && (i === GROUPS.length - 1 || t < WORDS[GROUPS[i + 1][0]][1] - .05));
  if (gi < 0) return null; const [a, b] = GROUPS[gi];
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: y, transform: 'translateY(-50%)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22, rowGap: 0, lineHeight: 1.05 }}>
      {WORDS.slice(a, b).map(([w, st], i) => { const k = clamp((t - st) / .12); const act = t >= st && (a + i + 1 >= b || t < WORDS[a + i + 1][1]); const hl = HL.has(w);
        return <span key={i} style={{ display: 'inline-block', fontFamily: 'Mont', fontWeight: 900, fontSize: w === w.toUpperCase() && w.length > 3 ? 110 : 84, color: hl ? '#ffd23f' : '#fff',
          opacity: k > 0 ? 1 : 0, transform: `scale(${(act ? 1.12 : 1) * (.7 + .3 * pop(k))}) rotate(${act && hl ? -3 : 0}deg)`, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill',
          textShadow: '0 8px 0 rgba(0,0,0,.35)' }}>{w}</span>; })}
    </div>
  );
};

export const Hook: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let scene: React.ReactNode;
  if (t < 6.75) {
    const spin = clamp((t - .12) / .75); const lick = t > 2.5 && t < 4.6 ? eout(clamp((t - 2.5) / .35)) * (1 - eout(clamp((t - 4.35) / .25))) : 0;
    const push = eio(clamp((t - 2.4) / .5)) * (1 - eio(clamp((t - 4.5) / .35)));
    const c = officeCam(t); const cam = { ...c, z: c.z + push * 520, y: c.y - push * 150, ry: (c.ry ?? 0) + push * 2, focus: push * 0 };
    const slam = t > 5.18 ? t - 5.18 : 0; const sh = slam > 0 ? Math.exp(-slam * 10) : 0;
    scene = <>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${Math.sin(t * 80) * 16 * sh}px,${Math.cos(t * 70) * 16 * sh}px)` }}>
        <Stage cam={cam} bg="#2a160c">
          <Layer z={-700}><OfficeBack t={t} /></Layer>
          <Layer z={-650} noBlur><Rays t={t} /></Layer>
          <Layer z={0} noBlur><Chair t={t} spin={spin} u={t} /></Layer>
          {lick > 0 && <Layer z={10} noBlur><svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform="translate(540,720) scale(1.18)"><Cat id="lk" t={t} lid={.7} lick={lick} turn={.15} tilt={8} /></g></svg></Layer>}
          <Layer z={180}><Desk t={t} slam={slam} /></Layer>
          <Layer z={420}><Dust t={t} /></Layer>
        </Stage>
      </div>
      {/* 20 ЛЕТ: календарь 1997→2017 */}
      {t > 4.85 && <div style={{ position: 'absolute', top: 170, width: '100%', textAlign: 'center', transform: `scale(${pop(clamp((t - 4.85) / .3))})` }}>
        <span style={{ display: 'inline-block', background: '#c0392b', color: '#fff', fontFamily: 'Mont', fontWeight: 900, fontSize: 96, padding: '0 30px 8px', borderRadius: 20, boxShadow: '0 14px 0 #7a1c14' }}>
          {Math.round(lerp(1997, 2017, eio(clamp((t - 4.9) / 1.3))))}</span></div>}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)' }} />
    </>;
  } else {
    const u = t - 6.75; const cam = couchCam(u);
    scene = <>
      <Stage cam={cam} bg="#141626">
        <Layer z={-600}><CouchBack t={t} /></Layer>
        <Layer z={-150}><CouchLegs t={t} /></Layer>
        <Layer z={150}><CouchBelly t={t} /></Layer>
        <Layer z={380}><Phone t={t} u={u} /></Layer>
      </Stage>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)' }} />
    </>;
  }
  const cut = Math.abs(t - 6.75) < .08 ? 1 - Math.abs(t - 6.75) / .08 : 0;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: cut ? `blur(${cut * 12}px) brightness(${1 + cut})` : undefined }}>{scene}</AbsoluteFill>
      <Caps t={t} y={t < 6.75 ? 1530 : 330} />
      <Audio src={staticFile('hook-chris.wav')} />
    </AbsoluteFill>
  );
};
