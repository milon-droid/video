// «Богатые» варианты раскадровки: R1 глубина (текст за героем), R2 доска расследования, R3 кино-трейлер.
// Композиция по 5 с: кадр i — секунда i (u = t - i), превью на i + .7.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import '../fonts';
import { FPS, clamp, eout, pop } from './lib';

const Y = '#ffd23f';
const FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 };
type P = { n: string; pos?: string; k?: number; filter?: string; style?: React.CSSProperties };
const cover = (pos: string, k: number): React.CSSProperties => ({ ...FULL, objectFit: 'cover', objectPosition: pos, transform: `scale(${k})` });
// фото и вырезанный герой — одинаковая подгонка, чтобы совпадали пиксель в пиксель
const Photo: React.FC<P> = ({ n, pos = '50% 30%', k = 1.05, filter, style }) => <Img src={staticFile(`img/${n}.jpg`)} style={{ ...cover(pos, k), filter, ...style }} />;
const Hero: React.FC<P> = ({ n, pos = '50% 30%', k = 1.05, filter, style }) => <Img src={staticFile(`depth/f_${n}.png`)} style={{ ...cover(pos, k), filter, ...style }} />;
// R1: герой крупно снизу, над головой — место для слова; фон — тот же кадр размыто
export const AR: Record<string, number> = { tower_flag: 1280 / 720, herm_ward: 1280 / 720, shaolin: 1280 / 720, flex: 1280 / 720, skinny: 950 / 590, greatwall: 1100 / 660, award: 920 / 660 };
const Fit: React.FC<{ n: string; h?: number; cx?: number; cut?: boolean; filter?: string; dx?: number; op?: number }> = ({ n, h = 1250, cx = .5, cut, filter, dx = 0, op = 1 }) => { const w = h * AR[n];
  return <Img src={staticFile(cut ? `depth/f_${n}.png` : `img/${n}.jpg`)} style={{ position: 'absolute', height: h, width: w, left: 540 - cx * w + dx, top: 1920 - h, filter, opacity: op }} />; };
