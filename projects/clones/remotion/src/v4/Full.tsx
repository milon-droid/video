// CLONES v4 — «анимированный комикс» по timeline.json (голос Liam). Сцены по репликам, субтитры шрифтом комикса.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import '../fonts';
import TL from './timeline.json';
import AR from '../../public/comic/ars.json';
import BT from '../../public/comic/bo_tower.json';
import BH from '../../public/comic/bo_herm.json';
import { FPS, clamp, eout, pop } from './lib';
import { Breakout, Bubble, Caption, INK, Page, Pan, Panel, Sfx, Speedlines } from './Comic';
import { TimeTurner, Clock } from '../Magic';

export const DUR4 = Math.round((TL.end + .4) * FPS);
const L = (id: string) => +TL.lines.find((x) => x.id === id)!.t;
const at = (id: string, word: string) => { const l = TL.lines.find((x) => x.id === id)!; const w = l.words.find((x) => String(x[0]).toLowerCase().startsWith(word.toLowerCase()))!; return +w[1]; };
const ar = (src: string) => (AR as Record<string, number>)[src] ?? 1.78;

// ── субтитры: группы до 3 слов, шрифт комикса, ключевые слова жёлтым ──
const WORDS = TL.lines.flatMap((l) => l.words.map((w, i) => ({ w: String(w[0]), s: +w[1], e: +w[2], first: i === 0 })));
const HL = /^(clones|hermione|first|every|same|how|time|turner|december|25th|real|mandarin|three|months|streamer|indonesian|obama|films|skinny|polyjuice|pull|olympia|13|40|one|which|nap|invent|more|magic|will|clone|built|different|comments)/i;
const GROUPS: number[][] = []; { let g: number[] = []; WORDS.forEach((w, i) => { if (w.first && g.length) { GROUPS.push(g); g = []; } g.push(i); if (/[.,?!]$/.test(w.w) || g.length >= 3) { GROUPS.push(g); g = []; } }); if (g.length) GROUPS.push(g); }
const Subs: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const gi = GROUPS.findIndex((g, i) => t >= WORDS[g[0]].s - .04 && (i === GROUPS.length - 1 || t < WORDS[GROUPS[i + 1][0]].s - .04));
  if (gi < 0) return null; const g = GROUPS[gi]; if (t > WORDS[g[g.length - 1]].e + .5) return null;
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: y, transform: 'translateY(-50%)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
      {g.map((i) => { const w = WORDS[i]; const k = clamp((t - w.s) / .1); const act = t >= w.s && t < w.e + .05; const hl = HL.test(w.w);
        return <span key={i} style={{ display: 'inline-block', margin: '0 24px', fontFamily: 'Comic', fontSize: 104, letterSpacing: 2, color: hl ? '#ffe14d' : '#fff', opacity: k > 0 ? 1 : 0,
          transform: `scale(${(act ? 1.1 : 1) * (.7 + .3 * pop(k))}) rotate(${act && hl ? -3 : 0}deg)`, WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', textShadow: `6px 7px 0 ${INK}` }}>{w.w.replace(/[,]$/, '').toUpperCase()}</span>; })}
    </div>
  );
};

// ── список дел «мы» (рисованная панель) ──
const TodoPanel: React.FC<{ t: number; at0: number }> = ({ t, at0 }) => {
  const u = t - at0; const k = eout(clamp(u / .3)); const items = ['WAKE UP', 'COFFEE', 'GYM', 'LEARN CHINESE', 'WORLD TOUR'];
  return (
    <div style={{ position: 'absolute', left: 110, top: 330, width: 860, height: 900, background: '#fffdf4', border: `10px solid ${INK}`, boxShadow: '14px 16px 0 rgba(0,0,0,.35)', transform: `translateY(${(1 - k) * 1400}px) rotate(-2deg)`, padding: '40px 60px',
      backgroundImage: 'repeating-linear-gradient(transparent 0 118px, #9fc3e8 118px 122px)' }}>
      <div style={{ fontFamily: 'Comic', fontSize: 96, color: '#d8262c' }}>MY TO-DO:</div>
      {items.map((s, i) => { const done = i < 2 && u > .55 + i * .2; const vis = u > .2 + i * .08;
        return <div key={i} style={{ fontFamily: 'Comic', fontSize: 78, color: INK, opacity: vis ? (i < 2 ? 1 : .55) : 0, position: 'relative', height: 120, lineHeight: '120px' }}>
          <span style={{ display: 'inline-block', width: 80, color: '#1b9b3a' }}>{done ? '✓' : '☐'}</span>{s}
          {i >= 2 && u > 1.7 && <div style={{ position: 'absolute', left: 80, top: 60, height: 10, width: clamp((u - 1.7 - (i - 2) * .1) / .2) * (s.length * 40), background: '#d8262c' }} />}</div>; })}
    </div>
  );
};

type Sc = { from: string; bg: [string, string, string]; draw: (t: number) => React.ReactNode };
const S: Sc[] = [
  { from: 'hook', bg: ['#3b78e0', '#1f3f99', 'rgba(255,225,77,.22)'], draw: (t) => { const h = at('hook', 'hermione');
    const P: Pan[] = [
      { src: 'tower_flag.jpg', x: 40, y: 300, w: 330, h: 560, at: 0, from: 't', fx: .5, fy: .15, poly: [0, 0, 1, .03, .96, 1, 0, .97] },
      { src: 'flex.jpg', x: 375, y: 270, w: 330, h: 600, at: .26, from: 't', fx: .38, fy: .3, poly: [.04, .02, 1, 0, 1, .98, 0, 1] },
      { src: 'award.jpg', x: 710, y: 300, w: 330, h: 560, at: .48, from: 't', fx: .42, fy: .2, poly: [0, .03, 1, 0, 1, 1, .04, .97] },
      { src: 'herm_close.jpg', x: 120, y: 900, w: 840, h: 480, at: h, from: 'b', fx: .5, fy: .35, tilt: -1.5, zoom: [1.05, 1.2], dur: 1.2 }];
    return <>{P.map((p, i) => <Panel key={i} t={t} p={p} ar={ar(p.src)} />)}
      <Sfx t={t} at={.48} x={540} y={170} text="CLONES?!" size={150} rot={-4} dur={9} />
      {t > 1.44 && t < h && <Bubble t={t} at={1.44} x={540} y={1100} text="relax..." tail={[0, -170]} size={70} />}
      <Sfx t={t} at={2.94} x={790} y={930} text="FIRST." c="#ff4a4a" size={130} rot={8} dur={9} /></>; } },
  { from: 'year3', bg: ['#d0803e', '#7a3c18', 'rgba(255,240,180,.22)'], draw: (t) => { const a = L('year3'); const e = at('year3', 'every');
    const top: Pan = { src: 'hog_castle2.jpg', x: 40, y: 230, w: 1000, h: 420, at: a, from: 'l', fy: .4, zoom: [1.05, 1.2] };
    const cls = ['DIVINATION', 'MUGGLE STUDIES', 'ARITHMANCY'];
    return <><Panel t={t} p={top} ar={ar(top.src)} /><Caption t={t} at={a + .3} x={70} y={200} text="Hogwarts · year 3" size={50} />
      {[0, 1, 2].map((i) => { const p: Pan = { src: 'three_herm.jpg', x: 40 + i * 340, y: 700, w: 320, h: 640, at: e + i * .15, from: 'b', fx: [.02, .5, .98][i], fy: .3, zoom: [1.25, 1.35], poly: [i ? .03 : 0, 0, 1, i === 2 ? 0 : .02, 1, 1, 0, .98] };
        return <React.Fragment key={i}><Panel t={t} p={p} ar={ar(p.src)} /><Caption t={t} at={at('year3', 'same') + i * .08} x={52 + i * 340} y={1290} text={`9:00 ${cls[i]}`} size={30} w={300} rot={[-3, 2, -2][i]} /></React.Fragment>; })}</>; } },
  { from: 'ron', bg: ['#ffcf3f', '#ff8a2a', 'rgba(160,20,20,.25)'], draw: (t) => { const a = L('ron');
    const p: Pan = { src: 'herm_class.jpg', x: 40, y: 330, w: 1000, h: 980, at: a, from: 'pop', fx: 0, fy: .3, zoom: [1.3, 1.55], dur: 1.8 };
    return <><Speedlines t={t} cy={800} c="#c81e1e" o={.5} /><Panel t={t} p={p} ar={ar(p.src)} />
      <Bubble t={t} at={at('ron', 'how') - .05} x={700} y={420} text="HOW?!" size={130} tail={[-150, 150]} shout /></>; } },
  { from: 'turner', bg: ['#2fa0e0', '#155a99', 'rgba(255,255,255,.18)'], draw: (t) => { const a = L('turner'); const n = at('turner', 'nope'); const tt = at('turner', 'time');
    const p: Pan = { src: 'herm_ward.jpg', x: 40, y: 260, w: 1000, h: 1100, at: a, fx: .62, fy: .5, zoom: [1.05, 1.25], vid: 'clones-01-timeturner.mp4', poly: [0, 0, 1, .02, .98, 1, .02, .98] };
    const k = clamp((t - tt + .3) / .4);
    return <><Panel t={t} p={p} ar={ar(p.src)} />
      <Sfx t={t} at={a + .05} x={540} y={170} text="A CLONE?" c="#fff" size={110} rot={-3} dur={n - a - .05} />
      <Sfx t={t} at={n} x={540} y={700} text="NOPE." c="#ff4a4a" size={220} rot={-8} dur={.9} />
      {k > 0 && <AbsoluteFill style={{ background: `rgba(6,10,26,${.55 * k})` }}><Clock x={540} y={800} r={330 * k} t={-t * 6} opacity={.5 * k} /><TimeTurner x={540} y={820} s={1.1 * pop(k)} spin={t * 5} sand={(t * .5) % 1} /></AbsoluteFill>}
      <Sfx t={t} at={tt} x={540} y={170} text="TICK... TOCK..." c="#ffe14d" size={110} rot={-3} dur={9} /></>; } },
  { from: 'series', bg: ['#9a4fe0', '#4a1a8a', 'rgba(255,225,77,.2)'], draw: (t) => { const a = L('series');
    const p: Pan = { src: 'hbo_trio.jpg', x: 40, y: 480, w: 1000, h: 640, at: a, from: 'pop', fy: .3, zoom: [1.1, 1.2] };
    return <><Panel t={t} p={p} ar={ar(p.src)} />
      <Caption t={t} at={a + .3} x={70} y={400} text="New HBO series" size={54} />
      <Sfx t={t} at={at('series', 'december')} x={560} y={1220} text="DEC 25, 2026" c="#ffe14d" size={130} rot={-5} dur={9} /></>; } },
  { from: 'real', bg: ['#ffe14d', '#ffc21a', 'rgba(200,60,0,.25)'], draw: (t) => { const a = L('real');
    const p: Pan = { src: 'shaolin.jpg', x: 80, y: 560, w: 920, h: 760, at: a + .2, from: 'pop', fx: .5, fy: .2, zoom: [1.3, 1.4], tilt: 2 };
    return <><Sfx t={t} at={a} x={540} y={330} text="MEANWHILE..." c="#fff" size={150} rot={-4} dur={9} /><Sfx t={t} at={at('real', 'real')} x={540} y={470} text="IN REAL LIFE" c="#ff4a4a" size={110} rot={3} dur={9} /><Panel t={t} p={p} ar={ar(p.src)} /></>; } },
  { from: 'china', bg: ['#ffcf3f', '#ff6a2a', 'rgba(160,20,20,.25)'], draw: (t) => { const a = L('china');
    const p: Pan = { src: 'tower_flag.jpg', x: 30, y: 520, w: 1020, h: 820, at: a, from: 'pop', zoom: [1.08, 1.2], tilt: 1.5, bo: { src: 'bo_tower.png', fr: BT }, poly: [0, .04, 1, 0, 1, 1, 0, .96], vid: 'clones-02-mandarin.mp4', dur: 3.6 };
    return <><Speedlines t={t} cy={900} c="#c81e1e" o={.45} /><Panel t={t} p={p} ar={ar(p.src)} />{!p.vid || true ? <Breakout t={t} p={p} ar={ar(p.src)} /> : null}
      <Caption t={t} at={at('china', 'china')} x={60} y={230} text="China tour · day 1" size={52} />
      <Caption t={t} at={at('china', 'shanghai')} x={420} y={330} text="Shanghai · 632 m" size={44} rot={2} />
      <Bubble t={t} at={at('china', 'mandarin') - .3} x={800} y={600} text="大家好!" font="ZH" size={100} tail={[-90, 150]} shout /></>; } },
  { from: 'months', bg: ['#35c070', '#137040', 'rgba(255,255,255,.18)'], draw: (t) => { const a = L('months'); const th = at('months', 'three');
    const src = ['hangzhou.jpg', 'kungfu_fire.jpg', 'greatwall.jpg'];
    return <><Caption t={t} at={a} x={70} y={230} text="*according to fans" size={44} />
      {src.map((s, i) => { const p: Pan = { src: s, x: 60 + (i % 2) * 40, y: 340 + i * 330, w: 920, h: 300, at: a + .15 + i * .3, from: i % 2 ? 'r' : 'l', fy: .35, tilt: [-1.5, 1, -1][i] };
        return <React.Fragment key={i}><Panel t={t} p={p} ar={ar(s)} /><Caption t={t} at={p.at + .15} x={p.x + 20} y={p.y + 220} text={`Month ${i + 1}`} size={40} /></React.Fragment>; })}
      <Sfx t={t} at={th} x={540} y={720} text="3 MONTHS?!" c="#7dff6a" size={180} rot={-6} dur={9} /></>; } },
  { from: 'award', bg: ['#8a4fe0', '#3a1a7a', 'rgba(255,225,77,.22)'], draw: (t) => { const a = L('award'); const ind = at('award', 'indonesian');
    const p: Pan = { src: 'award.jpg', x: 40, y: 250, w: 1000, h: 1080, at: a, from: 'pop', fx: .38, fy: .3, zoom: [1.05, 1.2], vid: 'clones-03-indonesian.mp4' };
    const f: Pan = { src: 'indo_flag.jpg', x: 560, y: 860, w: 460, h: 420, at: ind - .1, from: 'r', fx: .5, fy: .6, tilt: 4 };
    return <><Panel t={t} p={p} ar={ar(p.src)} /><Caption t={t} at={at('award', 'streamer')} x={60} y={220} text="Streamer of the Year" size={56} />
      <Panel t={t} p={f} ar={ar(f.src)} /><Bubble t={t} at={ind} x={330} y={780} text="TERIMA KASIH!" size={76} tail={[-40, 160]} shout /></>; } },
  { from: 'obama', bg: ['#3a96e0', '#1a4a8a', 'rgba(255,255,255,.18)'], draw: (t) => { const a = L('obama');
    const p: Pan = { src: 'obama.jpg', x: 40, y: 320, w: 1000, h: 1000, at: a, from: 'b', fx: .5, fy: .4, zoom: [1.05, 1.15], dur: 4 };
    return <><Panel t={t} p={p} ar={ar(p.src)} /><Caption t={t} at={at('obama', 'obama')} x={560} y={260} text="Barack Obama" size={50} rot={2} />
      <Bubble t={t} at={at('obama', 'loves')} x={330} y={470} text={'"AKU SUKA\nFILM INDONESIA!"'} size={60} tail={[-40, 200]} shout w={560} />
      <Sfx t={t} at={at('obama', 'in') > 27 ? 27.52 : 27.52} x={540} y={1250} text="IN INDONESIAN." c="#ff4a4a" size={120} rot={-5} dur={9} /></>; } },
  { from: 'skinny', bg: ['#4ac0b8', '#1e6a7a', 'rgba(255,255,255,.18)'], draw: (t) => { const a = L('skinny'); const pj = at('skinny', 'polyjuice');
    const A: Pan = { src: 'skinny.jpg', x: 40, y: 230, w: 1000, h: 560, at: a, from: 'l', fx: .5, fy: .25, tilt: -1.5 };
    const B: Pan = { src: 'polyjuice.jpg', x: 40, y: 860, w: 1000, h: 500, at: pj - .1, from: 'r', fx: .5, fy: .5, tilt: 1.2 };
    return <><Panel t={t} p={A} ar={ar(A.src)} /><Caption t={t} at={a + .2} x={60} y={200} text="Skinny Speed · 2022" size={48} /><Panel t={t} p={B} ar={ar(B.src)} />
      <Sfx t={t} at={pj} x={540} y={850} text="POLYJUICE?!" c="#7dff6a" size={150} dur={9} /></>; } },
  { from: 'pullup', bg: ['#e04040', '#7a1414', 'rgba(255,225,77,.2)'], draw: (t) => { const a = L('pullup'); const nw = at('pullup', 'now');
    const A: Pan = { src: 'pullup.jpg', x: 40, y: 260, w: 1000, h: 600, at: at('pullup', 'pull') - .2, from: 'l', fx: .55, fy: .3, tilt: -1 };
    const B: Pan = { src: 'bumstead.jpg', x: 40, y: 900, w: 1000, h: 480, at: nw, from: 'r', fx: .6, fy: .3, tilt: 1 };
    return <><Sfx t={t} at={a} x={540} y={560} text="NOPE." c="#ff4a4a" size={220} rot={-8} dur={A.at - a + .2} /><Panel t={t} p={A} ar={ar(A.src)} />
      {t > A.at && <Caption t={t} at={A.at + .2} x={60} y={230} text={`Reps: ${Math.min(9999, Math.floor((t - A.at) * 2400)).toLocaleString('en-US')}`} size={50} />}
      <Panel t={t} p={B} ar={ar(B.src)} /><Caption t={t} at={at('pullup', 'mr')} x={500} y={1320} text="Next to Mr. Olympia" size={44} rot={2} /></>; } },
  { from: 'count', bg: ['#c8202a', '#6a0a12', 'rgba(255,225,77,.18)'], draw: (t) => { const a = L('count');
    const src = ['japan.jpg', 'korea.jpg', 'tower_flag.jpg', 'philippines.jpg', 'thailand.jpg', 'indo_flag.jpg', 'bali.jpg', 'hangzhou_crowd.jpg', 'greatwall.jpg'];
    return <>{src.map((s, i) => { const p: Pan = { src: s, x: 40 + (i % 3) * 340, y: 300 + Math.floor(i / 3) * 360, w: 320, h: 340, at: a + i * .2, from: 'pop', fx: .5, fy: .3, tilt: ((i * 37) % 7) - 3 };
      return <Panel key={i} t={t} p={p} ar={ar(s)} />; })}
      <Sfx t={t} at={a} x={540} y={200} text="13 COUNTRIES" c="#ffe14d" size={130} dur={at('count', '40') - a} />
      <Sfx t={t} at={at('count', '40')} x={540} y={200} text="40 DAYS" c="#ffe14d" size={150} dur={at('count', 'one') - at('count', '40')} />
      <Sfx t={t} at={at('count', 'one')} x={540} y={800} text="ONE GUY." c="#fff" size={220} rot={-6} dur={9} /></>; } },
  { from: 'board', bg: ['#3b78e0', '#1f3f99', 'rgba(255,225,77,.22)'], draw: (t) => { const a = L('board');
    const o: [string, string, string][] = [['three_herm.jpg', 'CLONE?', 'clone'], ['herm_ward.jpg', 'TIME-TURNER?', 'time'], ['polyjuice.jpg', 'POLYJUICE?', 'polyjuice']];
    return <>{o.map(([s, txt, w], i) => { const p: Pan = { src: s, x: 40, y: 230 + i * 380, w: 1000, h: 350, at: at('board', w) - .05, from: i % 2 ? 'r' : 'l', fy: .4, tilt: [-1, 1, -1][i] };
      return <React.Fragment key={i}><Panel t={t} p={p} ar={ar(s)} /><Caption t={t} at={p.at + .1} x={i % 2 ? 560 : 70} y={p.y + 250} text={txt} size={60} /></React.Fragment>; })}
      <Speedlines t={t} o={t > at('board', 'which') ? .7 : 0} />
      <Sfx t={t} at={at('board', 'which')} x={540} y={760} text="WHICH ONE?!" c="#ffe14d" size={190} rot={-5} dur={9} /></>; } },
  { from: 'nap', bg: ['#cfe3f5', '#9fc3e8', 'rgba(30,60,120,.15)'], draw: (t) => { const a = L('nap');
    return <><Caption t={t} at={a} x={70} y={200} text="Meanwhile... us" size={60} /><TodoPanel t={t} at0={a + .2} />
      <Sfx t={t} at={at('nap', 'nap')} x={700} y={1180} text="ZZZ..." c="#7b4dff" size={170} rot={-10} dur={9} /></>; } },
  { from: 'invent', bg: ['#3b78e0', '#1f3f99', 'rgba(255,225,77,.22)'], draw: (t) => { const a = L('invent'); const u = t - a; const n = u < .35 ? 1 : u < .7 ? 2 : u < 1 ? 3 : 4;
    return <>{Array.from({ length: n * n }, (_, i) => { const w = 1000 / n; const p: Pan = { src: 'tower_harness.jpg', x: 40 + (i % n) * w, y: 260 + Math.floor(i / n) * w * 1.1, w: w - 12, h: w * 1.1 - 12, at: a, fy: .3, zoom: [1.1, 1.1] };
      return <Panel key={`${n}-${i}`} t={t} p={p} ar={ar(p.src)} />; })}
      <Sfx t={t} at={at('invent', 'clones')} x={540} y={760} text="CLONES!" c="#7dff6a" size={190} rot={6} dur={9} /></>; } },
  { from: 'wants', bg: ['#ffb21f', '#ff7a1a', 'rgba(160,40,0,.22)'], draw: (t) => { const a = L('wants');
    const p: Pan = { src: 'greatwall.jpg', x: 40, y: 330, w: 1000, h: 980, at: a, from: 'pop', fx: .5, fy: .3, zoom: [1.1, 1.3], dur: 1.6 };
    return <><Speedlines t={t} cy={800} c="#fff3c0" o={.6} /><Panel t={t} p={p} ar={ar(p.src)} /><Sfx t={t} at={at('wants', 'more')} x={540} y={240} text="WANTS IT MORE" c="#fff" size={120} rot={-4} dur={9} /></>; } },
  { from: 'will', bg: ['#e8a828', '#8a4a08', 'rgba(255,255,255,.2)'], draw: (t) => { const a = L('will'); const j = at('will', 'just');
    const A: Pan = { src: 'herm_close.jpg', x: 40, y: 300, w: 490, h: 900, at: a, from: 'l', fx: .5, fy: .3, tilt: -1.5 };
    const B: Pan = { src: 'hangzhou.jpg', x: 550, y: 300, w: 490, h: 900, at: a + .15, from: 'r', fx: .45, fy: .3, tilt: 1.5 };
    return <><Panel t={t} p={A} ar={ar(A.src)} /><Panel t={t} p={B} ar={ar(B.src)} />
      <Sfx t={t} at={at('will', 'magic')} x={540} y={200} text="NO MAGIC." c="#fff" size={140} rot={-3} dur={9} />
      <Sfx t={t} at={j} x={540} y={760} text="JUST WILL." c="#ffe14d" size={190} rot={-6} dur={9} /></>; } },
  { from: 'cta', bg: ['#3b78e0', '#1f3f99', 'rgba(255,225,77,.22)'], draw: (t) => { const a = L('cta'); const u = t - a;
    const A: Pan = { src: 'three_herm.jpg', x: 40, y: 260, w: 490, h: 820, at: a, from: 'l', fx: .5, fy: .3 };
    const B: Pan = { src: 'flex.jpg', x: 550, y: 260, w: 490, h: 820, at: at('cta', 'built') - .1, from: 'r', fx: .4, fy: .3 };
    const va = Math.round(clamp((u - 1.8) / 1.2) * 41), vb = Math.round(clamp((u - 1.8) / 1.2) * 59);
    return <><Panel t={t} p={A} ar={ar(A.src)} /><Panel t={t} p={B} ar={ar(B.src)} />
      <Caption t={t} at={a + .1} x={70} y={980} text={`Clone ${u > 1.8 ? va + '%' : ''}`} size={60} /><Caption t={t} at={B.at + .1} x={580} y={980} text={`Built different ${u > 1.8 ? vb + '%' : ''}`} size={46} w={440} rot={2} />
      <Sfx t={t} at={at('cta', 'or')} x={540} y={640} text="VS" c="#ff4a4a" size={200} rot={-6} dur={9} />
      <Bubble t={t} at={at('cta', 'tell')} x={540} y={1250} text="💬 TELL ME IN THE COMMENTS" size={58} tail={[0, -130]} shout /></>; } },
];

export const Full: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; S.forEach((s, j) => { if (t >= L(s.from) - .02) i = j; }); const sc = S[i]; const st = L(sc.from);
  const cut = Math.abs(t - st) < .07 && i > 0;
  // удар-тряска на ключевых словах
  const hit = WORDS.reduce((a, w) => a + (HL.test(w.w) && t >= w.s ? Math.exp(-(t - w.s) * 10) : 0), 0);
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', overflow: 'hidden' }}>
      <AbsoluteFill style={{ width: 1080, height: 1920, transform: `translate(${Math.sin(t * 77) * 8 * hit}px,${Math.cos(t * 63) * 8 * hit}px) scale(${1 + hit * .02})` }}>
        <Page c1={sc.bg[0]} c2={sc.bg[1]} dot={sc.bg[2]} />
        {sc.draw(t)}
      </AbsoluteFill>
      {cut && <AbsoluteFill style={{ width: 1080, height: 1920, background: '#fff', opacity: 1 - Math.abs(t - st) / .07 }} />}
      <Subs t={t} y={1520} />
    </AbsoluteFill>
  );
};
export const Full720: React.FC = () => <div style={{ position: 'relative', width: 1080, height: 1920, transform: 'scale(0.6666667)', transformOrigin: '0 0' }}><Full /></div>;
