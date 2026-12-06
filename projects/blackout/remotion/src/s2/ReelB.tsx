// «Блэкаут» с.2 — подборка ракурсов, часть B: грабёж супермаркета (через улицу, из-за плеч героев), вставка «урна в стекло»,
// указатель «Арбат», переход сверху, телевик на соседний переход (сбитые люди, машина едет к ним), водитель, реакция.
import React from 'react';
import { Person, Who } from '../s1/rig';
import { P, Cam, ease, clamp, lerp, mix, hash, handheld, shake, InWorld, Walker, Car, HeadBeam, poly, walkRig } from './kit';
import { StreetSet } from './sets2';
import { Front3, fog } from './city3';
import { TopPerson } from './ReelA';

// человек в мире с прямым доступом к рукам (для предметов в руках): возвращает экранные точки кистей
const at = (c: Cam, X: number, Z: number, Y = 0) => { const [x, y, k] = P(c)(X, Y, Z); const s = k * 175 / 1130; return { x, y, s, top: y - 1000 * s, hand: (hx: number, hy: number) => [x + hx * s, y - 1000 * s + hy * s] as [number, number] }; };

// ── КАДР 4. СУПЕРМАРКЕТ: через дорогу, из-за плеч героев — один бьёт урной в дверь, другой вылезает через разбитую витрину с водой,
// внутри мечутся фонарики, мигает сигнализация на батарейке. Начало хаоса — не катастрофа.
export const Market: React.FC<{ t: number }> = ({ t }) => {
  const c: Cam = { x: lerp(120, 300, ease(t, 0, 4)), y: -165, z: 380, f: 1150, cy: 1220 }; const p = P(c); const q = (pts: [number, number, number][]) => poly(pts.map(v => p(...v)));
  const ZF = 1600; const alarm = Math.sin(t * 9) > .2; const [jx, jy] = handheld(t, 3, 'mk');
  const ph = (t % 1.4) / 1.4; const raise = ph < .55 ? ease(ph, 0, .55) : ph < .7 ? 1 - ease(ph, .55, .7) : 0; const hitN = Math.floor((t + .42) / 1.4); const [hx, hy] = shake(t % 1.4, .98, .3, 6);
  const glass = (x0: number, x1: number, key: string, broken: boolean) => { const pts: [number, number, number][] = [[x0, -40, ZF], [x0, -360, ZF], [x1, -360, ZF], [x1, -40, ZF]];
    if (!broken) return <g key={key}><path d={q(pts)} fill="#2a3a5a" opacity={.32} /><path d={q([[x0 + 30, -350, ZF], [x0 + 140, -350, ZF], [x0 + 40, -60, ZF], [x0 + 10, -60, ZF]])} fill="#cfe0ff" opacity={.12} /></g>;
    // разбито: по краю рамы остались зубья стекла
    const hole = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; const r = .32 + hash(i + x0) * .14; return [(x0 + x1) / 2 + Math.cos(a) * (x1 - x0) * r, -200 + Math.sin(a) * 320 * r, ZF] as [number, number, number]; });
    return <g key={key}><path d={q(pts) + ' ' + q(hole)} fill="#2a3a5a" opacity={.4} fillRule="evenodd" /><path d={q(hole)} fill="none" stroke="#cfe0ff" strokeOpacity={.5} strokeWidth={1.5} /></g>; };
  const L1 = at(c, -20, ZF - 90), L2 = at(c, lerp(430, 560, ease(t, .4, 3.6)), lerp(ZF - 40, ZF - 300, ease(t, .4, 3.6)));
  const binA = L1.hand(-60, lerp(330, -170, raise)), binB = L1.hand(60, lerp(330, -170, raise));
  return (<g transform={`translate(${jx + hx},${jy + hy})`}>
    <rect width={1080} height={1920} fill="#0b1020" />
    <Front3 c={c} x0={-2200} x1={2200} Z={ZF + 1} h={2100} type="panel" seed={12} t={t} />
    {/* интерьер магазина: пол, дальняя стена, стеллажи с товаром — видны только в лучах фонариков */}
    <path d={q([[-1300, 0, ZF], [1300, 0, ZF], [1300, 0, ZF + 900], [-1300, 0, ZF + 900]])} fill="#14161c" />
    <path d={q([[-1300, 0, ZF + 900], [-1300, -380, ZF + 900], [1300, -380, ZF + 900], [1300, 0, ZF + 900]])} fill="#10131a" />
    {[ZF + 750, ZF + 520, ZF + 300].map((z, r) => [-900, -300, 300, 900].map((x, i) => { const tl = clamp(1 - Math.abs(x - (Math.sin(t * 1.3 + r) * 900)) / 500);
      return <g key={r + '-' + i}><path d={q([[x - 240, 0, z], [x - 240, -200, z], [x + 240, -200, z], [x + 240, 0, z]])} fill={mix('#141820', '#5a6070', tl * .7)} />
        {[0, 1, 2].map(sh => Array.from({ length: 8 }, (_, j) => { const [a, , k] = p(x - 220 + j * 60, -40 - sh * 60, z - 1); return <rect key={sh + '-' + j} x={a} y={p(0, -70 - sh * 60, z - 1)[1]} width={40 * k} height={26 * k} fill={['#b83a2a', '#e0b030', '#3a7ab0', '#e8e8e0'][(j + sh + i) % 4]} opacity={hash(j * 7 + sh + i * 3 + r) > .35 ? .25 + tl * .6 : 0} />; }))}</g>; }))}
    {/* мародёр внутри с фонариком */}<Walker c={c} X={Math.sin(t * 1.3) * 700} Z={ZF + 420} t={t} seed={77} run={1} />
    {(() => { const [x, y, k] = p(Math.sin(t * 1.3) * 700, -130, ZF + 420); return <circle cx={x} cy={y} r={240 * k} fill="#eaf2ff" opacity={.18} style={{ filter: 'blur(12px)', mixBlendMode: 'screen' } as any} />; })()}
    {/* витрина: стёкла (2 разбиты), дверь (бьют), рама, вывеска */}
    {glass(-1300, -750, 'g1', true)}{glass(-700, -170, 'g2', false)}{glass(170, 700, 'g3', true)}{glass(750, 1300, 'g4', false)}
    <path d={q([[-130, -20, ZF], [-130, -330, ZF], [130, -330, ZF], [130, -20, ZF]])} fill="#2a3a5a" opacity={.35} />
    {hitN > 0 && (() => { const [cx, cy, k] = p(0, -170, ZF); return <g stroke="#e8f2ff" strokeOpacity={.75} strokeWidth={1.4} fill="none">{Array.from({ length: 9 + hitN * 4 }, (_, i) => { const a = i / (9 + hitN * 4) * Math.PI * 2 + hash(i); const r = (60 + hash(i + 3) * 100) * k * Math.min(3, hitN);
      return <path key={i} d={`M${cx},${cy} L${cx + Math.cos(a) * r * .5 + hash(i) * 6},${cy + Math.sin(a) * r * .5} L${cx + Math.cos(a + .1) * r},${cy + Math.sin(a + .1) * r}`} />; })}</g>; })()}
    {[-1300, -725, -150, 150, 725, 1300].map((x, i) => <path key={'m' + i} d={q([[x - 14, 0, ZF], [x - 14, -380, ZF], [x + 14, -380, ZF], [x + 14, 0, ZF]])} fill="#0a0b10" />)}
    <path d={q([[-1350, -380, ZF], [1350, -380, ZF], [1350, -500, ZF], [-1350, -500, ZF]])} fill="#151820" />
    {(() => { const [x, y, k] = p(0, -425, ZF); return <text x={x} y={y + 22 * k} textAnchor="middle" fontFamily="Rub" fontWeight={900} fontSize={72 * k} fill="#3a4050" letterSpacing={10 * k}>СУПЕРМАРКЕТ 24</text>; })()}
    {/* сигнализация на батарейке */}{(() => { const [x, y, k] = p(1400, -440, ZF - 2); return <g><rect x={x - 16 * k} y={y - 16 * k} width={32 * k} height={32 * k} rx={6 * k} fill={alarm ? '#ff5040' : '#3a1010'} />
      {alarm && <circle cx={x} cy={y} r={700 * k} fill="#ff2020" opacity={.25} style={{ filter: 'blur(30px)', mixBlendMode: 'screen' } as any} />}</g>; })()}
    {/* дальний тротуар, бордюр, дорога, наш тротуар */}
    <path d={q([[-3000, 0, ZF], [3000, 0, ZF], [3000, 0, ZF - 600], [-3000, 0, ZF - 600]])} fill="#2a2f3c" />
    <path d={q([[-3000, 0, ZF - 600], [3000, 0, ZF - 600], [3000, 16, ZF - 600], [-3000, 16, ZF - 600]])} fill="#4a5064" />
    <path d={q([[-3000, 16, ZF - 600], [3000, 16, ZF - 600], [3000, 16, 200], [-3000, 16, 200]])} fill="#1b202c" />
    {[-2000, -800, 400, 1600].map((x, i) => <path key={'ln' + i} d={q([[x, 16, 640], [x + 500, 16, 640], [x + 500, 16, 660], [x, 16, 660]])} fill="#8a92a6" opacity={.5} />)}
    {alarm && <path d={q([[600, 0, ZF], [2400, 0, ZF], [2400, 16, 700], [600, 16, 700]])} fill="#ff2020" opacity={.08} style={{ filter: 'blur(20px)' }} />}
    {/* осколки на тротуаре блестят */}{Array.from({ length: 40 }, (_, i) => { const [x, y, k] = p(-1300 + hash(i) * 2600, -2, ZF - 40 - hash(i + 3) * 400); return <path key={'sh' + i} d={`M${x},${y} l${6 * k + 2},${-4 * k} l${3 * k},${5 * k}Z`} fill="#dfeaff" opacity={.4 + .5 * ((Math.sin(t * 8 + i * 3) + 1) / 2)} />; })}
    {/* машина у бордюра с выбитым стеклом, двери нараспашку */}<Car c={c} X={-1500} Z={760} col="#5a5a62" front={false} on={0} t={t} id="r4" />
    {/* мародёр 1: бьёт урной в дверь (спиной к нам) */}
    <Person who="c1" x={L1.x} y={L1.top} s={L1.s} t={t} backView L={{ dark: .55 }} rimId="rimWarm" seed={9} arms={[{ hand: [-60, lerp(330, -170, raise)], pose: 'fist' }, { hand: [60, lerp(330, -170, raise)], pose: 'fist' }]} />
    <g transform={`translate(${(binA[0] + binB[0]) / 2},${(binA[1] + binB[1]) / 2}) rotate(${lerp(10, -20, raise)}) scale(${L1.s})`}><path d="M-80,-40 L80,-40 L68,150 L-68,150Z" fill="#3a4048" /><rect x={-86} y={-56} width={172} height={20} rx={8} fill="#22262c" /><path d="M-60,-30 L-50,140" stroke="#5a6068" strokeWidth={8} /></g>
    {/* мародёр 2: вылез через витрину с упаковкой воды, бежит по тротуару */}
    <Person who="c3" x={L2.x} y={L2.top} s={L2.s} t={t} rig={walkRig(t, 110, 3, 0, 1.2)} expr="focus" look={[.5, 0]} L={{ dark: .5 }} rimId="rimWarm" seed={6} arms={[{ hand: [-80, 380], pose: 'fist' }, { hand: [80, 380], pose: 'fist' }]} />
    {(() => { const a = L2.hand(0, 360); return <g transform={`translate(${a[0]},${a[1]}) scale(${L2.s})`}><rect x={-110} y={-70} width={220} height={130} rx={10} fill="#bcd8f0" opacity={.85} />{[0, 1, 2].map(i => <rect key={i} x={-100 + i * 70} y={-90} width={60} height={30} rx={12} fill="#3a7ab0" />)}<rect x={-110} y={-20} width={220} height={30} fill="#3a7ab0" /></g>; })()}
    {/* зевака снимает на телефон */}<InWorld c={c} who="g4" X={1250} Z={ZF - 250} t={t} phone={1} dark={.55} expr="shock" look={[-.6, 0]} seed={3} />
    {/* герои на нашем тротуаре: плечи и затылки, размыты (передний план) */}
    <g style={{ filter: 'blur(5px)' }}><Person who="dias" x={-30} y={1200} s={1.85} t={t} backView outfit="jacket" L={{ dark: .9 }} rimId="rimWarm" seed={1} hx={.2} />
      <Person who="beka" x={1120} y={1250} s={1.8} t={t} backView L={{ dark: .9 }} rimId="rimWarm" seed={2} hx={-.3} /></g>
  </g>); };

