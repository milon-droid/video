// «Блэкаут» с.2 v15: кухня — саспенс. Рассказчик проговаривает действия, Алихан догадывается про себя,
// Нурсултан отводит глаза, потеет, застёгивает куртку и прячет свёрток (тряпичный узел, перевязан бечёвкой, бурое пятно).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { FT } from '../../fd/ftext';
import { ShotP } from '../common2';
import { Close } from '../ShotsA2';
import { ease, lerp, clamp } from '../kit';

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{children}</svg>;

// ── СОМНЕНИЕ: Нурсултан крупно, глаза бегают, большим пальцем трёт костяшки (рука боксёра) ──
export const Doubt: React.FC<ShotP> = ({ t, T }) => { const L: [number, number][] = [[-.1, .3], [.45, .05], [-.4, .1], [.1, .4]]; const i = Math.min(3, Math.floor(t / .6));
  return <Close t={t} T={T} who="alish" expr="tense" look={L[i]} s={2.45} y={520} x={540} push={.14} key2="db" ots={null}
    arms={[{ hand: [-30 + Math.sin(t * 6) * 10, 470], pose: 'fist', hint: [-1, .4] }, { hand: [40, 480], pose: 'relaxed', hint: [1, .4] }]} />; };

// ── ДУМАЕТ: Алихан — взгляд в стол, рука у подбородка… щелчок — поднимает глаза на Нурсултана; встречный план — тот отводит глаза ──
export const Think: React.FC<ShotP> = ({ t, T }) => { const up = ease(t, .15, .35); const SW = .45; // 2026-12-18 автор: «тот отвёл глаза» — показываем Нурса, а не Алихана
  if (t < SW) return <Close t={t} T={T} who="alik" expr="focus" look={[lerp(.05, .55, up), lerp(.4, -.05, up)]} s={2.5} y={540} x={540} push={.18} key2="th" ots={null}
    arms={[{ hand: [-90, 540], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }]} />;
  const k = t - SW; const av = ease(k, .3, .6); return <Close t={k} T={T} who="alish" expr="tense" look={[lerp(.15, -.95, av), lerp(-.05, .5, av)]} hx={lerp(0, -.35, av)} s={2.3} y={600} x={520} push={.1} key2="th2" ots="alik" />; };

// ── ПОТ: капля скатывается с виска; рука рывком тянет молнию пуховика до подбородка ──
export const Sweat: React.FC<ShotP> = ({ t, T }) => { const z = ease(t, .6, .9); const d = ease(t, 0, 1.4);
  const cx = 540, top = 520; // голова: центр x, макушка y (s 2.7)
  return <AbsoluteFill><Close t={t} T={T} who="alish" expr="tense" look={[-.35, .2]} s={2.7} y={top} x={cx} push={.08} key2="sw" ots={null}
    arms={[{ hand: [10, lerp(560, 300, z)], pose: 'pinch', hint: [-1, .3] }, { hand: [96, 545], pose: 'relaxed' }]} />
    <Svg>{/* молния: собачка идёт вверх вместе с рукой */}<line x1={cx + 10} y1={1300} x2={cx + 10} y2={1920} stroke="#9aa0a8" strokeWidth={6} strokeDasharray="6 6" opacity={.6} />
      {/* v20 («пот капающий нереалистичный»): не мультяшная капля с полосой, а мелкие бисеринки — блестят на лбу и виске,
          проступают постепенно; одна у виска медленно сползает по контуру лица и тает */}
      {[[-80, 340, 6], [-25, 330, 5], [35, 335, 6], [95, 345, 5], [196, 455, 7], [212, 490, 6], [-200, 470, 5]].map(([x, y, r], i) => { const a = ease(t, .1 + i * .08, .7 + i * .08); const cx = 503, top = 0;
        return <g key={i} opacity={a * .85}><ellipse cx={cx + x} cy={top + y} rx={r} ry={r * 1.15} fill="#f2d2b8" opacity={.35} /><ellipse cx={cx + x} cy={top + y + r * .35} rx={r * .8} ry={r * .5} fill="#8a5a44" opacity={.25} />
          <circle cx={cx + x - r * .3} cy={top + y - r * .35} r={r * .32} fill="#fff" opacity={.9} /></g>; })}
      {(() => { const cx = 503, top = 0; const k = ease(t, .9, 2.2); const y = 490 + k * 80, x = 212 + Math.sin(k * 3) * 4 - k * 14, r = 7 * (1 - k * .35);
        return <g opacity={ease(t, .6, .9) * (1 - ease(t, 2.0, 2.4))}><path d={`M${cx + 212 - r * .3},${top + 490} Q${cx + x - 2},${top + (490 + y) / 2} ${cx + x},${top + y}`} stroke="#fff" strokeWidth={2} opacity={.12} fill="none" />
          <ellipse cx={cx + x} cy={top + y} rx={r} ry={r * 1.25} fill="#f2d2b8" opacity={.4} /><circle cx={cx + x - r * .3} cy={top + y - r * .4} r={r * .33} fill="#fff" opacity={.95} /></g>; })()}
</Svg></AbsoluteFill>; };

