// с.2 ч.4 v38: карта городов (конец ч.3) → зум прямо в Алматы → чистая карта города (маршрут, дом, «мы»), под нарратора n4.
// Автор: «сразу с карт городов на карту Алматы зумом, красиво, креативно; карта перегружена» (2026-12-18).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { KzWave } from './cities3';
import { MapShot2 } from '../Map2';
import { ease, lerp } from '../kit';

const AX = 752, AY = 1023; // Алматы на карте Казахстана (KzWave: 540+(896-735)·1.32, 880+(458-350)·1.32)
export const MapZoom: React.FC<{ t: number; T: number; dur: number; kz: string }> = ({ t, T, dur, kz }) => {
  const a = ease(t, 0, 1.15); const z = Math.exp(lerp(0, Math.log(18), a * a)); const outA = 1 - ease(t, .8, 1.15);
  const inB = ease(t, .8, 1.15); const zb = lerp(.55, 1, ease(t, .8, 1.5)); // город «вырастает» из точки
  const ring = ease(t, .35, 1.1);
  return <AbsoluteFill style={{ background: '#04060e' }}>
    <AbsoluteFill style={{ opacity: inB, transform: `scale(${zb})`, transformOrigin: '50% 45%' }}>
      <MapShot2 id="map1" t={t} dur={dur} clean k0={ease(t, .8, dur - .3)} />
    </AbsoluteFill>
    {outA > 0 && <AbsoluteFill style={{ opacity: outA, transform: `translate(${(540 - AX) * a}px,${(860 - AY) * a}px) scale(${z})`, transformOrigin: `${AX / 10.8}% ${AY / 19.2}%` }}>
      <KzWave t={2.8} T={T} dur={2.8} kz={kz} />
    </AbsoluteFill>}
    {/* волна темноты: город гаснет кольцом от Алматы — переход в карту */}
    {ring > 0 && ring < 1 && <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <circle cx={540 + (AX - 540) * (1 - a)} cy={860 + (AY - 860) * (1 - a)} r={60 + ring * 1300} fill="none" stroke="#ffd77a" strokeWidth={6 + 30 * (1 - ring)} opacity={.5 * (1 - ring)} />
    </svg>}
  </AbsoluteFill>;
};
