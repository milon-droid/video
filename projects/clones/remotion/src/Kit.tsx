// Общие блоки стиля «волшебный архив»: пергамент, живые фото в рамках, подписи-чернила, печати.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, H, W, cl, mix, pop, ramp, rnd } from './lib';
import { fit } from './fit';

// Пергамент: тёплая бумага, волокна (шум SVG), пятна, обожжённые края, дрожание свечи.
export const Paper: React.FC<{ dark?: number }> = ({ dark = 0 }) => {
  const f = useCurrentFrame();
  const flick = .03 * Math.sin(f * .37) + .02 * Math.sin(f * 1.13 + 1);
  return (
    <AbsoluteFill style={{ background: C.paper, width: 1080, height: 1920 }}>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <defs>
          <filter id="fib"><feTurbulence type="fractalNoise" baseFrequency=".9 .025" numOctaves={3} seed={4} /><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .24  0 0 0 0 .12  0 0 0 .55 0" /></filter>
          <filter id="blot"><feTurbulence type="fractalNoise" baseFrequency=".006" numOctaves={4} seed={9} /><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .12  0 0 0 1.4 -.55" /></filter>
          <radialGradient id="burn" cx="50%" cy="45%" r="75%"><stop offset="55%" stopColor="#000" stopOpacity="0" /><stop offset="88%" stopColor="#5a3510" stopOpacity=".55" /><stop offset="100%" stopColor="#1e0f04" stopOpacity=".95" /></radialGradient>
        </defs>
        <rect width={W} height={H} filter="url(#blot)" opacity={.55} />
        <rect width={W} height={H} filter="url(#fib)" opacity={.5} />
        <rect width={W} height={H} fill="url(#burn)" />
      </svg>
      <AbsoluteFill style={{ background: `rgba(20,10,2,${cl(dark + flick, 0, 1)})` }} />
    </AbsoluteFill>
  );
};

