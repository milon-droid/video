// Ещё три пробных стиля: D — ретро-игра (пиксели, бой как в RPG), E — доска расследования (нитки, полароиды), F — экстренные новости (ТВ-эфир).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import '../fonts';

const PX: React.CSSProperties = { imageRendering: 'pixelated' };
const Sub: React.FC<{ t: string; y: number; c?: string; f?: string; s?: number }> = ({ t, y, c = '#fff', f = 'Mont', s = 70 }) => <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: f, fontWeight: 900, fontSize: s, color: c, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill' }}>{t}</div>;

// ── D: ретро-игра ──
export const Win: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; bg?: string }> = ({ x, y, w, h, children, bg = '#f8f8f0' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: '8px solid #282828', boxShadow: 'inset 0 0 0 6px #f8f8f0, inset 0 0 0 12px #5878a8', padding: '34px 40px', fontFamily: 'Pixel', color: '#282828', lineHeight: 1.6 }}>{children}</div>
);
export const Hp: React.FC<{ x: number; y: number; name: string; lv: string; v: number }> = ({ x, y, name, lv, v }) => (
  <Win x={x} y={y} w={560} h={190}><div style={{ fontSize: 34, display: 'flex', justifyContent: 'space-between' }}><span>{name}</span><span>{lv}</span></div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}><span style={{ fontSize: 24, color: '#e8a000' }}>HP</span><div style={{ flex: 1, height: 22, background: '#585858', border: '4px solid #282828' }}><div style={{ width: `${v}%`, height: '100%', background: v > 50 ? '#48d048' : '#f8b800' }} /></div></div></Win>
);
const Field: React.FC<{ bg: string }> = ({ bg }) => <>
  <Img src={staticFile(`px/${bg}`)} style={{ position: 'absolute', width: 1080 * 1.9, left: -400, top: 0, height: 1200, objectFit: 'cover', ...PX, filter: 'brightness(.9)' }} />
  <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, bottom: 0, background: '#283848' }} />
  {[[640, 560], [150, 1000]].map(([x, y], i) => <div key={i} style={{ position: 'absolute', left: x, top: y, width: 420, height: 90, borderRadius: '50%', background: '#88c070', border: '8px solid #306030' }} />)}
</>;
export const D1 = () => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', overflow: 'hidden' }}><Field bg="b_hog_castle.png" />
  <Img src={staticFile('px/s_herm_close.png')} style={{ position: 'absolute', left: 690, top: 240, width: 64 * 5.2, ...PX }} />
  <Img src={staticFile('px/s_tower_flag.png')} style={{ position: 'absolute', left: 30, top: 640, width: 110 * 4.4, ...PX }} />
  <Hp x={40} y={230} name="HERMIONE" lv="Lv13" v={100} /><Hp x={480} y={880} name="SPEED" lv="Lv19" v={82} />
  <Win x={30} y={1130} w={1020} h={330}><div style={{ fontSize: 36 }}>A wild HERMIONE appeared!<br /><br />"Relax. I did it first."</div></Win>
  <Sub t="Speed has clones?" y={1560} f="Pixel" s={50} /></AbsoluteFill>;
