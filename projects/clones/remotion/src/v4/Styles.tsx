// Три пробных стиля (раскадровка): A — кино-глубина (текст за героем), B — «интернет» (экран телефона), C — коллаж из бумаги.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import '../fonts';

const DEP: Record<string, number[]> = { tower_flag: [0.0465, 0.0035, 0.9004, 1.0063], greatwall: [0.2459, 0.1038, 0.7541, 1.0068], herm_close: [0.0641, 0.013, 1.0103, 1.0106], flex: [0.0996, -0.0063, 0.868, 1.0063], award: [0.094, 0.0258, 0.7832, 1.0068] };
const ARS: Record<string, number> = { tower_flag: 1.778, greatwall: 1.667, herm_close: 1.033, flex: 1.778, award: 1.394 };
const Grain: React.FC<{ o?: number }> = ({ o = .12 }) => <AbsoluteFill style={{ width: 1080, height: 1920, opacity: o, mixBlendMode: 'overlay', background: 'repeating-radial-gradient(circle at 37% 61%, #000 0 1px, #fff 1px 2px, transparent 2px 4px)' }} />;

// ── A: кино-глубина ──
const Depth: React.FC<{ src: string; w: number; x: number; y: number; word: string; wsize: number; wy: number; tag: string; sub: string; color?: string; extra?: React.ReactNode }> = ({ src, w, x, y, word, wsize, wy, tag, sub, color = '#fff', extra }) => {
  const fr = DEP[src]; const h = w / ARS[src];
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', overflow: 'hidden' }}>
      <Img src={staticFile(`img/${src}.jpg`)} style={{ position: 'absolute', height: 1920, left: '50%', transform: 'translateX(-50%) scale(1.15)', filter: 'blur(14px) brightness(.62) saturate(1.2)' }} />
      <AbsoluteFill style={{ width: 1080, height: 1920, background: 'radial-gradient(ellipse at 50% 45%, rgba(255,170,80,.18), rgba(0,0,0,.55) 75%)' }} />
      <div style={{ position: 'absolute', top: wy, width: '100%', textAlign: 'center', fontFamily: 'Anton', fontSize: wsize, lineHeight: .86, color, letterSpacing: -2, textShadow: '0 10px 40px rgba(0,0,0,.4)', whiteSpace: 'pre-line' }}>{word}</div>
      {extra}
      <Img src={staticFile(`depth/${src}.png`)} style={{ position: 'absolute', left: x - w / 2 + fr[0] * w, top: y - h + fr[1] * h, width: (fr[2] - fr[0]) * w, height: (fr[3] - fr[1]) * h, filter: 'drop-shadow(0 30px 50px rgba(0,0,0,.6)) contrast(1.05)' }} />
      <AbsoluteFill style={{ width: 1080, height: 1920, background: 'linear-gradient(transparent 60%, rgba(0,0,0,.7))' }} />
      <div style={{ position: 'absolute', left: 70, top: 230, display: 'flex', alignItems: 'center', gap: 18, fontFamily: 'JBM', fontWeight: 700, fontSize: 30, color: '#fff', letterSpacing: 4 }}><span style={{ width: 70, height: 3, background: '#ffb347' }} />{tag}</div>
      <div style={{ position: 'absolute', top: 1470, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 64, color: '#fff', textShadow: '0 4px 18px rgba(0,0,0,.8)' }}>{sub}</div>
      <Grain />
    </AbsoluteFill>
  );
};
export const A1 = () => <Depth src="tower_flag" w={1800} x={540} y={1960} word={'SPEED HAS\nCLONES?'} wsize={250} wy={290} tag="THEORY #1" sub="Speed has clones?" color="#ffd27a"
  extra={<>{[-1, 1].map((m) => <Img key={m} src={staticFile('depth/tower_flag.png')} style={{ position: 'absolute', left: 540 - 900 + .0465 * 1800 + m * 330, top: 1960 - 1012 + 40, width: .854 * 1800 * .9, opacity: .38, filter: 'blur(3px) grayscale(.4)' }} />)}</>} />;
export const A2 = () => <Depth src="tower_flag" w={1700} x={560} y={1960} word={'普通话\nMANDARIN'} wsize={240} wy={300} tag="SHANGHAI · 632 M" sub="…in Mandarin." color="#ff5a4a" />;
export const A3 = () => <Depth src="greatwall" w={2200} x={540} y={2010} word={'JUST\nWILL.'} wsize={330} wy={190} tag="NO MAGIC" sub="No magic. Just will." color="#fff" />;

