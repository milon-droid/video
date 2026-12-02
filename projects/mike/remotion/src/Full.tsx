// MIKE — весь ролик по timeline.json (слова голоса). Сцены — по репликам, события — по словам.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import './fonts';
import TL from './timeline.json';
import { FPS, clamp, eio, eout, lerp, pop, rng } from './lib';
import { Svg } from './Stage';
import { Credit, FilmFx, Flash, GOLD, INK, Photo, RED, Stamp, Type, mix, toScr } from './Film';
import { Boardwalk, Farm, JobCard, Motel, Pulse, Report, SeenPhone, Spread, XRAY, XrayHud, XrayYou } from './Scenes';
import { ArchiveCard, Fest, Feed, Lab, MailWorld, MoneyDesk, Road, ScaleWorld, ShowStage, Slam, Yard } from './World';
import { Mike } from './Mike';
import { Stage } from './Stage';
import { CouchBack, CouchBelly, CouchLegs, Phone, couchCam } from './Couch';
import { CtaBoard } from './Cta';

export const FULL_DUR = Math.round(TL.end * FPS);
const WORDS = TL.lines.flatMap((l) => l.words.map((w, i) => ({ w: (i === 0 ? String(w[0])[0].toUpperCase() + String(w[0]).slice(1) : String(w[0])).replace(/fuck/i, 'f*ck'), s: +w[1], e: +w[2], line: l.id, first: i === 0 })));
const HL = /^(chicken|head|headless|money|you|axe|misses|important|breakfast|brain|ear|Monday|eyedropper|neck|Utah|still|LIFE|sideshow|twenty|six|hundred|forty|seventy|grand|standing|weight|bag|read|choked|syringe|festival|seventeen|thousand|excuse|career|1945|1999|f\*ck|like|comment|follow|losing|motherf)/i;
const GROUPS: number[][] = []; { let g: number[] = []; WORDS.forEach((w, i) => { if (w.first && g.length) { GROUPS.push(g); g = []; } g.push(i); if (/[.,?!:]$/.test(w.w) || g.length >= 4) { GROUPS.push(g); g = []; } }); if (g.length) GROUPS.push(g); }

const Caps: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const gi = GROUPS.findIndex((g, i) => t >= WORDS[g[0]].s - .04 && (i === GROUPS.length - 1 || t < WORDS[GROUPS[i + 1][0]].s - .04));
  if (gi < 0) return null; const g = GROUPS[gi]; if (t > WORDS[g[g.length - 1]].e + .6) return null;
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: y, transform: 'translateY(-50%)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', lineHeight: 1.05, columnGap: 50, rowGap: 4 }}>
      {g.map((i) => { const w = WORDS[i]; const k = clamp((t - w.s) / .1); const act = t >= w.s && t < w.e + .05; const hl = HL.test(w.w);
        return <span key={i} style={{ display: 'inline-block', margin: 0, fontFamily: 'Mont', fontWeight: 900, fontSize: 86, color: hl ? GOLD : '#fff', opacity: k > 0 ? 1 : 0,
          transform: `scale(${(act ? 1.12 : 1) * (.7 + .3 * pop(k))}) rotate(${act && hl ? -3 : 0}deg)`, WebkitTextStroke: '11px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,.35)' }}>{w.w.replace(/[,]$/, '')}</span>; })}
    </div>
  );
};

