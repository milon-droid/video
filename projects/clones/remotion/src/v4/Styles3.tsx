// Ещё пять пробных стилей: G — тетрадь (рисунки ручкой + фото-головы), H — синтвейв/VHS, I — футбольные карточки, J — терминал «детектор клонов», K — паспорт со штампами.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import '../fonts';

const Sub: React.FC<{ t: string; y: number; c?: string; f?: string; s?: number }> = ({ t, y, c = '#fff', f = 'Mont', s = 70 }) => <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: f, fontWeight: 900, fontSize: s, color: c, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill' }}>{t}</div>;
const F: React.FC<{ children: React.ReactNode; bg: string }> = ({ children, bg }) => <AbsoluteFill style={{ width: 1080, height: 1920, background: bg, overflow: 'hidden' }}>{children}</AbsoluteFill>;
const DEP: Record<string, number[]> = { tower_flag: [0.0465, 0.0035, 0.9004, 1.0063], greatwall: [0.2459, 0.1038, 0.7541, 1.0068], flex: [0.0996, -0.0063, 0.868, 1.0063], award: [0.094, 0.0258, 0.7832, 1.0068], herm_close: [0.0641, 0.013, 1.0103, 1.0106] };
const Dep: React.FC<{ src: string; x: number; y: number; w: number; style?: React.CSSProperties }> = ({ src, x, y, w, style }) => <Img src={staticFile(`depth/${src}.png`)} style={{ position: 'absolute', left: x - w / 2, top: y, width: w, ...style }} />;

