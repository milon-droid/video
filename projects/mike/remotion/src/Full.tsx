// MIKE — весь ролик по timeline.json (слова голоса). Сцены — по репликам, события — по словам.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import './fonts';
import TL from './timeline.json';
import { FPS, clamp, eio, eout, lerp, pop, rng } from './lib';
import { Svg } from './Stage';
import { Circle, Credit, FilmFx, Flash, GOLD, INK, PAPER, Photo, Print, RED, Shot, Stamp, Type, mix, toScr } from './Film';
import { Boardwalk, Farm, Festival, JobCard, Ledger, Mail, Motel, Pulse, Report, Scale, SeenPhone, Spread, XRAY, XrayHud, XrayYou } from './Scenes';

export const FULL_DUR = Math.round(TL.end * FPS);
const WORDS = TL.lines.flatMap((l) => l.words.map((w, i) => ({ w: (i === 0 ? String(w[0])[0].toUpperCase() + String(w[0]).slice(1) : String(w[0])), s: +w[1], e: +w[2], line: l.id, first: i === 0 })));
const HL = /^(chicken|head|headless|money|you|axe|misses|important|breakfast|brain|ear|Monday|eyedropper|neck|Utah|still|LIFE|sideshow|twenty|six|hundred|forty|seventy|grand|standing|weight|bag|read|choked|syringe|festival|seventeen|thousand|excuse|career|1945|1999)/i;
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
  coin: at('s7', 'twenty'), up: at('s7', 'up'), day7: atE('s7', 'day'),
  forty: at('s8', 'forty'), seventy: at('s8', 'seventy'), forS: at('s8', 'for'), headless8: at('s8', 'headless'),
  toured: at('s9', 'toured'), mail: at('s9', 'fan'), youRead: at('s9', 'you'),
  choked: at('s10', 'choked'), theyd: at('s10', "they'd"),
  every: at('s11', 'every'), seventeen: at('s11', 'seventeen'),
  excuse: at('c1', "what's"),
};

// хук: петух DQH2vr — стоит, голова у ног
const H0: Shot = { fx: 600, fy: 178, s: 1.1, cy: 360 }, H1: Shot = { fx: 620, fy: 178, s: 1.22, cy: 370 };

const Bills: React.FC<{ u: number }> = ({ u }) => {
  if (u < 0) return null; const r = rng(7);
  return <Svg>{Array.from({ length: 22 }, (_, i) => { const x = r() * 1080, d = r() * .5, sp = 700 + r() * 500, rot = r() * 360; const uu = u - d; if (uu < 0) return null; const y = -150 + uu * sp;
    return <g key={i} transform={`translate(${x + Math.sin(uu * 4 + i) * 50},${y}) rotate(${rot + uu * 220})`}><rect x={-80} y={-36} width={160} height={72} rx={6} fill="#86b36a" stroke="#2f4a22" strokeWidth={5} /><circle r={22} fill="none" stroke="#2f4a22" strokeWidth={4} /><text y={12} textAnchor="middle" fontFamily="Alfa" fontSize={34} fill="#2f4a22">$</text></g>; })}</Svg>;
};

const Bubble: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0 ? null : (
  <Svg><g transform={`translate(${x},${y}) scale(${pop(clamp(k / .4))})`}>
    <circle cx={-40} cy={60} r={14} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={-10} cy={10} r={22} fill="#fff" stroke={INK} strokeWidth={5} />
    <ellipse cx={80} cy={-110} rx={150} ry={110} fill="#fff" stroke={INK} strokeWidth={6} />
    <g transform="translate(80,-110) rotate(-20)"><ellipse rx={34} ry={78} fill="#f2c443" stroke={INK} strokeWidth={5} />{Array.from({ length: 6 }, (_, i) => <line key={i} x1={-30} y1={-60 + i * 24} x2={30} y2={-60 + i * 24} stroke="#c99a1d" strokeWidth={4} />)}
      <path d="M-30,40 C-80,60 -70,110 -40,120 M30,40 C80,60 70,110 40,120" stroke="#6aa84f" strokeWidth={14} fill="none" /></g></g></Svg>
);