export const D2 = () => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1100, background: 'linear-gradient(#f0a040 0 120px,#e07838 120px 240px,#b05068 240px 360px,#604878 360px 480px,#303060 480px)' }} />
  {Array.from({ length: 14 }, (_, i) => { const h = 200 + ((i * 137) % 360) + (i === 6 ? 380 : 0); return <div key={i} style={{ position: 'absolute', left: i * 80, top: 1100 - h, width: 72, height: h, background: i === 6 ? '#6880b8' : '#202040', backgroundImage: 'linear-gradient(90deg, transparent 0 16px, #f8d878 16px 28px, transparent 28px 44px, #f8d878 44px 56px, transparent 56px), linear-gradient(transparent 0 20px, rgba(0,0,0,.0) 20px)', backgroundSize: '72px 40px' }} />; })}
  <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, bottom: 0, background: '#283848' }} />
  {[[640, 560], [150, 1000]].map(([x, y], i) => <div key={i} style={{ position: 'absolute', left: x, top: y, width: 420, height: 90, borderRadius: '50%', background: '#a0a0b0', border: '8px solid #484860' }} />)}
  <Img src={staticFile('px/s_tower_flag.png')} style={{ position: 'absolute', left: 30, top: 640, width: 110 * 4.4, ...PX }} />
  <div style={{ position: 'absolute', left: 560, top: 300, fontFamily: 'ZH', fontSize: 110, color: '#fff', WebkitTextStroke: '8px #282828', paintOrder: 'stroke fill' }}>大家好!</div>
  <Win x={30} y={1130} w={600} h={330}><div style={{ fontSize: 34 }}>SPEED used<br />MANDARIN!<br /><span style={{ color: '#d82800' }}>It's super effective!</span></div></Win>
  <Win x={650} y={1130} w={400} h={330}><div style={{ fontSize: 26, lineHeight: 2 }}>▶MANDARIN<br />&nbsp;INDONESIAN<br />&nbsp;PULL-UP<br />&nbsp;WORLD TOUR</div></Win>
  <Sub t="…in Mandarin." y={1560} f="Pixel" s={50} c="#ffd23f" /></AbsoluteFill>;
export const D3 = () => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#102040', overflow: 'hidden' }}>
  <div style={{ position: 'absolute', inset: 0, background: 'repeating-conic-gradient(from 0deg at 50% 40%, #183870 0 10deg, #102040 10deg 20deg)' }} />
  <Img src={staticFile('px/s_greatwall.png')} style={{ position: 'absolute', left: 540 - 70 * 4.5, top: 330, width: 70 * 9, ...PX }} />
  <div style={{ position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: 'Pixel', fontSize: 64, color: '#f8d800', WebkitTextStroke: '6px #282828', paintOrder: 'stroke fill' }}>LEVEL UP!</div>
  <Win x={80} y={1030} w={920} h={420}><div style={{ fontSize: 34, lineHeight: 1.9 }}>SPEED  Lv 19 ▶ 99<br />MANDARIN ..... ✓<br />INDONESIAN ... ✓<br />MAGIC ........ <span style={{ color: '#d82800' }}>0</span><br />WILL ......... <span style={{ color: '#48a048' }}>∞</span></div></Win>
  <Sub t="No magic. Just will." y={1560} f="Pixel" s={46} c="#ffd23f" /></AbsoluteFill>;

// ── E: доска расследования ──
const Cork: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ width: 1080, height: 1920, overflow: 'hidden', background: 'radial-gradient(rgba(60,30,10,.35) 1.5px, transparent 2px) 0 0/9px 9px, radial-gradient(rgba(255,220,170,.25) 1px, transparent 1.5px) 4px 5px/13px 13px, linear-gradient(160deg,#b98252,#8e5b32)' }}>
  {children}<AbsoluteFill style={{ width: 1080, height: 1920, background: 'radial-gradient(ellipse at 50% 40%, transparent 40%, rgba(0,0,0,.55))' }} /></AbsoluteFill>;
const Pol: React.FC<{ src: string; x: number; y: number; w: number; r: number; cap?: string; pos?: string }> = ({ src, x, y, w, r, cap, pos = '50% 35%' }) => <div style={{ position: 'absolute', left: x, top: y, width: w, background: '#f7f3ea', padding: '16px 16px 0', transform: `rotate(${r}deg)`, boxShadow: '0 14px 24px rgba(0,0,0,.45)' }}>
  <Img src={staticFile(`img/${src}`)} style={{ width: '100%', height: w * .8, objectFit: 'cover', objectPosition: pos }} />
  <div style={{ fontFamily: 'Hand', fontSize: w * .095, color: '#222', textAlign: 'center', padding: '6px 0 10px' }}>{cap}</div>
  <div style={{ position: 'absolute', left: '50%', top: -12, width: 30, height: 30, borderRadius: 15, background: 'radial-gradient(circle at 35% 35%, #ff8a8a, #c01818)', boxShadow: '0 4px 4px rgba(0,0,0,.4)' }} /></div>;
