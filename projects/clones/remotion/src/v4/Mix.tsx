// CLONES v5 — микс: «интернет» (лента, поиск, чат, опрос) + ретро-игра (бой, эволюция, значки, уровень) + окна под настоящие видео.
// Общее: тёмный фон, один шрифт субтитров, жёлтый акцент, пиксельные переходы в игру. Видео: public/vid/<file>, иначе фото-заглушка.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import '../fonts';
import TL from './timeline.json';
import { FPS, clamp, eout, pop } from './lib';
import { XPost } from './Styles';
import { Win, Hp } from './Styles2';

export const DUR5 = Math.round((TL.end + .4) * FPS);
const L = (id: string) => +TL.lines.find((x) => x.id === id)!.t;
const at = (id: string, w: string) => +TL.lines.find((x) => x.id === id)!.words.find((x) => String(x[0]).toLowerCase().startsWith(w))![1];
const has = (f: string) => getStaticFiles().some((x) => x.name === f);
const PX: React.CSSProperties = { imageRendering: 'pixelated' };
const Y = '#ffd23f';

// ── субтитры ──
const WORDS = TL.lines.flatMap((l) => l.words.map((w, i) => ({ w: String(w[0]), s: +w[1], e: +w[2], first: i === 0 })));
const HL = /^(clones|hermione|first|every|same|how|time|turner|december|25th|real|mandarin|three|months|streamer|indonesian|obama|films|skinny|polyjuice|pull|olympia|13|40|one|which|nap|invent|more|magic|will|clone|built|different|comments)/i;
const GROUPS: number[][] = []; { let g: number[] = []; WORDS.forEach((w, i) => { if (w.first && g.length) { GROUPS.push(g); g = []; } g.push(i); if (/[.,?!]$/.test(w.w) || g.length >= 3) { GROUPS.push(g); g = []; } }); if (g.length) GROUPS.push(g); }
const Subs: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const gi = GROUPS.findIndex((g, i) => t >= WORDS[g[0]].s - .04 && (i === GROUPS.length - 1 || t < WORDS[GROUPS[i + 1][0]].s - .04));
  if (gi < 0) return null; const g = GROUPS[gi]; if (t > WORDS[g[g.length - 1]].e + .5) return null;
  return <div style={{ position: 'absolute', left: 40, right: 40, top: y, transform: 'translateY(-50%)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
    {g.map((i) => { const w = WORDS[i]; const k = clamp((t - w.s) / .1); const act = t >= w.s && t < w.e + .05;
      return <span key={i} style={{ display: 'inline-block', margin: '0 16px', fontFamily: 'Mont', fontWeight: 900, fontSize: 82, color: HL.test(w.w) ? Y : '#fff', opacity: k > 0 ? 1 : 0, transform: `scale(${(act ? 1.08 : 1) * (.75 + .25 * pop(k))})`, WebkitTextStroke: '11px #000', paintOrder: 'stroke fill' }}>{w.w.replace(/,$/, '')}</span>; })}
  </div>;
};

// ── окно с видео (или фото-заглушка) ──
type Clip = { file: string; poster: string; asset: string; label: string; pos?: string; start?: number; vol?: number; h?: number };
const Player: React.FC<{ t: number; at0: number; c: Clip; y?: number }> = ({ t, at0, c, y = 250 }) => {
  const u = t - at0; const k = eout(clamp(u / .3)); const real = has(`vid/${c.file}`); const h = c.h ?? 1080;
  const tc = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;
  return <div style={{ position: 'absolute', left: 30, right: 30, top: y, height: h + 96, transform: `scale(${.92 + .08 * k})`, opacity: clamp(u / .12), borderRadius: 30, overflow: 'hidden', background: '#000', boxShadow: '0 30px 60px rgba(0,0,0,.6), 0 0 0 3px #2a2a35' }}>
    <div style={{ height: 70, display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px', background: '#15151d', fontFamily: 'Mont', fontWeight: 800, fontSize: 28, color: '#cfd0d8' }}><span style={{ color: '#ff3b3b' }}>▶</span>{c.label}</div>
    <div style={{ position: 'relative', height: h, overflow: 'hidden' }}>
      {real ? <OffthreadVideo src={staticFile(`vid/${c.file}`)} startFrom={Math.round((c.start ?? 0) * FPS)} volume={c.vol ?? 0} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.pos ?? '50% 40%' }} />
        : <Img src={staticFile(c.poster)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.pos ?? '50% 40%', transform: `scale(${1.04 + u * .03})` }} />}
      {!real && <div style={{ position: 'absolute', right: 16, top: 16, fontFamily: 'JBM', fontWeight: 800, fontSize: 24, color: Y, background: 'rgba(0,0,0,.7)', padding: '4px 12px', borderRadius: 8 }}>{c.asset} · видео</div>}
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 26, background: '#15151d' }}><div style={{ height: 6, width: `${clamp(u / 4) * 100}%`, background: '#ff3b3b' }} />
      <span style={{ position: 'absolute', right: 20, top: 2, fontFamily: 'JBM', fontSize: 18, color: '#999' }}>{tc(u)}</span></div>
  </div>;
};