export const Back: React.FC<{ n: string; c: string }> = ({ n, c }) => <><Img src={staticFile(`img/${n}.jpg`)} style={{ ...FULL, objectFit: 'cover', filter: 'blur(30px) grayscale(1) brightness(.7)', transform: 'scale(1.2)' }} /><div style={{ ...FULL, background: c, mixBlendMode: 'multiply' }} /></>;
export const Grain: React.FC<{ t: number; o?: number }> = ({ t, o = .14 }) => <svg style={{ ...FULL, opacity: o, mixBlendMode: 'overlay' }}><filter id={`g${Math.floor(t * 12)}`}><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves={2} seed={Math.floor(t * 12)} /></filter><rect width="1080" height="1920" filter={`url(#g${Math.floor(t * 12)})`} /></svg>;
export const Vig: React.FC<{ a?: number }> = ({ a = .7 }) => <div style={{ ...FULL, background: `radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,${a}) 100%)` }} />;
export const Cap: React.FC<{ text: string; hl?: string; y?: number }> = ({ text, hl, y = 1380 }) => <div style={{ position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 96, textTransform: 'uppercase', color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', lineHeight: 1.05 }}>
  {text.split(' ').map((w, i) => <span key={i} style={{ color: hl && w.includes(hl) ? Y : '#fff' }}>{w} </span>)}</div>;

// ── R1: глубина — огромное слово за героем, цветной фон ──
const Big: React.FC<{ text: string; y: number; s: number; c?: string; u: number; ls?: number; font?: string; stroke?: boolean }> = ({ text, y, s, c = Y, u, ls = -6, font = 'Anton', stroke }) =>
  <div style={{ position: 'absolute', left: -200, right: -200, top: y, textAlign: 'center', fontFamily: font, fontSize: s, lineHeight: .86, color: stroke ? 'transparent' : c, WebkitTextStroke: stroke ? `6px ${c}` : undefined, letterSpacing: ls, transform: `scale(${1.25 - .25 * eout(clamp(u / .35))}) translateY(${-u * 25}px)`, whiteSpace: 'pre' }}>{text}</div>;
export const glow = (c: string) => `drop-shadow(0 0 4px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 20px 40px ${c})`;
const Duo: React.FC<{ c: string }> = ({ c }) => <div style={{ ...FULL, background: c, mixBlendMode: 'multiply' }} />;
const R1: ((u: number, t: number) => React.ReactNode)[] = [
  (u) => <><Back n="tower_flag" c="#d0141e" /><Big text={'CLONE\nCLONE\nCLONE?'} y={170} s={330} u={u} />
    <Fit n="tower_flag" cx={.5} filter="brightness(.0) blur(0)" op={0} /><Fit n="tower_flag" cut cx={.5} filter={glow('rgba(0,0,0,.7)')} /><Cap text="Relax. Hermione did it first." hl="Hermione" y={1560} /></>,
  (u) => <><Back n="herm_ward" c="#4b2a8a" />
    <div style={{ position: 'absolute', left: 540, top: 760, width: 1000, height: 1000, marginLeft: -500, marginTop: -500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,210,63,.9), rgba(255,170,30,.25) 45%, transparent 70%)', transform: `scale(${.8 + .2 * eout(clamp(u / .5))})` }} />
    <Big text={'TIME\nTURNER'} y={170} s={360} u={u} c="#ffe08a" /><Fit n="herm_ward" cut cx={.52} h={1350} filter={glow('rgba(30,0,60,.8)')} />
    <div style={{ position: 'absolute', left: 90, top: 1130, fontSize: 190, transform: `rotate(${-12 + u * 30}deg)` }}>⏳</div><Cap text="She used a time-turner." hl="time" y={1560} /></>,
  (u) => <><Back n="shaolin" c="#e01e1e" /><Big text={'大家\n好!'} y={150} s={440} u={u} font="ZH" ls={0} />
    <Fit n="shaolin" cut cx={.5} h={1300} filter={glow('rgba(0,0,0,.7)')} /><Cap text="Mandarin in three months?" hl="three" y={1560} /></>,
  (u) => <><div style={{ ...FULL, background: 'radial-gradient(ellipse at 50% 40%, #1d3b1d, #050805 75%)' }} /><Big text={'1 YEAR'} y={230} s={300} u={u} c="#7dff6a" />
    <Fit n="flex" cut cx={.5} h={1250} dx={0} filter={glow('rgba(125,255,106,.55)')} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 60, color: '#7dff6a', letterSpacing: 6 }}>2022 → 2026</div>
    <Cap text="Polyjuice? No. Pull-up bar." hl="Pull" y={1560} /></>,
  (u) => <><Back n="greatwall" c="#c0501a" /><div style={{ ...FULL, background: 'linear-gradient(#ffb04a, transparent 60%)', mixBlendMode: 'screen', opacity: .6 }} />
    <Big text="WILL" y={160} s={600} u={u} c="#ffe08a" /><Fit n="greatwall" cut cx={.5} h={1300} filter={glow('rgba(80,0,0,.7)')} /><Cap text="No magic. Just will." hl="will" y={1560} /></>,
];

// ── R2: доска расследования — полароиды, нитки, маркер ──
const Wall: React.FC = () => <div style={{ ...FULL, background: 'radial-gradient(ellipse at 50% 40%, #3a3330, #141110 80%)' }}><div style={{ ...FULL, opacity: .5, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.02) 0 3px, transparent 3px 9px)' }} /></div>;
const Pol: React.FC<{ n: string; x: number; y: number; w: number; r: number; pos?: string; cap?: string; u: number; d?: number; h?: number }> = ({ n, x, y, w, r, pos = '50% 30%', cap, u, d = 0, h }) => { const k = eout(clamp((u - d) / .3));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, background: '#f3efe6', padding: '18px 18px 0', boxShadow: '0 20px 40px rgba(0,0,0,.6)', transform: `rotate(${r}deg) scale(${1.3 - .3 * k})`, opacity: k }}>
    <Img src={staticFile(`img/${n}.jpg`)} style={{ width: '100%', height: h ?? w * .85, objectFit: 'cover', objectPosition: pos, filter: 'contrast(1.1) saturate(.9)' }} />
    <div style={{ fontFamily: 'Hand', fontSize: w * .09, color: '#222', textAlign: 'center', height: w * .16, lineHeight: `${w * .16}px` }}>{cap}</div>
    <div style={{ position: 'absolute', left: '50%', top: -16, width: 34, height: 34, marginLeft: -17, borderRadius: 17, background: 'radial-gradient(circle at 35% 35%, #ff6b6b, #a40000)', boxShadow: '0 4px 6px rgba(0,0,0,.5)' }} /></div>; };
