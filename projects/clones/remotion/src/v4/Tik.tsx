// CLONES v6 — простой вирусный тикток-монтаж: полноэкранные кадры/видео, быстрые склейки, наезды, тряска, крупные субтитры по центру.
// Фишки (каждая один раз): пост X, тройной экран-клоны, стоп-кадр со скретчем, «HOW?!»-зум, перемотка, глитч, игровой бой, серия-огонёк,
// перевод на лету, входящий звонок, «до/после», счётчик повторов, флеш-монтаж стран, викторина, список дел, сетка клонов, LEVEL UP, комментарий.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import '../fonts';
import TL from './timeline.json';
import { FPS, clamp, eout, pop } from './lib';
import { XPost } from './Styles';
import { Win } from './Styles2';

export const DUR6 = Math.round((TL.end + .4) * FPS);
const L = (id: string) => +TL.lines.find((x) => x.id === id)!.t;
const at = (id: string, w: string) => +TL.lines.find((x) => x.id === id)!.words.find((x) => String(x[0]).toLowerCase().startsWith(w))![1];
const has = (f: string) => getStaticFiles().some((x) => x.name === f);
const Y = '#ffd23f'; const PX: React.CSSProperties = { imageRendering: 'pixelated' };
const FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 };

// ── субтитры по центру ──
type TLT = { lines: { words: (string | number)[][] }[] };
const HL = /^(clones|hermione|first|every|same|how|time|turner|december|25th|real|mandarin|three|months|streamer|indonesian|obama|films|skinny|polyjuice|pull|olympia|13|40|one|which|nap|invent|more|magic|will|clone|built|different|comments)/i;
const build = (tl: TLT) => { const W = tl.lines.flatMap((l) => l.words.map((w, i) => ({ w: String(w[0]), s: +w[1], e: +w[2], first: i === 0 })));
  const G: number[][] = []; { let g: number[] = []; W.forEach((w, i) => { if (w.first && g.length) { G.push(g); g = []; } g.push(i); if (/[.,?!]$/.test(w.w) || g.length >= 2) { G.push(g); g = []; } }); if (g.length) G.push(g); } return { WORDS: W, GROUPS: G }; };