// ── пиксельный переход: квадраты закрывают и открывают экран ──
const PixelWipe: React.FC<{ t: number; at0: number }> = ({ t, at0 }) => {
  const u = t - at0; if (u < -.2 || u > .2) return null; const N = 12, M = 22, s = 1080 / N;
  return <AbsoluteFill style={{ width: 1080, height: 1920 }}>{Array.from({ length: N * M }, (_, i) => { const r = ((i * 7919) % 97) / 97 * .16; const on = u < 0 ? u > -.2 + r : u < .04 + r;
    return on ? <div key={i} style={{ position: 'absolute', left: (i % N) * s, top: Math.floor(i / N) * s, width: s + 1, height: s + 1, background: '#0b0b12' }} /> : null; })}</AbsoluteFill>;
};

// ── игра: поле боя ──
const GameBg: React.FC<{ sky?: string[] }> = ({ sky = ['#f0a040', '#e07838', '#b05068', '#604878', '#303060'] }) => <>
  <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1100, background: `linear-gradient(${sky.map((c, i) => `${c} ${i * 120}px ${(i + 1) * 120}px`).join(',')})` }} />
  {Array.from({ length: 14 }, (_, i) => { const h = 160 + ((i * 137) % 300); return <div key={i} style={{ position: 'absolute', left: i * 80, top: 1100 - h, width: 72, height: h, background: '#202040', backgroundImage: 'linear-gradient(90deg, transparent 0 16px, #f8d878 16px 28px, transparent 28px 44px, #f8d878 44px 56px, transparent 56px)', backgroundSize: '72px 40px' }} />; })}
  <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, bottom: 0, background: '#283848' }} />
</>;
const Plat: React.FC<{ x: number; y: number }> = ({ x, y }) => <div style={{ position: 'absolute', left: x, top: y, width: 420, height: 90, borderRadius: '50%', background: '#88c070', border: '8px solid #306030' }} />;
const Sprite: React.FC<{ src: string; x: number; y: number; s: number; w: number; t: number; style?: React.CSSProperties }> = ({ src, x, y, s, w, t, style }) => <Img src={staticFile(`px/${src}`)} style={{ position: 'absolute', left: x, top: y + Math.round(Math.sin(t * 6) * 2) * 4, width: w * s, ...PX, ...style }} />;
const Type: React.FC<{ t: number; at0: number; text: string; cps?: number }> = ({ t, at0, text, cps = 28 }) => <>{text.slice(0, Math.max(0, Math.floor((t - at0) * cps)))}</>;