const Str: React.FC<{ pts: [number, number][]; u: number; d?: number }> = ({ pts, u, d = .2 }) => <svg style={FULL}>{pts.slice(1).map((p, i) => { const a = pts[i]; const len = Math.hypot(p[0] - a[0], p[1] - a[1]); const k = clamp((u - d - i * .1) / .3);
  return <path key={i} d={`M${a[0]},${a[1]} Q${(a[0] + p[0]) / 2},${(a[1] + p[1]) / 2 + len * .12} ${p[0]},${p[1]}`} stroke="#d81e1e" strokeWidth={6} fill="none" strokeDasharray={len * 1.1} strokeDashoffset={len * 1.1 * (1 - k)} style={{ filter: 'drop-shadow(0 4px 3px rgba(0,0,0,.6))' }} />; })}</svg>;
const Mark: React.FC<{ text: string; x: number; y: number; s?: number; r?: number; c?: string; u: number; d?: number }> = ({ text, x, y, s = 90, r = -4, c = '#ff3030', u, d = .3 }) =>
  <div style={{ position: 'absolute', left: x, top: y, fontFamily: 'Hand', fontSize: s, color: c, transform: `rotate(${r}deg)`, clipPath: `inset(0 ${100 - 100 * clamp((u - d) / .4)}% 0 0)`, whiteSpace: 'pre', lineHeight: 1, textShadow: '0 3px 4px rgba(0,0,0,.5)' }}>{text}</div>;
const Ring: React.FC<{ x: number; y: number; rx: number; ry: number; u: number; d?: number }> = ({ x, y, rx, ry, u, d = .3 }) => <svg style={FULL}><ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke="#ff3030" strokeWidth={9} strokeDasharray={7 * (rx + ry)} strokeDashoffset={7 * (rx + ry) * (1 - clamp((u - d) / .4))} transform={`rotate(-8 ${x} ${y})`} /></svg>;
const Stamp: React.FC<{ text: string; x: number; y: number; u: number; d?: number; c?: string; s?: number; r?: number }> = ({ text, x, y, u, d = .2, c = '#e01e1e', s = 110, r = -12 }) => { const k = clamp((u - d) / .15); if (k <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontFamily: 'Anton', fontSize: s, color: c, border: `10px solid ${c}`, padding: '0 30px', transform: `translate(-50%,-50%) rotate(${r}deg) scale(${2 - eout(k)})`, opacity: .9 * k, letterSpacing: 4, background: 'rgba(20,10,10,.15)' }}>{text}</div>; };
const Note: React.FC<{ text: string; x: number; y: number; r: number; c?: string; u: number; d?: number }> = ({ text, x, y, r, c = '#ffe45c', u, d = 0 }) => { const k = eout(clamp((u - d) / .25));
  return <div style={{ position: 'absolute', left: x, top: y, width: 300, padding: 24, background: c, fontFamily: 'Hand', fontSize: 54, lineHeight: 1.05, color: '#222', transform: `rotate(${r}deg) scale(${k})`, boxShadow: '0 12px 20px rgba(0,0,0,.5)' }}>{text}</div>; };
