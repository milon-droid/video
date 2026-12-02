// CAT MAYOR — весь ролик по timeline.json (слова голоса).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import './fonts';
import TL from './timeline.json';
import { FPS, clamp, eio, eout, lerp, pop } from './lib';
import { Layer, Stage } from './Stage';
import { Chair, Desk, Dust, OfficeBack, Rays, officeCam } from './Office';
import { CouchBack, CouchBelly, CouchLegs, Phone, couchCam } from './Couch';
import { Cat } from './Cat';
import { Memorial2 } from './Memorial2';
import { PaperCut } from './PaperCut';
import { CtaBoard } from './Cta';
import { ArchivePhoto, PhotoSpec } from './Photo';
import { BigNum, Dossier, Flawless, Glitch, Intro, Scoreboard, Tag } from './Fx';
import { Lives, WorldMap } from './Fx2';
import { MKArena, MKHud } from './Mk';
import { Ballot, Candidates, Cards, Certificate, Counter, Dog, Finger, Memorial, Moose, Snow, StoreBack, Tourists, TownSky, TownStreet, TownTrees, VetBack } from './Scenes';

export const FULL_DUR = Math.round(TL.end * FPS);
const WORDS = TL.lines.flatMap((l) => l.words.map((w, i) => ({ w: (i === 0 ? String(w[0])[0].toUpperCase() + String(w[0]).slice(1) : String(w[0])), s: +w[1], e: +w[2], line: l.id, first: i === 0 })));
const HL = /^(cat|better|career|ass|TWENTY|FUCKING|YEARS|Monday|2019|moose|zero|kitten|adorable|world|mom|dog|bad|survived|paper|cut|twist|mayor|exist|fake|twenty|real|six|another|covered|Talkeetna)/i;
// группы субтитров: до 4 слов, рвём на знаках препинания и на новой реплике
const GROUPS: number[][] = []; { let g: number[] = []; WORDS.forEach((w, i) => { if (w.first && g.length) { GROUPS.push(g); g = []; } g.push(i); if (/[.,?!]$/.test(w.w) || g.length >= 4) { GROUPS.push(g); g = []; } }); if (g.length) GROUPS.push(g); }

const Caps: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const gi = GROUPS.findIndex((g, i) => t >= WORDS[g[0]].s - .04 && (i === GROUPS.length - 1 || t < WORDS[GROUPS[i + 1][0]].s - .04));
  if (gi < 0) return null; const g = GROUPS[gi]; if (t > WORDS[g[g.length - 1]].e + .6) return null;
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: y, transform: 'translateY(-50%)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', lineHeight: 1.05 }}>
      {g.map((i) => { const w = WORDS[i]; const k = clamp((t - w.s) / .1); const act = t >= w.s && t < w.e + .05; const hl = HL.test(w.w); const big = /^(TWENTY|FUCKING|YEARS)$/.test(w.w);
        return <span key={i} style={{ display: 'inline-block', margin: '0 24px', fontFamily: 'Mont', fontWeight: 900, fontSize: big ? 116 : 88, color: hl ? '#ffd23f' : '#fff', opacity: k > 0 ? 1 : 0,
          transform: `scale(${(act ? 1.12 : 1) * (.7 + .3 * pop(k))}) rotate(${act && hl ? -3 : 0}deg)`, WebkitTextStroke: '11px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,.35)' }}>{w.w.replace(/[,]$/, '')}</span>; })}
    </div>
  );
};

const at = (id: string, word: string) => { const l = TL.lines.find((x) => x.id === id)!; const w = l.words.find((x) => String(x[0]).toLowerCase().startsWith(word.toLowerCase()))!; return +w[1]; };
const atE = (id: string, word: string) => { const l = TL.lines.find((x) => x.id === id)!; const w = l.words.find((x) => String(x[0]).toLowerCase().startsWith(word.toLowerCase()))!; return +w[2]; };
const L = (id: string) => +TL.lines.find((x) => x.id === id)!.t;
const K = { lick: at('h1', 'and'), slam: at('h2', 'fuck'), moose: at('s1', 'lot'), zero: at('s1', 'zero'), kitten: at('s2', 'kitten'), they: at('s2', 'they'), job: at('s3', 'sit'), tour: at('s3', 'tourists'), mom: at('s3', 'meanwhile') + .1,
  dog: at('s4', 'dog'), bad: at('s4', 'bad'), surv: at('s4', 'he'), back: at('s4', 'went'), you4: at('s4', 'you') - .2, exist: at('s5', 'exist'), kept: at('s5', 'he'), you5: at('s5', 'and'),
  newcat: at('s6', 'they'), get: L('s7'), dont: at('s7', "don't"), mk0: L('m1') };