// ── КАДР 5. ВСТАВКА: урна бьёт в стеклянную дверь — паутина трещин, осколки летят в камеру, вспышка красной мигалки
export const Crack: React.FC<{ t: number }> = ({ t }) => { const T0 = .55; const hit = t >= T0; const k = ease(t, T0, T0 + .12); const [sx, sy] = shake(t, T0, .5, 26); const I = [520, 880];
  const R = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2 + hash(i) * .3; return { a, L: (500 + hash(i + 4) * 700) * k }; });
  const ring = (r: number) => R.map(({ a, L }, i) => { const rr = Math.min(L, r * (.85 + hash(i + r) * .3)); return [I[0] + Math.cos(a) * rr, I[1] + Math.sin(a) * rr]; });
  const binX = lerp(-500, 330, ease(t, 0, T0)) - (hit ? ease(t, T0, T0 + .5) * 260 : 0), binY = lerp(250, 760, ease(t, 0, T0)) - (hit ? ease(t, T0, T0 + .5) * 120 : 0);
  const red = Math.sin(t * 9) > .2;
  return (<g transform={`translate(${sx},${sy})`}>
    <rect width={1080} height={1920} fill="#07090e" />
    {/* за стеклом — магазин, размыт */}<g style={{ filter: 'blur(14px)' }}>{[0, 1, 2, 3].map(r => <rect key={r} x={-100} y={500 + r * 300} width={1300} height={30} fill="#2a2e38" />)}
      {Array.from({ length: 40 }, (_, i) => <rect key={i} x={hash(i) * 1080} y={420 + Math.floor(hash(i + 2) * 4) * 300} width={60} height={70} fill={['#b83a2a', '#e0b030', '#3a7ab0', '#e8e8e0'][i % 4]} opacity={.35} />)}
      <circle cx={760 + Math.sin(t * 3) * 120} cy={900} r={260} fill="#eaf2ff" opacity={.2} /></g>
    <rect width={1080} height={1920} fill="#2a3a5a" opacity={.25} />
    <path d="M140,0 L360,0 L-60,1920 L-280,1920Z" fill="#cfe0ff" opacity={.06} />
    {hit && <g stroke="#f2f8ff" fill="none" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 3px rgba(200,225,255,.8))' }}>
      {R.map(({ a, L }, i) => { const m = 4; const pts = Array.from({ length: m + 1 }, (_, j) => { const r = L * j / m; return [I[0] + Math.cos(a + (hash(i * 9 + j) - .5) * .12) * r, I[1] + Math.sin(a + (hash(i * 9 + j) - .5) * .12) * r]; });
        return <path key={i} d={'M' + pts.map(v => v.join(',')).join(' L')} strokeWidth={2.2} opacity={.9} />; })}
      {[70, 160, 290, 460].map((r, j) => k * 900 > r && <path key={'c' + j} d={'M' + ring(r).map(v => v.join(',')).join(' L') + 'Z'} strokeWidth={1.4} opacity={.7} />)}
      <circle cx={I[0]} cy={I[1]} r={46} fill="#f2f8ff" opacity={.35} /></g>}
    {/* осколки летят в камеру */}{hit && Array.from({ length: 34 }, (_, i) => { const dt = t - T0, a = hash(i) * Math.PI * 2, v = 300 + hash(i + 7) * 900; const sc = 1 + dt * (2 + hash(i + 2) * 6);
      const x = I[0] + Math.cos(a) * v * dt, y = I[1] + Math.sin(a) * v * dt + 500 * dt * dt; return <path key={'s' + i} d="M0,-14 L12,8 L-10,10Z" transform={`translate(${x},${y}) rotate(${dt * 600 * (hash(i + 5) - .5)}) scale(${sc})`} fill="#e8f2ff" opacity={clamp(.9 - dt * .5)} style={sc > 4 ? { filter: 'blur(4px)' } : undefined} />; })}
    {/* край урны */}<g transform={`translate(${binX},${binY}) rotate(-28)`}><rect x={-620} y={-260} width={640} height={520} rx={40} fill="#2c3036" /><rect x={-640} y={-280} width={60} height={560} rx={20} fill="#1a1d22" /><rect x={-560} y={-200} width={520} height={20} fill="#4a5058" opacity={.6} /></g>
    {red && <rect width={1080} height={1920} fill="#ff2020" opacity={.14} style={{ mixBlendMode: 'screen' } as any} />}
    {hit && t < T0 + .08 && <rect width={1080} height={1920} fill="#ffffff" opacity={.5} />}
  </g>); };

