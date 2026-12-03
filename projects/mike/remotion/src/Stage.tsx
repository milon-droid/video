// 2.5D-сцена: слои в CSS-3D с компенсацией масштаба, камера, глубина резкости.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { W, H } from './lib';

export const P = 1600; // перспектива
export type Cam = { x: number; y: number; z: number; ry?: number; rx?: number; rz?: number; focus?: number; dof?: number };

export const Stage: React.FC<{ cam: Cam; children: React.ReactNode; bg?: string }> = ({ cam, children, bg = '#000' }) => (
  <AbsoluteFill style={{ background: bg, perspective: P, perspectiveOrigin: '50% 50%', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d',
      transform: `rotateZ(${cam.rz ?? 0}deg) rotateX(${cam.rx ?? 0}deg) rotateY(${cam.ry ?? 0}deg) translate3d(${-cam.x}px,${-cam.y}px,${cam.z}px)` }}>
      {React.Children.map(children, (c) => React.isValidElement(c) ? React.cloneElement(c as React.ReactElement<{ cam?: Cam }>, { cam }) : c)}
    </div>
  </AbsoluteFill>
);

// Слой на глубине z (отрицательно — дальше). Рисуется в координатах кадра 1080×1920 (с полями pad), масштаб компенсирован.
export const Layer: React.FC<{ z: number; cam?: Cam; pad?: number; children: React.ReactNode; style?: React.CSSProperties; noBlur?: boolean }> = ({ z, cam, pad = 300, children, style, noBlur }) => {
  const s = (P - z) / P; const focus = cam?.focus ?? 0; const dof = cam?.dof ?? 0;
  const blur = noBlur ? 0 : Math.min(14, Math.abs(z - focus) * dof);
  return (
    <div style={{ position: 'absolute', left: -pad, top: -pad, width: W + pad * 2, height: H + pad * 2, transformStyle: 'preserve-3d',
      transform: `translateZ(${z}px) scale(${s})`, filter: blur > .3 ? `blur(${blur.toFixed(1)}px)` : undefined, ...style }}>
      <div style={{ position: 'absolute', left: pad, top: pad, width: W, height: H, transformStyle: 'preserve-3d' }}>{children}</div>
    </div>
  );
};

export const Svg: React.FC<{ children: React.ReactNode; w?: number; h?: number; x?: number; y?: number; style?: React.CSSProperties }> = ({ children, w = W, h = H, x = 0, y = 0, style }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: x, top: y, overflow: 'visible', ...style }}>{children}</svg>
);