// ── интернет: поиск, чат, лента теорий, опрос ──
const Search: React.FC<{ t: number; u: number; ks: [number, number, number] }> = ({ t, u, ks }) => {
  const q = 'is ishowspeed a ';
  const opts: [string, string, number][] = [['clone', '🧪', ks[0]], ['time turner', '⏳', ks[1]], ['polyjuice potion', '🧪', ks[2]]];
  return <AbsoluteFill style={{ width: 1080, height: 1920, background: '#fff', fontFamily: 'Mont' }}>
    <div style={{ position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontSize: 110, fontWeight: 700, letterSpacing: -3 }}>{'Google'.split('').map((c, i) => <span key={i} style={{ color: ['#4285f4', '#ea4335', '#fbbc05', '#4285f4', '#34a853', '#ea4335'][i] }}>{c}</span>)}</div>
    <div style={{ position: 'absolute', left: 50, right: 50, top: 400, border: '2px solid #dfe1e5', borderRadius: 50, padding: '28px 40px', fontSize: 44, color: '#202124', boxShadow: '0 4px 16px rgba(0,0,0,.12)' }}>🔍 {q.slice(0, Math.floor(u * 40))}<span style={{ opacity: Math.sin(t * 12) > 0 ? 1 : 0 }}>|</span></div>
    {opts.map(([o, e, k], i) => { const on = t >= k; return <div key={o} style={{ position: 'absolute', left: 50, right: 50, top: 540 + i * 150, padding: '30px 40px', fontSize: 50, color: '#202124', background: on ? '#fff6cc' : '#f6f7f9', borderRadius: 24, opacity: t >= k - .1 ? 1 : 0, transform: `scale(${t >= k ? .96 + .04 * pop(clamp((t - k) / .3)) : .96})` }}>🔍 {q}<b>{o}</b> {e}</div>; })}
  </AbsoluteFill>;
};
const Chat: React.FC<{ t: number; msgs: [string, string, number][] }> = ({ t, msgs }) => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', fontFamily: 'Mont' }}>
  <div style={{ position: 'absolute', top: 190, width: '100%', textAlign: 'center', color: '#fff' }}><div style={{ width: 120, height: 120, borderRadius: 60, margin: '0 auto', background: 'linear-gradient(#5ac8fa,#007aff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>🛋️</div><div style={{ fontSize: 34, marginTop: 8 }}>me, every day</div></div>
  {msgs.filter((m) => t >= m[2]).map(([w, s, k], i) => <div key={i} style={{ position: 'absolute', top: 430 + i * 150, [w === 'me' ? 'right' : 'left']: 40, maxWidth: 800, background: w === 'me' ? '#0a84ff' : '#26252a', color: '#fff', fontSize: 50, padding: '24px 36px', borderRadius: 46, transform: `scale(${pop(clamp((t - k) / .3))})`, transformOrigin: w === 'me' ? '100% 50%' : '0 50%' }}>{s}</div>)}
</AbsoluteFill>;
const Feed: React.FC<{ t: number; at0: number }> = ({ t, at0 }) => {
  const posts = ['speed is 3 people in a trenchcoat', 'he has a time-turner. explain the schedule', 'polyjuice. look at 2022 vs now', 'CLONE THEORY CONFIRMED 🧪🧪🧪', 'no way one guy does all this'];
  return <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', fontFamily: 'Mont' }}>{posts.map((p, i) => { const k = at0 + i * .22; if (t < k) return null; const e = eout(clamp((t - k) / .25));
    return <div key={i} style={{ position: 'absolute', left: 40, right: 40, top: 230 + i * 240, transform: `translateY(${(1 - e) * 300}px) rotate(${[-1.5, 1, -.5, 2, -1][i]}deg)`, background: '#0f1014', border: '2px solid #2f3336', borderRadius: 26, padding: '26px 32px', color: '#e7e9ea' }}>
      <div style={{ fontSize: 30, color: '#71767b' }}>@theory_guy_{i + 7} · now</div><div style={{ fontSize: 46, fontWeight: 700, marginTop: 6 }}>{p}</div></div>; })}</AbsoluteFill>;
};
const PollX: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const v = clamp((u - 1.2) / 1.2); const a = Math.round(v * 38), b = Math.round(v * 62);
  const row = (s: string, p: number, win: boolean) => <div style={{ position: 'relative', height: 110, margin: '18px 0', borderRadius: 14, overflow: 'hidden', background: '#16181c' }}>
    <div style={{ position: 'absolute', inset: 0, width: `${p}%`, background: win ? '#1d9bf0' : '#333639' }} /><div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 30px', fontSize: 48, fontWeight: 800, color: '#fff' }}><span>{s}</span><span>{p}%</span></div></div>;
  return <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', fontFamily: 'Mont' }}>
    <div style={{ position: 'absolute', left: 40, right: 40, top: 300, border: '2px solid #2f3336', borderRadius: 30, padding: '34px 36px', color: '#e7e9ea' }}>
      <div style={{ fontWeight: 800, fontSize: 40 }}>speed theories <span style={{ color: '#1d9bf0' }}>✔</span></div>
      <div style={{ fontSize: 56, fontWeight: 800, margin: '22px 0 10px' }}>Final verdict?</div>
      {row('🧪 Clone', a, false)}{row('💪 Built different', b, true)}
      <div style={{ fontSize: 32, color: '#71767b', marginTop: 10 }}>{Math.round(v * 2.4e6).toLocaleString('en-US')} votes · 23h left</div>
      <div style={{ display: 'flex', gap: 60, marginTop: 30, fontSize: 40, color: '#71767b' }}><span style={{ color: u > 1.9 ? Y : '#71767b', transform: `scale(${u > 1.9 ? 1 + .15 * Math.abs(Math.sin(t * 6)) : 1})`, display: 'inline-block' }}>💬 comment</span><span>🔁</span><span style={{ color: '#f91880' }}>♥</span></div>
    </div></AbsoluteFill>;
};