const CN = ['japan', 'korea', 'thailand', 'philippines', 'indo_flag', 'bali', 'hangzhou', 'kungfu_crowd'];
const R2: ((u: number, t: number) => React.ReactNode)[] = [
  (u) => <><Wall /><Pol n="herm_close" x={70} y={260} w={500} r={-6} cap="Hermione, 2004" u={u} /><Pol n="tower_flag" x={480} y={900} w={540} r={5} pos="50% 20%" cap="Speed, 2026" u={u} d={.15} />
    <Str pts={[[320, 290], [760, 930]]} u={u} d={.35} /><Mark text={'SAME\nTRICK?'} x={640} y={420} s={120} u={u} d={.5} /><Stamp text="CASE FILE" x={300} y={1720} u={u} d={.6} c="#f0e6c8" s={80} r={-4} /></>,
  (u) => <><Wall /><Pol n="three_herm" x={40} y={300} w={1000} h={520} r={-2} cap="Year 3 — 9:00 AM" u={u} />
    <Ring x={330} y={600} rx={150} ry={220} u={u} d={.3} /><Ring x={780} y={600} rx={150} ry={220} u={u} d={.45} />
    <Note text="Runes 9:00" x={60} y={1080} r={-5} u={u} d={.5} /><Note text="Divination 9:00" x={390} y={1130} r={3} c="#8fe3ff" u={u} d={.6} /><Note text="Arithm. 9:00" x={720} y={1070} r={-3} c="#ff9fd2" u={u} d={.7} />
    <Mark text="HOW?!" x={360} y={1460} s={170} u={u} d={.8} /></>,
  (u) => <><Wall /><div style={{ position: 'absolute', left: 90, top: 980, width: 760, height: 700, background: '#f6f3ea', transform: 'rotate(4deg)', boxShadow: '0 20px 40px rgba(0,0,0,.6)', padding: 40, fontFamily: 'JBM', fontSize: 30, color: '#333', lineHeight: 1.7 }}>
      TRANSCRIPT · SHANGHAI · 632 m<br />───────────────<br />SPEED: <span style={{ background: `linear-gradient(90deg, ${Y} ${100 * clamp((u - .3) / .4)}%, transparent 0)`, fontFamily: 'ZH', fontSize: 44 }}>大家好！我爱中国！</span><br />CROWD: [screaming]<br />NOTE: learned in <b>3 months</b></div>
    <Pol n="tower_flag" x={330} y={200} w={660} r={-4} pos="50% 20%" cap="exhibit #1" u={u} /><Mark text="3 MONTHS??" x={60} y={1700} s={120} u={u} d={.6} /></>,
  (u) => <><Wall />{CN.map((n, i) => { const a = i / CN.length * Math.PI * 2; return <Pol key={n} n={n} x={540 + Math.cos(a) * 380 - 130} y={900 + Math.sin(a) * 620 - 130} w={260} r={(i % 3 - 1) * 6} cap={`#${i + 1}`} u={u} d={i * .06} />; })}
    <Str pts={[[540, 900]]} u={u} />{CN.map((n, i) => { const a = i / CN.length * Math.PI * 2; return <Str key={n} pts={[[540, 900], [540 + Math.cos(a) * 380, 900 + Math.sin(a) * 620 - 120]]} u={u} d={.4 + i * .04} />; })}
    <Pol n="tower_harness" x={380} y={760} w={320} r={2} cap="1 guy?" u={u} d={.5} /><Mark text={'13 countries\n40 days'} x={240} y={1640} s={100} r={-3} u={u} d={.8} /></>,
  (u) => <><Wall /><Pol n="herm_close" x={40} y={260} w={420} r={-7} u={u} /><Pol n="tower_flag" x={600} y={300} w={420} r={6} pos="50% 20%" u={u} /><Pol n="greatwall" x={170} y={820} w={740} r={-2} cap="no magic. just will." u={u} d={.1} />
    <Stamp text="NOT A CLONE" x={540} y={1050} u={u} d={.45} s={140} /></>,
];

// ── R3: кино-трейлер — полосы, грейд, блики, титры ──
const Bars: React.FC = () => <><div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 230, background: '#000' }} /><div style={{ position: 'absolute', left: 0, bottom: 0, width: 1080, height: 230, background: '#000' }} /></>;
const Grade: React.FC = () => <><div style={{ ...FULL, background: 'linear-gradient(180deg, rgba(0,90,110,.55), rgba(0,0,0,0) 45%, rgba(255,120,30,.35))', mixBlendMode: 'soft-light' }} /><Vig a={.8} /></>;
const Leak: React.FC<{ u: number; x?: number; y?: number; c?: string }> = ({ u, x = 900, y = 400, c = '255,150,40' }) => <div style={{ ...FULL, background: `radial-gradient(circle at ${x - u * 60}px ${y}px, rgba(${c},.75), rgba(${c},.2) 25%, transparent 50%)`, mixBlendMode: 'screen' }} />;
const Title: React.FC<{ text: string; y: number; u: number; s?: number; sub?: string; d?: number }> = ({ text, y, u, s = 110, sub, d = .15 }) => { const k = clamp((u - d) / .6);
  return <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: k, filter: `blur(${(1 - k) * 12}px)`, letterSpacing: 18 * (1 - k) + 8 }}>
    <div style={{ fontFamily: 'Cinzel', fontSize: s, lineHeight: 1.05, background: 'linear-gradient(180deg,#fff7e0,#e8b85a)', WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 30px rgba(255,190,90,.6))', whiteSpace: 'pre' }}>{text}</div>
    {sub && <div style={{ fontFamily: 'Mont', fontWeight: 600, fontSize: 34, color: '#ddd', letterSpacing: 14, marginTop: 20 }}>{sub}</div>}</div>; };