const Drops: React.FC<{ x: number; y: number; u: number }> = ({ x, y, u }) => <Svg>{[0, .45, .9, 1.35].map((d, i) => { const uu = ((u - d) % 1.8 + 1.8) % 1.8; if (u < d || uu > .5) return null; return <ellipse key={i} cx={x - uu * 30} cy={y + uu * 150} rx={10} ry={15} fill="#f6f1e2" opacity={.95 - uu} />; })}</Svg>;

// финальное табло MIKE vs YOU
const ROWS: [string, string, string][] = [['HEAD', 'NONE', 'ONE'], ['SALARY', '$4,500/MO', '$0'], ['FANS', '17,000', 'MOM'], ['EXCUSES', '0', '∞']];
const Final: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const k = eout(clamp(u / .4)); const ex = t - K.excuse;
  return (
    <>
      <Photo id="DQH2vr" sh={mix(H1, { fx: 560, fy: 520, s: 1.6, cy: 1000 }, eio(clamp(u / 3)))} t={t} filter="grayscale(1) sepia(.3) brightness(.45) contrast(1.1)" />
      <div style={{ position: 'absolute', left: 50, right: 50, top: 250, transform: `translateY(${(1 - k) * -500}px) rotate(-1.5deg)`, background: 'linear-gradient(#20180f,#120d08)', border: `7px solid ${GOLD}`, borderRadius: 24, padding: '18px 26px 22px', boxShadow: '0 18px 0 rgba(0,0,0,.45)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Alfa', fontSize: 58 }}><span style={{ color: GOLD }}>MIKE</span><span style={{ color: '#fff', fontFamily: 'JBM', fontWeight: 800, fontSize: 34, alignSelf: 'center' }}>VS</span><span style={{ color: '#ff6b6b' }}>YOU</span></div>
        {ROWS.map((r, i) => { const kk = pop(clamp((u - .3 - i * .28) / .3)); return <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 190px 1fr', alignItems: 'center', marginTop: 12, opacity: clamp(kk * 2), transform: `scale(${.8 + .2 * kk})` }}>
          <span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#7dffa5' }}>{r[1]}</span><span style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 26, color: '#bba', textAlign: 'center' }}>{r[0]}</span>
          <span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#ff6b6b', textAlign: 'right' }}>{r[2]}</span></div>; })}
      </div>
      {ex > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', transform: `scale(${pop(clamp(ex / .35))}) rotate(-4deg)` }}>
        <span style={{ fontFamily: 'Alfa', fontSize: 120, color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', lineHeight: 1 }}>YOUR<br /><span style={{ color: RED }}>EXCUSE?</span></span></div>}
      {ex > .9 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1380, textAlign: 'center', opacity: clamp((ex - .9) * 4) }}>
        <span style={{ display: 'inline-block', background: GOLD, color: INK, fontFamily: 'Mont', fontWeight: 900, fontSize: 44, padding: '12px 34px', borderRadius: 40, border: `5px solid ${INK}` }}>FOLLOW · MORE WEIRD FACTS</span></div>}
    </>
  );
};

export const Full: React.FC = () => {
  const t = useCurrentFrame() / FPS; let s: React.ReactNode; let capY = 1490; let film = 1; let credit: string | null = null;
  if (t < L('s1')) { // ХУК
    const u = t; const sh = mix(H0, H1, eio(clamp(u / 2.6))); const [sx, sy] = toScr(sh, 640, 178); const [hx, hy] = toScr(sh, 765, 935);
    s = <><Photo id="DQH2vr" sh={sh} t={t} cut par={eio(clamp(u / 2.6))} shake={Math.exp(-u * 6) * .6} />
      <Circle x={sx} y={sy} r={95} k={(t - K.noHead) / .5} label="NO HEAD" lx={-1.1} ly={-.4} />
      <Circle x={hx} y={hy} r={80} k={(t - K.noHead - .35) / .5} label="his head →" lx={-1.2} ly={.1} size={52} col={GOLD} />
      <Bills u={t - K.money} /><Flash t={t} at={K.money} dur={.2} col={GOLD} /></>;
    credit = 'PHOTO: BOB LANDRY / LIFE, 1945';
  } else if (t < K.miss) { // 1945, топор
    const u = t - L('s1'); film = .7;
    s = <><Farm t={t} u={u} swing={K.swing - L('s1')} /><Type text="SEPT. 10, 1945" k={(u - .05) / .5} y={240} size={60} /><Type text="FRUITA, COLORADO" k={(t - K.colo) / .5} y={340} size={44} /></>;
  } else if (t < L('s2')) { // промахнулся
    const u = t - K.miss; const sh = mix({ fx: 800, fy: 330, s: 2.3, cy: 760 }, { fx: 760, fy: 380, s: 1.8, cy: 820 }, eio(clamp(u / 2)));
    const [sx, sy] = toScr(sh, 862, 268);
    s = <><Photo id="6QGMVs" sh={sh} t={t} shake={Math.exp(-u * 5)} /><Flash t={t} at={K.miss} dur={.3} /><Stamp text="MISSED" k={(u - .15) / .5} y={1180} size={150} />
      <Circle x={sx} y={sy} r={80} k={(u - .5) / .5} /></>;
    credit = 'PHOTO: BOB LANDRY / LIFE, 1945';
  } else if (t < K.look) { // утро, бродит среди кур
    const u = t - L('s2');
    s = <><Photo id="CwHDen" sh={mix({ fx: 760, fy: 470, s: 1.9 }, { fx: 420, fy: 520, s: 2.1 }, eio(clamp(u / 2.8)))} t={t} /><Type text="NEXT MORNING" k={u / .5} y={240} size={58} /></>;
    credit = 'PHOTO: BOB LANDRY / LIFE, 1945';
  } else if (t < L('s3')) { // ищет завтрак
    const u = t - K.look; const sh = mix({ fx: 380, fy: 560, s: 2.0, cy: 1000 }, { fx: 360, fy: 560, s: 2.3, cy: 1000 }, eio(clamp(u / 2.5)));
    const [bx, by] = toScr(sh, 470, 400);
    s = <><Photo id="awExV0" sh={sh} t={t} /><Bubble x={bx} y={by - 40} k={u - .15} /></>;
    credit = 'PHOTO: BOB LANDRY / LIFE, 1945';
  } else if (t < K.still3) { // рентген
    const u = t - L('s3'); const sh = mix({ fx: 480, fy: 260, s: 2.1, cy: 780 }, { fx: 510, fy: 220, s: 2.6, cy: 720 }, eio(clamp(u / 3)));
    const [x, y] = toScr(sh, 510, 168);
    s = <><Photo id="4AEFYH" sh={sh} t={t} filter={XRAY} /><XrayHud t={t} u={u} x={x} y={y} k={[(t - K.all) / .4, (t - K.brain) / .4, (t - K.ear) / .4]} /></>;
    film = .5; capY = 1560;
  } else if (t < L('s4')) { s = <XrayYou t={t} u={t - K.still3} />; film = .4; capY = 1560;
  } else if (t < K.straight) { // пипетка
    const u = t - L('s4'); const sh = mix({ fx: 600, fy: 450, s: 1.7 }, { fx: 570, fy: 520, s: 2.4 }, eio(clamp(u / 2)));
    s = <><Photo id="BAGxll" sh={sh} t={t} /><div style={{ position: 'absolute', left: 70, top: 330, transform: 'rotate(-6deg)', fontFamily: 'Marker', fontSize: 84, color: GOLD, WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', opacity: clamp((u - .6) * 3) }}>menu: milk<br />+ water</div></>;
    credit = 'PHOTO: BOB LANDRY / LIFE, 1945';
  } else if (t < L('s5')) {
    const u = t - K.straight; const sh = mix({ fx: 500, fy: 500, s: 2.6, cy: 900 }, { fx: 480, fy: 520, s: 3.2, cy: 900 }, eio(clamp(u / 2)));
    const [dx, dy] = toScr(sh, 515, 455);
    s = <><Photo id="qwHJQH" sh={sh} t={t} /><Drops x={dx} y={dy} u={u} /></>;
    credit = 'PHOTO: BOB LANDRY / LIFE, 1945';
  } else if (t < L('s6')) { // Юта
    const u = t - L('s5'); const sh = mix({ fx: 600, fy: 620, s: 1.75 }, { fx: 720, fy: 640, s: 2.1 }, eio(clamp(u / 3)));
    s = <><Photo id="5QGasT" sh={sh} t={t} filter={`grayscale(1) sepia(.28) contrast(1.12) brightness(${lerp(.96, .55, clamp((t - K.verdict) / .4))})`} />
      <Report t={t} u={t - K.verdict} k={(t - K.verdict) / .45} /><Stamp text="STILL NO HEAD" k={(t - K.yep) / .5} y={960} size={92} rot={-10} /></>;
    credit = 'PHOTO: BOB LANDRY / LIFE, 1945'; capY = 1560;
  } else if (t < L('s7')) { s = <Spread t={t} u={t - L('s6')} />; credit = 'LIFE, OCT. 22, 1945 · PHOTOS: BOB LANDRY'; film = .8;
  } else if (t < L('s8')) { const u = t - L('s7'); film = .45;
    s = <Boardwalk t={t} u={u} cnt={lerp(0, 600, eout(clamp((t - K.up) / Math.max(.5, K.day7 - K.up))))} coin={t - K.coin} />; capY = 1560;
  } else if (t < K.forS) { const u = t - L('s8'); film = .3;
    s = <Ledger t={t} u={u} k={[u / .4, (t - K.forty) / .4, (t - K.seventy) / .4]} />; capY = 1500;
  } else if (t < L('s9')) { const u = t - K.forS;
    s = <><Photo id="GQFeO3" sh={mix({ fx: 630, fy: 560, s: 1.9, cy: 1000 }, { fx: 630, fy: 520, s: 2.2, cy: 1000 }, eio(clamp(u / 2)))} t={t} /><JobCard k={u - .1} /></>;
    credit = 'PHOTO: BOB LANDRY / LIFE, 1945';
  } else if (t < K.toured) { const u = t - L('s9');
    s = <><Photo id="ugFxr2" sh={{ fx: 480, fy: 520, s: lerp(1.7, 1.9, clamp(u / 2)), cy: 700 }} t={t} filter="grayscale(1) sepia(.28) brightness(.7)" /><Scale t={t} u={u} k={(u - .1) / 1.1} /></>;
    credit = 'PHOTO: BOB LANDRY / LIFE, 1945';
  } else if (t < K.mail) { const u = t - K.toured; film = .7;
    const stops: [string, number][] = [['SALT LAKE CITY', 0], ['LONG BEACH', .3], ['PHOENIX', .6]];
    s = <><AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #3b2c1e, #140e09 80%)' }} /><Print id="0QEz4r" x={540} y={820} w={620} rot={-3} k={u / .3} note="ON TOUR" />
      {stops.map(([n, d], i) => <Stamp key={i} text={n} k={(u - d) / .4} x={[300, 760, 380][i]} y={[380, 1180, 1340][i]} size={62} rot={[-12, 8, -4][i]} col={[RED, '#1d4fa0', '#2b6b3a'][i]} />)}</>;
  } else if (t < K.youRead) { s = <><AbsoluteFill style={{ background: '#2a2219' }} /><Mail t={t} u={t - K.mail} /></>; film = .6;
  } else if (t < L('s10')) { s = <SeenPhone t={t} u={t - K.youRead} />; film = 0; capY = 1600;
  } else if (t < K.theyd) { const u = t - L('s10'); film = .5;
    s = <><Motel t={t} u={u} stage={0} /><Type text="PHOENIX, AZ · MARCH 1947" k={u / .6} y={230} size={44} /><Pulse t={t} u={u} flat={(t - K.choked) / .4} /></>; capY = 1460;
  } else if (t < L('s11')) { s = <Motel t={t} u={t - L('s10')} stage={t - K.theyd} />; film = .7;
  } else if (t < L('c1')) { const u = t - L('s11'); film = .25;
    s = <Festival t={t} u={u} k={[u / .35, (u - .5) / .35, (t - K.every) / .35, (t - K.every - .45) / .35]} cnt={t - K.seventeen} />; credit = 'FRUITA, COLORADO · TODAY'; capY = 1640;
  } else { s = <Final t={t} u={t - L('c1')} />; capY = 1640; film = .6; }

  return (
    <AbsoluteFill style={{ background: INK }}>
      {s}
      {film > 0 && <FilmFx a={film} />}
      {credit && <Credit text={credit} />}
      <Caps t={t} y={capY} />
    </AbsoluteFill>
  );
};