// ── B: интернет / экран телефона ──
export const XPost: React.FC = () => (
  <div style={{ position: 'absolute', left: 40, right: 40, top: 250, background: '#000', border: '2px solid #2f3336', borderRadius: 30, padding: '34px 36px', color: '#e7e9ea', fontFamily: 'Mont' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Img src={staticFile('cut/s_shock.png')} style={{ width: 96, height: 96, borderRadius: 48, objectFit: 'cover', background: '#333' }} />
      <div><div style={{ fontWeight: 800, fontSize: 40 }}>speed theories <span style={{ color: '#1d9bf0' }}>✔</span></div><div style={{ fontSize: 32, color: '#71767b' }}>@cloneinvestigator · 2h</div></div></div>
    <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.25, margin: '26px 0' }}>Mandarin in 3 months. Indonesian. Abs. 13 countries in 40 days.<br />Bro has <b style={{ color: '#ffd23f' }}>clones</b>. I'm not joking 🧪</div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, borderRadius: 24, overflow: 'hidden', height: 640 }}>
      {['tower_flag', 'award', 'flex', 'greatwall'].map((s) => <Img key={s} src={staticFile(`img/${s}.jpg`)} style={{ width: '100%', height: 317, objectFit: 'cover' }} />)}</div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, fontSize: 34, color: '#71767b' }}><span>💬 12.4K</span><span>🔁 48K</span><span style={{ color: '#f91880' }}>♥ 412K</span><span>📊 9.1M</span></div>
  </div>
);
export const B1 = () => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000' }}><XPost />
  <div style={{ position: 'absolute', left: 120, right: 40, top: 1390, background: '#16181c', border: '2px solid #2f3336', borderRadius: 24, padding: '20px 26px', display: 'flex', gap: 18, alignItems: 'center', transform: 'rotate(-1.5deg)', boxShadow: '0 20px 40px rgba(0,0,0,.6)' }}>
    <Img src={staticFile('img/herm_close.jpg')} style={{ width: 90, height: 90, borderRadius: 45, objectFit: 'cover' }} /><div style={{ fontFamily: 'Mont', color: '#e7e9ea' }}><div style={{ fontWeight: 800, fontSize: 32 }}>Hermione G. <span style={{ color: '#71767b', fontWeight: 500 }}>replying</span></div><div style={{ fontSize: 42, fontWeight: 600 }}>relax. I did it first. ⏳</div></div></div>
  <Sub t="Speed has clones?" y={1700} /></AbsoluteFill>;