const { WORDS } = build(TL as TLT);
// субтитры по любой разметке времени (v7b — timeline7.json с паузами под клипы)
export const subsFor = (tl: TLT): React.FC<{ t: number; y: number }> => { const { WORDS, GROUPS } = build(tl); return ({ t, y }) => {
  const gi = GROUPS.findIndex((g, i) => t >= WORDS[g[0]].s - .04 && (i === GROUPS.length - 1 || t < WORDS[GROUPS[i + 1][0]].s - .04));
  if (gi < 0) return null; const g = GROUPS[gi]; if (t > WORDS[g[g.length - 1]].e + .45) return null;
  return <div style={{ position: 'absolute', left: 40, right: 40, top: y, transform: 'translateY(-50%)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
    {g.map((i) => { const w = WORDS[i]; const k = clamp((t - w.s) / .08); const hl = HL.test(w.w);
      return <span key={i} style={{ display: 'inline-block', margin: '0 16px', fontFamily: 'Mont', fontWeight: 900, fontSize: hl ? 112 : 100, color: hl ? Y : '#fff', opacity: k > 0 ? 1 : 0, transform: `scale(${.6 + .4 * pop(k)}) rotate(${hl ? -2 : 0}deg)`, WebkitTextStroke: '13px #000', paintOrder: 'stroke fill', textShadow: '0 8px 20px rgba(0,0,0,.5)', textTransform: 'uppercase', letterSpacing: -1 }}>{w.w.replace(/,$/, '')}</span>; })}
  </div>; }; };
export const Subs = subsFor(TL as TLT);

// ── полноэкранный кадр: видео, если прислано, иначе фото с наездом ──
export const Media: React.FC<{ u: number; src: string; vid?: string; pos?: string; z?: [number, number]; d?: number; start?: number; style?: React.CSSProperties }> = ({ u, src, vid, pos = '50% 35%', z = [1.05, 1.2], d = 3, start = 0, style }) => {
  const k = z[0] + (z[1] - z[0]) * clamp(u / d);
  if (vid && has(`vid/${vid}`)) return <OffthreadVideo src={staticFile(`vid/${vid}`)} startFrom={Math.round(start * FPS)} volume={0} style={{ ...FULL, objectFit: 'cover', objectPosition: pos, transform: `scale(${k})`, ...style }} />;
  return <Img src={staticFile(src)} style={{ ...FULL, objectFit: 'cover', objectPosition: pos, transform: `scale(${k})`, ...style }} />;
};
export const Emoji: React.FC<{ t: number; at0: number; e: string; x: number; y: number; s?: number; r?: number }> = ({ t, at0, e, x, y, s = 200, r = 0 }) => { const u = t - at0; if (u < 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: s, transform: `translate(-50%,-50%) scale(${pop(clamp(u / .3))}) rotate(${r + Math.sin(u * 8) * 6}deg)` }}>{e}</div>; };
export const Slam: React.FC<{ t: number; at0: number; text: string; y: number; c?: string; s?: number; r?: number; bg?: string }> = ({ t, at0, text, y, c = '#fff', s = 150, r = -4, bg }) => { const u = t - at0; if (u < 0) return null; const k = clamp(u / .12);
  return <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', transform: `rotate(${r}deg) scale(${1.6 - .6 * eout(k)})`, opacity: k }}><span style={{ fontFamily: 'Anton', fontSize: s, color: c, background: bg, padding: bg ? '0 30px' : 0, WebkitTextStroke: bg ? undefined : '10px #000', paintOrder: 'stroke fill', lineHeight: 1.1 }}>{text}</span></div>; };
export const Dim: React.FC<{ a?: number }> = ({ a = .35 }) => <div style={{ ...FULL, background: `linear-gradient(rgba(0,0,0,${a * .6}), rgba(0,0,0,${a}) 55%, rgba(0,0,0,${a * 1.4}))` }} />;

type Sc = { from: number; draw: (t: number, u: number) => React.ReactNode; flash?: boolean };
const T = { relax: at('hook', 'relax'), herm: at('hook', 'hermione'), how: at('ron', 'how'), nope: at('turner', 'nope'), tt: at('turner', 'time'), mand: at('china', 'mandarin'), pj: at('skinny', 'polyjuice'), now: at('pullup', 'now'), one: at('count', 'one'), which: at('board', 'which'), just: at('will', 'just') };
const S: Sc[] = [
  // 1 · пост в X поверх размытого стрима
  { from: 0, draw: (t, u) => <><Media u={u} src="img/tower_flag.jpg" style={{ filter: 'blur(18px) brightness(.55)' }} /><div style={{ transform: `translateY(${(1 - eout(clamp(u / .3))) * 900}px) scale(.8)`, transformOrigin: '50% 0' }}><XPost /></div></> },
  // 2 · стоп-кадр + скретч, тройной экран-клоны
  { from: T.relax - .05, draw: (t, u) => <>{[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 0, top: i * 640, width: 1080, height: 640, overflow: 'hidden', transform: `translateX(${(1 - eout(clamp((u - i * .08) / .2))) * (i % 2 ? 1 : -1) * 1080}px)`, borderBottom: '8px solid #000' }}>
    <Img src={staticFile('img/tower_flag.jpg')} style={{ width: 1080, height: 640, objectFit: 'cover', objectPosition: '50% 25%', filter: i === 1 ? 'none' : `hue-rotate(${i * 60}deg) saturate(1.3)` }} /></div>)}
    <Slam t={t} at0={T.relax} text="CLONES?" y={540} c={Y} s={190} /></> },
  { from: T.herm - .05, flash: true, draw: (t, u) => <><Media u={u} src="img/herm_close.jpg" pos="50% 30%" z={[1.25, 1.45]} d={1.2} /><Dim a={.2} /><Emoji t={t} at0={2.94} e="🤓☝️" x={760} y={520} s={170} /></> },
  // 3 · Хогвартс: три урока в 9:00
  { from: L('year3'), flash: true, draw: (t, u) => <><Media u={u} src="img/three_herm.jpg" vid="clones-04-hogwarts.mp4" pos="50% 30%" z={[1.1, 1.25]} d={3.4} /><Dim a={.25} />
    {['DIVINATION', 'MUGGLE STUDIES', 'ARITHMANCY'].map((c, i) => { const k = at('year3', 'every') + i * .25; if (t < k) return null; return <div key={c} style={{ position: 'absolute', left: 60, right: 60, top: 300 + i * 150, transform: `scale(${pop(clamp((t - k) / .3))}) rotate(${[-2, 1.5, -1][i]}deg)`, background: '#fff', borderRadius: 22, padding: '18px 28px', fontFamily: 'Mont', fontWeight: 900, fontSize: 52, color: '#111', display: 'flex', justifyContent: 'space-between', boxShadow: '0 10px 0 rgba(0,0,0,.35)' }}><span>⏰ 9:00</span><span>{c}</span></div>; })}</> },
  // 4 · Рон: зум в лицо + «HOW?!»
  { from: L('ron'), flash: true, draw: (t, u) => { const zz = t > T.how ? 1 + .45 * eout(clamp((t - T.how) / .12)) : 1; return <><Media u={u} src="img/herm_class.jpg" pos="12% 30%" z={[1.15 * zz, 1.25 * zz]} d={1.8} />
    {t > T.how && <div style={{ ...FULL, background: 'radial-gradient(circle, transparent 40%, rgba(200,0,0,.45))' }} />}<Slam t={t} at0={T.how} text="HOW?!" y={360} c="#fff" s={230} r={-6} /></>; } },
  // 5 · Маховик: «NOPE» + перемотка
  { from: L('turner'), flash: true, draw: (t, u) => { const rw = t > T.tt - .25 && t < T.tt + .6; return <><Media u={u} src="img/herm_ward.jpg" vid="clones-01-timeturner.mp4" pos="62% 40%" z={[1.1, 1.3]} d={3.2} style={rw ? { filter: 'contrast(1.3) saturate(.6)' } : undefined} />
    {t > T.nope && t < T.nope + .8 && <><div style={{ ...FULL, background: 'rgba(200,0,0,.35)' }} /><Slam t={t} at0={T.nope} text="❌" y={420} s={360} r={0} /></>}
    {rw && <><div style={{ ...FULL, background: 'repeating-linear-gradient(transparent 0 30px, rgba(255,255,255,.18) 30px 34px)', transform: `translateY(${(t * 900) % 34}px)` }} /><div style={{ position: 'absolute', left: 60, top: 240, fontFamily: 'JBM', fontWeight: 800, fontSize: 70, color: '#fff', textShadow: '3px 0 #f0f,-3px 0 #0ff' }}>◀◀ REWIND</div></>}</>; } },
  // 6 · сериал HBO: календарь
  { from: L('series'), flash: true, draw: (t, u) => { const k = at('series', 'december'); return <><Media u={u} src="img/hbo_trio.jpg" vid="clones-05-hbo.mp4" pos="50% 30%" z={[1.1, 1.2]} d={2.3} /><Dim a={.3} />
    {t > k && <div style={{ position: 'absolute', left: 340, top: 300, width: 400, borderRadius: 30, overflow: 'hidden', background: '#fff', transform: `scale(${pop(clamp((t - k) / .35))}) rotate(-5deg)`, boxShadow: '0 20px 40px rgba(0,0,0,.5)', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900 }}><div style={{ background: '#e8202a', color: '#fff', fontSize: 56, padding: 10 }}>DEC</div><div style={{ fontSize: 210, lineHeight: 1.05, color: '#111' }}>25</div></div>}</>; } },
  // 7 · глитч в «реальную жизнь»
  { from: L('real'), draw: (t, u) => <><Media u={u} src="img/shaolin.jpg" pos="50% 30%" z={[1.25, 1.35]} d={1.4} />{u < .3 && <div style={{ ...FULL, background: 'repeating-linear-gradient(transparent 0 40px, rgba(255,0,90,.5) 40px 70px, rgba(0,255,255,.4) 70px 90px)', transform: `translateX(${Math.sin(u * 90) * 40}px)` }} />}<Emoji t={t} at0={L('real') + .3} e="🤫" x={820} y={480} s={180} /></> },
  // 8 · Шанхай (видео) → игровая вставка
  { from: L('china'), flash: true, draw: (t, u) => <><Media u={u} src="img/tower_flag.jpg" vid="clones-02-mandarin.mp4" pos="50% 25%" z={[1.1, 1.25]} d={3.6} /><Dim a={.2} />
    {t < T.mand - .4 && <div style={{ position: 'absolute', left: 60, top: 260, fontFamily: 'Mont', fontWeight: 900, fontSize: 44, color: '#fff', background: 'rgba(0,0,0,.55)', padding: '10px 22px', borderRadius: 14 }}>📍 Shanghai · 632 m</div>}
    {t > T.mand - .4 && <>{/* фишка: игровой бой */}<div style={{ ...FULL, background: 'linear-gradient(#f0a040 0 120px,#e07838 120px 240px,#b05068 240px 360px,#604878 360px 480px,#303060 480px 1100px,#283848 1100px)', clipPath: `inset(0 0 ${(1 - clamp((t - T.mand + .4) / .15)) * 100}% 0)` }}>
      <Img src={staticFile('px/s_tower_flag.png')} style={{ position: 'absolute', left: 60, top: 560, width: 110 * 5.4, ...PX }} />
      <div style={{ position: 'absolute', left: 600, top: 380, fontFamily: 'ZH', fontSize: 120, color: '#fff', WebkitTextStroke: '8px #282828', paintOrder: 'stroke fill' }}>大家好!</div>
      <Win x={30} y={1350} w={1020} h={300}><div style={{ fontSize: 40 }}>SPEED used MANDARIN!<br /><span style={{ color: '#d82800' }}>It's super effective!</span></div></Win></div></>}</> },
  // 9 · «3 месяца»: серия-огонёк
  { from: L('months'), flash: true, draw: (t, u) => { const k = at('months', 'three'); const n = Math.round(clamp((t - k) / .5) * 90); return <><Media u={u} src="img/hangzhou.jpg" pos="45% 30%" z={[1.1, 1.2]} d={1.9} /><Dim a={.35} />
    {t > k - .2 && <div style={{ position: 'absolute', left: 140, right: 140, top: 300, background: '#fff', borderRadius: 40, padding: '30px 20px', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, transform: `scale(${pop(clamp((t - k + .2) / .3))})`, boxShadow: '0 16px 0 rgba(0,0,0,.3)' }}><div style={{ fontSize: 150 }}>🔥</div><div style={{ fontSize: 120, color: '#ff8a00', lineHeight: 1 }}>{n}</div><div style={{ fontSize: 44, color: '#777' }}>day streak · 中文</div></div>}
    <div style={{ position: 'absolute', left: 60, top: 1700, fontFamily: 'Mont', fontWeight: 700, fontSize: 34, color: '#ddd' }}>*according to fans</div></>; } },
  // 10 · награда: перевод на лету
  { from: L('award'), flash: true, draw: (t, u) => { const k = at('award', 'indonesian') - .1; return <><Media u={u} src="img/award.jpg" vid="clones-03-indonesian.mp4" pos="38% 30%" z={[1.1, 1.25]} d={3} /><Dim a={.25} />
    <div style={{ position: 'absolute', left: 60, top: 250, fontFamily: 'Mont', fontWeight: 900, fontSize: 46, color: '#111', background: Y, padding: '10px 24px', borderRadius: 12 }}>🏆 STREAMER OF THE YEAR</div>
    {t > k && <div style={{ position: 'absolute', left: 60, right: 60, top: 1560, background: 'rgba(0,0,0,.75)', borderRadius: 20, padding: '16px 26px', fontFamily: 'Mont', fontWeight: 700, fontSize: 40, color: '#fff', transform: `translateY(${(1 - eout(clamp((t - k) / .25))) * 200}px)` }}>🇮🇩 “Terima kasih semuanya!”<div style={{ fontSize: 30, color: '#aaa' }}>translate: “thank you, everyone!”</div></div>}</>; } },
  // 11 · Обама: входящий звонок → разговор
  { from: L('obama'), flash: true, draw: (t, u) => u < 1 ? <AbsoluteFill style={{ width: 1080, height: 1920, background: 'linear-gradient(#2c3e50,#000)', fontFamily: 'Mont', color: '#fff', textAlign: 'center' }}>
      <Img src={staticFile('img/obama.jpg')} style={{ position: 'absolute', left: 390, top: 420, width: 300, height: 300, borderRadius: 150, objectFit: 'cover', objectPosition: '85% 30%' }} />
      <div style={{ position: 'absolute', top: 260, width: '100%', fontSize: 40, color: '#bbb' }}>incoming video call…</div><div style={{ position: 'absolute', top: 760, width: '100%', fontSize: 76, fontWeight: 800 }}>Barack Obama</div>
      <div style={{ position: 'absolute', top: 1600, left: 160, width: 170, height: 170, borderRadius: 85, background: '#ff3b30' }} /><div style={{ position: 'absolute', top: 1600, right: 160, width: 170, height: 170, borderRadius: 85, background: '#34c759', transform: `scale(${1 + .1 * Math.abs(Math.sin(u * 10))})` }} /></AbsoluteFill>
    : <><Media u={u} src="img/obama.jpg" vid="clones-06-obama.mp4" pos="50% 35%" z={[1.05, 1.15]} d={3} /><Emoji t={t} at0={at('obama', 'films')} e="🎬🇮🇩" x={540} y={420} s={150} /></> },
  // 12 · до/после
  { from: L('skinny'), flash: true, draw: (t, u) => { const w = 1080 * (1 - eout(clamp((t - T.pj + .3) / .7))); return <><Media u={u} src="img/flex.jpg" pos="50% 30%" z={[1.1, 1.15]} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: 1920, overflow: 'hidden' }}><Img src={staticFile('img/skinny.jpg')} style={{ width: 1080, height: 1920, objectFit: 'cover', objectPosition: '40% 30%' }} /></div>
    <div style={{ position: 'absolute', left: w - 6, top: 0, width: 12, height: 1920, background: '#fff' }} />
    <div style={{ position: 'absolute', left: 50, top: 260, fontFamily: 'Anton', fontSize: 80, color: '#fff', background: '#e8202a', padding: '0 20px' }}>2022</div>
    {w < 900 && <div style={{ position: 'absolute', right: 50, top: 260, fontFamily: 'Anton', fontSize: 80, color: '#111', background: Y, padding: '0 20px' }}>NOW</div>}<Emoji t={t} at0={T.pj} e="🧪" x={820} y={560} s={200} /></>; } },
  // 13 · турник: счётчик повторов → Мистер Олимпия
  { from: L('pullup'), flash: true, draw: (t, u) => t < T.now ? <><Media u={u} src="img/pullup.jpg" vid="clones-07-pullup.mp4" pos="62% 30%" z={[1.15, 1.3]} d={1.7} />
    <div style={{ position: 'absolute', right: 60, top: 260, fontFamily: 'JBM', fontWeight: 800, fontSize: 80, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '6px 24px', borderRadius: 14 }}>REPS {Math.floor(clamp((u - .3) / 1.3) * 100)}</div></>
    : <><Media u={t - T.now} src="img/bumstead.jpg" pos="62% 30%" z={[1.1, 1.2]} d={1.5} /><Emoji t={t} at0={at('pullup', 'mr')} e="🏆" x={850} y={460} s={170} /></> },
  // 14 · флеш-монтаж стран со счётчиком
  { from: L('count'), draw: (t, u) => { const P = ['japan', 'korea', 'tower_flag', 'philippines', 'thailand', 'indo_flag', 'bali', 'hangzhou_crowd', 'kungfu_fire', 'greatwall', 'shaolin', 'hangzhou', 'flex']; const per = (T.one - L('count')) / 13; const i = Math.min(12, Math.floor(u / per));
    return <><Media u={u % per} src={t >= T.one ? 'img/tower_harness.jpg' : `img/${P[i]}.jpg`} pos="50% 30%" z={[1.3, 1.4]} d={per} />{t < T.one && <div style={{ position: 'absolute', top: 280, width: '100%', textAlign: 'center', fontFamily: 'Anton', fontSize: 260, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill' }}>{i + 1}<span style={{ fontSize: 90 }}>/13</span></div>}
      {t >= T.one && <Slam t={t} at0={T.one} text="ONE GUY." y={360} c={Y} s={200} />}</>; } },
  // 15 · викторина
  { from: L('board'), flash: true, draw: (t, u) => <><Media u={u} src="img/kungfu_crowd.jpg" pos="50% 40%" z={[1.2, 1.3]} style={{ filter: 'blur(10px) brightness(.5)' }} />
    {[['A', 'CLONE 🧪', 'clone'], ['B', 'TIME-TURNER ⏳', 'time'], ['C', 'POLYJUICE 🧪', 'polyjuice']].map(([l, s, w], i) => { const k = at('board', w) - .05; if (t < k) return null; return <div key={l} style={{ position: 'absolute', left: 70, right: 70, top: 330 + i * 190, height: 150, borderRadius: 75, background: t > T.which ? (i === Math.floor(t * 8) % 3 ? Y : '#1f2a5a') : '#1f2a5a', border: '6px solid #fff', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 30, fontFamily: 'Mont', fontWeight: 900, fontSize: 60, color: t > T.which && i === Math.floor(t * 8) % 3 ? '#111' : '#fff', transform: `scale(${pop(clamp((t - k) / .3))})` }}><span style={{ color: Y }}>{l}:</span>{s}</div>; })}</> },
  // 16 · список дел «мы»
  { from: L('nap'), flash: true, draw: (t, u) => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#fdfbf3' }}>
    <div style={{ position: 'absolute', left: 90, top: 250, fontFamily: 'Hand', fontSize: 100, color: '#111' }}>my to-do today:</div>
    {['wake up', 'coffee', 'learn Chinese', 'world tour', 'get abs'].map((s, i) => { const done = i < 2 && t > at('nap', 'two') + i * .15; const cross = i >= 2 && t > at('nap', 'need') + (i - 2) * .12;
      return <div key={s} style={{ position: 'absolute', left: 110, top: 430 + i * 150, fontFamily: 'Hand', fontSize: 84, color: i < 2 ? '#111' : '#777' }}>{done ? '✅' : '⬜'} {s}{cross && <div style={{ position: 'absolute', left: 90, right: -20, top: 60, height: 10, background: '#e8202a' }} />}</div>; })}
    <Emoji t={t} at0={at('nap', 'nap')} e="😴" x={800} y={1300} s={260} /></AbsoluteFill> },
  // 17 · сетка клонов
  { from: L('invent'), flash: true, draw: (t, u) => { const n = u < .3 ? 1 : u < .6 ? 2 : u < .9 ? 3 : 4; return <>{Array.from({ length: n * n }, (_, i) => <div key={`${n}${i}`} style={{ position: 'absolute', left: (i % n) * 1080 / n, top: Math.floor(i / n) * 1920 / n, width: 1080 / n, height: 1920 / n, overflow: 'hidden', border: '3px solid #000' }}><Img src={staticFile('img/tower_harness.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', filter: `hue-rotate(${i * 25}deg)` }} /></div>)}</>; } },
  // 18 · «хочет сильнее»: медленный наезд, золото
  { from: L('wants'), flash: true, draw: (t, u) => <><Media u={u} src="img/greatwall.jpg" vid="clones-08-hype.mp4" pos="50% 30%" z={[1.2, 1.45]} d={1.4} style={{ filter: 'sepia(.35) saturate(1.3)' }} /><div style={{ ...FULL, background: 'radial-gradient(circle at 50% 35%, rgba(255,200,80,.35), transparent 60%)' }} /></> },
  // 19 · LEVEL UP (игровая вставка)
  { from: L('will'), draw: (t, u) => <><AbsoluteFill style={{ width: 1080, height: 1920, background: 'repeating-conic-gradient(from 0deg at 50% 35%, #183870 0 10deg, #102040 10deg 20deg)', transform: `rotate(${u * 10}deg) scale(1.6)` }} />
    <Img src={staticFile('px/s_greatwall.png')} style={{ position: 'absolute', left: 540 - 70 * 4.5, top: 360, width: 70 * 9, ...PX }} />
    <div style={{ position: 'absolute', top: 240, width: '100%', textAlign: 'center', fontFamily: 'Pixel', fontSize: 70, color: '#f8d800', WebkitTextStroke: '6px #282828', paintOrder: 'stroke fill' }}>LEVEL UP!</div>
    <Win x={80} y={1360} w={920} h={330}><div style={{ fontSize: 36, lineHeight: 1.9 }}>MAGIC ........ {t > at('will', 'magic') ? <span style={{ color: '#d82800' }}>0</span> : '?'}<br />WILL ......... {t > T.just + .1 ? <span style={{ color: '#48a048' }}>MAX</span> : '?'}</div></Win></> },
  // 20 · комментарий
  { from: L('cta'), flash: true, draw: (t, u) => <><Media u={u} src="img/flex.jpg" pos="50% 30%" z={[1.1, 1.2]} style={{ filter: 'blur(6px) brightness(.45)' }} />
    <div style={{ position: 'absolute', left: 50, right: 50, top: 420, background: '#fff', borderRadius: 34, padding: '34px 36px', fontFamily: 'Mont', transform: `translateY(${(1 - eout(clamp(u / .3))) * 900}px)` }}>
      <div style={{ fontSize: 34, color: '#888', fontWeight: 700 }}>Reply to comments</div>
      <div style={{ fontSize: 66, fontWeight: 900, color: '#111', marginTop: 14 }}>Clone 🧪 or built different 💪?</div>
      <div style={{ marginTop: 30, background: '#f1f1f2', borderRadius: 40, padding: '22px 30px', fontSize: 44, color: '#333' }}>{'built different. no cap'.slice(0, Math.max(0, Math.floor((t - at('cta', 'tell')) * 18)))}<span style={{ opacity: Math.sin(t * 12) > 0 ? 1 : 0 }}>|</span></div></div>
    <Emoji t={t} at0={at('cta', 'comments')} e="💬" x={860} y={360} s={170} /></> },
];

export const Tik: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; S.forEach((s, j) => { if (t >= s.from - .02) i = j; }); const sc = S[i]; const u = t - sc.from;
  const hit = WORDS.reduce((a, w) => a + (HL.test(w.w) && t >= w.s ? Math.exp(-(t - w.s) * 12) : 0), 0);
  const fl = sc.flash ? clamp(1 - u / .08) : 0;
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', overflow: 'hidden' }}>
      <AbsoluteFill style={{ width: 1080, height: 1920, transform: `translate(${Math.sin(t * 81) * 14 * hit}px,${Math.cos(t * 67) * 14 * hit}px) scale(${1 + hit * .04})` }}>{sc.draw(t, u)}</AbsoluteFill>
      {fl > 0 && <div style={{ ...FULL, background: '#fff', opacity: fl * .8 }} />}
      <Subs t={t} y={1180} />
    </AbsoluteFill>
  );
};
export const Tik720: React.FC = () => <div style={{ position: 'relative', width: 1080, height: 1920, transform: 'scale(0.6666667)', transformOrigin: '0 0' }}><Tik /></div>;