const Dust: React.FC<{ t: number }> = ({ t }) => <>{Array.from({ length: 40 }, (_, i) => { const x = (i * 263 % 1080 + t * (20 + i % 7 * 8)) % 1080, y = (i * 467 % 1500 + 230 - t * (15 + i % 5 * 6) + 1500) % 1500 + 230; return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 3 + i % 4 * 2, height: 3 + i % 4 * 2, borderRadius: 9, background: 'rgba(255,220,160,.7)', filter: 'blur(1px)' }} />; })}</>;
const Sub3: React.FC<{ text: string }> = ({ text }) => <div style={{ position: 'absolute', left: 0, right: 0, bottom: 60, textAlign: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 58, color: '#fff', textTransform: 'uppercase' }}>{text}</div>;
const R3: ((u: number, t: number) => React.ReactNode)[] = [
  (u, t) => <><Photo n="tower_flag" pos="50% 22%" k={1.15 + u * .05} filter="contrast(1.15) saturate(.8) brightness(.8)" /><Grade /><Leak u={u} x={950} y={300} /><Dust t={t} />
    <Title text={'THE\nCLONE\nTHEORY'} y={1100} s={150} u={u} sub="BASED ON TRUE EVENTS" /><Bars /><Sub3 text="Speed has a clone." /></>,
  (u, t) => <><Photo n="herm_ward" pos="55% 30%" k={1.2 - u * .04} filter="contrast(1.15) saturate(.7) brightness(.7)" /><Grade /><Leak u={u} x={250} y={700} c="255,200,90" /><Dust t={t} />
    <Title text={'SHE HAD\nA SECRET.'} y={1250} u={u} /><Bars /><Sub3 text="She used a time-turner." /></>,
  (u, t) => <><Photo n="shaolin" pos="50% 30%" k={1.15 + u * .04} filter="contrast(1.2) saturate(.8) brightness(.7)" /><Grade /><Leak u={u} x={800} y={500} c="255,90,40" /><Dust t={t} />
    <Title text={'HE HAS\nONE TOO.'} y={1250} u={u} /><Bars /><Sub3 text="大家好 — in three months?" /></>,
  (u, t) => <><Photo n="pullup" pos="62% 30%" k={1.15} filter="contrast(1.25) saturate(.6) brightness(.65)" /><Grade /><Dust t={t} />
    <div style={{ position: 'absolute', left: 60, top: 300, fontFamily: 'JBM', fontSize: 34, color: '#ddd', letterSpacing: 4 }}>04:12 AM · DAY 1 / 365</div>
    <Title text="NO MAGIC." y={1300} u={u} s={130} /><Bars /><Sub3 text="Just a pull-up bar." /></>,
  (u, t) => <><Photo n="greatwall" pos="50% 30%" k={1.1 + u * .04} filter="contrast(1.1) saturate(1.1) brightness(.8)" /><Grade /><Leak u={u} x={540} y={600} c="255,170,60" /><Dust t={t} />
    <Title text={'JUST\nWILL.'} y={1150} u={u} s={170} sub="DECEMBER 25" /><Bars /><Sub3 text="No magic. Just will." /></>,
];