const Sub: React.FC<{ t: string; y: number; c?: string }> = ({ t, y, c = '#fff' }) => <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 70, color: c, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill' }}>{t}</div>;
export const B2 = () => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#fff', fontFamily: 'Mont' }}>
  <div style={{ position: 'absolute', top: 170, width: '100%', textAlign: 'center', fontSize: 110, fontWeight: 700, letterSpacing: -3 }}><span style={{ color: '#4285f4' }}>G</span><span style={{ color: '#ea4335' }}>o</span><span style={{ color: '#fbbc05' }}>o</span><span style={{ color: '#4285f4' }}>g</span><span style={{ color: '#34a853' }}>l</span><span style={{ color: '#ea4335' }}>e</span></div>
  <div style={{ position: 'absolute', left: 50, right: 50, top: 340, border: '2px solid #dfe1e5', borderRadius: 50, padding: '26px 40px', fontSize: 40, color: '#202124', boxShadow: '0 4px 16px rgba(0,0,0,.12)' }}>🔍 how did speed learn mandarin in 3 m|</div>
  <div style={{ position: 'absolute', left: 50, right: 50, top: 450, fontSize: 36, color: '#202124', lineHeight: 2.1, paddingLeft: 40 }}>🔍 how did speed learn mandarin <b>so fast</b><br />🔍 is ishowspeed <b>a clone</b><br />🔍 ishowspeed <b>time turner</b></div>
  <div style={{ position: 'absolute', left: 50, right: 50, top: 820, borderRadius: 26, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,.2)' }}>
    <div style={{ position: 'relative', height: 540 }}><Img src={staticFile('img/tower_flag.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /><span style={{ position: 'absolute', left: 20, top: 20, background: '#e8202a', color: '#fff', fontWeight: 900, fontSize: 30, padding: '4px 14px', borderRadius: 8 }}>● LIVE</span>
      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 150, height: 106, background: '#ff0000', borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 60 }}>▶</div></div>
    <div style={{ padding: '18px 24px', fontSize: 36, fontWeight: 700, color: '#202124' }}>IShowSpeed opens China tour in Mandarin on a Shanghai skyscraper<div style={{ fontSize: 28, fontWeight: 500, color: '#606060', marginTop: 6 }}>IShowSpeed · 14M views</div></div></div>
  <Sub t="…in Mandarin." y={1600} c="#ffd23f" /></AbsoluteFill>;
export const B3 = () => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', fontFamily: 'Mont' }}>
  <div style={{ position: 'absolute', top: 150, width: '100%', textAlign: 'center', color: '#fff' }}><Img src={staticFile('img/greatwall.jpg')} style={{ width: 120, height: 120, borderRadius: 60, objectFit: 'cover' }} /><div style={{ fontSize: 34, marginTop: 8 }}>Speed 🔥</div></div>
  {[['me', 'ok be honest. are you a clone??', 400], ['him', 'nah', 560], ['him', 'no magic. just will. 💪', 680], ['me', 'i did 2 things today and need a nap', 860]].map(([w, s, y], i) => <div key={i} style={{ position: 'absolute', top: y as number, [w === 'me' ? 'right' : 'left']: 40, maxWidth: 760, background: w === 'me' ? '#0a84ff' : '#26252a', color: '#fff', fontSize: 46, padding: '24px 34px', borderRadius: 44 }}>{s}</div>)}
  <div style={{ position: 'absolute', top: 1010, left: 40, width: 620, height: 380, borderRadius: 36, overflow: 'hidden' }}><Img src={staticFile('img/flex.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
  <div style={{ position: 'absolute', top: 1410, right: 50, color: '#8e8e93', fontSize: 30 }}>Read 9:41</div>
  <Sub t="No magic. Just will." y={1600} c="#ffd23f" /></AbsoluteFill>;

// ── C: бумажный коллаж ──
const torn = (seed: number) => { const p: string[] = []; for (let i = 0; i <= 20; i++) p.push(`${i * 5}% ${((seed * 31 + i * 57) % 9)}%`); for (let i = 20; i >= 0; i--) p.push(`${i * 5}% ${91 + ((seed * 17 + i * 43) % 9)}%`); return `polygon(${p.join(',')})`; };
const Strip: React.FC<{ c: string; x: number; y: number; w: number; h: number; r: number; s: number }> = ({ c, x, y, w, h, r, s }) => <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: c, clipPath: torn(s), transform: `rotate(${r}deg)`, boxShadow: '0 6px 0 rgba(0,0,0,.2)' }} />;
const Ransom: React.FC<{ text: string; x: number; y: number; size: number; r?: number }> = ({ text, x, y, size, r = -3 }) => {
  const F = ['Anton', 'Cinzel', 'Alfa', 'Fell', 'Osw', 'Mont']; const BG = ['#fff', '#111', '#ffd23f', '#e8202a', '#f4ecd8', '#3b78e0'];
  return <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)`, display: 'flex', flexWrap: 'wrap', gap: 6, maxWidth: 1000 }}>{text.split('').map((ch, i) => ch === ' ' ? <span key={i} style={{ width: size * .35 }} /> : <span key={i} style={{ fontFamily: F[(i * 5 + 2) % 6], fontSize: size * (.85 + ((i * 7) % 4) * .08), fontWeight: 900, background: BG[(i * 3 + 1) % 6], color: [1, 3, 5].includes((i * 3 + 1) % 6) ? '#fff' : '#111', padding: '2px 12px', transform: `rotate(${((i * 37) % 11) - 5}deg) translateY(${((i * 13) % 9) - 4}px)`, boxShadow: '3px 4px 0 rgba(0,0,0,.25)', lineHeight: 1.1 }}>{ch}</span>)}</div>;
};
const Paper: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ width: 1080, height: 1920, background: 'radial-gradient(rgba(90,60,20,.12) 1px, transparent 1.5px) 0 0/7px 7px, linear-gradient(170deg,#d9c39a,#c4a676)', overflow: 'hidden' }}>{children}<Grain o={.08} /></AbsoluteFill>;
const BW: React.FC<{ src: string; x: number; y: number; h: number; r?: number; ring?: string; ringR?: number }> = ({ src, x, y, h, r = 0, ring, ringR = .45 }) => <>
  {ring && <div style={{ position: 'absolute', left: x - h * ringR, top: y - h * .5 - h * ringR + h * .1, width: h * ringR * 2, height: h * ringR * 2, borderRadius: '50%', background: ring }} />}
  <Img src={staticFile(`cut/${src}`)} style={{ position: 'absolute', left: x, top: y - h / 2, height: h, transform: `translateX(-50%) rotate(${r}deg)`, filter: 'grayscale(1) contrast(1.35) brightness(1.05) drop-shadow(6px 10px 0 rgba(0,0,0,.25))' }} /></>;
const Tape: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <div style={{ position: 'absolute', left: x, top: y, width: 190, height: 56, background: 'rgba(255,250,225,.65)', transform: `rotate(${r}deg)`, boxShadow: '0 2px 4px rgba(0,0,0,.15)' }} />;
const Scribble: React.FC<{ d: string }> = ({ d }) => <svg width={1080} height={1920} style={{ position: 'absolute' }}><path d={d} stroke="#e8202a" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const C1 = () => <Paper>
  <Strip c="#3b78e0" x={-60} y={520} w={1200} h={380} r={-4} s={1} /><Strip c="#ffd23f" x={-60} y={1060} w={1200} h={300} r={3} s={2} />
  <BW src="s_shock.png" x={230} y={760} h={420} r={-6} ring="#e8202a" /><BW src="s_tongue.png" x={540} y={700} h={440} r={3} ring="#ffd23f" /><BW src="s_smile.png" x={850} y={780} h={400} r={7} ring="#fff" />
  <Tape x={120} y={520} r={-20} /><Tape x={780} y={560} r={18} />
  <Ransom text="CLONES?" x={150} y={230} size={130} />
  <BW src="h_hand.png" x={720} y={1260} h={460} r={-4} ring="#e8202a" ringR={.4} />
  <Scribble d="M300,1180 C380,1260 440,1290 520,1270 M500,1250 L525,1272 L495,1295" />
  <div style={{ position: 'absolute', left: 90, top: 1130, fontFamily: 'Hand', fontSize: 64, color: '#111', transform: 'rotate(-6deg)' }}>she did it<br />first →</div>
  <Sub t="Speed has clones?" y={1600} /></Paper>;
export const C2 = () => <Paper>
  <div style={{ position: 'absolute', left: 60, top: 420, width: 960, height: 640, transform: 'rotate(-3deg)', background: '#fff', padding: 18, boxShadow: '0 14px 30px rgba(0,0,0,.3)' }}><Img src={staticFile('img/tower_flag.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.3)' }} /></div>
  <Strip c="#e8202a" x={-40} y={980} w={1160} h={280} r={-2} s={4} />
  <BW src="s_flag.png" x={560} y={1080} h={520} r={2} />
  <Tape x={40} y={400} r={-24} /><Tape x={860} y={420} r={22} />
  <div style={{ position: 'absolute', left: 640, top: 300, fontFamily: 'ZH', fontSize: 120, background: '#ffd23f', padding: '6px 24px', transform: 'rotate(5deg)', boxShadow: '5px 6px 0 rgba(0,0,0,.25)' }}>大家好</div>
  <div style={{ position: 'absolute', left: 70, top: 250, border: '7px solid #e8202a', color: '#e8202a', fontFamily: 'Osw', fontSize: 60, padding: '4px 20px', transform: 'rotate(-8deg)', opacity: .9 }}>SHANGHAI · 632 M</div>
  <Ransom text="MANDARIN" x={110} y={1330} size={96} r={2} />
  <Sub t="…in Mandarin." y={1600} /></Paper>;
export const C3 = () => <Paper>
  <Strip c="#111" x={-60} y={380} w={1200} h={1000} r={-3} s={5} />
  <BW src="h_close.png" x={300} y={760} h={400} r={-5} ring="#3b78e0" />
  <BW src="s_flex.png" x={700} y={960} h={820} r={3} ring="#ffd23f" ringR={.38} />
  <div style={{ position: 'absolute', left: 80, top: 980, fontFamily: 'Hand', fontSize: 70, color: '#fff', transform: 'rotate(-4deg)' }}>no<br />magic.</div>
  <Scribble d="M120,1160 L330,1160 M140,1000 L320,1140" />
  <Ransom text="JUST WILL." x={90} y={1400} size={120} r={-2} />
  <Sub t="No magic. Just will." y={1650} /></Paper>;

const ALL = [A1, A2, A3, B1, B2, B3, C1, C2, C3];
import { useCurrentFrame } from 'remotion';
export const StyleTest: React.FC = () => { const f = useCurrentFrame(); const C = ALL[Math.min(8, Math.floor(f / 30))]; return <C />; };