// Живое фото как в «Ежедневном пророке»: тонировка, медленный наезд, «дыхание», блик, рамка.
export const Photo: React.FC<{
  src: string; x: number; y: number; w: number; h: number; at?: number; rot?: number; sepia?: number;
  focus?: string; zoom?: [number, number]; frame?: 'gold' | 'card' | 'none'; label?: string; drop?: boolean; life?: number;
}> = ({ src, x, y, w, h, at = 0, rot = 0, sepia = .35, focus = '50% 40%', zoom = [1.05, 1.18], frame = 'gold', label, drop = true, life = 120 }) => {
  const f = useCurrentFrame(); const t = f - at; if (t < 0) return null;
  const p = drop ? pop(f, at, 13) : 1;
  const z = mix(zoom[0], zoom[1], cl(t / life));
  const breathe = 1 + .012 * Math.sin(t * .21);
  const sheen = ((t * 9) % 900) - 300;
  const pad = frame === 'gold' ? 18 : frame === 'card' ? 16 : 0;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot + (1 - p) * 12}deg) scale(${mix(.4, 1, p)})`, opacity: cl(p * 2) }}>
      <div style={{ position: 'absolute', inset: 0, background: frame === 'gold' ? 'linear-gradient(135deg,#f6dc8a,#9a6a1c 30%,#f3d27a 52%,#7d5214 75%,#e9c267)' : frame === 'card' ? '#f4ead2' : 'transparent', boxShadow: frame === 'none' ? 'none' : '0 22px 40px rgba(30,15,3,.55)', borderRadius: frame === 'gold' ? 6 : 2 }} />
      <div style={{ position: 'absolute', inset: pad, overflow: 'hidden', background: '#000', boxShadow: frame === 'gold' ? 'inset 0 0 0 4px #3a2508' : 'none' }}>
        <Img src={staticFile('img/' + src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus, transform: `scale(${z * breathe})`, transformOrigin: focus, filter: `sepia(${sepia}) contrast(1.08) saturate(${1 - sepia * .6}) brightness(1.03)` }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,20,4,.5) 100%)' }} />
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: sheen, width: 120, background: 'linear-gradient(90deg,rgba(255,240,200,0),rgba(255,240,200,.18),rgba(255,240,200,0))', transform: 'skewX(-18deg)' }} />
      </div>
      {frame === 'gold' && [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: a ? w - 30 : -6, top: b ? h - 30 : -6, width: 36, height: 36, borderRadius: 18, background: 'radial-gradient(circle at 35% 35%,#fff3c4,#c08d2c 55%,#5e3c0b)', boxShadow: '0 3px 6px rgba(0,0,0,.4)' }} />
      ))}
      {label && <div style={{ position: 'absolute', left: 0, right: 0, bottom: -64, textAlign: 'center', fontFamily: 'Hand', fontSize: fit(label, 'Hand', 700, 44, w, 'photo'), color: C.ink, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

// Подпись-повествование: слова проявляются чернилами; *слово* — акцент (красный, крупнее).
export const Cap: React.FC<{ text: string; at: number; y?: number; size?: number; color?: string; per?: number; maxW?: number; font?: string; acc?: string; out?: number }> = ({ text, at, y = 1330, size = 86, color = C.ink, per = 3, maxW = 900, font = 'Fell', acc = C.red, out }) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const lines = text.split('\n');
  const o = out !== undefined ? 1 - ramp(f, out, out + 6) : 1;
  let k = 0;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: o }}>
      {lines.map((ln, li) => {
        const plain = ln.replace(/\*/g, '');
        const s = fit(plain, font, 400, size, maxW, 'cap');
        return (
          <div key={li} style={{ fontFamily: font, fontSize: s, lineHeight: 1.12, color, whiteSpace: 'nowrap' }}>
            {ln.split(/(\*[^*]+\*)/).filter(Boolean).flatMap((seg, si) => {
              const hot = seg.startsWith('*');
              return seg.replace(/\*/g, '').split(' ').filter(Boolean).map((wd, wi) => {
                const i = k++; const p = pop(f, at + i * per, 12); const b = (1 - ramp(f, at + i * per, at + i * per + 8)) * 10;
                return <span key={si + '_' + wi} style={{ display: 'inline-block', margin: '0 .2em', transform: `translateY(${(1 - p) * 30}px) scale(${hot ? mix(1.6, 1.1, p) : mix(.8, 1, p)})`, opacity: cl(p * 1.5), filter: `blur(${b}px)`, color: hot ? acc : color, textShadow: '0 2px 0 rgba(255,245,220,.6)' }}>{wd}</span>;
              });
            })}
          </div>
        );
      })}
    </div>
  );
};

// Ярлык-заголовок плана (место/дата) — лента-баннер.
export const Banner: React.FC<{ text: string; at: number; y?: number; color?: string }> = ({ text, at, y = 210, color = C.red }) => {
  const f = useCurrentFrame(); const p = pop(f, at, 14); if (f < at) return null;
  const s = fit(text, 'FellSC', 400, 58, 780, 'banner');
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `scaleX(${p})` }}>
      <div style={{ background: color, color: '#f8e9c4', fontFamily: 'FellSC', fontSize: s, padding: '10px 54px', clipPath: 'polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%)', boxShadow: '0 8px 18px rgba(0,0,0,.35)', whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};

// Сургучная печать / штамп.
export const Stamp: React.FC<{ text: string; at: number; x: number; y: number; rot?: number; size?: number; color?: string; maxW?: number }> = ({ text, at, x, y, rot = -12, size = 92, color = C.red, maxW = 700 }) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const t = f - at; const sc = t < 5 ? mix(2.6, .92, t / 5) : t < 9 ? mix(.92, 1, (t - 5) / 4) : 1;
  const s = fit(text, 'Osw', 700, size, maxW, 'stamp');
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: cl(t / 3), border: `8px solid ${color}`, color, fontFamily: 'Osw', fontSize: s, padding: '4px 26px', letterSpacing: 4, borderRadius: 10, whiteSpace: 'nowrap', mixBlendMode: 'multiply', maskImage: 'radial-gradient(circle at 30% 40%, #000 60%, rgba(0,0,0,.7) 100%)' }}>{text}</div>
  );
};

// Искры/золотая пыль.
export const Sparks: React.FC<{ x: number; y: number; at: number; n?: number; r?: number; color?: string }> = ({ x, y, at, n = 26, r = 320, color = C.gold2 }) => {
  const f = useCurrentFrame(); const t = f - at; if (t < 0 || t > 40) return null;
  return <>{Array.from({ length: n }, (_, i) => {
    const a = rnd(i) * Math.PI * 2, d = r * (.3 + rnd(i + 9) * .7) * ramp(t, 0, 30), s = 6 + rnd(i + 3) * 10;
    return <div key={i} style={{ position: 'absolute', left: x + Math.cos(a) * d, top: y + Math.sin(a) * d + t * t * .05, width: s, height: s, borderRadius: s, background: color, boxShadow: `0 0 14px ${color}`, opacity: 1 - t / 40 }} />;
  })}</>;
};

// Речевой свиток/пузырь.
export const Bubble: React.FC<{ text: string; sub?: string; at: number; x: number; y: number; w?: number; font?: string; size?: number; tail?: 'l' | 'r' | 'b' }> = ({ text, sub, at, x, y, w = 640, font = 'Fell', size = 70, tail = 'b' }) => {
  const f = useCurrentFrame(); if (f < at) return null; const p = pop(f, at, 10);
  const s = fit(text, font, 400, size, w - 70, 'bubble');
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, transform: `scale(${p})`, transformOrigin: tail === 'l' ? '0% 100%' : tail === 'r' ? '100% 100%' : '50% 100%' }}>
      <div style={{ background: '#fbf3df', border: `5px solid ${C.ink}`, borderRadius: 40, padding: '22px 30px', textAlign: 'center', boxShadow: '0 12px 24px rgba(0,0,0,.35)' }}>
        <div style={{ fontFamily: font, fontSize: s, color: C.ink, whiteSpace: 'nowrap', lineHeight: 1.15 }}>{text}</div>
        {sub && <div style={{ fontFamily: 'Fell', fontStyle: 'italic', fontSize: fit(sub, 'Fell', 400, 40, w - 70, 'bubsub'), color: C.ink2, whiteSpace: 'nowrap', marginTop: 6 }}>{sub}</div>}
      </div>
      <div style={{ position: 'absolute', bottom: -34, left: tail === 'l' ? 70 : tail === 'r' ? w - 130 : w / 2 - 30, width: 0, height: 0, borderLeft: '30px solid transparent', borderRight: '30px solid transparent', borderTop: `40px solid ${C.ink}` }} />
    </div>
  );
};
