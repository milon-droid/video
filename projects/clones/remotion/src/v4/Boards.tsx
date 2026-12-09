// Варианты раскадровки на той же озвучке: B — сплит-экран «Гермиона | Спид», C — «улики #1–#5» с клон-о-метром.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import '../fonts';
import TL from './timeline.json';
import { FPS, clamp, eout, pop } from './lib';
import { Media, Subs, Slam, Emoji, Dim } from './Tik';

const L = (id: string) => +TL.lines.find((x) => x.id === id)!.t;
const Y = '#ffd23f';
const half = (top: boolean): React.CSSProperties => ({ position: 'absolute', left: 0, top: top ? 0 : 960, width: 1080, height: 960, overflow: 'hidden' });
const Half: React.FC<{ top: boolean; src: string; pos?: string; u: number; label: string; c: string; note?: string; filter?: string }> = ({ top, src, pos = '50% 30%', u, label, c, note, filter }) => (
  <div style={half(top)}>
    <Img src={staticFile(src)} style={{ width: 1080, height: 960, objectFit: 'cover', objectPosition: pos, transform: `scale(${1.08 + clamp(u / 3) * .1})`, filter }} />
    <div style={{ position: 'absolute', left: 30, [top ? 'top' : 'bottom']: top ? 200 : 40, fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#fff', background: c, padding: '8px 22px', borderRadius: 12 }}>{label}</div>
    {note && <div style={{ position: 'absolute', right: 30, [top ? 'top' : 'bottom']: top ? 200 : 40, fontFamily: 'Mont', fontWeight: 900, fontSize: 44, color: '#111', background: '#fff', padding: '8px 22px', borderRadius: 12, transform: 'rotate(2deg)' }}>{note}</div>}
  </div>
);
type Sc = { from: string; draw: (t: number, u: number) => React.ReactNode };

// ── B: сплит-экран ──
const SB: Sc[] = [
  { from: 'hook', draw: (t, u) => <><Half top src="img/herm_close.jpg" u={u} label="HERMIONE · 2004" c="#7a1b2a" /><Half top={false} src="img/tower_flag.jpg" pos="50% 22%" u={u} label="SPEED · 2026" c="#c8141e" /></> },
  { from: 'year3', draw: (t, u) => <><Half top src="img/three_herm.jpg" u={u} label="HERMIONE" c="#7a1b2a" note="3 classes · 9:00" /><Half top={false} src="img/hangzhou_crowd.jpg" u={u} label="SPEED" c="#c8141e" note="3 cities · 1 day" /></> },
  { from: 'turner', draw: (t, u) => <><Half top src="img/herm_ward.jpg" pos="62% 40%" u={u} label="HER SECRET" c="#7a1b2a" note="⏳ time-turner" /><Half top={false} src="img/shaolin.jpg" u={u} label="HIS SECRET" c="#c8141e" note="???" /></> },
  { from: 'china', draw: (t, u) => <><Half top src="img/hog_castle.jpg" u={u} label="HOGWARTS" c="#7a1b2a" note="Latin spells" /><Half top={false} src="img/tower_flag.jpg" pos="50% 22%" u={u} label="SHANGHAI" c="#c8141e" note="大家好!" /></> },
  { from: 'award', draw: (t, u) => <><Half top src="img/herm_hug.jpg" u={u} label="HERMIONE" c="#7a1b2a" note="top of the class" /><Half top={false} src="img/award.jpg" pos="38% 25%" u={u} label="SPEED" c="#c8141e" note="🏆 streamer of the year" /></> },
  { from: 'obama', draw: (t, u) => <><Half top src="img/herm_harry.jpg" u={u} label="HERMIONE" c="#7a1b2a" note="talks to Dumbledore" /><Half top={false} src="img/obama.jpg" u={u} label="SPEED" c="#c8141e" note="talks to Obama" /></> },
  { from: 'skinny', draw: (t, u) => <><Half top src="img/polyjuice.jpg" u={u} label="POLYJUICE" c="#1d7a3a" note="🧪 1 hour" /><Half top={false} src={u < 1.4 ? 'img/skinny.jpg' : 'img/flex.jpg'} u={u} label={u < 1.4 ? 'SPEED · 2022' : 'SPEED · NOW'} c="#c8141e" note="💪 1 year" /></> },
  { from: 'pullup', draw: (t, u) => <><Half top src="img/herm_ward.jpg" u={u} label="MAGIC" c="#1d7a3a" note="✨" /><Half top={false} src="img/pullup.jpg" pos="62% 30%" u={u} label="PULL-UP BAR" c="#c8141e" note="no magic" /></> },
  { from: 'count', draw: (t, u) => <><Half top src="img/three_herm.jpg" u={u} label="HERMIONE" c="#7a1b2a" note="1 castle" /><Half top={false} src={`img/${['japan', 'korea', 'thailand', 'philippines', 'indo_flag', 'bali', 'greatwall'][Math.min(6, Math.floor(u / .35))]}.jpg`} u={u % .35} label="SPEED" c="#c8141e" note={`${Math.min(13, Math.floor(u / .2) + 1)} countries`} /></> },
  { from: 'board', draw: (t, u) => <><Half top src="img/herm_class.jpg" pos="80% 30%" u={u} label="HERMIONE" c="#7a1b2a" note="magic ✓" /><Half top={false} src="img/kungfu_fire.jpg" u={u} label="SPEED" c="#c8141e" note="magic ?" /></> },
  { from: 'nap', draw: (t, u) => <><Half top src="img/tower_harness.jpg" u={u} label="THEM" c="#c8141e" note="13 countries" /><div style={{ ...half(false), background: '#20222c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 300 }}>🛋️😴<div style={{ position: 'absolute', left: 30, bottom: 40, fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#fff', background: '#555', padding: '8px 22px', borderRadius: 12 }}>US</div></div></> },
  { from: 'wants', draw: (t, u) => <><Half top src="img/herm_close.jpg" u={u} label="MAGIC" c="#7a1b2a" /><Half top={false} src="img/greatwall.jpg" u={u} label="WILL" c="#c8141e" /></> },
  { from: 'will', draw: (t, u) => <><Half top src="img/herm_close.jpg" u={u} label="MAGIC" c="#7a1b2a" note="✓" filter={`grayscale(${clamp(u / .6)})`} /><Half top={false} src="img/greatwall.jpg" u={u} label="WILL" c="#c8141e" note="✓✓✓" /></> },
  { from: 'cta', draw: (t, u) => <><Half top src="img/three_herm.jpg" u={u} label="CLONE?" c="#7a1b2a" /><Half top={false} src="img/flex.jpg" u={u} label="BUILT DIFFERENT?" c="#c8141e" /></> },
];
export const BoardB: React.FC = () => { const t = useCurrentFrame() / FPS; let i = 0; SB.forEach((s, j) => { if (t >= L(s.from) - .02) i = j; }); const u = t - L(SB[i].from);
  return <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000' }}>{SB[i].draw(t, u)}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 952, height: 16, background: '#fff' }} />
    <div style={{ position: 'absolute', left: 470, top: 890, width: 140, height: 140, borderRadius: 70, background: Y, border: '8px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Anton', fontSize: 70 }}>VS</div>
    <Subs t={t} y={1240} /></AbsoluteFill>; };

// ── C: улики #1–#5 и клон-о-метр ──
const PROOF: [string, string, string, string][] = [['china', 'MANDARIN IN 3 MONTHS', 'img/tower_flag.jpg', '50% 22%'], ['award', 'SPEECH IN INDONESIAN', 'img/award.jpg', '38% 25%'], ['obama', 'CALLED OBAMA', 'img/obama.jpg', '50% 35%'], ['skinny', 'NEW BODY', 'img/flex.jpg', '50% 30%'], ['count', '13 COUNTRIES · 40 DAYS', 'img/greatwall.jpg', '50% 30%']];
const Meter: React.FC<{ v: number; t: number; crash?: boolean }> = ({ v, t, crash }) => (
  <div style={{ position: 'absolute', right: 40, top: 300, width: 110, height: 820, background: 'rgba(0,0,0,.6)', border: '6px solid #fff', borderRadius: 55, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${v * 100}%`, background: crash ? '#7dff6a' : v > .75 ? '#ff3b3b' : Y, boxShadow: v > .75 && !crash ? `0 0 ${20 + 15 * Math.sin(t * 12)}px #ff3b3b` : undefined }} />
    <div style={{ position: 'absolute', top: 20, width: '100%', textAlign: 'center', fontFamily: 'Anton', fontSize: 36, color: '#fff', writingMode: 'vertical-rl', transform: 'rotate(180deg)', left: 0, height: 760, lineHeight: '110px' }}>CLONE-O-METER {Math.round(v * 100)}%</div>
  </div>
);
const Tag: React.FC<{ n: number; text: string; u: number }> = ({ n, text, u }) => <div style={{ position: 'absolute', left: 40, top: 250, transform: `rotate(-3deg) translateX(${(1 - eout(clamp(u / .25))) * -900}px)` }}>
  <div style={{ display: 'inline-block', fontFamily: 'Anton', fontSize: 150, color: '#111', background: Y, padding: '0 26px', lineHeight: 1.1 }}>PROOF #{n}</div>
  <div style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 52, color: '#fff', background: '#111', padding: '10px 22px', marginTop: 10, display: 'inline-block' }}>{text}</div></div>;
export const BoardC: React.FC = () => {
  const t = useCurrentFrame() / FPS; const pi = PROOF.reduce((a, p, i) => (t >= L(p[0]) - .02 ? i : a), -1); const end = L('board');
  const willAt = L('will'); const crash = t >= willAt; const v = crash ? 1 - clamp((t - willAt) / .5) : pi < 0 ? (t > 1 ? .08 : 0) : (pi + 1) / 5 * (t < end ? 1 : 1);
  let body: React.ReactNode;
  if (t < L('real')) { const hu = t < L('year3') ? t : t - L('year3'); body = <><Media u={hu} src={t < L('year3') ? 'img/tower_flag.jpg' : t < L('turner') ? 'img/three_herm.jpg' : t < L('series') ? 'img/herm_ward.jpg' : 'img/hbo_trio.jpg'} pos="50% 25%" /><Dim a={.25} />
    {t >= L('year3') && <div style={{ position: 'absolute', left: 40, top: 250, fontFamily: 'Anton', fontSize: 90, color: '#fff', background: '#7a1b2a', padding: '0 24px', transform: 'rotate(-3deg)' }}>CASE #0: HERMIONE</div>}</>; }
  else if (pi >= 0 && t < end) { const p = PROOF[pi]; const u = t - L(p[0]); body = <><Media u={u} src={p[2]} pos={p[3]} /><Dim a={.3} /><Tag n={pi + 1} text={p[1]} u={u} /></>; }
  else if (t < willAt) { const u = t - end; body = <><Media u={u} src="img/kungfu_crowd.jpg" pos="50% 40%" style={{ filter: 'brightness(.5)' }} /><div style={{ position: 'absolute', top: 400, width: '100%', textAlign: 'center' }}>{PROOF.map((p, i) => <div key={i} style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 44, color: '#fff', margin: 10 }}>✅ #{i + 1} {p[1]}</div>)}</div><Slam t={t} at0={end + .1} text="CLONE CONFIRMED?!" y={1000} c="#ff3b3b" s={120} /></>; }
  else { const u = t - willAt; body = <><Media u={u} src="img/greatwall.jpg" pos="50% 30%" /><Dim a={.25} /><Slam t={t} at0={willAt + .3} text="VERDICT: NOT A CLONE" y={300} c="#7dff6a" s={110} /></>; }
  return <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000' }}>{body}{t > .6 && <Meter v={v} t={t} crash={crash} />}<Subs t={t} y={1300} /></AbsoluteFill>;
};