// ── видеослоты ──
const CLIPS: Record<string, Clip> = {
  hp1: { file: 'clones-04-hogwarts.mp4', poster: 'img/herm_class.jpg', asset: 'ASSET #04', label: 'Prisoner of Azkaban (2004)', pos: '40% 40%' },
  turner: { file: 'clones-01-timeturner.mp4', poster: 'img/herm_ward.jpg', asset: 'ASSET #01', label: 'Prisoner of Azkaban — the Time-Turner', pos: '60% 40%' },
  hbo: { file: 'clones-05-hbo.mp4', poster: 'img/hbo_trio.jpg', asset: 'ASSET #05', label: 'HBO · Harry Potter · Dec 25', pos: '50% 30%', h: 760 },
  award: { file: 'clones-03-indonesian.mp4', poster: 'img/award.jpg', asset: 'ASSET #03', label: 'Streamer Awards · Streamer of the Year', pos: '35% 30%' },
  obama: { file: 'clones-06-obama.mp4', poster: 'img/obama.jpg', asset: 'ASSET #06', label: 'IShowSpeed × Barack Obama · call', pos: '50% 35%' },
  pullup: { file: 'clones-07-pullup.mp4', poster: 'img/pullup.jpg', asset: 'ASSET #07', label: 'IShowSpeed · pull-ups', pos: '60% 30%', h: 520 },
  wants: { file: 'clones-08-hype.mp4', poster: 'img/greatwall.jpg', asset: 'ASSET #08', label: 'IShowSpeed · LIVE', pos: '50% 30%' },
};