const KO = atE('m1', 'zero') + .05;
export const MK = { zoom: K.mk0, ko: KO, arena: KO + .45, fv: KO + .95 };

// смена героя кот ↔ ты
export const SW: [number, string, boolean][] = [[L('h3'), 'MEANWHILE, YOU:', true], [L('s1'), "THE CAT'S STORY", false], [K.mom - .1, 'WHILE YOUR MOM…', true], [L('s4'), 'STUBBS · 2013', false],
  [K.you4, 'IN YOUR CASE:', true], [L('s5'), 'MEANWHILE, THE CAT:', false], [K.you5, 'AND YOU?', true], [K.get, 'NOW YOU:', true]];
// 9 жизней: на «dog» теряет по одной до последней, после «survived» — 8
export const LOSS = Array.from({ length: 8 }, (_, i) => K.dog + .25 + i * (K.bad + .5 - K.dog - .25) / 7);
const livesAt = (t: number) => t >= K.surv ? Math.min(8, 1 + Math.floor((t - K.surv) / .07)) : 9 - LOSS.filter((x) => t >= x).length;
const KOStamp: React.FC<{ t: number; at: number }> = ({ t, at }) => { const u = t - at; if (u < 0 || u > .5) return null; const k = clamp(u / .1);
  return <AbsoluteFill style={{ pointerEvents: 'none' }}><AbsoluteFill style={{ background: '#fff', opacity: (1 - k) * .8 }} />
    <div style={{ position: 'absolute', top: 760, width: '100%', textAlign: 'center', transform: `scale(${2.4 - 1.4 * k}) rotate(-8deg)` }}><span style={{ fontFamily: 'Alfa', fontSize: 300, color: '#e8301c', WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', textShadow: '0 20px 0 rgba(0,0,0,.5)' }}>K.O.</span></div></AbsoluteFill>; };
const MKOv: React.FC<{ t: number }> = ({ t }) => t < MK.arena || t >= L('s6') ? null : <><MKHud t={t} u={t - MK.arena} /><Flawless t={t} at={MK.fv + .06} dur={L('s6') - MK.fv - .06} y={760} d2={.84} /></>;

// архивные фото (авторы — в подписи рамки и в assets/CREDITS.md)
export const PHOTOS: PhotoSpec[] = [
  { src: 'photos/talkeetna-sign.jpg', at: L('s1') - .05, dur: at('s1', 'lot') - L('s1') - .2, ar: 4 / 3, w: 430, x: 285, y: 520, rot: -4, caption: 'TALKEETNA TODAY', credit: 'Photo: jmorgan · CC BY-SA 2.0', tag: 'TODAY' },
  { src: 'photos/talkeetna-nagleys.jpg', at: L('s1') + .3, dur: at('s1', 'lot') - L('s1') - .55, ar: 1024 / 681, w: 450, x: 790, y: 560, rot: 3.5, caption: "NAGLEY'S STORE", credit: 'Photo: DenaliNPS · CC BY 2.0', tag: 'TODAY' },
  { src: 'photos/stubbs-counter.jpg', at: L('s3') - .05, dur: at('s3', 'sit') - L('s3') - .05, ar: 4 / 3, w: 500, x: 760, y: 390, rot: 4, caption: 'HIS OFFICE: NAGLEY\'S', credit: 'Photo: Rick Fogerty · CC BY-NC 2.0' },
  { src: 'photos/stubbs-pool.jpg', at: K.tour - .05, dur: 1.75, ar: 4 / 3, w: 500, x: 320, y: 420, rot: -4, caption: 'VISITORS VS. THE MAYOR', credit: 'Photo: t-dawg · CC BY-NC-SA 2.0' },
  { src: 'photos/stubbs-car.jpg', at: K.kept - .05, dur: K.you5 - K.kept - .05, ar: 4 / 3, w: 460, x: 285, y: 345, rot: -3, caption: 'ON DUTY · 2006', credit: 'Photo: the queen of subtle · CC BY-SA 2.0', tag: 'REAL PHOTO' },
];

const Vig: React.FC<{ a?: number }> = ({ a = .55 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,${a}) 100%)` }} />;

const Chat: React.FC<{ t: number; u: number; who: string; msg: string; col: string; sub?: string }> = ({ t, u, who, msg, col, sub }) => {
  const k = pop(clamp((u - .2) / .4));
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      <g transform={`translate(540,${1180 + Math.sin(t * 1.3) * 8}) rotate(${-4 + Math.sin(t * .9) * 1.5})`}>
        <rect x={-230} y={-430} width={460} height={860} rx={60} fill="#111" /><rect x={-210} y={-410} width={420} height={820} rx={46} fill="#f2f2f7" />
        <circle cx={0} cy={-300} r={56} fill={col} /><text x={0} y={-282} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={50} fill="#fff">{who[0]}</text>
        <text x={0} y={-212} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={32} fill="#111">{who}</text>
        <g transform={`translate(0,${-60}) scale(${k})`} opacity={clamp(k)}><rect x={-185} y={-60} width={330} height={sub ? 150 : 110} rx={30} fill="#e5e5ea" />
          <text x={-160} y={-8} fontFamily="Mont" fontWeight={700} fontSize={30} fill="#111">{msg}</text>{sub && <text x={-160} y={36} fontFamily="Mont" fontWeight={700} fontSize={30} fill="#111">{sub}</text>}</g>
        <path d="M-260,180 C-300,120 -280,40 -230,30 L-200,60 C-220,120 -210,170 -190,220 Z" fill="#e8b48f" /><path d="M260,250 C300,190 290,110 240,100 L205,130 C220,190 215,240 195,290 Z" fill="#dda47e" />
      </g>
    </svg>
  );
};

const CouchSet: React.FC<{ t: number; u: number; phone: React.ReactNode; shake?: number }> = ({ t, u, phone, shake = 0 }) => {
  const c = couchCam(u); const cam = { ...c, x: c.x + Math.sin(t * 70) * 30 * shake, y: c.y + Math.cos(t * 60) * 30 * shake, z: c.z + shake * 200 };
  return <><Stage cam={cam} bg="#141626"><Layer z={-600}><CouchBack t={t} /></Layer><Layer z={-150}><CouchLegs t={t} /></Layer><Layer z={150}><CouchBelly t={t} /></Layer><Layer z={380}>{phone}</Layer></Stage><Vig a={.6} /></>;
};

const OfficeSet: React.FC<{ t: number; cam: ReturnType<typeof officeCam>; spin?: number; u?: number; cat?: Record<string, unknown>; slam?: number; extra?: React.ReactNode }> = ({ t, cam, spin = 1, u = 5, cat, slam = 0, extra }) => (
  <><Stage cam={cam} bg="#2a160c">
    <Layer z={-700}><OfficeBack t={t} /></Layer><Layer z={-650} noBlur><Rays t={t} /></Layer>
    <Layer z={0} noBlur><Chair t={t} spin={spin} u={u} cat={cat} /></Layer>
    {extra}
    <Layer z={180}><Desk t={t} slam={slam} /></Layer><Layer z={420}><Dust t={t} /></Layer>
  </Stage><Vig /></>
);

export const Full: React.FC = () => {
  const t = useCurrentFrame() / FPS; let s: React.ReactNode; let capY = 1560; let sh = 0;
  const imp = [K.slam, K.zero, K.kitten, K.dog, K.bad, K.exist, K.dont + .55];
  imp.forEach((c) => { if (t >= c) sh += Math.exp(-(t - c) * 10); });

  if (t < L('h3')) { // хук + 20 лет
    const spin = clamp((t - .1) / .75); const lick = t > K.lick && t < L('h2') ? eout(clamp((t - K.lick) / .3)) * (1 - eout(clamp((t - (L('h2') - .3)) / .25))) : 0;
    const push = eio(clamp((t - K.lick + .1) / .45)) * (1 - eio(clamp((t - L('h2') + .2) / .3)));
    const c = officeCam(t); const cam = { ...c, z: c.z + push * 520, y: c.y - push * 150 };
    s = <><OfficeSet t={t} cam={cam} spin={spin} u={t} slam={t > K.slam ? t - K.slam : 0}
      extra={lick > 0 ? <Layer z={10} noBlur><svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform="translate(540,720) scale(1.18)"><Cat id="lk" t={t} lid={.75} lick={lick} turn={.15} tilt={8} /></g></svg></Layer> : null} />
      {t > L('h2') && <div style={{ position: 'absolute', top: 170, width: '100%', textAlign: 'center', transform: `scale(${pop(clamp((t - L('h2')) / .3))})` }}>
        <span style={{ display: 'inline-block', background: '#c0392b', color: '#fff', fontFamily: 'Mont', fontWeight: 900, fontSize: 96, padding: '0 30px 8px', borderRadius: 20, boxShadow: '0 14px 0 #7a1c14' }}>{Math.round(lerp(1997, 2017, eio(clamp((t - L('h2')) / 1.4))))}</span></div>}</>;
  } else if (t < L('s1')) { const u = t - L('h3'); capY = 650; s = <CouchSet t={t} u={u} phone={<Phone t={t} u={u} />} />; }
  else if (t < L('s2')) { // Талкитна
    const u = t - L('s1'); const cam = { x: u * 30 - 40, y: -40 + u * 4, z: u * 90, ry: -2 + u * .6, focus: -250, dof: .008 };
    s = <><Stage cam={cam} bg="#6d8fb8">
      <Layer z={-1000}><TownSky t={t} /></Layer><Layer z={-600}><TownTrees /></Layer><Layer z={-250}><TownStreet t={t} /></Layer>
      {t > K.moose - .3 && <Layer z={-60}><Moose t={t} x={lerp(-300, 1300, clamp((t - K.moose + .3) / 3.2))} /></Layer>}
      {t > K.zero && <Layer z={250} noBlur><Candidates u={t - K.zero} /></Layer>}
      <Layer z={300}><Snow t={t} n={60} big={1.6} /></Layer>
    </Stage>
      <div style={{ position: 'absolute', top: 190, width: '100%', textAlign: 'center', transform: `scale(${pop(clamp(u / .4))})` }}><span style={{ background: '#2c4a3a', color: '#fff', fontFamily: 'Mont', fontWeight: 900, fontSize: 54, padding: '10px 28px', borderRadius: 12, border: '6px solid #fff' }}>TALKEETNA, ALASKA · 1997</span></div><Vig a={.35} /></>;
  } else if (t < L('s3')) { // бюллетени
    const u = t - L('s2'); const big = clamp((t - K.they + .1) / .35);
    const cam = { x: 0, y: 0, z: u * 60, ry: Math.sin(u) * 3, focus: 0, dof: .01 };
    s = <><Stage cam={cam} bg="#1d2c4a">
      <Layer z={-800}><svg width={1080} height={1920}><defs><radialGradient id="bb" cx=".5" cy=".4" r=".7"><stop offset="0" stopColor="#3a5a8a" /><stop offset="1" stopColor="#0f1830" /></radialGradient></defs><rect x={-400} y={-400} width={1880} height={2720} fill="url(#bb)" /></svg></Layer>
      {Array.from({ length: 14 }, (_, i) => { const z = -700 + ((u * 420 + i * 110) % 1100); const x = (i * 263) % 900 - 100; const y = (i * 397) % 1500;
        return <Layer key={i} z={z}><div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${i * 37 + u * 60 * (i % 2 ? 1 : -1)}deg) scale(.55)`, opacity: big ? 1 - big * .7 : 1 }}><Ballot /></div></Layer>; })}
    </Stage>
      {big > 0 && <div style={{ position: 'absolute', left: 280, top: 360, transform: `scale(${1.0 * pop(big)}) rotate(${-4 + 4 * big}deg)`, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.6))' }}><Ballot big check={clamp((t - K.kitten) / .25)} name="STUBBS" /></div>}
      {t > K.kitten && <svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform={`translate(800,${1180}) scale(${.55 * pop(clamp((t - K.kitten) / .3))}) rotate(10)`}><Cat id="kit" t={t} suit={false} kitten={1} lid={0} look={[-.4, 0]} smirk={.3} /></g></svg>}
      <Vig /></>;
  } else if (t < K.mom - .1) { // магазин
    const u = t - L('s3'); const push = eio(clamp((t - K.job) / .6));
    const tp = eio(clamp((t - K.tour) / .35)); const cam = { x: push * 40 - tp * 120, y: -push * 120 + tp * 60, z: u * 40 + push * 380 - tp * 260, ry: Math.sin(u * .6) * 2 - tp * 6, rz: tp * -2, focus: 0, dof: .012 };
    s = <><Stage cam={cam} bg="#5a3a24">
      <Layer z={-500}><StoreBack t={t} /></Layer>
      <Layer z={-40} noBlur><svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform="translate(540,880) scale(1.05)"><Cat id="st" t={t} suit lid={t > K.job ? .55 : .3} turn={Math.sin(t * .6) * .2} tilt={t > K.job ? 10 : 0} smirk={.9} look={t > K.tour ? [-.6, .2] : [0, 0]} /></g></svg></Layer>
      <Layer z={60}><Counter t={t} /></Layer>
      {t > K.tour - .2 && <Layer z={320}><Tourists t={t} u={t - K.tour} /></Layer>}
    </Stage>
      {t > K.tour && Math.floor((t - K.tour) * 7) % 5 === 0 && <AbsoluteFill style={{ background: '#fff', opacity: .35 }} />}
      <Vig /></>;
  } else if (t < L('s4')) { const u = t - K.mom; capY = 650; s = <CouchSet t={t} u={u + 3} phone={<Chat t={t} u={u} who="Mom" msg="maybe next year" col="#34c759" sub="busy :)" />} />; }
  else if (t < K.surv) { // собака
    const u = t - L('s4'); const red = .35 + .25 * Math.abs(Math.sin(t * 8)) * (t > K.dog ? 1 : 0);
    const cam = { x: Math.sin(t * 50) * 6 * (t > K.dog ? 1 : 0), y: -60, z: 200 + u * 120, focus: 0, dof: .01 };
    s = <><Stage cam={cam} bg="#2a0a0a">
      <Layer z={-500}><StoreBack t={t} /></Layer>
      <Layer z={-40} noBlur><svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform="translate(540,880) scale(1.05)"><Cat id="dg" t={t} suit lid={0} look={[-.8, -.2]} ear={1} mouth={t > K.dog ? .8 : 0} smirk={0} tilt={-6} /></g></svg></Layer>
      <Layer z={60}><Counter t={t} /></Layer>
      {t > K.dog - .2 && <Layer z={200} noBlur><Dog u={t - K.dog + .2} t={t} /></Layer>}
    </Stage>
      <AbsoluteFill style={{ background: '#b00010', mixBlendMode: 'multiply', opacity: red }} />
      {t > K.bad && <svg width={1080} height={1920} style={{ position: 'absolute' }}>{[[540, 900, 120, -400], [540, 900, 980, 200], [540, 900, 300, 1500], [540, 900, 900, 1300], [540, 900, -50, 700]].map(([a, b, c, d], i) => <polyline key={i} points={`${a},${b} ${(a + c) / 2 + 40},${(b + d) / 2 - 30} ${c},${d}`} stroke="#fff" strokeWidth={6} fill="none" opacity={.85} />)}</svg>}
      <Vig a={.75} /></>;
  } else if (t < K.back) { // ветклиника
    const u = t - K.surv; const cam = { x: 0, y: -40, z: 100 + u * 60, focus: 0, dof: .01 };
    s = <><Stage cam={cam} bg="#bfe3df"><Layer z={-400}><VetBack /></Layer>
      <Layer z={-20} noBlur><svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform="translate(540,900) scale(1.05)"><Cat id="vt" t={t} suit={false} cone={1} lid={.6} smirk={.2} tilt={4} /></g></svg></Layer>
      <Layer z={250}><Cards t={t} u={u} /></Layer></Stage><Vig a={.35} /></>;
  } else if (t < K.you4) { // снова на работе — в конусе
    const c = officeCam(t - K.back); s = <OfficeSet t={t} cam={{ ...c, z: c.z + 200, y: c.y - 60 }} cat={{ id: 'cn', cone: 1, lid: .45, smirk: 1 }} />;
  } else if (t < L('s5')) { const u = t - K.you4; s = <><PaperCut t={t} u={u} /><Vig a={.5} /></>; capY = 1600; }
  else if (t < K.kept) { // сертификат
    const u = t - L('s5'); const cam = { x: 0, y: 0, z: u * 70, ry: Math.sin(u * .8) * 3, rx: 4, focus: 0, dof: 0 };
    s = <><Stage cam={cam} bg="#20263a"><Layer z={0}><Certificate t={t} stamp={t > K.exist ? t - K.exist : 0} /></Layer></Stage>
      {t > K.exist && t < K.exist + .25 && <AbsoluteFill style={{ background: '#d01e2a', opacity: .3 * (1 - (t - K.exist) / .25) }} />}<Vig /></>;
    capY = 1640;
  } else if (t < K.you5) { // ухмылка: фальшивая работа
    const c = officeCam(t - K.kept); s = <OfficeSet t={t} cam={{ ...c, z: c.z + 260, y: c.y - 40 }} cat={{ id: 'fk', lid: .5, smirk: 1, tilt: 8, look: [.3, 0] }} />;
  } else if (t < MK.arena) { const u = t - K.you5; const z = eio(clamp((t - MK.zoom) / (MK.ko - MK.zoom))); capY = t >= MK.zoom ? 1560 : 650; s = <><CouchSet t={t} u={u + 5} phone={<Chat t={t} u={u} who="HR" msg="Your employment" col="#e8402f" sub="is terminated." />} /><AbsoluteFill style={{ background: '#000', opacity: z * .7 }} /></>; }
  else if (t < L('s6')) { s = <MKArena t={t} u={t - MK.arena} />; }
  else if (t < K.newcat) { const u = t - L('s6'); s = <><Memorial2 t={t} u={u} /><Vig a={.55} /></>; }
  else if (t < K.get) { // новый кот
    const u = t - K.newcat; const c = officeCam(u);
    s = <OfficeSet t={t} cam={{ ...c, z: c.z + 120 }} spin={clamp((u - .05) / .6)} u={u + 1.2} cat={{ id: 'dn', coat: 'grey', kitten: .7, lid: .1, smirk: .4, suit: true }} />;
  } else if (t < K.dont + .45) { const u = t - K.get; capY = 1560; s = <CouchSet t={t} u={u + 8} shake={clamp(u / .3) * .9} phone={<Phone t={t} u={4} />} />; }
  else { // финал: удар молотка + CTA
    const u = t - K.dont - .45; const c = officeCam(u); const g = K.dont + .55;
    s = <><OfficeSet t={t} cam={{ ...c, z: c.z + 300 - u * 60, y: c.y - 90 }} cat={{ id: 'fn', lid: .5, smirk: 1 }} slam={t > g ? t - g : 0} />
      {t >= L('c1') && <CtaBoard t={t} u={t - L('c1')} k={{ like: at('c1', 'like') - L('c1'), com: at('c1', 'comment') - L('c1'), fol: at('c1', 'follow') - L('c1'), four: at('c1', 'four') - L('c1'), still: at('c1', 'still') - L('c1'), loser: at('c1', 'loser') - L('c1') }} />}</>;
  }


  // ── фишки поверх ──
  const W2 = (id: string, w: string) => at(id, w);
  const rows = [{ at: W2('h3', 'since'), label: 'years in office', a: '20', b: '0' },
    { at: K.mom + 1.0, label: 'fans', a: 'THE WORLD', b: 'MOM: BUSY' },
    { at: W2('s4', 'paper'), label: 'injury', a: 'DOG → WORK', b: 'CUT → SICK' },
    { at: W2('s5', 'months'), label: 'job', a: 'FAKE · 20 YRS', b: 'REAL · 6 MO' }];
  const couch = (t >= L('h3') && t < L('s1')) || (t >= K.mom - .1 && t < L('s4')) || (t >= K.you4 && t < L('s5')) || (t >= K.you5 && t < MK.arena) || (t >= K.get && t < K.dont + .45);
  const sbZoom = t >= MK.zoom && t < MK.arena ? eio(clamp((t - MK.zoom) / (MK.ko - MK.zoom))) : 0;
  const sbShow = couch ? clamp(Math.min((t - [L('h3'), K.mom - .1, K.you4, K.you5, K.get].filter((x) => t >= x).slice(-1)[0]) / .3, 1)) : 0;
  const lives = livesAt(t);
  const ov = <>
    <Intro t={t} at={.95} dur={1.05} name="STUBBS" lines={['MAYOR · TALKEETNA, ALASKA', 'NO TAIL. NO FUCKS GIVEN.']} />
    {sbShow > 0 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '540px 330px', transform: `translateY(${sbZoom * 620}px) scale(${1 + sbZoom * 1.6})`, filter: t > MK.ko ? `blur(${(t - MK.ko) * 30}px) brightness(${1 + (t - MK.ko) * 4})` : undefined }}><Scoreboard t={t} rows={rows} show={sbShow} /></div>}
    <BigNum t={t} at={W2('s1', 'under')} dur={1.5} from={0} to={900} pre="~" post="PEOPLE. THAT'S IT." y={820} />
    <Tag t={t} at={K.moose + .2} dur={1.2} title="WILDLIFE" text="Moose. Also not running." x={420} y={560} col="#7dffa5" side={1} rot={3} />
    <Tag t={t} at={L('s2') + .5} dur={2.8} title="FACT CHECK ⚠" text="Locals say the write-in vote never happened. Legend anyway." y={200} col="#ff6b6b" />
    <Dossier t={t} at={W2('s3', 'sit')} dur={K.tour - W2('s3', 'sit') - .05} rows={[['BORN', 'APR 12, 1997'], ['MAYOR SINCE', 'JUL 18, 1997'], ['AGE IN OFFICE', '3 MONTHS'], ['BREED', 'PART-MANX'], ['TAIL', 'STUBBY → "STUBBS"'], ['SALARY', '$0'], ['APPROVAL', '100%']]} />
    <WorldMap t={t} at={K.tour + 1.7} dur={K.mom - .1 - K.tour - 1.7} />
    <Tag t={t} at={L('s4') + .05} dur={1.3} title="INCIDENT REPORT · 2013" text="Dog vs. Mayor." y={420} col="#ff3b3b" />
    <Lives t={t} show={t >= K.dog - .2 && t < K.you4 ? clamp((t - K.dog + .2) / .25) : 0} n={lives} label={lives === 9 ? 'CAT LIVES: 9' : lives === 1 && t < K.surv ? 'LAST LIFE!!!' : t >= K.surv ? 'SURVIVED · LIVES LEFT: 8' : `CAT LIVES: ${lives}`} />
    <MKOv t={t} />
    <KOStamp t={t} at={MK.ko} />
    {t >= K.back && t < K.you4 && <Tag t={t} at={K.back} dur={K.you4 - K.back} title="STATUS" text="Back at work. In a cone." y={420} col="#7dffa5" />}
    <Tag t={t} at={W2('s5', 'talkeetna')} dur={2.4} title="FACT" text="Talkeetna is unincorporated. No city government. No mayor. Ever." y={170} col="#4fd9ff" />
    <Tag t={t} at={W2('s6', 'died') + .4} dur={3.1} title="1997 – 2017" text="20 years, 3 months. ≈96 in human years." y={240} col="#ffd23f" />
    <Intro t={t} at={K.newcat + .7} dur={K.get - K.newcat - .75} name="DENALI" lines={['NEW MAYOR. ALSO A CAT.', 'SALARY: STILL $0']} col="#9fd6ff" side={-1} />
    <Glitch t={t} at={L('s5') - .05} /><Glitch t={t} at={K.exist} dur={.25} />
  </>;
  // удар-наезд на ключевых словах
  const pz = WORDS.reduce((a, w) => a + (HL.test(w.w) && t >= w.s ? Math.exp(-(t - w.s) * 9) : 0), 0);
  const cuts = [...SW.map((x) => x[0]), L('s2'), L('s3'), K.surv, K.back, K.kept, MK.arena, L('s6'), K.newcat, K.get, K.dont + .45];
  const dc = Math.min(...cuts.map((c) => Math.abs(t - c))); const whip = clamp(1 - dc / .09);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 83) * 18 * sh}px,${Math.cos(t * 71) * 18 * sh}px) scale(${1 + whip * .06 + pz * .045}) rotate(${pz * .8 * Math.sin(t * 3)}deg)`, filter: whip ? `blur(${whip * 12}px) brightness(${1 + whip * .8})` : undefined }}>{s}</AbsoluteFill>
      {ov}
      {PHOTOS.map((p, i) => <ArchivePhoto key={i} t={t} p={p} />)}
      <Caps t={t} y={capY} />
    </AbsoluteFill>
  );
};