// ── G: тетрадь ──
const BLUE = '#1f3fa8';
const Notebook: React.FC<{ children: React.ReactNode }> = ({ children }) => <F bg="#fbfaf4"><div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(transparent 0 62px, #a9c6ea 62px 64px)' }} /><div style={{ position: 'absolute', left: 110, top: 0, bottom: 0, width: 4, background: '#e88' }} />
  {[300, 960, 1620].map((y) => <div key={y} style={{ position: 'absolute', left: 36, top: y, width: 44, height: 44, borderRadius: 22, background: '#ddd', boxShadow: 'inset 0 4px 6px rgba(0,0,0,.3)' }} />)}{children}</F>;
const Head: React.FC<{ src: string; x: number; y: number; r: number; pos?: string }> = ({ src, x, y, r, pos = '50% 30%' }) => <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', overflow: 'hidden', border: `6px solid ${BLUE}` }}><Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos }} /></div>;
const Pen: React.FC<{ d: string; w?: number; c?: string }> = ({ d, w = 7, c = BLUE }) => <svg width={1080} height={1920} style={{ position: 'absolute' }}><path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const stick = (x: number, y: number, arms = 'down') => `M${x},${y} L${x + 4},${y + 220} M${x + 4},${y + 220} L${x - 50},${y + 360} M${x + 4},${y + 220} L${x + 58},${y + 358} ` + (arms === 'up' ? `M${x},${y + 60} L${x - 90},${y - 40} M${x},${y + 60} L${x + 92},${y - 36}` : arms === 'flex' ? `M${x},${y + 60} L${x - 100},${y + 70} L${x - 96},${y - 20} M${x},${y + 60} L${x + 100},${y + 68} L${x + 98},${y - 24}` : `M${x},${y + 60} L${x - 80},${y + 160} M${x},${y + 60} L${x + 82},${y + 150}`);
const Hand: React.FC<{ t: string; x: number; y: number; s?: number; r?: number; c?: string }> = ({ t, x, y, s = 64, r = -3, c = BLUE }) => <div style={{ position: 'absolute', left: x, top: y, fontFamily: 'Hand', fontSize: s, color: c, transform: `rotate(${r}deg)`, whiteSpace: 'pre-line', lineHeight: 1.05 }}>{t}</div>;
export const G1 = () => <Notebook>
  <Hand t="SPEED HAS CLONES??" x={150} y={190} s={92} r={-2} /><Pen d="M160,320 Q520,300 900,330" w={9} c="#e33" />
  {[220, 540, 860].map((x, i) => <React.Fragment key={x}><Pen d={stick(x, 640)} /><Head src={['cut/s_shock.png', 'cut/s_tongue.png', 'cut/s_smile.png'][i]} x={x} y={560} r={92} /><Hand t={`clone #${i + 1}`} x={x - 90} y={1010} s={54} r={-4} /></React.Fragment>)}
  <Pen d={stick(700, 1240, 'up')} /><Head src="cut/h_close.png" x={700} y={1160} r={86} pos="50% 25%" />
  <Pen d="M860,1170 L980,1170 L870,1330 L985,1330 Z" w={6} /><Hand t={'she did it\nfirst →'} x={150} y={1260} s={66} />
  <Sub t="Speed has clones?" y={1640} /></Notebook>;
export const G2 = () => <Notebook>
  <Pen d="M560,1500 L560,420 L600,300 L640,420 L640,1500 M560,600 L640,600 M560,800 L640,800 M560,1000 L640,1000 M560,1200 L640,1200 M600,300 L600,220" w={8} />
  <Pen d="M600,170 L600,260 M600,190 L520,120 M600,190 L690,110 M600,260 L560,320 M600,260 L640,320" />
  <Head src="cut/s_shock.png" x={600} y={110} r={60} />
  <div style={{ position: 'absolute', left: 660, top: 40, fontFamily: 'ZH', fontSize: 92, color: BLUE, border: `6px solid ${BLUE}`, borderRadius: 40, padding: '10px 28px', background: '#fbfaf4' }}>大家好!</div>
  <Pen d="M250,300 L250,1480 M230,330 L250,300 L270,330 M230,1450 L250,1480 L270,1450" w={6} c="#e33" /><Hand t="632 m!!!" x={140} y={820} s={80} r={-90} c="#e33" />
  <Hand t={'learned in\n3 months?!'} x={700} y={900} s={70} r={4} />
  <Sub t="…in Mandarin." y={1640} c="#ffd23f" /></Notebook>;
export const G3 = () => <Notebook>
  <Pen d={stick(540, 700, 'flex')} w={12} /><Head src="cut/s_flex.png" x={540} y={590} r={120} pos="50% 18%" />
  <Pen d="M440,700 Q420,640 452,610 M640,700 Q660,640 628,612" w={10} />
  <div style={{ position: 'absolute', left: 140, top: 1150, width: 800, height: 120, background: 'rgba(255,230,0,.55)', transform: 'rotate(-2deg)' }} />
  <Hand t="NO MAGIC." x={200} y={250} s={110} r={-4} c="#e33" /><Hand t="JUST WILL." x={170} y={1140} s={130} r={-2} />
  <Sub t="No magic. Just will." y={1640} /></Notebook>;

// ── H: синтвейв / VHS ──
const Synth: React.FC<{ children: React.ReactNode; tc: string }> = ({ children, tc }) => <F bg="linear-gradient(#1a0634 0%, #4a0a5e 40%, #ff3d8b 62%, #ff9f43 64%, #12021f 64%)">
  <div style={{ position: 'absolute', left: 290, top: 620, width: 500, height: 500, borderRadius: '50%', background: 'linear-gradient(#ffe259,#ff2f7a)', maskImage: 'linear-gradient(#000 0 55%, transparent 55% 58%, #000 58% 66%, transparent 66% 70%, #000 70% 77%, transparent 77% 82%, #000 82%)', WebkitMaskImage: 'linear-gradient(#000 0 55%, transparent 55% 58%, #000 58% 66%, transparent 66% 70%, #000 70% 77%, transparent 77% 82%, #000 82%)', clipPath: 'inset(0 0 0 0)', height: 600, top: 630 }} />
  <div style={{ position: 'absolute', left: -600, right: -600, top: 1228, height: 900, background: 'repeating-linear-gradient(90deg, #ff2fd0 0 4px, transparent 4px 120px), repeating-linear-gradient(#ff2fd0 0 4px, transparent 4px 90px)', transform: 'perspective(500px) rotateX(62deg)', transformOrigin: '50% 0', opacity: .8 }} />
  {children}
  <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(transparent 0 3px, rgba(0,0,0,.25) 3px 5px)' }} />
  <div style={{ position: 'absolute', left: 60, top: 200, fontFamily: 'JBM', fontWeight: 800, fontSize: 44, color: '#fff', textShadow: '3px 0 #f0f, -3px 0 #0ff' }}>▶ PLAY<br /><span style={{ fontSize: 34 }}>SP {tc}</span></div>
  <div style={{ position: 'absolute', right: 60, top: 200, fontFamily: 'JBM', fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '3px 0 #f0f, -3px 0 #0ff' }}>DEC. 25 2026</div></F>;
const Chrome: React.FC<{ t: string; y: number; s: number }> = ({ t, y, s }) => <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: 'Anton', fontSize: s, lineHeight: .9, background: 'linear-gradient(#e8f6ff 0%, #8fd3ff 45%, #2a1a5e 50%, #ff9de2 52%, #fff 80%)', WebkitBackgroundClip: 'text', color: 'transparent', WebkitTextStroke: '3px #fff', filter: 'drop-shadow(0 0 18px #ff2fd0) drop-shadow(6px 6px 0 #2a0a4a)', fontStyle: 'italic', whiteSpace: 'pre-line' }}>{t}</div>;
const duo: React.CSSProperties = { filter: 'grayscale(1) contrast(1.4) sepia(1) hue-rotate(250deg) saturate(3.5) brightness(1.05) drop-shadow(0 0 22px #0ff)' };
export const H1 = () => <Synth tc="0:00:01">
  {[-1, 1, 0].map((m) => <Dep key={m} src="tower_flag" x={540 + m * 300} y={960 - (m ? 0 : 60)} w={m ? 900 : 1100} style={{ ...duo, opacity: m ? .7 : 1 }} />)}
  <Chrome t={'SPEED HAS\nCLONES?'} y={360} s={190} /><Sub t="Speed has clones?" y={1640} /></Synth>;