const Card: React.FC<{ x: number; y: number; w: number; r: number; t: string; c?: string; s?: number }> = ({ x, y, w, r, t, c = '#fffbe8', s = 48 }) => <div style={{ position: 'absolute', left: x, top: y, width: w, background: c, padding: '20px 26px', transform: `rotate(${r}deg)`, boxShadow: '0 10px 18px rgba(0,0,0,.4)', fontFamily: 'Hand', fontSize: s, color: '#1a1a1a', lineHeight: 1.15, backgroundImage: c === '#fffbe8' ? 'repeating-linear-gradient(transparent 0 54px, #9fc3e8 54px 56px)' : undefined }}>{t}</div>;
const Strings: React.FC<{ l: number[][] }> = ({ l }) => <svg width={1080} height={1920} style={{ position: 'absolute' }}>{l.map(([a, b, c, d], i) => <path key={i} d={`M${a},${b} Q${(a + c) / 2},${(b + d) / 2 + 40} ${c},${d}`} stroke="#c8141e" strokeWidth={5} fill="none" style={{ filter: 'drop-shadow(0 4px 2px rgba(0,0,0,.4))' }} />)}</svg>;
export const E1 = () => <Cork>
  <Strings l={[[200, 420, 540, 900], [880, 420, 540, 900], [210, 1150, 540, 900], [870, 1160, 540, 900]]} />
  <Pol src="tower_flag.jpg" x={50} y={300} w={330} r={-6} cap="Shanghai?" /><Pol src="award.jpg" x={710} y={290} w={330} r={5} cap="Indonesian??" />
  <Pol src="flex.jpg" x={60} y={1030} w={320} r={4} cap="abs???" /><Pol src="greatwall.jpg" x={700} y={1040} w={330} r={-4} cap="13 countries" />
  <Pol src="herm_close.jpg" x={380} y={700} w={320} r={-2} cap="suspect #1" pos="50% 30%" />
  <Card x={330} y={180} w={420} r={-3} t="HE HAS CLONES." c="#ffeb5a" s={58} />
  <Sub t="Speed has clones?" y={1560} /></Cork>;
export const E2 = () => <Cork>
  <Strings l={[[540, 760, 240, 1270], [540, 760, 860, 1290]]} />
  <Pol src="tower_flag.jpg" x={110} y={260} w={860} r={-2} cap="Shanghai: MANDARIN?!" />
  <Card x={60} y={1170} w={420} r={-5} t={'learned in\n3 MONTHS???'} s={52} />
  <Card x={600} y={1200} w={400} r={4} t="大家好 = hi everyone" c="#ffeb5a" s={46} />
  <svg width={1080} height={1920} style={{ position: 'absolute' }}><ellipse cx={560} cy={560} rx={260} ry={220} stroke="#e8202a" strokeWidth={9} fill="none" transform="rotate(-8 560 560)" /></svg>
  <Sub t="…in Mandarin." y={1560} c="#ffd23f" /></Cork>;
export const E3 = () => <Cork>
  <Strings l={[[150, 360, 540, 860], [930, 360, 540, 860], [150, 1300, 540, 860], [930, 1300, 540, 860]]} />
  {[['tower_flag.jpg', 30, 250, -8], ['award.jpg', 760, 250, 7], ['flex.jpg', 30, 1180, 5], ['greatwall.jpg', 760, 1180, -6]].map(([s, x, y, r], i) => <Pol key={i} src={s as string} x={x as number} y={y as number} w={270} r={r as number} />)}
  <Card x={250} y={700} w={580} r={-2} t={'CONCLUSION:\nNO MAGIC.\nJUST WILL.'} c="#fffbe8" s={74} />
  <div style={{ position: 'absolute', left: 330, top: 1040, border: '10px solid #c8141e', color: '#c8141e', fontFamily: 'Anton', fontSize: 100, padding: '0 30px', transform: 'rotate(-12deg)', opacity: .9 }}>CASE CLOSED</div>
  <Sub t="No magic. Just will." y={1580} c="#ffd23f" /></Cork>;