const mk = (S: ((u: number, t: number) => React.ReactNode)[], grain = .14, sp = 1): React.FC => () => { const t = useCurrentFrame() / FPS; const i = Math.min(S.length - 1, Math.floor(t)); const u = (t - i) * sp;
  return <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', overflow: 'hidden' }}>{S[i](u, t)}<Grain t={t} o={grain} /></AbsoluteFill>; };
export const Rich1 = mk(R1); export const Rich2 = mk(R2, .1, 1.6); export const Rich3 = mk(R3, .2);
export const DURR = 5 * FPS;

// ── R4 «Глубина+»: слои — лучи, точки, 3D-слово, силуэты-клоны, герой с обводкой, каракули, чип, конфетти ──
export const geo = (n: string, h: number, cx: number, dx: number) => { const w = h * AR[n]; return { position: 'absolute' as const, height: h, width: w, left: 540 - cx * w + dx, top: 1920 - h }; };
export const Sil: React.FC<{ n: string; h: number; cx?: number; dx: number; c: string; op?: number }> = ({ n, h, cx = .5, dx, c, op = .85 }) => { const m = `url(${staticFile(`depth/f_${n}.png`)})`;
  return <div style={{ ...geo(n, h, cx, dx), background: c, opacity: op, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' } as React.CSSProperties} />; };
export const Rays: React.FC<{ t: number; c: string; y?: number }> = ({ t, c, y = 900 }) => <div style={{ position: 'absolute', left: 540 - 1600, top: y - 1600, width: 3200, height: 3200, background: `repeating-conic-gradient(from ${t * 12}deg, ${c} 0deg 7deg, transparent 7deg 20deg)`, opacity: .35, maskImage: 'radial-gradient(circle, #000 10%, transparent 55%)', WebkitMaskImage: 'radial-gradient(circle, #000 10%, transparent 55%)' } as React.CSSProperties} />;
export const Dots: React.FC<{ o?: number }> = ({ o = .25 }) => <div style={{ ...FULL, opacity: o, backgroundImage: 'radial-gradient(rgba(0,0,0,.8) 28%, transparent 30%)', backgroundSize: '16px 16px', mixBlendMode: 'multiply' }} />;
export const B3: React.FC<{ text: string; y: number; s: number; c: string; d: string; u: number; font?: string; ls?: number }> = ({ text, y, s, c, d, u, font = 'Anton', ls = -4 }) => { const k = eout(clamp(u / .3));
  return <div style={{ position: 'absolute', left: -300, right: -300, top: y, textAlign: 'center', fontFamily: font, fontSize: s, lineHeight: .86, color: c, letterSpacing: ls, whiteSpace: 'pre',
    textShadow: Array.from({ length: 14 }, (_, i) => `${i + 1}px ${i + 1}px 0 ${d}`).join(',') + ', 20px 30px 40px rgba(0,0,0,.5)', transform: `scale(${1.5 - .5 * k}) rotate(${-3 * (1 - k)}deg) translateY(${-u * 20}px)`, opacity: k }}>{text}</div>; };
export const HeroX: React.FC<{ n: string; h?: number; cx?: number; dx?: number; u: number }> = ({ n, h = 1300, cx = .5, dx = 0, u }) => { const sp = Math.max(0, 1 - u / .18) * 14;
  const f = 'drop-shadow(0 0 0 #fff) drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 30px 40px rgba(0,0,0,.6))';
  return <>{sp > 0 && <><div style={{ mixBlendMode: 'screen', opacity: .8 }}><Sil n={n} h={h} cx={cx} dx={dx - sp} c="#ff0040" op={1} /></div><div style={{ mixBlendMode: 'screen', opacity: .8 }}><Sil n={n} h={h} cx={cx} dx={dx + sp} c="#00e5ff" op={1} /></div></>}
    <Img src={staticFile(`depth/f_${n}.png`)} style={{ ...geo(n, h, cx, dx), filter: f }} /></>; };
export const Echo: React.FC<{ n: string; h?: number; cx?: number; u: number; spread?: number; cols?: string[] }> = ({ n, h = 1300, cx = .5, u, spread = 230, cols = ['#00e5ff', '#ff2bd6', '#ffd23f'] }) => { const k = eout(clamp((u - .1) / .5));
  return <>{cols.flatMap((c, i) => [-1, 1].map((sg) => <Sil key={c + sg} n={n} h={h * (1 - .06 * (i + 1))} cx={cx} dx={sg * spread * (i + 1) * k} c={c} op={.75 - i * .18} />))}</>; };
export const Doodle: React.FC<{ d: string; u: number; at?: number; c?: string; w?: number }> = ({ d, u, at = .3, c = '#fff', w = 10 }) => <svg style={FULL}><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp((u - at) / .3)} style={{ filter: 'drop-shadow(0 4px 4px rgba(0,0,0,.5))' }} /></svg>;
export const HandT: React.FC<{ text: string; x: number; y: number; u: number; at?: number; s?: number; r?: number; c?: string }> = ({ text, x, y, u, at = .45, s = 80, r = -6, c = '#fff' }) => { const k = clamp((u - at) / .2);
  return <div style={{ position: 'absolute', left: x, top: y, fontFamily: 'Hand', fontSize: s, color: c, transform: `rotate(${r}deg) scale(${pop(k)})`, opacity: k > 0 ? 1 : 0, textShadow: '0 4px 6px rgba(0,0,0,.6)', whiteSpace: 'pre', lineHeight: 1 }}>{text}</div>; };
export const Chip: React.FC<{ text: string; x: number; y: number; u: number; at?: number; bg?: string }> = ({ text, x, y, u, at = .2, bg = 'rgba(0,0,0,.55)' }) => { const k = eout(clamp((u - at) / .25));
  return <div style={{ position: 'absolute', left: x, top: y, fontFamily: 'Mont', fontWeight: 800, fontSize: 38, color: '#fff', background: bg, padding: '12px 26px', borderRadius: 40, border: '2px solid rgba(255,255,255,.35)', transform: `translateY(${(1 - k) * 40}px)`, opacity: k, backdropFilter: 'blur(8px)' }}>{text}</div>; };
export const Confetti: React.FC<{ u: number; n?: number }> = ({ u, n = 50 }) => <>{Array.from({ length: n }, (_, i) => { const x = (i * 197) % 1080, y = -100 + u * (500 + (i % 7) * 120) + ((i * 89) % 400) - 200;
  return <div key={i} style={{ position: 'absolute', left: x + Math.sin(u * 4 + i) * 40, top: y, width: 18, height: 30, background: ['#ffd23f', '#ff2bd6', '#00e5ff', '#7dff6a', '#fff'][i % 5], transform: `rotate(${u * 400 + i * 30}deg)` }} />; })}</>;
export const Clock: React.FC<{ u: number }> = ({ u }) => <svg style={{ position: 'absolute', left: 140, top: 380, width: 800, height: 800, opacity: .9 }} viewBox="-100 -100 200 200">
  <circle r={92} fill="none" stroke="#ffe08a" strokeWidth={3} /><circle r={80} fill="none" stroke="#ffe08a" strokeWidth={1} strokeDasharray="2 6" />
  {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-86} x2={0} y2={-74} stroke="#ffe08a" strokeWidth={3} transform={`rotate(${i * 30})`} />)}
  <line x1={0} y1={0} x2={0} y2={-60} stroke="#fff" strokeWidth={4} transform={`rotate(${-u * 720})`} /><line x1={0} y1={0} x2={0} y2={-40} stroke="#fff" strokeWidth={6} transform={`rotate(${-u * 60})`} /></svg>;
export const SEAL: React.FC<{ u: number; at?: number }> = ({ u, at = .5 }) => { const k = clamp((u - at) / .12); if (k <= 0) return null;
  return <div style={{ position: 'absolute', left: 760, top: 1130, width: 220, height: 220, border: '10px solid #ff2a2a', borderRadius: 18, color: '#ff2a2a', fontFamily: 'ZH', fontSize: 82, lineHeight: '100px', textAlign: 'center', transform: `rotate(8deg) scale(${2 - eout(k)})`, background: 'rgba(255,255,255,.85)' }}>三个<br />月</div>; };
export const Flash: React.FC<{ u: number }> = ({ u }) => u < .1 ? <div style={{ ...FULL, background: '#fff', opacity: 1 - u / .1 }} /> : null;
export const Punch: React.FC<{ u: number; children: React.ReactNode }> = ({ u, children }) => <div style={{ ...FULL, transform: `scale(${1 + .12 * Math.exp(-u * 10)}) rotate(${Math.sin(u * 40) * Math.exp(-u * 8) * 1.2}deg)` }}>{children}</div>;
const R4: ((u: number, t: number) => React.ReactNode)[] = [
  (u, t) => <><Back n="tower_flag" c="#c8141e" /><Rays t={t} c="#ff6a3d" /><Dots /><B3 text={'CLONE?'} y={250} s={330} c={Y} d="#8a5a00" u={u} />
    <Echo n="tower_flag" u={u} h={1250} /><HeroX n="tower_flag" u={u} h={1250} />
    <Chip text="🔴 LIVE · Shanghai · 632 m" x={60} y={150} u={u} /><Doodle d="M860,700 C820,800 760,860 690,900 M690,900 l50,-10 M690,900 l20,-45" u={u} at={.35} /><HandT text={'the real\none?'} x={790} y={560} u={u} at={.5} s={70} r={8} />
    <Cap text="Relax. Hermione did it first." hl="Hermione" y={1560} /></>,
  (u, t) => <><Back n="herm_ward" c="#3b1d7a" /><Rays t={-t * 2} c="#ffd27a" y={800} /><Dots o={.18} /><Clock u={u} /><B3 text={'TIME\nTURNER'} y={200} s={300} c="#ffe08a" d="#7a4a00" u={u} />
    <Echo n="herm_ward" u={u} h={1350} cx={.52} spread={260} cols={['#ffd27a', '#b08cff']} /><HeroX n="herm_ward" u={u} h={1350} cx={.52} />
    <Chip text="⏳ 3 classes · same time" x={60} y={150} u={u} bg="rgba(60,20,120,.6)" /><HandT text="×3" x={820} y={1000} u={u} at={.45} s={150} c={Y} />
    <Cap text="She used a time-turner." hl="time" y={1560} /></>,
  (u, t) => <><Back n="shaolin" c="#d01818" /><Rays t={t} c="#ffd23f" /><Dots /><B3 text={'大家\n好!'} y={150} s={400} c={Y} d="#7a0000" u={u} font="ZH" ls={0} />
    <HeroX n="shaolin" u={u} h={1300} /><SEAL u={u} /><Chip text="🇨🇳 Mandarin · day 90" x={60} y={150} u={u} />
    <Doodle d="M120,1180 C180,1100 300,1120 330,1200 C360,1290 200,1320 150,1250" u={u} at={.3} c={Y} /><HandT text="3 months?!" x={60} y={1300} u={u} at={.5} s={84} c={Y} />
    <Cap text="Mandarin in three months?" hl="three" y={1560} /></>,
  (u, t) => <><Back n="award" c="#a8761a" /><Rays t={t} c="#fff2b0" /><Dots o={.15} /><B3 text={'TERIMA\nKASIH'} y={220} s={260} c="#fff" d="#8a5a00" u={u} />
    <HeroX n="award" u={u} h={1250} cx={.45} /><Confetti u={u} /><Chip text="🇮🇩 → 🇬🇧  “thank you, everyone”" x={60} y={150} u={u} bg="rgba(0,0,0,.6)" />
    <Cap text="Speech in Indonesian." hl="Indonesian" y={1560} /></>,
  (u, t) => <><div style={{ ...FULL, background: 'radial-gradient(ellipse at 50% 45%, #1f5a24, #041006 75%)' }} /><Rays t={t * 3} c="#7dff6a" /><Dots o={.2} /><B3 text={'1 YEAR'} y={250} s={300} c="#7dff6a" d="#0b4010" u={u} />
    <Echo n="flex" u={u} h={1250} cols={['#7dff6a', '#00e5ff']} spread={200} /><HeroX n="flex" u={u} h={1250} />
    <div style={{ position: 'absolute', left: 90, top: 560, width: 900, height: 40, borderRadius: 20, background: 'rgba(255,255,255,.2)', overflow: 'hidden' }}><div style={{ width: `${100 * eout(clamp(u / 1.2))}%`, height: '100%', background: '#7dff6a' }} /></div>
    <div style={{ position: 'absolute', left: 90, top: 610, fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#fff' }}>DAY {Math.round(365 * eout(clamp(u / 1.2)))} / 365</div>
    <HandT text="no polyjuice" x={600} y={1250} u={u} at={.5} s={70} r={-8} /><Cap text="Polyjuice? No. Pull-up bar." hl="Pull" y={1560} /></>,
  (u, t) => <><Back n="greatwall" c="#b0401a" /><Rays t={t} c="#ffcf6a" /><Dots o={.18} /><B3 text="WILL" y={170} s={560} c="#ffe08a" d="#7a2a00" u={u} />
    <Echo n="greatwall" u={1 - Math.min(1, u * 1.3) + .1} h={1300} spread={260} /><HeroX n="greatwall" u={u} h={1300} />
    <HandT text="ONE guy." x={640} y={1150} u={u} at={.7} s={100} c={Y} r={-8} /><Cap text="No magic. Just will." hl="will" y={1560} /></>,
];
export const SC4 = 1.8;
export const Rich4: React.FC = () => { const t = useCurrentFrame() / FPS; const i = Math.min(R4.length - 1, Math.floor(t / SC4)); const u = t - i * SC4;
  return <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', overflow: 'hidden' }}><Punch u={u}>{R4[i](u, t)}</Punch><Vig a={.5} /><Grain t={t} o={.12} /><Flash u={u} /></AbsoluteFill>; };
export const DUR4R = Math.round(6 * SC4 * FPS);
void pop;