export const H2 = () => <Synth tc="0:00:16">
  <Dep src="tower_flag" x={540} y={880} w={1400} style={duo} />
  <div style={{ position: 'absolute', top: 380, width: '100%', textAlign: 'center', fontFamily: 'ZH', fontSize: 190, color: '#fff', textShadow: '0 0 10px #0ff, 0 0 30px #0ff, 0 0 60px #0ff' }}>大家好</div>
  <Sub t="…in Mandarin." y={1640} c="#ffd23f" /></Synth>;
export const H3 = () => <Synth tc="0:00:46">
  <Dep src="greatwall" x={540} y={830} w={1300} style={duo} />
  <Chrome t={'JUST WILL.'} y={330} s={200} /><Sub t="No magic. Just will." y={1640} c="#ffd23f" /></Synth>;

// ── I: футбольные карточки ──
const Card: React.FC<{ x: number; y: number; w: number; r?: number; src: string; dep?: boolean; name: string; rat: number; pos: string; stats: [string, string | number][]; kind?: 'gold' | 'toty' | 'icon'; tag?: string }> = ({ x, y, w, r = 0, src, dep = true, name, rat, pos, stats, kind = 'gold', tag }) => {
  const h = w * 1.45; const bg = kind === 'toty' ? 'linear-gradient(160deg,#0a1a5e,#1e46d8 45%,#0a1a5e)' : kind === 'icon' ? 'linear-gradient(160deg,#f4ecd8,#cbb98a)' : 'linear-gradient(160deg,#fff2a8,#e0b53a 45%,#a8781a)';
  const ink = kind === 'toty' ? '#ffd86a' : '#3a2a08'; const sc = w / 400;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${r}deg)`, filter: 'drop-shadow(0 24px 30px rgba(0,0,0,.6))' }}>
    <div style={{ position: 'absolute', inset: 0, background: bg, clipPath: 'polygon(50% 0, 82% 4%, 100% 12%, 100% 86%, 50% 100%, 0 86%, 0 12%, 18% 4%)' }} />
    <div style={{ position: 'absolute', left: 30 * sc, top: 44 * sc, fontFamily: 'Osw', fontSize: 74 * sc, color: ink, lineHeight: .9 }}>{rat}<div style={{ fontSize: 34 * sc }}>{pos}</div></div>
    {dep ? <Img src={staticFile(`depth/${src}.png`)} style={{ position: 'absolute', left: '18%', top: '6%', width: '78%', height: '52%', objectFit: 'cover', objectPosition: '50% 8%' }} />
      : <Img src={staticFile(src)} style={{ position: 'absolute', left: '22%', top: '8%', width: '70%', height: '50%', objectFit: 'cover', objectPosition: '50% 20%', borderRadius: 8 }} />}
    <div style={{ position: 'absolute', top: '59%', width: '100%', textAlign: 'center', fontFamily: 'Osw', fontSize: 46 * sc, color: ink, letterSpacing: 1 }}>{name}</div>
    <div style={{ position: 'absolute', left: '12%', right: '12%', top: '69%', display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 20 * sc, fontFamily: 'Osw', fontSize: 30 * sc, color: ink }}>{stats.map(([k, v]) => <div key={k}><b>{v}</b> {k}</div>)}</div>
    {tag && <div style={{ position: 'absolute', top: -30 * sc, left: '50%', transform: 'translateX(-50%) rotate(-4deg)', background: '#e8202a', color: '#fff', fontFamily: 'Anton', fontSize: 40 * sc, padding: `2px ${16 * sc}px`, whiteSpace: 'nowrap' }}>{tag}</div>}
  </div>;
};
const Stadium: React.FC<{ children: React.ReactNode }> = ({ children }) => <F bg="radial-gradient(ellipse at 50% 35%, #2c3e70, #070b1a 70%)">
  {[-1, 1].map((m) => <div key={m} style={{ position: 'absolute', left: 540 + m * 420 - 250, top: -200, width: 500, height: 1600, background: 'linear-gradient(rgba(255,255,255,.35), transparent 70%)', transform: `rotate(${m * -18}deg)`, filter: 'blur(20px)' }} />)}{children}</F>;
const ST: [string, number][] = [['PAC', 97], ['SHO', 88], ['PAS', 81], ['DRI', 93], ['DEF', 40], ['PHY', 90]];
export const I1 = () => <Stadium>
  {[-1, 0, 1].map((m) => <Card key={m} x={540 - 190 + m * 250} y={330 + Math.abs(m) * 50} w={380} r={m * 10} src="tower_flag" name="SPEED" rat={88} pos="ST" stats={ST} tag={m === 0 ? 'DUPLICATE ×3' : undefined} />)}
  <Card x={600} y={980} w={330} r={6} src="img/herm_close.jpg" dep={false} name="HERMIONE" rat={99} pos="CAM" stats={[['INT', 99], ['TIME', 99]]} kind="icon" tag="ICON" />
  <div style={{ position: 'absolute', left: 80, top: 1080, fontFamily: 'Anton', fontSize: 90, color: '#fff', lineHeight: 1 }}>PACK<br />OPENED</div>
  <Sub t="Speed has clones?" y={1640} /></Stadium>;
export const I2 = () => <Stadium>
  <Card x={210} y={300} w={660} src="tower_flag" name="SPEED" rat={91} pos="ST" stats={[['CHINESE', 99], ['INDO', 99], ['HEIGHT', 96], ['FEAR', 0]]} />
  <div style={{ position: 'absolute', right: 60, top: 400, fontFamily: 'Anton', fontSize: 120, color: '#3dff7a', textShadow: '0 0 20px #3dff7a' }}>▲ +11</div>
  <div style={{ position: 'absolute', left: 60, top: 1300, fontFamily: 'Anton', fontSize: 80, color: '#fff' }}>NEW SKILL: <span style={{ color: '#ffd23f' }}>MANDARIN</span></div>
  <Sub t="…in Mandarin." y={1640} c="#ffd23f" /></Stadium>;
export const I3 = () => <Stadium>
  <Card x={190} y={260} w={700} src="greatwall" name="SPEED" rat={99} pos="TOTY" kind="toty" stats={[['WILL', 99], ['GRIND', 99], ['TRAVEL', 99], ['MAGIC', 0]]} tag="TEAM OF THE YEAR" />
  <Sub t="No magic. Just will." y={1640} c="#ffd23f" /></Stadium>;

// ── J: терминал «детектор клонов» ──
const G = '#39ff7a';
const Term: React.FC<{ lines: string[]; children?: React.ReactNode }> = ({ lines, children }) => <F bg="#030a05">
  <div style={{ position: 'absolute', left: 50, right: 50, top: 190, fontFamily: 'JBM', fontWeight: 700, fontSize: 36, color: G, lineHeight: 1.45, textShadow: `0 0 8px ${G}`, whiteSpace: 'pre' }}>{lines.join('\n')}<span style={{ background: G }}>&nbsp;</span></div>
  {children}<div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(transparent 0 3px, rgba(0,0,0,.35) 3px 5px)' }} /></F>;
const Scan: React.FC<{ src: string; x: number; y: number; w: number; h: number; box: number[]; label: string; pos?: string; red?: boolean }> = ({ src, x, y, w, h, box, label, pos = '50% 30%', red }) => <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `3px solid ${G}`, overflow: 'hidden' }}>
  <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: 'grayscale(.6) sepia(.4) hue-rotate(60deg) contrast(1.2)' }} />
  <div style={{ position: 'absolute', left: box[0] * w, top: box[1] * h, width: box[2] * w, height: box[3] * h, border: `5px solid ${red ? '#ff3b3b' : G}` }}><div style={{ position: 'absolute', top: -44, left: -5, background: red ? '#ff3b3b' : G, color: '#000', fontFamily: 'JBM', fontWeight: 800, fontSize: 26, padding: '2px 8px', whiteSpace: 'nowrap' }}>{label}</div></div></div>;
export const J1 = () => <Term lines={['$ ./clone_detector --target SPEED', '> scanning 3 locations...']}>
  {[['img/tower_flag.jpg', 'CN'], ['img/award.jpg', 'US'], ['img/greatwall.jpg', 'CN']].map(([s, c], i) => <Scan key={i} src={s} x={50 + i * 330} y={420} w={310} h={420} box={[.25, .12, .5, .38]} label={`SPEED #${i + 1} ${c}`} />)}
  <div style={{ position: 'absolute', left: 50, top: 900, fontFamily: 'JBM', fontWeight: 800, fontSize: 54, color: '#ff3b3b', textShadow: '0 0 10px #ff3b3b' }}>⚠ MATCH 99.8% ×3</div>
  <Scan src="img/herm_close.jpg" x={50} y={1010} w={420} h={420} box={[.2, .1, .6, .7]} label="PRIOR CASE" pos="50% 20%" red />
  <div style={{ position: 'absolute', left: 500, top: 1040, fontFamily: 'JBM', fontWeight: 700, fontSize: 34, color: G, lineHeight: 1.5 }}>H. GRANGER<br />HOGWARTS, YR 3<br />METHOD:<br /><span style={{ color: '#ffd23f' }}>TIME-TURNER</span></div>
  <Sub t="Speed has clones?" y={1640} /></Term>;