// ── СВЁРТОК крупно: тряпичный узел, перевязан бечёвкой, бурое засохшее пятно; рука прячет его во внутренний карман ──
export const Rag: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}>
  <path d="M-150,30 Q-170,-60 -90,-90 Q-20,-120 60,-100 Q160,-80 160,10 Q170,90 80,110 Q-40,130 -120,100 Q-160,80 -150,30Z" fill="#6e665a" />
  {[[-110, -40, -40, 60], [-60, -90, 10, 100], [20, -100, 90, 90], [90, -70, 140, 50]].map(([a, b, c, d], i) => <path key={i} d={`M${a},${b} Q${(a + c) / 2 + 20},${(b + d) / 2} ${c},${d}`} stroke="#4a443a" strokeWidth={5} fill="none" opacity={.7} />)}
  {/* засохшее пятно */}<path d="M-30,10 Q-10,-30 40,-10 Q70,20 40,50 Q0,70 -30,40Z" fill="#4a1e14" opacity={.85} /><path d="M40,50 q6,22 -4,34" stroke="#4a1e14" strokeWidth={8} fill="none" opacity={.7} />
  {/* бечёвка крестом и узел сверху */}<path d="M-150,20 Q0,-10 160,0" stroke="#b89a64" strokeWidth={9} fill="none" /><path d="M-10,-110 Q10,0 -20,120" stroke="#b89a64" strokeWidth={9} fill="none" />
  <path d="M-10,-110 q-40,-50 -10,-60 q30,0 10,60 q30,-50 50,-30 q10,30 -50,30" fill="none" stroke="#b89a64" strokeWidth={8} />
  <path d="M-160,40 Q-180,0 -150,-40" stroke="#58524a" strokeWidth={10} fill="none" /></g>;
export const Bundle2: React.FC<ShotP> = ({ t }) => { const hide = ease(t, .55, 1.25); const push = 1 + .05 * t;
  return <AbsoluteFill style={{ background: '#05060a' }}><Svg>
    <g transform={`translate(540,960) scale(${push}) translate(-540,-960)`}>
      {/* полы пуховика крупно: чёрная ткань со швами, горчичная подкладка, внутренний карман */}
      <rect x={0} y={0} width={1080} height={1920} fill="#1e2026" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M0,${200 + i * 200} Q540,${230 + i * 200} 1080,${190 + i * 200}`} stroke="#121318" strokeWidth={10} fill="none" />)}
      <path d="M560,0 L620,1920 L1080,1920 L1080,0Z" fill="#c8962a" /><path d="M560,0 L620,1920" stroke="#8a6418" strokeWidth={14} />
      <rect x={640} y={880} width={360} height={420} rx={20} fill="#a87a1e" /><path d="M640,900 L1000,900" stroke="#6a4c10" strokeWidth={10} />
      {/* свёрток уходит в карман */}<g transform={`translate(${lerp(420, 820, hide)},${lerp(760, 1060, hide)}) rotate(${lerp(-18, 8, hide)})`}><Rag s={1.25} /></g>
      {/* край кармана поверх — свёрток прячется за ним */}<rect x={630} y={1100} width={380} height={220} rx={16} fill="#a87a1e" opacity={hide} /><path d="M630,1100 L1010,1100" stroke="#6a4c10" strokeWidth={8} opacity={hide} />
      {/* тёплый свет свечи сбоку */}<rect width={1080} height={1920} fill="#ffb46a" opacity={.08} style={{ mixBlendMode: 'soft-light' } as any} />
    </g>
    <FT mw={500} x={70} y={300} fontFamily="JBM" fontWeight={800} fontSize={28} letterSpacing={4} fill="#e5383b" opacity={ease(t, .2, .4) * (1 - ease(t, 1.2, 1.5))}>◉ ЧТО ЭТО?</FT>
  </Svg></AbsoluteFill>; };