// ── F: экстренные новости ──
const News: React.FC<{ src: string; pos?: string; head: string; sub: string; tick: string; live?: string; inset?: React.ReactNode; s: string; sc?: string }> = ({ src, pos = '50% 35%', head, sub, tick, live = 'LIVE', inset, s, sc = '#fff' }) => (
  <AbsoluteFill style={{ width: 1080, height: 1920, background: 'linear-gradient(#0b1e4a,#061230)', overflow: 'hidden', fontFamily: 'Mont' }}>
    <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(115deg, rgba(255,255,255,.03) 0 40px, transparent 40px 80px)' }} />
    <div style={{ position: 'absolute', left: 50, top: 180, display: 'flex', alignItems: 'center', gap: 16 }}><div style={{ background: '#c8102e', color: '#fff', fontWeight: 900, fontSize: 44, padding: '6px 18px' }}>CLN</div><div style={{ color: '#fff', fontWeight: 800, fontSize: 40, letterSpacing: 3 }}>NEWS 24</div></div>
    <div style={{ position: 'absolute', right: 50, top: 190, color: '#fff', fontWeight: 900, fontSize: 34, background: '#c8102e', padding: '4px 16px' }}>● {live}</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 290, height: 860, overflow: 'hidden', borderTop: '6px solid #c8102e', borderBottom: '6px solid #c8102e' }}><Img src={staticFile(`img/${src}`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos }} />{inset}</div>
    <div style={{ position: 'absolute', left: 30, right: 30, top: 1110 }}>
      <div style={{ display: 'inline-block', background: '#ffd200', color: '#111', fontWeight: 900, fontSize: 40, padding: '6px 22px', letterSpacing: 2 }}>BREAKING NEWS</div>
      <div style={{ background: '#fff', color: '#0b1e4a', fontWeight: 900, fontSize: 62, padding: '14px 24px', lineHeight: 1.05 }}>{head}</div>
      <div style={{ background: '#0b1e4a', color: '#fff', fontWeight: 600, fontSize: 36, padding: '10px 24px', borderLeft: '10px solid #c8102e' }}>{sub}</div></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1440, height: 70, background: '#c8102e', color: '#fff', fontWeight: 800, fontSize: 34, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}><span style={{ background: '#111', padding: '0 20px', height: '100%', display: 'flex', alignItems: 'center' }}>TICKER</span><span style={{ paddingLeft: 24 }}>{tick}</span></div>
    <Sub t={s} y={1600} c={sc} />
  </AbsoluteFill>
);
export const F1 = () => <News src="tower_flag.jpg" head="STREAMER SUSPECTED OF HAVING CLONES" sub="Experts: “nobody does this much”" tick="MANDARIN IN 3 MONTHS • INDONESIAN SPEECH • 13 COUNTRIES IN 40 DAYS •" s="Speed has clones?"
  inset={<div style={{ position: 'absolute', right: 30, bottom: 30, width: 340, border: '6px solid #fff', background: '#000' }}><Img src={staticFile('img/herm_close.jpg')} style={{ width: '100%', height: 300, objectFit: 'cover' }} /><div style={{ background: '#fff', fontWeight: 900, fontSize: 26, padding: '4px 10px' }}>WITNESS: H. GRANGER</div></div>} />;
export const F2 = () => <News src="tower_flag.jpg" live="LIVE · SHANGHAI" head="SPEED OPENS CHINA TOUR IN MANDARIN" sub="632 m above Shanghai • 大家好!" tick="FANS: “HE LEARNED IT IN 3 MONTHS” • NEXT: INDONESIAN SPEECH •" s="…in Mandarin." sc="#ffd23f" />;
export const F3 = () => <News src="greatwall.jpg" live="UPDATE" head="CASE CLOSED: NO CLONES FOUND" sub="Cause identified: wanting it more" tick="NO MAGIC • JUST WILL • MEANWHILE YOU: 2 TASKS, 1 NAP •" s="No magic. Just will." sc="#ffd23f" />;

const ALL = [D1, D2, D3, E1, E2, E3, F1, F2, F3];
export const StyleTest2: React.FC = () => { const f = useCurrentFrame(); const C = ALL[Math.min(8, Math.floor(f / 30))]; return <C />; };