export const J2 = () => <Term lines={['$ locate SPEED', '> 31.2397° N, 121.4998° E', '> SHANGHAI · ALT 632 m', '> LANG DETECTED: MANDARIN', '> TIME TO LEARN: ~3 MONTHS ?!']}>
  <Scan src="img/tower_flag.jpg" x={50} y={680} w={980} h={720} box={[.36, .02, .26, .36]} label="SPEED · 大家好" pos="50% 20%" />
  <Sub t="…in Mandarin." y={1640} c="#ffd23f" /></Term>;
export const J3 = () => <Term lines={['$ ./clone_detector --final', '> clones found ......... 0', '> time-turner .......... 0', '> polyjuice ............ 0', '> magic ................ 0', '', '> WILL ......... ██████████ MAX', '', 'RESULT: NO MAGIC. JUST WILL.']}>
  <Sub t="No magic. Just will." y={1640} c="#ffd23f" /></Term>;

// ── K: паспорт ──
const Pass: React.FC<{ children: React.ReactNode; sub: React.ReactNode }> = ({ children, sub }) => <F bg="#1b2433"><div style={{ position: 'absolute', left: 50, right: 50, top: 190, height: 1360, borderRadius: 22, background: 'repeating-radial-gradient(circle at 30% 40%, rgba(90,140,120,.08) 0 2px, transparent 2px 14px), linear-gradient(160deg,#f3ecd8,#e3d6b4)', boxShadow: '0 30px 60px rgba(0,0,0,.6)', overflow: 'hidden' }}>{children}</div>{sub}</F>;
const Stamp: React.FC<{ t: string; s?: string; x: number; y: number; r: number; c: string; size?: number; round?: boolean }> = ({ t, s, x, y, r, c, size = 46, round }) => <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)`, border: `6px solid ${c}`, borderRadius: round ? '50%' : 10, color: c, padding: round ? '40px 26px' : '8px 22px', textAlign: 'center', fontFamily: 'Osw', fontSize: size, lineHeight: 1, opacity: .85, mixBlendMode: 'multiply', boxShadow: `inset 0 0 0 4px rgba(255,255,255,.2)` }}>{t}{s && <div style={{ fontFamily: 'JBM', fontSize: size * .45, marginTop: 6 }}>{s}</div>}</div>;
export const K1 = () => <Pass sub={<Sub t="Speed has clones?" y={1640} />}>
  {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 40 + i * 20, top: 60 + i * 380, width: 860, height: 340, background: '#fffaf0', border: '2px solid #b9a77a', borderRadius: 12, transform: `rotate(${[-2, 1.5, -1][i]}deg)`, display: 'flex', gap: 26, padding: 22, boxShadow: '0 8px 16px rgba(0,0,0,.2)' }}>
    <Img src={staticFile('img/tower_flag.jpg')} style={{ width: 230, height: 290, objectFit: 'cover', objectPosition: '48% 18%', filter: 'grayscale(.3)' }} />
    <div style={{ fontFamily: 'JBM', fontSize: 28, color: '#3a3020', lineHeight: 1.5 }}>PASSPORT / 护照<br /><b style={{ fontSize: 40 }}>WATKINS JR</b><br />DARREN “SPEED”<br />No. 00{i + 1}</div></div>)}
  <Stamp t="DUPLICATE?" x={420} y={500} r={-14} c="#c8141e" size={84} />
  <Stamp t="HOGWARTS" s="1993 · TIME-TURNER" x={480} y={1130} r={10} c="#7a1b6b" size={52} round /></Pass>;
export const K2 = () => <Pass sub={<Sub t="…in Mandarin." y={1640} c="#ffd23f" />}>
  <Stamp t="中国 CHINA" s="ENTRY · 上海 SHANGHAI" x={90} y={120} r={-8} c="#c8141e" size={110} />
  <div style={{ position: 'absolute', left: 120, top: 470, width: 740, height: 520, background: '#fff', padding: 14, transform: 'rotate(3deg)', boxShadow: '0 10px 20px rgba(0,0,0,.3)' }}><Img src={staticFile('img/tower_flag.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
  <div style={{ position: 'absolute', left: 120, top: 1060, fontFamily: 'Hand', fontSize: 80, color: '#1f3fa8', transform: 'rotate(-3deg)' }}>大家好! · 632 m</div>
  <Stamp t="MANDARIN ✓" s="3 MONTHS?" x={520} y={1180} r={12} c="#1d7a3a" size={60} /></Pass>;
const STAMPS: [string, string][] = [['JAPAN', '#c8141e'], ['KOREA', '#1f3fa8'], ['CHINA', '#c8141e'], ['THAILAND', '#7a1b6b'], ['VIETNAM', '#1d7a3a'], ['PHILIPPINES', '#1f3fa8'], ['INDONESIA', '#c8141e'], ['MALAYSIA', '#1d7a3a'], ['SINGAPORE', '#c8141e'], ['CAMBODIA', '#7a1b6b'], ['MONGOLIA', '#1f3fa8'], ['INDIA', '#e07a10'], ['AUSTRALIA', '#1d7a3a']];
export const K3 = () => <Pass sub={<Sub t="No magic. Just will." y={1640} c="#ffd23f" />}>
  {STAMPS.map(([t, c], i) => <Stamp key={t} t={t} s={`DAY ${3 * i + 1}`} x={30 + (i % 3) * 300 + ((i * 37) % 40)} y={40 + Math.floor(i / 3) * 210 + ((i * 53) % 50)} r={((i * 47) % 30) - 15} c={c} size={40} round={i % 2 === 0} />)}
  <div style={{ position: 'absolute', left: 40, right: 40, top: 1000, background: 'rgba(255,250,235,.9)', padding: '20px 30px', transform: 'rotate(-2deg)', fontFamily: 'Hand', fontSize: 76, color: '#1f3fa8', textAlign: 'center', lineHeight: 1.05 }}>13 countries. 40 days.<br /><span style={{ color: '#c8141e' }}>no magic. just will.</span></div></Pass>;

const ALL = [G1, G2, G3, H1, H2, H3, I1, I2, I3, J1, J2, J3, K1, K2, K3];
export const StyleTest3: React.FC = () => { const f = useCurrentFrame(); const C = ALL[Math.min(ALL.length - 1, Math.floor(f / 30))]; return <C />; };