type Ln = (typeof TL.lines)[number];
const line = (id: string): Ln => TL.lines.find((x) => x.id === id)!;
const L = (id: string) => +line(id).t;
const nw = (x: unknown) => String(x).toLowerCase().replace(/[^a-z0-9']/g, '');
const at = (id: string, word: string, n = 0) => { const all = line(id).words; const eq = all.filter((x) => nw(x[0]) === word.toLowerCase()); const ws = eq.length ? eq : all.filter((x) => nw(x[0]).startsWith(word.toLowerCase())); return +(ws[n] ?? ws[0])[1]; };
const atE = (id: string, word: string) => { const w = line(id).words.find((x) => nw(x[0]) === word.toLowerCase()) ?? line(id).words.find((x) => nw(x[0]).startsWith(word.toLowerCase()))!; return +w[2]; };
const END = (id: string) => { const w = line(id).words; return +w[w.length - 1][2]; };


export const K = {
  noHead: at('h1', 'no'), money: at('h1', 'money'), you0: at('h1', 'you'),
  colo: at('s1', 'colorado'), swing: at('s1', 'swings'), miss: at('s1', 'misses'),
  look: at('s2', 'looking'), brain: at('s3', 'brain'), ear: at('s3', 'ear'), all: at('s3', "that's"), still3: at('s3', 'still'),
  straight: at('s4', 'straight'), verdict: at('s5', 'verdict'), yep: at('s5', 'yep'),
  six: at('s6', 'six'), you6: at('s6', 'you'),
  coin: at('s7', 'twenty'), up: at('s7', 'up'), day7: atE('s7', 'day'),
  forty: at('s8', 'forty'), seventy: at('s8', 'seventy'), forS: at('s8', 'for'), useIt: at('s8', 'use'),
  toured: at('s9', 'toured'), mail: at('s9', 'fan'), youRead: at('s9', 'you'),
  choked: at('s10', 'choked'), theyd: at('s10', "they'd"),
  every: at('s11', 'every'), seventeen: at('s11', 'seventeen'), nobody: at('s11', "nobody's"),
  excuse: at('c1', "what's"),
  like: at('c2', 'like'), com: at('c2', 'comment'), fol: at('c2', 'follow'), still2: at('c2', 'still'), loser: at('c2', 'head'),
};
// удары-«панчи» камеры на ключевых словах
const PUNCH = [K.noHead, K.money, K.miss, K.look, K.still3, K.yep, K.six, K.coin, K.forty, K.seventy, K.useIt, K.toured, K.choked, K.seventeen, K.nobody, K.excuse, K.like, K.com, K.fol];

// финальное табло MIKE vs YOU
const ROWS: [string, string, string][] = [['HEAD', 'NONE', 'ONE'], ['SALARY', '$4,500/MO', '$0'], ['FANS', '17,000', 'MOM'], ['EXCUSES', '0', '∞']];
const Final: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const k = eout(clamp(u / .3)); const ex = t - K.excuse;
  return (
    <>
      <AbsoluteFill style={{ filter: 'brightness(.5)' }}><MoneyDesk t={t} u={u + 3} rain={0} fat={1} /></AbsoluteFill>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 250, transform: `translateY(${(1 - k) * -600}px) rotate(-1.5deg)`, background: 'linear-gradient(#20180f,#120d08)', border: `7px solid ${GOLD}`, borderRadius: 24, padding: '18px 26px 22px', boxShadow: '0 18px 0 rgba(0,0,0,.45)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Alfa', fontSize: 58 }}><span style={{ color: GOLD }}>MIKE</span><span style={{ color: '#fff', fontFamily: 'JBM', fontWeight: 800, fontSize: 34, alignSelf: 'center' }}>VS</span><span style={{ color: '#ff6b6b' }}>YOU</span></div>
        {ROWS.map((r, i) => { const kk = pop(clamp((u - .2 - i * .22) / .3)); return <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 190px 1fr', alignItems: 'center', marginTop: 12, opacity: clamp(kk * 2), transform: `scale(${.8 + .2 * kk})` }}>
          <span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#7dffa5' }}>{r[1]}</span><span style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 26, color: '#bba', textAlign: 'center' }}>{r[0]}</span>
          <span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#ff6b6b', textAlign: 'right' }}>{r[2]}</span></div>; })}
      </div>
      {ex > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', transform: `scale(${pop(clamp(ex / .35))}) rotate(-4deg)` }}>
        <span style={{ fontFamily: 'Alfa', fontSize: 120, color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', lineHeight: 1 }}>YOUR<br /><span style={{ color: RED }}>EXCUSE?</span></span></div>}
    </>
  );
};

// хук-плашка с 0.0 с
const HookTop: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', transform: `rotate(-3deg) scale(${1 + Math.exp(-t * 6) * .25})` }}>
    <span style={{ display: 'inline-block', fontFamily: 'Alfa', fontSize: 104, lineHeight: 1, color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill' }}>NO HEAD.<br /><span style={{ color: GOLD }}>STILL RICH.</span></span>
  </div>
);

// бегущий Майк — сквозная шутка: пробегает через кадр
const Runner: React.FC<{ t: number; u: number; dir?: 1 | -1; y?: number }> = ({ t, u, dir = 1, y = 1720 }) => {
  if (u < 0 || u > .9) return null; const x = dir > 0 ? lerp(-300, 1400, u / .9) : lerp(1400, -300, u / .9);
  return <Svg><g transform={`translate(${x},${y}) scale(${.42 * dir},.42)`}><Mike id="run" t={t} walk={u * 40} peck={.35} flap={.6} /></g>
    {[0, 1, 2].map((i) => <line key={i} x1={x - dir * (120 + i * 60)} y1={y - 120 - i * 50} x2={x - dir * (260 + i * 80)} y2={y - 120 - i * 50} stroke="#fff" strokeWidth={8} opacity={.6} strokeLinecap="round" />)}</Svg>;
};

type Sc = { a: number; el: (t: number, u: number) => React.ReactNode; cap?: number; film?: number; credit?: string };
const SC: Sc[] = [
  { a: 0, el: (t, u) => <><ShowStage t={t} u={u} money={t - K.money} /><HookTop t={t} /><ArchiveCard id="DQH2vr" u={u - .9} dur={1.5} x={760} y={1000} w={360} rot={7} /><Slam text="$$$" u={t - K.money} dur={.9} y={760} size={200} /></>, film: 0 },
  { a: K.you0 - .05, el: (t, u) => <><Stage cam={couchCam(u)} bg="#1b1a22"><CouchBack t={t} /><CouchLegs t={t} /></Stage><Slam text="YOU?" u={u} dur={1} y={700} size={190} col="#ff6b6b" /></>, film: 0 },
  { a: L('s1'), el: (t, u) => <><Farm t={t} u={u} swing={K.swing - L('s1')} /><Type text="SEPT. 1945" k={(u - .05) / .4} y={240} size={60} /><Type text="FRUITA, COLORADO" k={(t - K.colo) / .4} y={340} size={44} />
    <Slam text="MISSED." u={t - K.miss - .15} dur={1.6} y={620} size={160} col={RED} /><Flash t={t} at={K.miss} dur={.2} /></>, film: .25 },
  { a: L('s2'), el: (t, u) => <><Yard t={t} u={u} peck={t - K.look} /><Type text="NEXT MORNING" k={u / .4} y={240} size={58} /><ArchiveCard id="CwHDen" u={t - K.look + .2} dur={1.6} x={330} y={760} w={380} rot={-6} side={-1} /></>, film: 0 },
  { a: L('s3'), el: (t, u) => { const sh = mix({ fx: 480, fy: 260, s: 2.1, cy: 780 }, { fx: 510, fy: 220, s: 2.6, cy: 720 }, eio(clamp(u / 3))); const [x, y] = toScr(sh, 510, 168);
    return <><Photo id="4AEFYH" sh={sh} t={t} filter={XRAY} /><XrayHud t={t} u={u} x={x} y={y} k={[(t - K.all) / .4, (t - K.brain) / .4, (t - K.ear) / .4]} /></>; }, film: .4, cap: 1560 },
  { a: K.still3 - .05, el: (t, u) => <XrayYou t={t} u={u} />, film: .3, cap: 1560 },
  { a: L('s4'), el: (t, u) => <><Feed t={t} u={u} drops={t - K.straight} /><ArchiveCard id="BAGxll" u={u - .5} dur={1.5} x={300} y={700} w={330} rot={-5} side={-1} /></>, film: 0 },
  { a: L('s5'), el: (t, u) => <><Lab t={t} u={u} /><Report t={t} u={t - K.verdict} k={(t - K.verdict) / .4} /><Stamp text="STILL NO HEAD" k={(t - K.yep) / .5} y={960} size={92} rot={-10} /></>, film: 0, cap: 1560 },
  { a: L('s6'), el: (t, u) => <><Spread t={t} u={u} /><Slam text="6 WEEKS" u={t - K.six} dur={1.1} y={300} size={150} /></>, film: .6, credit: 'LIFE, OCT. 22, 1945 · PHOTOS: BOB LANDRY' },
  { a: K.you6 - .05, el: (t, u) => <><Stage cam={couchCam(u)} bg="#1b1a22"><CouchBack t={t} /><CouchBelly t={t} /></Stage><Phone t={t} u={u} /><Slam text="MOM: SEEN" u={u - .9} dur={1.4} y={420} size={110} col="#4fd9ff" /></>, film: 0 },
  { a: L('s7'), el: (t, u) => <><Boardwalk t={t} u={u} cnt={lerp(0, 600, eout(clamp((t - K.up) / Math.max(.5, K.day7 - K.up))))} coin={t - K.coin} /><Slam text="25¢" u={t - K.coin} dur={1.0} y={330} size={190} /><ArchiveCard id="GQFeO3" u={u - .5} dur={1.3} x={760} y={1060} w={330} rot={6} /></>, film: 0, cap: 1560 },
  { a: L('s8'), el: (t, u) => <><MoneyDesk t={t} u={u} rain={t - K.seventy} /><Slam text="$4,500/MO" u={t - K.forty} dur={1.3} y={360} size={130} col="#7dffa5" /><Slam text="$70K" u={t - K.seventy} dur={1.4} y={360} size={210} col="#7dffa5" sub="IN TODAY'S MONEY" /></>, film: 0 },
  { a: K.forS - .05, el: (t, u) => <><ShowStage t={t} u={u + 2} money={-1} /><JobCard k={u - .1} /><Slam text="USE IT." u={t - K.useIt} dur={1.2} y={1180} size={160} col={RED} /></>, film: 0 },
  { a: L('s9'), el: (t, u) => <ScaleWorld t={t} u={u} k={(u - .1) / 1.1} />, film: 0 },
  { a: K.toured - .05, el: (t, u) => <Road t={t} u={u} />, film: 0 },
  { a: K.mail - .05, el: (t, u) => <MailWorld t={t} u={u} />, film: 0 },
  { a: K.youRead - .05, el: (t, u) => <SeenPhone t={t} u={u} />, film: 0, cap: 1600 },
  { a: L('s10'), el: (t, u) => <><Motel t={t} u={u} stage={0} /><Type text="PHOENIX, AZ · MARCH 1947" k={u / .6} y={230} size={44} /><Pulse t={t} u={u} flat={(t - K.choked) / .4} /></>, film: .5, cap: 1460 },
  { a: K.theyd - .05, el: (t, u) => <Motel t={t} u={t - L('s10')} stage={u} />, film: .6 },
  { a: L('s11'), el: (t, u) => <><Fest t={t} u={u} /><ArchiveCard id="u1" u={u - .2} dur={1.2} x={330} y={700} w={420} rot={-6} side={-1} label="FRUITA · TODAY" />
    <ArchiveCard id="u2" u={t - K.every} dur={1.1} x={760} y={760} w={330} rot={6} label="EVERY YEAR" /><ArchiveCard id="u3" u={t - K.every - 1.0} dur={1.0} x={320} y={760} w={320} rot={-4} side={-1} label="REAL STATUE" />
    <Slam text="17,000" u={t - K.seventeen} dur={1.4} y={400} size={190} sub="PEOPLE. FOR A CHICKEN." /><Slam text="YOUR B-DAY: 0" u={t - K.nobody} dur={2} y={420} size={110} col="#ff6b6b" /></>, film: 0, cap: 1640, credit: 'FESTIVAL PHOTOS: FRUITA, COLORADO' },
  { a: L('c1'), el: (t, u) => <Final t={t} u={u} />, film: .3, cap: 1640 },
  { a: L('c2'), el: (t, u) => <><AbsoluteFill style={{ filter: 'brightness(.6)' }}><ShowStage t={t} u={u + 3} money={u} /></AbsoluteFill>
    <CtaBoard t={t} u={u} k={{ like: K.like - L('c2'), com: K.com - L('c2'), fol: K.fol - L('c2'), four: 0, still: K.still2 - L('c2'), loser: K.loser - L('c2') }} /></>, film: 0, cap: 1500 },
];

export const Full: React.FC = () => {
  const t = useCurrentFrame() / FPS; let i = 0; for (let j = 0; j < SC.length; j++) if (t >= SC[j].a) i = j;
  const sc = SC[i]; const u = t - sc.a;
  // whip-переход: новый кадр въезжает со смазом; панч-ин на ключевых словах; лёгкая тряска
  const w = i > 0 ? 1 - eout(clamp(u / .16)) : 0; const dir = i % 2 ? 1 : -1;
  const p = PUNCH.reduce((m, x) => Math.max(m, t >= x ? Math.exp(-(t - x) * 9) : 0), 0);
  const sh = p * 10;
  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateX(${w * 420 * dir}px) scale(${1 + p * .06 + w * .08}) translate(${Math.sin(t * 61) * sh}px,${Math.cos(t * 53) * sh}px)`, filter: w > .02 ? `blur(${w * 18}px)` : undefined }}>
        {sc.el(t, u)}
      </AbsoluteFill>
      {w > 0 && <AbsoluteFill style={{ background: `linear-gradient(${dir > 0 ? 90 : 270}deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${w * .5}) 50%, rgba(255,255,255,0) 100%)` }} />}
      {(sc.film ?? 0) > 0 && <FilmFx a={sc.film} />}
      {sc.credit && <Credit text={sc.credit} />}
      <Caps t={t} y={sc.cap ?? 1500} />
      <Runner t={t} u={t - K.look - 1.4} dir={1} />
      <Runner t={t} u={t - K.toured + .2} dir={-1} y={1760} />
    </AbsoluteFill>
  );
};