// ── КАДР 6. «АРБАТ →»: низкий ракурс, указатель на столбе, четверо проходят мимо по тротуару; в конце улицы — тёплый свет толпы
export const Arbat: React.FC<{ t: number }> = ({ t }) => { const c: Cam = { x: 980, y: -70, z: -200, f: 900, cy: 1250 }; const p = P(c); const [jx, jy] = handheld(t, 2.5, 'ar');
  const S = [[760, -470, 520], [760, -330, 520]] as const; const [sx, sy, sk] = p(780, -400, 520);
  return (<g transform={`translate(${jx},${jy})`}><StreetSet c={c} t={t} id="r6">
    {(() => { const [x, y, k] = p(0, -200, 9000); return <ellipse cx={x} cy={y} rx={1200 * k} ry={400 * k} fill="#ffb24a" opacity={.4} style={{ filter: 'blur(20px)', mixBlendMode: 'screen' } as any} />; })()}
    {Array.from({ length: 16 }, (_, i) => <Walker key={i} c={c} X={(i % 2 ? 1 : -1) * (790 + hash(i + 4) * 300)} Z={1500 + hash(i) * 6000} t={t} seed={i + 90} />)}
    {(['alish', 'alik', 'beka', 'dias'] as Who[]).map((w, i) => <InWorld key={w} c={c} who={w} X={960 + (i % 2) * 130} Z={lerp(1300, 40, ease(t, 0, 3.3)) + (3 - i) * 120} t={t} walk={1} ph={i * .4} seed={i + 1} dark={.6}
      outfit={w === 'dias' ? 'jacket' : undefined} expr="worried" look={[-.6, -.2]} phone={i % 2 ? 1 : -1} />)}
  </StreetSet>
    {/* столб и указатель (у камеры) */}{(() => { const a = p(760, 0, 520), b = p(760, -560, 520); return <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#1a1e28" strokeWidth={22 * a[2]} />; })()}
    <path d={poly([p(S[0][0], S[0][1], S[0][2]), p(S[0][0] + 380, S[0][1], 520), p(S[0][0] + 440, -400, 520), p(S[0][0] + 380, S[1][1], 520), p(S[1][0], S[1][1], S[1][2])])} fill="#1d4a8a" stroke="#e8eef8" strokeWidth={5 * sk} />
    <text x={sx + 150 * sk} y={sy - 18 * sk} textAnchor="middle" fontFamily="Rub" fontWeight={900} fontSize={66 * sk} fill="#f2f6fc">АРБАТ</text>
    <text x={sx + 150 * sk} y={sy + 40 * sk} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={30 * sk} fill="#cfdcf0">ЖИБЕК ЖОЛЫ</text>
  </g>); };

// машина сверху: кузов, крыша, лобовое, фары и световые конусы по асфальту
const TopCar: React.FC<{ c: Cam; X: number; Y: number; ang: number; col: string; on?: number }> = ({ c, X, Y, ang, col, on = 1 }) => { const p = P(c); const [x, y, k] = p(X, Y, -140); const [gx, gy, gk] = p(X, Y, 0);
  return (<g>
    {on > 0 && <g transform={`translate(${gx},${gy}) rotate(${ang}) scale(${gk})`} style={{ mixBlendMode: 'screen' } as any}><path d="M220,-60 L1100,-360 L1100,360 L220,60Z" fill="#fff4d0" opacity={.16} style={{ filter: 'blur(18px)' }} /></g>}
    <g transform={`translate(${gx + 10 * gk},${gy + 14 * gk}) rotate(${ang}) scale(${gk})`}><rect x={-230} y={-95} width={460} height={190} rx={50} fill="#000000" opacity={.5} style={{ filter: 'blur(6px)' }} /></g>
    <g transform={`translate(${x},${y}) rotate(${ang}) scale(${k})`}>
      <rect x={-220} y={-90} width={440} height={180} rx={46} fill={col} /><rect x={-220} y={-90} width={440} height={180} rx={46} fill="url(#topSh)" />
      <path d="M40,-74 L110,-80 L110,80 L40,74Z" fill="#0b1220" /><path d="M-150,-70 L-110,-76 L-110,76 L-150,70Z" fill="#0b1220" />
      <rect x={-110} y={-74} width={150} height={148} rx={18} fill={mix(col, '#000000', .15)} />
      {on > 0 && [-1, 1].map(s => <rect key={s} x={206} y={s * 60 - 14} width={16} height={28} rx={6} fill="#fff8e0" />)}
      {[-1, 1].map(s => <rect key={'r' + s} x={-224} y={s * 62 - 12} width={10} height={24} rx={4} fill="#c81e28" />)}
    </g>
    <defs><linearGradient id="topSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".2" /><stop offset=".5" stopColor="#ffffff" stopOpacity="0" /><stop offset="1" stopColor="#000000" stopOpacity=".35" /></linearGradient></defs>
  </g>); };

// ── КАДР 7. ПЕРЕХОД СВЕРХУ: «зебра» с высоты третьего этажа, четверо переходят; посередине — замирают, головы и фонарики вправо
export const ZebraTop: React.FC<{ t: number }> = ({ t }) => { const c: Cam = { x: lerp(-80, 60, ease(t, 0, 3.5)), y: 120, z: -720 + t * 45, f: 900, cy: 900 }; const p = P(c); const rot = -8 + t * 3;
  const q = (pts: [number, number, number][]) => poly(pts.map(v => p(...v)));
  const stop = ease(t, 1.7, 2.1), turn = ease(t, 2.0, 2.5);
  const heroes = (['dias', 'beka', 'alik', 'alish'] as Who[]).map((w, i) => ({ w, X: -170 + i * 115 + (i % 2) * 20, Y: lerp(900, 60, ease(t, 0, 2.0)) + (i % 2) * 70 + (i === 3 ? 40 : 0) }));
  return (<g transform={`rotate(${rot} 540 900)`}><rect x={-600} y={-600} width={2400} height={3200} fill="#141822" />
    <path d={q([[-4000, -700, 0], [4000, -700, 0], [4000, 700, 0], [-4000, 700, 0]])} fill="#1d222e" />
    {[-1, 1].map(s => <g key={s}><path d={q([[-4000, s * 700, 0], [4000, s * 700, 0], [4000, s * 1500, 0], [-4000, s * 1500, 0]])} fill="#2c313e" />
      {Array.from({ length: 40 }, (_, i) => <path key={i} d={q([[-4000 + i * 200, s * 700, 0], [-4000 + i * 200, s * 1500, 0]])} stroke="#232733" strokeWidth={2} />)}
      <path d={q([[-4000, s * 700, -16], [4000, s * 700, -16], [4000, s * 730, -16], [-4000, s * 730, -16]])} fill="#5a6070" /></g>)}
    {Array.from({ length: 14 }, (_, i) => <path key={'z' + i} d={q([[-250, -680 + i * 100, 0], [250, -680 + i * 100, 0], [250, -630 + i * 100, 0], [-250, -630 + i * 100, 0]])} fill="#c8d0e0" opacity={.7} />)}
    {[-1, 1].map(s => <path key={'sl' + s} d={q([[s * 330, -700, 0], [s * 350, -700, 0], [s * 350, 700, 0], [s * 330, 700, 0]])} fill="#c8d0e0" opacity={.6} />)}
    {Array.from({ length: 9 }, (_, i) => <path key={'d' + i} d={q([[-4000 + i * 900, -10, 0], [-3600 + i * 900, -10, 0], [-3600 + i * 900, 10, 0], [-4000 + i * 900, 10, 0]])} fill="#a8b0c4" opacity={.5} />)}
    <TopCar c={c} X={-700} Y={350} ang={0} col="#8a8a90" /><TopCar c={c} X={-1300} Y={350} ang={0} col="#2a3a5a" /><TopCar c={c} X={-760} Y={600 - 260} ang={0} col="#8a8a90" on={0} />
    <TopCar c={c} X={720} Y={-350} ang={180} col="#d8d8dc" /><TopCar c={c} X={1350} Y={-330} ang={180} col="#5a2a2a" />
    {Array.from({ length: 14 }, (_, i) => { const s = i % 2 ? 1 : -1, X = -2600 + hash(i) * 5200, Y = s * (900 + hash(i + 3) * 400); const [x, y, k] = p(X, Y, -150);
      return <TopPerson key={'w' + i} x={x} y={y} k={k} a={(hash(i + 8) > .5 ? 0 : Math.PI) + Math.sin(t + i) * .1} who={['c1', 'c2', 'c3'][i % 3]} t={t + i} torch={hash(i + 1) > .5 ? 1 : 0} />; })}
    {heroes.map((h, i) => { const [x, y, k] = p(h.X, h.Y, -150); const a = -Math.PI / 2 + turn * (Math.PI / 2) * .7; const f = p(h.X + Math.cos(a) * 260, h.Y + Math.sin(a) * 260, 0);
      return <g key={h.w}><ellipse cx={f[0]} cy={f[1]} rx={120 * f[2]} ry={80 * f[2]} fill="#eaf2ff" opacity={.18} style={{ filter: 'blur(10px)', mixBlendMode: 'screen' } as any} />
        <TopPerson x={x} y={y} k={k} a={-Math.PI / 2 + turn * .3} look={turn * .9} who={h.w} t={t} walk={1 - stop} /></g>; })}
    {/* кроны деревьев у тротуара — ближе к камере, размыты (глубина) */}
    {[[-700, -820], [650, 850], [-500, 900], [800, -850]].map(([X, Y], i) => { const [x, y, k] = p(X, Y, -560); return <g key={'tr' + i} style={{ filter: 'blur(10px)' }}>{Array.from({ length: 14 }, (_, j) => <circle key={j} cx={x + (hash(i * 9 + j) - .5) * 600 * k} cy={y + (hash(i * 5 + j + 1) - .5) * 600 * k} r={(60 + hash(j) * 70) * k} fill={['#4a3a18', '#6a5222', '#2a2012'][j % 3]} opacity={.9} />)}</g>; })}
  </g>); };

// ── КАДР 8. ТЕЛЕВИК: через сто метров на следующем переходе — двое лежат, к ним бегут; белая машина с треснувшим стеклом уже несётся к нам
export const Tele: React.FC<{ t: number }> = ({ t }) => { const c: Cam = { x: -160, y: -160, z: -1300, f: 2600, cy: 1000 }; const p = P(c); const [jx, jy] = handheld(t, 7, 'te');
  const ZX = 4200; const Zc = lerp(3100, -700, Math.pow(ease(t, 0, 3.5), 1.3)); const Xc = lerp(300, -120, ease(t, 0, 3.5)) + Math.sin(t * 2.2) * 50;
  return (<g transform={`translate(${jx},${jy})`}><StreetSet c={c} t={t} id="r8" zx={ZX + 500}>
    {(() => { const [x, y, k] = p(-30, 0, ZX + 60); return <ellipse cx={x} cy={y} rx={520 * k} ry={110 * k} fill="#eaf2ff" opacity={.35} style={{ filter: 'blur(8px)', mixBlendMode: 'screen' } as any} />; })()}
    {/* сбитые: двое лежат на «зебре», рядом сумка и ботинок; один склонился, двое бегут с тротуаров */}
    {[[-220, ZX, 0], [160, ZX + 140, 1]].map(([X, Z, i]) => { const [x, y, k] = p(X, 0, Z); return <g key={i} transform={`translate(${x},${y}) scale(${k})`}><ellipse cx={0} cy={-8} rx={95} ry={20} fill={i ? "#6a3030" : "#2a3a5a"} /><circle cx={i ? 92 : -92} cy={-14} r={14} fill="#c09070" /><ellipse cx={0} cy={4} rx={130} ry={14} fill="#000000" opacity={.4} /></g>; })}
    {(() => { const [x, y, k] = p(40, 0, ZX - 120); return <g transform={`translate(${x},${y}) scale(${k})`}><rect x={-20} y={-14} width={40} height={14} rx={6} fill="#5a3020" /><rect x={50} y={-26} width={44} height={26} rx={4} fill="#2a2a34" /></g>; })()}
    <InWorld c={c} who="g4" X={-120} Z={ZX + 40} t={t} pose="crouch" dark={.6} expr="shock" seed={4} look={[0, .5]} />
    {[0, 1].map(i => <Walker key={i} c={c} X={lerp(i ? 1100 : -1100, i ? 300 : -360, ease(t, 0, 2.5))} Z={ZX + 60 + i * 80} t={t} seed={i + 120} run={1} dir={i ? -1 : 1} />)}
    {Array.from({ length: 8 }, (_, i) => <Walker key={'b' + i} c={c} X={(i % 2 ? 1 : -1) * (800 + hash(i + 4) * 300)} Z={ZX - 600 + hash(i) * 1600} t={t} seed={i + 130} />)}
    {/* машина несётся к нам */}<HeadBeam c={c} X={Xc} Z={Zc} id="r8" len={1200} o={.5} />
    <Car c={c} X={Xc} Z={Zc} col="#e8e8ea" t={t} id="r8" inside="c2" />
    {(() => { const [x, y, k] = p(Xc, 0, Zc); return <g transform={`translate(${x},${y}) scale(${k})`} stroke="#ffffff" strokeOpacity={.8} strokeWidth={1.2} fill="none">{Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return <path key={i} d={`M20,-125 l${Math.cos(a) * 34},${Math.sin(a) * 16}`} />; })}</g>; })()}
  </StreetSet>
    {/* фары слепят телевик: блик-полоса */}{(() => { const [x, y, k] = p(Xc, -76, Zc); const o = clamp((k - .7) * 1.6); return <g style={{ mixBlendMode: 'screen' } as any}><rect x={-200} y={y - 6} width={1480} height={12} fill="#fff4d0" opacity={o * .6} style={{ filter: 'blur(4px)' }} />
      <circle cx={x} cy={y} r={60 + 500 * o} fill="#fff4d0" opacity={o * .35} style={{ filter: 'blur(30px)' }} /></g>; })()}
  </g>); };

// ── КАДР 9. ВОДИТЕЛЬ через треснувшее лобовое: глаза в ужасе, руки вцепились в руль, педаль не слушается
export const Driver: React.FC<{ t: number }> = ({ t }) => { const [jx, jy] = handheld(t, 9, 'dr'); const flow = (k: number) => ((t * 1.8 + k * .37) % 1);
  return (<g transform={`translate(${jx},${jy}) translate(540,880) scale(${1 + .08 * ease(t, 0, 2.5)}) translate(-540,-880)`}>
    <rect width={1080} height={1920} fill="#0a0c14" />
    <rect x={190} y={260} width={700} height={330} rx={60} fill="#0c1424" /><g clipPath="url(#drRW)">{Array.from({ length: 9 }, (_, k) => { const a = flow(k); return <circle key={k} cx={190 + a * 820} cy={320 + hash(k) * 220} r={16 + hash(k + 3) * 20} fill={k % 3 ? '#ffd9a0' : '#ff4030'} opacity={.5 * (1 - a)} style={{ filter: 'blur(6px)' }} />; })}</g>
    <defs><clipPath id="drRW"><rect x={190} y={260} width={700} height={330} rx={60} /></clipPath>
      <linearGradient id="drPil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a8a90" /><stop offset=".6" stopColor="#e8e8ea" /><stop offset="1" stopColor="#b0b0b4" /></linearGradient>
      <linearGradient id="drHood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f4f6" /><stop offset=".2" stopColor="#c8c8cc" /><stop offset="1" stopColor="#4a4a50" /></linearGradient></defs>
    <Person who="c2" x={540} y={700} s={1.45} t={t} expr="shock" seed={8} look={[0, -.05]} L={{ dark: .5 }} rimId="rimCold" hx={Math.sin(t * 11) * .08}
      arms={[{ hand: [-230, 470], pose: 'fist', hint: [-1, .3] }, { hand: [230, 470], pose: 'fist', hint: [1, .3] }]} />
    <g transform={`translate(0,-110) rotate(${Math.sin(t * 8) * 8} 540 1420)`}><ellipse cx={540} cy={1420} rx={400} ry={140} fill="none" stroke="#141418" strokeWidth={44} /><path d="M540,1420 L180,1400 M540,1420 L900,1400 M540,1420 L540,1560" stroke="#141418" strokeWidth={28} /><circle cx={540} cy={1420} r={64} fill="#1a1a20" /></g>
    <rect x={0} y={1560} width={1080} height={360} fill="#0e0e12" />
    {/* стекло: отражения, паутина трещины справа (удар) */}
    <g style={{ mixBlendMode: 'screen' } as any}>{[0, 1].map(k => { const a = flow(k * 1.5); return <path key={k} d={`M${-300 + a * 1800},120 l220,0 l-640,1400 l-220,0Z`} fill="#cfe0ff" opacity={.08} style={{ filter: 'blur(14px)' }} />; })}</g>
    <g stroke="#f2f8ff" strokeOpacity={.8} fill="none" strokeWidth={2}>{Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2 + hash(i) * .3, L = 120 + hash(i + 2) * 420; const pts = [0, .35, .7, 1].map(f => [790 + Math.cos(a + (hash(i * 3 + f * 10) - .5) * .15) * L * f, 520 + Math.sin(a + (hash(i * 5 + f * 10) - .5) * .15) * L * f]);
      return <path key={i} d={'M' + pts.map(v => v.join(',')).join(' L')} />; })}{[50, 110, 190].map(r => <path key={r} d={'M' + Array.from({ length: 19 }, (_, i) => { const a = i / 18 * Math.PI * 2; return [790 + Math.cos(a) * r * (.8 + hash(i + r) * .4), 520 + Math.sin(a) * r * (.8 + hash(i + r) * .4)].join(','); }).join(' L')} strokeWidth={1.2} />)}<circle cx={790} cy={520} r={22} fill="#f2f8ff" fillOpacity={.4} /></g>
    {/* рама: крыша, стойки, капот с вмятиной */}
    <path d="M-60,-60 L1140,-60 L1140,120 L-60,120Z" fill="#d8d8dc" /><path d="M-60,104 L1140,104 L1140,120 L-60,120Z" fill="#000000" opacity={.45} />
    <path d="M-60,120 L110,120 L20,1500 L-60,1500Z" fill="url(#drPil)" /><path d="M1140,120 L970,120 L1060,1500 L1140,1500Z" fill="url(#drPil)" />
    <path d="M110,120 L970,120 L1060,1500 L20,1500Z" fill="none" stroke="#0a0a0c" strokeWidth={20} strokeLinejoin="round" />
    <path d="M-60,1480 Q540,1450 1140,1480 L1140,1980 L-60,1980Z" fill="url(#drHood)" /><path d="M640,1520 Q760,1600 900,1530 Q780,1560 640,1520Z" fill="#6a6a70" opacity={.7} />
    <rect x={0} y={1560} width={1080} height={360} fill="#fff4d0" opacity={.12} style={{ filter: 'blur(40px)', mixBlendMode: 'screen' } as any} />
  </g>); };
