// Архивное фото в рамке-отпечатке: бумага, тонкая внутренняя линия, скотч, плашка ARCHIVE, зерно, наезд; внизу подпись и автор.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { clamp, eio, eout, lerp } from './lib';

export type PhotoSpec = { src: string; at: number; dur: number; caption: string; credit: string; w?: number; ar: number; y?: number; rot?: number; sepia?: boolean; tag?: string; x?: number };

export const ArchivePhoto: React.FC<{ t: number; p: PhotoSpec }> = ({ t, p }) => {
  const u = t - p.at; if (u < -.05 || u > p.dur) return null;
  const k = eout(clamp(u / .35)); const o = 1 - eio(clamp((u - (p.dur - .3)) / .3));
  const w = p.w ?? 900; const h = w / p.ar; const y = p.y ?? 900; const rot = (p.rot ?? -3) + (1 - k) * 10 + Math.sin(u * 1.3) * .4;
  const zoom = lerp(1.02, 1.12, clamp(u / p.dur)); const flash = clamp(1 - u / .18);
  const grain = Math.floor(t * 24) % 4;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.35))', opacity: k * o }} />
      <div style={{ position: 'absolute', left: (p.x ?? 540) - (w + 48) / 2, top: y - h / 2 - 24, width: w + 48, opacity: o,
        transform: `translateY(${(1 - k) * -900}px) rotate(${rot}deg) scale(${lerp(1.15, 1, k)})`, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.6))' }}>
        {/* бумага */}
        <div style={{ background: 'linear-gradient(160deg,#fbf6ea 0%,#efe5cf 60%,#e4d6b8 100%)', padding: '24px 24px 0', borderRadius: 6 }}>
          <div style={{ position: 'relative', width: w, height: h, overflow: 'hidden', outline: '2px solid rgba(60,40,20,.55)', outlineOffset: 6 }}>
            <Img src={staticFile(p.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, filter: p.sepia ? 'sepia(.85) contrast(1.1) brightness(.95)' : 'contrast(1.06) saturate(1.05)' }} />
            {/* зерно + виньетка */}
            <div style={{ position: 'absolute', inset: 0, opacity: .18, mixBlendMode: 'overlay', background: `repeating-radial-gradient(circle at ${20 + grain * 17}% ${30 + grain * 11}%, #000 0 1px, transparent 1px 3px)` }} />
            <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 80px rgba(0,0,0,.45)' }} />
            {flash > 0 && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: flash }} />}
          </div>
          {/* подпись + автор */}
          <div style={{ padding: '20px 6px 16px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: Math.max(30, 44 * w / 900), color: '#2a1a0c', letterSpacing: 1, lineHeight: 1.05 }}>{p.caption}</div>
            <div style={{ fontFamily: 'JBM', fontWeight: 700, fontSize: Math.max(19, 24 * w / 900), color: '#5e4c36', marginTop: 8 }}>{p.credit}</div>
          </div>
        </div>
        {/* скотч */}
        {[[-30, -18, -38], [w - 90, -18, 34]].map(([x, yy, r], i) => <div key={i} style={{ position: 'absolute', left: x, top: yy, width: 120 * w / 900 + 50, height: 46, background: 'rgba(255,248,220,.55)', border: '1px solid rgba(160,140,90,.35)', transform: `rotate(${r}deg)`, boxShadow: '0 2px 4px rgba(0,0,0,.15)' }} />)}
        {/* плашка ARCHIVE */}
        {p.tag !== '' && <div style={{ position: 'absolute', left: 50, top: 44, background: '#c9a24a', color: '#1a1206', fontFamily: 'JBM', fontWeight: 800, fontSize: 24, letterSpacing: 4, padding: '6px 14px', border: '3px solid #1a1206', transform: 'rotate(-4deg)' }}>{p.tag ?? 'ARCHIVE'}</div>}
      </div>
    </AbsoluteFill>
  );
};
