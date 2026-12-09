// Монтаж: сцены подряд, вход каждой — «хлыст» (сдвиг + размытие 6 кадров), сверху зерно и виньетка.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import './fonts';
import { mix, ramp, rnd } from './lib';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 } from './Scenes';

export const SCENES: [React.FC, number][] = [
  [S1, 78], [S2, 84], [S3, 90], [S4, 66], [S5, 72], [S6, 90], [S7, 90], [S8, 90], [S9, 84], [S10, 78], [S11, 105], [S12, 105], [S13, 60],
];
export const STARTS = SCENES.reduce<number[]>((a, [, d], i) => [...a, i ? a[i - 1] + SCENES[i - 1][1] : 0], []);
export const DUR = SCENES.reduce((s, [, d]) => s + d, 0);

const Whip: React.FC<{ children: React.ReactNode; dir: number; first: boolean }> = ({ children, dir, first }) => {
  const f = useCurrentFrame(); const p = first ? 1 : ramp(f, 0, 6);
  return <AbsoluteFill style={{ width: 1080, height: 1920, transform: `translateX(${(1 - p) * 70 * dir}%) scale(${mix(1.08, 1, p)})`, filter: p < 1 ? `blur(${(1 - p) * 24}px)` : undefined }}>{children}</AbsoluteFill>;
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', width: 1080, height: 1920 }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: .12, mixBlendMode: 'multiply' }}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves={2} seed={f % 12} /></filter>
        <rect width={1080} height={1920} filter="url(#gr)" />
      </svg>
      {rnd(Math.floor(f / 3)) > .86 && <div style={{ position: 'absolute', left: rnd(f) * 1080, top: 0, width: 2, height: 1920, background: 'rgba(60,35,10,.25)' }} />}
      <AbsoluteFill style={{ width: 1080, height: 1920, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(20,8,0,.45) 100%)' }} />
    </AbsoluteFill>
  );
};

// Лист пергамента на тёмном столе, уменьшен, чтобы текст не попадал под интерфейс TikTok (низ и правая колонка).
export const Video: React.FC = () => (
  <AbsoluteFill style={{ width: 1080, height: 1920, background: 'radial-gradient(ellipse at 50% 40%, #3b2412, #0f0804 80%)' }}>
    {SCENES.map(([S, d], i) => (
      <Sequence key={i} from={STARTS[i]} durationInFrames={d} layout="none">
        <Whip dir={i % 2 ? -1 : 1} first={i === 0}><AbsoluteFill style={{ width: 1080, height: 1920, transform: 'scale(0.87)', transformOrigin: '530px 200px', boxShadow: '0 30px 80px rgba(0,0,0,.8)' }}><S /></AbsoluteFill></Whip>
      </Sequence>
    ))}
    <Grain />
  </AbsoluteFill>
);

export const Video720: React.FC = () => (
  <AbsoluteFill style={{ background: '#120a04' }}>
    <div style={{ position: 'relative', width: 1080, height: 1920, transform: 'scale(0.6666667)', transformOrigin: '0 0' }}><Video /></div>
  </AbsoluteFill>
);