type Sc = { from: string; game?: boolean; draw: (t: number, u: number) => React.ReactNode };
const S: Sc[] = [
  { from: 'hook', draw: (t) => <><div style={{ transform: `translateY(${(1 - eout(clamp(t / .35))) * 600}px)` }}><XPost /></div>
    {t >= at('hook', 'hermione') && <div style={{ position: 'absolute', left: 110, right: 40, top: 1390, background: '#16181c', border: '2px solid #2f3336', borderRadius: 24, padding: '20px 26px', display: 'flex', gap: 18, alignItems: 'center', transform: `rotate(-1.5deg) translateX(${(1 - eout(clamp((t - at('hook', 'hermione')) / .3))) * 1000}px)`, fontFamily: 'Mont', color: '#e7e9ea' }}>
      <Img src={staticFile('img/herm_close.jpg')} style={{ width: 90, height: 90, borderRadius: 45, objectFit: 'cover' }} /><div><div style={{ fontWeight: 800, fontSize: 30 }}>Hermione G. <span style={{ color: '#71767b', fontWeight: 500 }}>replying</span></div><div style={{ fontSize: 42, fontWeight: 700 }}>relax. I did it first. ⏳</div></div></div>}</> },
  { from: 'year3', draw: (t, u) => <Player t={t} at0={L('year3')} c={CLIPS.hp1} /> },
  { from: 'turner', draw: (t) => <Player t={t} at0={L('turner')} c={CLIPS.turner} /> },
  { from: 'series', draw: (t) => <><Player t={t} at0={L('series')} c={CLIPS.hbo} y={380} />
    <div style={{ position: 'absolute', top: 1270, width: '100%', textAlign: 'center', fontFamily: 'Anton', fontSize: 130, color: Y, transform: `scale(${pop(clamp((t - at('series', 'december')) / .35))})` }}>DEC 25</div></> },
  { from: 'real', game: true, draw: (t, u) => <><GameBg /><Plat x={150} y={1000} /><Sprite src="s_tower_flag.png" x={30} y={640} s={4.4} w={110} t={t} style={{ transform: `translateX(${(1 - eout(clamp(u / .4))) * -600}px)` }} />
    <Win x={30} y={1130} w={1020} h={330}><div style={{ fontSize: 40 }}><Type t={t} at0={L('real')} text="Meanwhile, in real life..." /><br /><br /><Type t={t} at0={L('real') + .7} text="A wild SPEED appeared!" /></div></Win></> },
  { from: 'china', game: true, draw: (t, u) => { const real = has('vid/clones-02-mandarin.mp4'); return <><GameBg />
    <div style={{ position: 'absolute', left: 300, right: 40, top: 200, height: 440, border: '8px solid #282828', boxShadow: 'inset 0 0 0 6px #f8f8f0', overflow: 'hidden', background: '#000', opacity: clamp((u - .3) / .1) }}>
      {real ? <OffthreadVideo src={staticFile('vid/clones-02-mandarin.mp4')} volume={0} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Img src={staticFile('img/tower_flag.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + u * .03})` }} />}
      {!real && <div style={{ position: 'absolute', right: 12, top: 12, fontFamily: 'JBM', fontWeight: 800, fontSize: 22, color: Y, background: 'rgba(0,0,0,.7)', padding: '3px 10px' }}>ASSET #02 · видео</div>}</div>
    <Plat x={150} y={1000} /><Sprite src="s_tower_flag.png" x={30} y={640} s={4.4} w={110} t={t} />
    <div style={{ position: 'absolute', left: 560, top: 700, fontFamily: 'ZH', fontSize: 100, color: '#fff', WebkitTextStroke: '8px #282828', paintOrder: 'stroke fill', transform: `scale(${pop(clamp((t - at('china', 'mandarin') + .3) / .3))})` }}>大家好!</div>
    <Win x={30} y={1130} w={600} h={330}><div style={{ fontSize: 32 }}><Type t={t} at0={L('china')} text="SPEED used MANDARIN!" />{t > at('china', 'mandarin') && <><br /><span style={{ color: '#d82800' }}>It's super effective!</span></>}</div></Win>
    <Win x={650} y={1130} w={400} h={330}><div style={{ fontSize: 26, lineHeight: 2 }}>▶MANDARIN<br />&nbsp;INDONESIAN<br />&nbsp;PULL-UP<br />&nbsp;WORLD TOUR</div></Win></>; } },
  { from: 'months', game: true, draw: (t, u) => { const v = clamp((t - at('months', 'three')) / .6); return <><GameBg sky={['#5878a8', '#4868a0', '#385890', '#284880', '#203870']} />
    <Sprite src="s_tower_flag.png" x={290} y={330} s={4.6} w={110} t={t} />
    <Win x={60} y={760} w={960} h={330}><div style={{ fontSize: 36 }}>MANDARIN  Lv {Math.round(v * 99)}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 30 }}><span style={{ fontSize: 26, color: '#2878f8' }}>EXP</span><div style={{ flex: 1, height: 30, background: '#585858', border: '4px solid #282828' }}><div style={{ width: `${v * 100}%`, height: '100%', background: '#38a8f8' }} /></div></div>
      <div style={{ fontSize: 26, marginTop: 30, color: '#686868' }}>TIME PLAYED: 3 MONTHS*</div></Win>
    <Win x={30} y={1130} w={1020} h={330}><div style={{ fontSize: 34 }}>*according to fans.<br /><br />{v >= 1 && <span style={{ color: '#d82800' }}>SPEED grew to Lv 99!</span>}</div></Win></>; } },
  { from: 'award', draw: (t) => <Player t={t} at0={L('award')} c={CLIPS.award} /> },
  { from: 'obama', draw: (t) => <Player t={t} at0={L('obama')} c={CLIPS.obama} /> },
  { from: 'skinny', game: true, draw: (t, u) => { const pj = at('skinny', 'polyjuice') - L('skinny'); const ph = u < pj ? 0 : u < pj + 1.2 ? 1 : 2; const fl = ph === 1 && Math.floor((u - pj) * 8) % 2 === 1;
    return <><AbsoluteFill style={{ width: 1080, height: 1920, background: ph === 1 ? `radial-gradient(circle at 50% 40%, #fff ${20 + (u - pj) * 30}%, #a8c8f8 60%)` : '#a8c8f8' }} />
      <Img src={staticFile(`px/${fl || ph === 2 ? 's_flex.png' : 's_skinny.png'}`)} style={{ position: 'absolute', left: 540 - (fl || ph === 2 ? 110 : 90) * 4.2, top: 380, width: (fl || ph === 2 ? 110 : 90) * 8.4, ...PX, filter: ph === 1 ? 'brightness(0) invert(1)' : undefined }} />
      <Win x={30} y={1130} w={1020} h={330}><div style={{ fontSize: 38 }}>{ph === 0 ? <Type t={t} at0={L('skinny')} text="SKINNY SPEED (2022)" /> : ph === 1 ? <>What? SKINNY SPEED<br />is evolving!</> : <>Polyjuice?<br />Nope...</>}</div></Win></>; } },
  { from: 'pullup', draw: (t) => <><Player t={t} at0={L('pullup')} c={CLIPS.pullup} y={240} />
    <div style={{ position: 'absolute', left: 30, right: 30, top: 900, height: 520, borderRadius: 30, overflow: 'hidden', opacity: clamp((t - at('pullup', 'now')) / .15), transform: `translateY(${(1 - eout(clamp((t - at('pullup', 'now')) / .3))) * 500}px)` }}><Img src={staticFile('img/bumstead.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '60% 30%' }} />
      <div style={{ position: 'absolute', left: 20, bottom: 20, fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#111', background: Y, padding: '6px 18px', borderRadius: 10 }}>with Mr. Olympia</div></div></> },
  { from: 'count', game: true, draw: (t, u) => { const B: [string, string][] = [['JP', '#c8141e'], ['KR', '#1f3fa8'], ['CN', '#d82800'], ['TH', '#7a1b6b'], ['VN', '#c83010'], ['PH', '#1f3fa8'], ['ID', '#d82800'], ['MY', '#1d5aa8'], ['SG', '#c8141e'], ['KH', '#1f3fa8'], ['MN', '#c83010'], ['IN', '#e07a10'], ['AU', '#1d7a3a']];
    const n = Math.min(13, Math.floor(u / ((at('count', 'countries') + .2 - L('count')) / 13)) + 1);
    return <><AbsoluteFill style={{ width: 1080, height: 1920, background: '#203870' }} />
      <Win x={60} y={240} w={960} h={840}><div style={{ fontSize: 34, marginBottom: 26 }}>BADGES  {n}/13</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>{B.map(([c, col], i) => <div key={c} style={{ width: 170, height: 150, background: i < n ? col : '#d0d0c8', border: '6px solid #282828', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 44, transform: `scale(${i === n - 1 ? pop(clamp((u % .2) / .15)) : 1})`, clipPath: 'polygon(50% 0,100% 30%,85% 100%,15% 100%,0 30%)' }}>{i < n ? c : '?'}</div>)}</div></Win>
      <Win x={30} y={1130} w={1020} h={330}><div style={{ fontSize: 40 }}>13 countries.<br />{t > at('count', '40') && '40 days. '}{t > at('count', 'one') && <span style={{ color: '#d82800' }}>1 player.</span>}</div></Win></>; } },
  { from: 'board', draw: (t, u) => <Search t={t} u={u} ks={[at('board', 'clone'), at('board', 'time'), at('board', 'polyjuice')]} /> },
  { from: 'nap', draw: (t) => <Chat t={t} msgs={[['me', 'productive day today 😤', L('nap') + .5], ['me', 'did 2 things', at('nap', 'two')], ['me', 'need a nap', at('nap', 'need')], ['him', '😴', at('nap', 'nap') + .2]]} /> },
  { from: 'invent', draw: (t) => <Feed t={t} at0={L('invent')} /> },
  { from: 'wants', draw: (t) => <Player t={t} at0={L('wants')} c={CLIPS.wants} /> },
  { from: 'will', game: true, draw: (t, u) => <><AbsoluteFill style={{ width: 1080, height: 1920, background: 'repeating-conic-gradient(from 0deg at 50% 35%, #183870 0 10deg, #102040 10deg 20deg)', transform: `rotate(${u * 8}deg) scale(1.6)` }} />
    <Sprite src="s_greatwall.png" x={540 - 70 * 4.5} y={340} s={9} w={70} t={t} />
    <div style={{ position: 'absolute', top: 220, width: '100%', textAlign: 'center', fontFamily: 'Pixel', fontSize: 64, color: '#f8d800', WebkitTextStroke: '6px #282828', paintOrder: 'stroke fill' }}>LEVEL UP!</div>
    <Win x={80} y={1030} w={920} h={420}><div style={{ fontSize: 34, lineHeight: 1.9 }}>SPEED  Lv 19 ▶ 99<br />CLONES ....... 0<br />TIME-TURNER .. 0<br />MAGIC ........ {t > at('will', 'magic') ? <span style={{ color: '#d82800' }}>0</span> : '?'}<br />WILL ......... {t > at('will', 'will') ? <span style={{ color: '#48a048' }}>∞</span> : '?'}</div></Win></> },
  { from: 'cta', draw: (t, u) => <PollX t={t} u={u} /> },
];

export const Mix: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; S.forEach((s, j) => { if (t >= L(s.from) - .02) i = j; }); const sc = S[i]; const st = L(sc.from); const u = t - st;
  const prevGame = i > 0 && S[i - 1].game; const nextGame = i < S.length - 1 && S[i + 1].game;
  const nextAt = i < S.length - 1 ? L(S[i + 1].from) : 99;
  const swipe = !sc.game && !prevGame && i > 0 ? (1 - eout(clamp(u / .22))) * 1920 : 0; // смена «экранов» — свайп снизу
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920, background: '#0b0b12', overflow: 'hidden' }}>
      <AbsoluteFill style={{ width: 1080, height: 1920, transform: `translateY(${swipe}px)` }}>{sc.draw(t, u)}</AbsoluteFill>
      {(sc.game !== prevGame) && <PixelWipe t={t} at0={st} />}
      {(sc.game || nextGame) && sc.game !== nextGame && <PixelWipe t={t} at0={nextAt} />}
      <Subs t={t} y={1600} />
    </AbsoluteFill>
  );
};
export const Mix720: React.FC = () => <div style={{ position: 'relative', width: 1080, height: 1920, transform: 'scale(0.6666667)', transformOrigin: '0 0' }}><Mix /></div>;
