// CLONES v7 «Глубина+»: герой-вырезка с белой обводкой, огромное 3D-слово за ним, цветные силуэты-клоны, лучи, каракули, чипы.
// На каждую фразу своя фишка. Рамки CLIP #NN — места под фрагменты фильма и стримов (public/vid/<file>, см. assets/requests/clones.md).
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import '../fonts';
import TL from './timeline7.json';
import { FPS, clamp, eout, pop } from './lib';
import { subsFor, Emoji, Slam } from './Tik';
const Subs = subsFor(TL);
import { Win } from './Styles2';
import { AR, Back, Rays, Dots, B3, HeroX, Echo, Doodle, HandT, Chip, Confetti, Clock, SEAL, Sil, Grain, Vig, Flash, Punch } from './Rich';

export const DUR7 = Math.round((TL.end + .4) * FPS);
const L = (id: string) => +TL.lines.find((x) => x.id === id)!.t;
const at = (id: string, w: string) => +TL.lines.find((x) => x.id === id)!.words.find((x) => String(x[0]).toLowerCase().startsWith(w))![1];
const has = (f: string) => getStaticFiles().some((x) => x.name === f);
const Y = '#ffd23f'; const FULL: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 };
Object.assign(AR, { herm_close: 437 / 423, kungfu_fire: 1100 / 720, tower_harness: 630 / 720, bumstead: 882 / 560, herm_hug: 940 / 511 });

// ── рамка под видеофрагмент: есть файл — играет он, нет — фото и метка CLIP #NN ──
const Clip: React.FC<{ n: string; file: string; img: string; pos?: string; x: number; y: number; w: number; h: number; r?: number; u: number; start?: number; label: string; vol?: number }> = ({ n, file, img, pos = '50% 30%', x, y, w, h, r = -2, u, start = 0, label, vol = 0 }) => {
  const k = pop(clamp(u / .35)); const v = has(`vid/${file}`); const f0 = useCurrentFrame() - Math.round(Math.max(0, u) * FPS); const fit: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos };
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${r}deg) scale(${k})`, border: '12px solid #fff', borderRadius: 34, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,.65)', background: '#000' }}>
    {v ? <Sequence from={f0} layout="none"><OffthreadVideo src={staticFile(`vid/${file}`)} startFrom={Math.round(start * FPS)} volume={vol} style={fit} /></Sequence>
      : <><Img src={staticFile(img)} style={{ ...fit, transform: `scale(${1.05 + u * .03})` }} />
        <div style={{ position: 'absolute', left: 18, top: 18, fontFamily: 'Mont', fontWeight: 900, fontSize: 34, color: '#fff', background: '#e8202a', padding: '8px 18px', borderRadius: 12 }}>▶ CLIP #{n}</div>
        <div style={{ position: 'absolute', left: 18, bottom: 18, right: 18, fontFamily: 'Mont', fontWeight: 700, fontSize: 28, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '8px 16px', borderRadius: 10 }}>{label}</div></>}
  </div>;
};
const CardPop: React.FC<{ t: number; at0: number; x: number; y: number; w: number; r?: number; bg?: string; children: React.ReactNode }> = ({ t, at0, x, y, w, r = 0, bg = '#fff', children }) => { const u = t - at0; if (u < 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, borderRadius: 28, padding: '18px 28px', fontFamily: 'Mont', fontWeight: 900, fontSize: 52, color: '#111', transform: `rotate(${r}deg) scale(${pop(clamp(u / .3))})`, boxShadow: '0 14px 0 rgba(0,0,0,.35)' }}>{children}</div>; };
const Hero: React.FC<{ n: string; c: string; u: number; t: number; word: string; s?: number; wy?: number; wc?: string; wd?: string; h?: number; cx?: number; echo?: boolean | number; font?: string; ray?: string }> = ({ n, c, u, t, word, s = 300, wy = 220, wc = Y, wd = '#6a3a00', h = 1300, cx = .5, echo, font, ray = '#ffd23f' }) =>
  <><Back n={n} c={c} /><Rays t={t} c={ray} /><Dots o={.2} /><B3 text={word} y={wy} s={s} c={wc} d={wd} u={u} font={font} ls={font ? 0 : -4} />
    {echo !== undefined && echo !== false && <Echo n={n} u={typeof echo === 'number' ? echo : u} h={h} cx={cx} />}<HeroX n={n} u={u} h={h} cx={cx} /></>;

type Sc = { from: number; gap?: boolean; subY?: number; draw: (t: number, u: number) => React.ReactNode };
const T = { relax: at('hook', 'relax'), herm: at('hook', 'hermione'), every: at('year3', 'every'), same: at('year3', 'same'), how: at('ron', 'how'), nope: at('turner', 'nope'), tt: at('turner', 'time'), dec: at('series', 'december'),
  mand: at('china', 'mandarin'), three: at('months', 'three'), ind: at('award', 'indonesian'), films: at('obama', 'films'), inind: (() => { const w = TL.lines.find((x) => x.id === 'obama')!.words; return +w[w.findIndex((x) => String(x[0]).toLowerCase().startsWith('films')) + 1][1]; })(), pj: at('skinny', 'polyjuice'), now: at('pullup', 'now'), mr: at('pullup', 'mr'),
  one: at('count', 'one'), which: at('board', 'which'), need: at('nap', 'need'), napw: at('nap', 'nap'), two: at('nap', 'two'), just: at('will', 'just'), magic: at('will', 'magic'), tell: at('cta', 'tell'), comments: at('cta', 'comments') };
const CN = ['japan', 'korea', 'tower_flag', 'philippines', 'thailand', 'indo_flag', 'bali', 'greatwall', 'muaythai', 'pacquiao', 'kungfu_fire', 'hangzhou_crowd', 'shaolin'];

const S: Sc[] = [
  // 1 · хук: клоны расходятся
  { from: 0, draw: (t, u) => <><Hero n="tower_flag" c="#c8141e" u={u} t={t} word="CLONE?" s={330} wy={250} h={1250} echo /><Chip text="🔴 LIVE · Shanghai · 340 m" x={60} y={150} u={u} />
    <Doodle d="M860,700 C820,800 760,860 690,900 M690,900 l50,-10 M690,900 l20,-45" u={u} at={.35} /><HandT text={'the real\none?'} x={790} y={560} u={u} at={.5} s={70} r={8} /></> },
  // 2 · «Relax»: стоп-кадр, клоны схлопываются, всё серое
  { from: T.relax - .05, draw: (t, u) => <><div style={{ ...FULL, filter: `grayscale(${clamp(u / .15)})` }}><Hero n="tower_flag" c="#555" u={1} t={t} word="CLONE?" s={330} wy={250} h={1250} echo={Math.max(0, .6 - u * 1.5)} /></div>
    <Emoji t={t} at0={T.relax} e="⏸️" x={540} y={1080} s={200} /><HandT text="record scratch" x={560} y={1180} u={u} at={.15} s={56} r={-4} /></> },
  // 3 · Гермиона «first»
  { from: T.herm - .05, subY: 640, draw: (t, u) => <><Hero n="herm_close" c="#4b2a8a" u={u} t={t} word="FIRST." s={300} wy={220} wc="#ffe08a" h={1150} ray="#ffd27a" /><Emoji t={t} at0={T.herm + .25} e="🤓☝️" x={830} y={1050} s={170} /><Chip text="🪄 Hogwarts · 2004" x={60} y={150} u={u} bg="rgba(60,20,120,.6)" /></> },
  // 4 · 3 урока в 9:00 — CLIP #04
  { from: L('year3'), subY: 1590, draw: (t, u) => <><Back n="herm_ward" c="#3b1d7a" /><Rays t={t} c="#ffd27a" /><Dots o={.18} />
    <Clip n="04" file="clones-04-hogwarts.mp4" img="img/three_herm.jpg" x={80} y={180} w={920} h={620} r={-2} u={u} label="PoA: Hermione appears out of nowhere" />
    {[['📜 ANCIENT RUNES', '9:00'], ['🔮 DIVINATION', '9:00'], ['🔢 ARITHMANCY', '9:00']].map(([a, b], i) => <CardPop key={a} t={t} at0={T.every + i * .22} x={90} y={860 + i * 135} w={900} r={[-2, 1.5, -1][i]}>{a}<span style={{ float: 'right', color: '#e8202a' }}>{b}</span></CardPop>)}
    <Slam t={t} at0={T.same} text="1 GIRL · 3 ROOMS 🤯" y={1270} c={Y} s={96} r={-6} /></> },
  // 5 · Рон: «HOW?!»
  { from: L('ron'), draw: (t, u) => <><Back n="herm_class" c="#b01020" /><Rays t={t * 2} c="#ff8a3d" /><Dots /><B3 text="HOW?!" y={200} s={380} c="#fff" d="#5a0000" u={t > T.how ? t - T.how : 0} />
    <Img src={staticFile('cut/r_ron.png')} style={{ position: 'absolute', left: 90, top: 700, width: 900, transform: `scale(${pop(clamp(u / .3)) * (t > T.how ? 1.15 : 1)}) rotate(-3deg)`, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.6))' }} />
    {t > T.how && ['?', '?', '?'].map((q, i) => <HandT key={i} text={q} x={[120, 860, 780][i]} y={[760, 700, 1180][i]} u={t - T.how} at={i * .1} s={180} r={[-15, 12, 20][i]} c={Y} />)}</> },
  // 6 · «A clone? Nope.» — три Гермионы, крестик
  { from: L('turner'), draw: (t, u) => { const no = t > T.nope; return <><Hero n="herm_ward" c="#4b2a8a" u={u} t={t} word={'A\nCLONE?'} s={280} wy={180} wc="#ffe08a" h={1350} cx={.52} echo={no ? Math.max(0, .6 - (t - T.nope) * 2) : u} ray="#b08cff" />
    {no && <><div style={{ ...FULL, background: 'rgba(200,0,0,.25)' }} /><Slam t={t} at0={T.nope} text="❌" y={950} c="#fff" s={300} r={-8} /></>}</>; } },
  // 7 · маховик времени — CLIP #01 + часы назад + REWIND
  { from: T.tt - .1, draw: (t, u) => <><Back n="herm_ward" c="#7a4a00" /><Rays t={-t * 3} c="#ffe08a" /><div style={{ position: 'absolute', left: 0, top: 120, width: 1080, height: 1080, transform: 'scale(1.3)' }}><Clock u={u * 2} /></div>
    <Clip n="01" file="clones-01-timeturner.mp4" img="img/herm_ward.jpg" pos="62% 40%" x={110} y={380} w={860} h={760} r={3} u={u} label="PoA: the time-turner reveal" />
    <Chip text="◀◀ REWIND · 3 hours" x={60} y={180} u={u} bg="rgba(120,70,0,.7)" /><div style={{ position: 'absolute', left: 780, top: 1100, fontSize: 200, transform: `rotate(${u * 300}deg)` }}>⏳</div></> },
  // 8 · сериал HBO — CLIP #05 + календарь
  { from: L('series'), draw: (t, u) => <><Back n="hbo_trio" c="#1a1a3a" /><Rays t={t} c="#8fb0ff" /><Dots o={.15} />
    <Clip n="05" file="clones-05-hbo.mp4" img="img/hbo_trio.jpg" x={70} y={200} w={940} h={700} r={-2} u={u} label="HBO series teaser" />
    {t > T.dec && <div style={{ position: 'absolute', left: 330, top: 870, width: 420, borderRadius: 30, overflow: 'hidden', background: '#fff', transform: `perspective(800px) rotateX(${(1 - eout(clamp((t - T.dec) / .4))) * 90}deg) rotate(-5deg)`, transformOrigin: '50% 0', boxShadow: '0 20px 40px rgba(0,0,0,.5)', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900 }}>
      <div style={{ background: '#e8202a', color: '#fff', fontSize: 60, padding: 10 }}>DEC</div><div style={{ fontSize: 220, lineHeight: 1.1, color: '#111' }}>25</div></div>}
    <Chip text="📺 HBO · new series" x={60} y={120} u={u} /></> },
  // 9 · «в реальной жизни» — глитч, монах 🤫
  { from: L('real'), draw: (t, u) => <><Hero n="shaolin" c="#d01818" u={u} t={t} word={'REAL\nLIFE'} s={320} wy={170} h={1300} />
    {u < .3 && <div style={{ ...FULL, background: 'repeating-linear-gradient(transparent 0 40px, rgba(255,0,90,.5) 40px 70px, rgba(0,255,255,.4) 70px 90px)', transform: `translateX(${Math.sin(u * 90) * 40}px)` }} />}
    <Emoji t={t} at0={L('real') + .4} e="🤫" x={850} y={1000} s={170} /></> },
  // 10 · Шанхай — CLIP #02, потом «大家好!» и игровое окно
  { from: L('china'), draw: (t, u) => t < T.mand - .3 ? <><Back n="tower_flag" c="#c8141e" /><Rays t={t} c="#ffd23f" /><Dots o={.18} />
      <Clip n="02" file="clones-02-mandarin.mp4" img="img/tower_flag.jpg" pos="50% 22%" x={70} y={180} w={940} h={1060} r={-1.5} u={u} label="Speed on the Shanghai tower: 大家好!" />
      <Chip text="📍 Jin Mao Tower · 340 m · China tour day 1" x={60} y={1270} u={u} /></>
    : <><Hero n="tower_flag" c="#d01818" u={t - T.mand + .3} t={t} word={'大家\n好!'} s={380} wy={140} wd="#7a0000" h={1250} font="ZH" />
      <Win x={40} y={1000} w={1000} h={230}><div style={{ fontSize: 38, lineHeight: 1.6 }}>SPEED used MANDARIN!<br /><span style={{ color: '#d82800' }}>It's super effective!</span></div></Win></> },
  // 11 · «за 3 месяца» — огонёк-серия + печать
  { from: L('months'), draw: (t, u) => { const n = Math.round(clamp((t - T.three) / .6) * 90); return <><Hero n="kungfu_fire" c="#c04000" u={u} t={t} word={`${n || 0}\nDAYS`} s={300} wy={150} wd="#5a1a00" h={1500} ray="#ffb03a" />
    <CardPop t={t} at0={T.three - .2} x={60} y={170} w={330} r={-6}><span style={{ fontSize: 80 }}>🔥</span> streak</CardPop><SEAL u={t - T.three + .2} at={.4} />
    <div style={{ position: 'absolute', left: 60, top: 1310, fontFamily: 'Mont', fontWeight: 700, fontSize: 34, color: '#fff', opacity: .85 }}>*according to fans</div></>; } },
  // 12 · награда — конфетти, потом CLIP #03 с переводом
  { from: L('award'), draw: (t, u) => t < T.ind - .2 ? <><Hero n="award" c="#a8761a" u={u} t={t} word={'STREAMER\nOF THE YEAR'} s={190} wy={200} wc="#fff" wd="#7a5200" h={1250} cx={.45} ray="#fff2b0" /><Confetti u={u} />
      <Chip text="🏆 Streamer Awards" x={60} y={110} u={u} bg="rgba(0,0,0,.6)" /></>
    : <><Back n="award" c="#8a5a10" /><Rays t={t} c="#fff2b0" /><B3 text={'TERIMA\nKASIH'} y={160} s={240} c="#fff" d="#7a5200" u={t - T.ind} /><Confetti u={u} n={30} />
      <Clip n="03" file="clones-03-indonesian.mp4" img="img/award.jpg" pos="38% 25%" x={120} y={520} w={840} h={600} r={2} u={t - T.ind + .2} label="Streamer Awards: speech in Indonesian" />
      <Chip text="🇮🇩 → 🇬🇧  “thank you, everyone”" x={60} y={1150} u={t - T.ind} bg="rgba(0,0,0,.7)" /></> },
  // 13 · Обама — входящий звонок, потом CLIP #06
  { from: L('obama'), draw: (t, u) => u < 1 ? <AbsoluteFill style={{ width: 1080, height: 1920, background: 'linear-gradient(#2c3e50,#000)', fontFamily: 'Mont', color: '#fff', textAlign: 'center' }}>
      <Rays t={t} c="#5a8aff" /><Img src={staticFile('img/obama.jpg')} style={{ position: 'absolute', left: 390, top: 420, width: 300, height: 300, borderRadius: 150, objectFit: 'cover', objectPosition: '85% 30%', border: '6px solid #fff', transform: `scale(${1 + .05 * Math.sin(u * 20)})` }} />
      <div style={{ position: 'absolute', top: 260, width: '100%', fontSize: 40, color: '#bbb' }}>incoming video call…</div><div style={{ position: 'absolute', top: 760, width: '100%', fontSize: 80, fontWeight: 900 }}>Barack Obama</div>
      <div style={{ position: 'absolute', top: 1060, left: 190, width: 170, height: 170, borderRadius: 85, background: '#ff3b30', fontSize: 80, lineHeight: '170px' }}>✕</div><div style={{ position: 'absolute', top: 1060, right: 190, width: 170, height: 170, borderRadius: 85, background: '#34c759', fontSize: 80, lineHeight: '170px', transform: `scale(${1 + .12 * Math.abs(Math.sin(u * 10))})` }}>✆</div></AbsoluteFill>
    : <><Back n="obama" c="#1c3a8a" /><Rays t={t} c="#8fb0ff" /><Dots o={.15} /><B3 text="OBAMA" y={150} s={300} c="#fff" d="#0a1a5a" u={u - 1} />
      <Clip n="06" file="clones-06-obama.mp4" img="img/obama.jpg" pos="50% 35%" x={140} y={330} w={800} h={1000} r={-2} u={u - 1} label="Video call with Obama, 16.11" />
      {t > T.films && <Chip text="🇮🇩 “Aku suka nonton film Indonesia”" x={60} y={1250} u={t - T.films} bg="rgba(0,0,0,.7)" />}
      {t > T.inind && <HandT text="fluent?! 😳" x={420} y={360} u={t - T.inind} at={0} s={80} r={-6} c={Y} />}</> },
  // 14 · худой Спид → оборотное зелье? шторка «до/после»
  { from: L('skinny'), draw: (t, u) => { const w = 1080 * (1 - eout(clamp((t - T.pj + .3) / .7))); return <><Back n="flex" c="#1d5a24" /><Rays t={t} c="#7dff6a" />
    <div style={{ position: 'absolute', left: 140, top: 190, width: 800, height: 1100, borderRadius: 34, overflow: 'hidden', border: '12px solid #fff', boxShadow: '0 30px 60px rgba(0,0,0,.6)' }}>
      <Img src={staticFile('img/sk_after.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 12%' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: w * 800 / 1080, height: '100%', overflow: 'hidden' }}><Img src={staticFile('img/sk_before.jpg')} style={{ width: 800, height: 1100, objectFit: 'cover', objectPosition: '50% 12%' }} /></div>
      <div style={{ position: 'absolute', left: w * 800 / 1080 - 6, top: 0, width: 12, height: '100%', background: '#fff' }} />
      <div style={{ position: 'absolute', left: 20, bottom: 20, fontFamily: 'Mont', fontWeight: 900, fontSize: 44, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '6px 18px', borderRadius: 14 }}>BEFORE</div>
      <div style={{ position: 'absolute', right: 20, bottom: 20, fontFamily: 'Mont', fontWeight: 900, fontSize: 44, color: '#111', background: '#7dff6a', padding: '6px 18px', borderRadius: 14 }}>AFTER</div></div>
    <Chip text="📸 real photos · before → after" x={60} y={110} u={u} /><B3 text="🧪" y={1050} s={200} c="#fff" d="#0b4010" u={t > T.pj ? t - T.pj : 0} /><HandT text="glow-up potion?!" x={560} y={1120} u={t - T.pj} at={0} s={90} c="#7dff6a" r={-8} /></>; } },
  // 15 · турник — CLIP #07 со счётчиком, потом Мистер Олимпия
  { from: L('pullup'), draw: (t, u) => t < T.now ? <><Back n="pullup" c="#1a1a1a" /><Rays t={t * 2} c="#7dff6a" /><Dots o={.2} />
      <Clip n="07" file="clones-07-pullup.mp4" img="img/pullup.jpg" pos="62% 30%" x={70} y={330} w={940} h={900} r={2} u={u} label="Speed doing pull-ups" />
      <B3 text={`${Math.floor(clamp((u - .2) / 1.4) * 100)} REPS`} y={130} s={190} c="#7dff6a" d="#0b4010" u={u} /></>
    : <><Back n="bumstead" c="#7a5a10" /><Rays t={t} c="#ffe08a" /><Dots o={.18} /><B3 text={'MR.\nOLYMPIA'} y={150} s={250} c="#ffe08a" d="#6a3a00" u={t - T.now} />
      <div style={{ position: 'absolute', left: 80, top: 640, width: 920, height: 640, border: '12px solid #fff', borderRadius: 30, overflow: 'hidden', transform: `rotate(2deg) scale(${pop(clamp((t - T.now) / .35))})`, boxShadow: '0 30px 60px rgba(0,0,0,.6)' }}><Img src={staticFile('img/bumstead.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', filter: 'brightness(1.45) contrast(1.1) saturate(1.15)' }} /></div><Emoji t={t} at0={T.mr + .3} e="🏆" x={880} y={1000} s={170} /><Chip text="📸 next to Chris Bumstead" x={60} y={110} u={t - T.now} /></> },
  // 16 · 13 стран за 40 дней — карточки-вспышки и счётчик, потом «ONE GUY.» с клонами
  { from: L('count'), draw: (t, u) => { const per = (T.one - L('count')) / 13; const i = Math.max(0, Math.min(12, Math.floor(u / per))); const uu = Math.max(0, u) % per;
    return t < T.one ? <><div style={{ ...FULL, background: ['#c8141e', '#1d5a9a', '#7a1b8a', '#0a7a4a'][i % 4] }} /><Rays t={t * 3} c="#fff" /><Dots o={.2} />
      <B3 text={`${i + 1}`} y={140} s={420} c={Y} d="#5a3a00" u={.5} />
      {Array.from({ length: i }, (_, k) => <div key={k} style={{ position: 'absolute', left: 140 + ((k * 73) % 120) - 60, top: 640 + ((k * 41) % 90) - 45, width: 800, height: 640, border: '14px solid #fff', borderRadius: 20, overflow: 'hidden', transform: `rotate(${((k * 37) % 24) - 12}deg)`, boxShadow: '0 20px 40px rgba(0,0,0,.5)' }}><Img src={staticFile(`img/${CN[k]}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%' }} /></div>)}
      <div style={{ position: 'absolute', left: 140, top: 640, width: 800, height: 640, border: '14px solid #fff', borderRadius: 20, overflow: 'hidden', transform: `rotate(${((i * 37) % 24) - 12}deg) scale(${1.6 - .6 * eout(clamp(uu / .1))})`, boxShadow: '0 30px 60px rgba(0,0,0,.6)' }}>
        <Img src={staticFile(`img/${CN[i]}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%' }} /></div>
      <Chip text={`✈️ day ${Math.round((i + 1) / 13 * 40)} / 40`} x={60} y={120} u={1} /></>
      : <Hero n="tower_harness" c="#c8141e" u={t - T.one} t={t} word={'ONE\nGUY.'} s={330} wy={160} h={1250} echo={Math.max(0, .8 - (t - T.one) * 1.6)} />; } },
  // 17 · викторина с голосованием
  { from: L('board'), draw: (t, u) => <><Back n="kungfu_crowd" c="#1f2a5a" /><Rays t={t} c="#8fb0ff" /><Dots o={.2} />
    <div style={{ position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 64, color: '#fff' }}>HOW DOES HE DO IT?</div>
    {[['CLONE', '🧬', 'clone', 34], ['TIME-TURNER', '⏳', 'time', 21], ['POLYJUICE', '🧪', 'polyjuice', 45]].map(([l, e, w, p], i) => { const k = at('board', w as string) - .05; if (t < k) return null; const hot = t > T.which && i === Math.floor(t * 8) % 3;
      return <div key={l as string} style={{ position: 'absolute', left: 70, right: 70, top: 330 + i * 200, height: 160, borderRadius: 80, background: '#fff', overflow: 'hidden', transform: `scale(${pop(clamp((t - k) / .3)) * (hot ? 1.05 : 1)})`, border: hot ? `8px solid ${Y}` : '8px solid #fff' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(p as number) * eout(clamp((t - k) / .6))}%`, background: hot ? Y : '#cfd8ff' }} />
        <div style={{ position: 'absolute', left: 40, top: 0, lineHeight: '144px', fontFamily: 'Mont', fontWeight: 900, fontSize: 60, color: '#111' }}>{e} {l}</div>
        <div style={{ position: 'absolute', right: 40, top: 0, lineHeight: '144px', fontFamily: 'Mont', fontWeight: 900, fontSize: 56, color: '#111' }}>{Math.round((p as number) * eout(clamp((t - k) / .6)))}%</div></div>; })}
    {t > T.which && <HandT text="you decide 👇" x={330} y={1000} u={t - T.which} at={0} s={110} c={Y} />}</> },
  // 18 · «а мы — две вещи и спать»
  { from: L('nap'), draw: (t, u) => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#fdfbf3', backgroundImage: 'repeating-linear-gradient(transparent 0 108px, #cfe0ff 108px 112px)' }}>
    <div style={{ position: 'absolute', top: 0, bottom: 0, left: 120, width: 6, background: '#ff9aa8' }} />
    <div style={{ position: 'absolute', left: 160, top: 200, fontFamily: 'Hand', fontSize: 100, color: '#111' }}>my to-do today:</div>
    {['wake up', 'coffee', 'learn Chinese', 'world tour', 'get abs'].map((s, i) => { const done = i < 2 && t > T.two + i * .15; const cross = i >= 2 && t > T.need + (i - 2) * .12;
      return <div key={s} style={{ position: 'absolute', left: 170, top: 400 + i * 150, fontFamily: 'Hand', fontSize: 84, color: i < 2 ? '#111' : '#777' }}>{done ? '✅' : '⬜'} {s}{cross && <div style={{ position: 'absolute', left: 90, right: -20, top: 60, height: 10, background: '#e8202a' }} />}</div>; })}
    <Emoji t={t} at0={T.napw} e="😴" x={820} y={1180} s={260} /><HandT text="nap ✓" x={180} y={1170} u={t - T.napw} at={.1} s={110} c="#e8202a" r={-6} /></AbsoluteFill> },
  // 19 · «и придумываем клонов» — сетка цветных клонов
  { from: L('invent'), draw: (t, u) => { const n = u < .3 ? 1 : u < .6 ? 2 : u < .9 ? 3 : 4; const cols = ['#c8141e', '#1d5a9a', '#7a1b8a', '#0a7a4a', '#c07000'];
    return <>{Array.from({ length: n * n }, (_, i) => <div key={`${n}${i}`} style={{ position: 'absolute', left: (i % n) * 1080 / n, top: Math.floor(i / n) * 1920 / n, width: 1080 / n, height: 1920 / n, overflow: 'hidden', background: cols[(i + n) % 5], border: '4px solid #000' }}>
      <Img src={staticFile('depth/f_tower_flag.png')} style={{ position: 'absolute', height: 1920 / n * .75, left: '50%', bottom: 0, transform: 'translateX(-50%)', filter: 'drop-shadow(0 0 3px #fff)' }} /></div>)}
      <Slam t={t} at0={L('invent') + .3} text="🧬 ×16" y={200} c={Y} s={200} /></>; } },
  // 20 · «просто хочет сильнее» — CLIP #08, золото
  { from: L('wants'), draw: (t, u) => <><Back n="greatwall" c="#a0501a" /><Rays t={t} c="#ffcf6a" /><Dots o={.15} /><B3 text="MORE." y={160} s={330} c="#ffe08a" d="#7a2a00" u={u} />
    <Clip n="08" file="clones-08-hype.mp4" img="img/greatwall.jpg" x={90} y={560} w={900} h={760} r={-2} u={u} label="Speed hype moment" /></> },
  // 21 · «No magic. Just will.» — клоны сливаются в одного + LEVEL UP
  { from: L('will'), draw: (t, u) => <><Hero n="greatwall" c="#b0401a" u={u} t={t} word={t > T.just ? 'WILL' : 'MAGIC?'} s={t > T.just ? 560 : 300} wy={t > T.just ? 160 : 260} wc="#ffe08a" wd="#7a2a00" h={1300} echo={Math.max(0, .8 - u * 1.2)} ray="#ffcf6a" />
    {t > T.just + .4 && <div style={{ transform: `scale(${pop(clamp((t - T.just - .4) / .3))})`, transformOrigin: '50% 1150px', position: 'absolute', inset: 0 }}><Win x={120} y={1020} w={840} h={260}><div style={{ fontSize: 34, lineHeight: 1.9 }}><span style={{ color: '#d8a000' }}>LEVEL UP!</span><br />MAGIC ....... <span style={{ color: '#d82800' }}>0</span><br />WILL ........ <span style={{ color: '#48a048' }}>MAX</span></div></Win></div>}</> },
  // 22 · вопрос в комментарии + голосование
  { from: L('cta'), draw: (t, u) => { const vote = 50 + Math.sin(t * 5) * 8 * Math.exp(-u * .6); const cm = T.comments;
    const C = [['@hogwarts_dropout', 'he has a time-turner, 100% 🧬'], ['@gym_rat', 'built different. no cap 💪'], ['@ron_weasley', 'how?! 😭'], ['@speedfan', 'SIUUU 🐐'], ['@realist', 'he just never sleeps 💀']];
    return <><div style={{ ...FULL, background: 'linear-gradient(100deg,#00a6c8 0 50%,#c0129a 50% 100%)' }} /><Rays t={t} c="#fff" /><Dots o={.15} />
    <Sil n="tower_flag" h={1000} dx={-270} c="#003a4a" op={.6} /><Sil n="flex" h={1000} dx={270} c="#4a003a" op={.6} />
    <div style={{ position: 'absolute', left: 50, right: 50, top: 150, background: '#fff', borderRadius: 34, padding: '26px 34px', fontFamily: 'Mont', transform: `translateY(${(1 - eout(clamp(u / .3))) * -900}px)` }}>
      <div style={{ fontSize: 66, fontWeight: 900, color: '#111' }}>Clone 🧬 or built different 💪?</div>
      <div style={{ position: 'relative', marginTop: 22, height: 70, borderRadius: 35, overflow: 'hidden', background: '#c0129a' }}><div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${vote}%`, background: '#00a6c8' }} />
        <div style={{ position: 'absolute', left: 24, lineHeight: '70px', fontSize: 38, fontWeight: 900, color: '#fff' }}>🧬 {Math.round(vote)}%</div><div style={{ position: 'absolute', right: 24, lineHeight: '70px', fontSize: 38, fontWeight: 900, color: '#fff' }}>{100 - Math.round(vote)}% 💪</div></div></div>
    <Slam t={t} at0={L('cta') + .3} text="VS" y={760} c={Y} s={260} r={-6} />
    {C.map(([n, c], i) => { const k = t - cm + .3 - i * .18; if (k < 0) return null; const e = eout(clamp(k / .35));
      return <div key={n} style={{ position: 'absolute', left: i % 2 ? 300 : 60, top: 1250 - i * 120 - k * 60, width: 720, background: 'rgba(255,255,255,.95)', borderRadius: 28, padding: '14px 24px', fontFamily: 'Mont', opacity: e, transform: `scale(${.6 + .4 * e})`, boxShadow: '0 10px 30px rgba(0,0,0,.4)' }}>
        <div style={{ fontSize: 28, color: '#888', fontWeight: 700 }}>{n}</div><div style={{ fontSize: 40, color: '#111', fontWeight: 800 }}>{c}</div></div>; })}
    <Emoji t={t} at0={T.tell} e="👆" x={900} y={1250 + Math.sin(t * 14) * 15} s={170} /></>; } },

  // v8 · «Spoiler: she was.» — Гермиона размножается, штамп
  { from: L('spoil'), subY: 640, draw: (t, u) => { const w = at('spoil', 'was'); return <><Hero n="herm_close" c="#4b2a8a" u={u} t={t} word={t > w ? 'LIAR!' : 'PLOT\nTWIST'} s={t > w ? 260 : 220} wy={220} wc="#ffe08a" h={1150} ray="#ffd27a" echo={t > w ? t - w : false} />
    {t > w && <Slam t={t} at0={w} text="🤫 TOP SECRET" y={1640} c="#ff3b3b" s={110} r={-9} />}</>; } },
  // v8 · «He chased Ronaldo for years.» — попытки встретить кумира
  { from: L('idol'), draw: (t, u) => { const n = Math.min(99, Math.floor(Math.pow(clamp(u / 1.7), 2) * 99) + 1); return <><Back n="ronaldo" c="#7a1020" /><Rays t={t * 1.5} c="#ff6a6a" /><Dots o={.2} />
    <B3 text="IDOL." y={150} s={300} c="#fff" d="#5a0010" u={u} />
    <div style={{ position: 'absolute', left: 120, top: 560, width: 840, height: 630, border: '12px solid #fff', borderRadius: 30, overflow: 'hidden', transform: `rotate(-2deg) scale(${pop(clamp(u / .3))})`, boxShadow: '0 30px 60px rgba(0,0,0,.6)' }}>
      <Img src={staticFile('img/ronaldo.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(.8)', transform: 'scale(1.2)' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 220 }}>🔒</div></div>
    <Chip text={`❌ attempt #${n} to meet Ronaldo`} x={140} y={1250} u={u} at={.1} bg="rgba(0,0,0,.75)" /></>; } },
  // v8 · «Now Ronaldo gives him drum lessons.»
  { from: L('drum'), draw: (t, u) => <><Back n="ronaldo" c="#8a6a00" /><Rays t={t * 2} c={Y} /><Dots o={.2} />
    <B3 text={'COACH\nCR7'} y={170} s={260} c={Y} d="#5a3a00" u={u} /><Emoji t={t} at0={L('drum') + .25} e="🥁" x={330} y={1000} s={330} />
    <HandT text={'teacher:\nthe GOAT 🐐'} x={560} y={880} u={u} at={.9} s={80} r={-6} c={Y} /></> },
  // v9 · «The real time-turner? Hard work. And you already own one.»
  { from: L('own'), draw: (t, u) => { const hw = at('own', 'hard'), yo = at('own', 'you'); const w = t > yo ? 'YOU.' : t > hw ? 'HARD\nWORK.' : 'REAL\nTIME-TURNER?';
    return <><Back n="greatwall" c={t > yo ? '#0a5a3a' : '#7a4a00'} /><Rays t={t * 2} c="#ffe08a" /><Dots o={.2} />
      <B3 text={w} y={170} s={t > hw ? 300 : 210} c="#ffe08a" d="#6a3a00" u={t > yo ? t - yo : t > hw ? t - hw : u} />
      <Emoji t={t} at0={L('own') + .1} e={t > yo ? '🫵' : t > hw ? '💪' : '⏳'} x={540} y={1020} s={t > yo ? 420 : 360} r={t > hw ? 0 : u * 120} />
      {t > yo + .5 && <Chip text="✅ already in your inventory" x={180} y={1260} u={t - yo - .5} at={0} bg="rgba(10,90,58,.85)" />}</>; } },
];

// ── пауза в озвучке: клип крупно со своим звуком (звук — в sfx9) ──
const GAP: Record<string, { img: string; back: string; c: string; vert?: boolean; q: string; sub?: string; at?: number; q2?: string; sub2?: string; lab: string }> = {
  g04: { img: 'img/three_herm.jpg', back: 'herm_class', c: '#3b1d7a', q: '“Where did you come from?”', sub: 'Harry, 5 seconds after she wasn\'t there', lab: 'Hermione appears' },
  g01: { img: 'img/herm_ward.jpg', back: 'herm_ward', c: '#7a4a00', q: '“This is a time-turner, Harry.”', sub: 'the secret, revealed', lab: 'Time-turner' },
  g02: { img: 'img/tower_flag.jpg', back: 'tower_flag', c: '#c8141e', vert: true, q: '“加油！大家点关注！”', sub: '“Let\'s go! Everyone, hit follow!”', lab: 'Speed, 340 m up' },
  g03: { img: 'img/award.jpg', back: 'award', c: '#8a5a10', vert: true, q: '🇮🇩 the whole speech. In Indonesian.', lab: 'Streamer Awards' },
  g06: { img: 'img/obama.jpg', back: 'obama', c: '#1c3a8a', vert: true, q: '“You got the right accent, too.”', sub: '— Barack Obama', lab: 'Obama call' },
  g10: { img: 'img/three_herm.jpg', back: 'herm_class', c: '#2a3d5a', q: '“How could anyone be in two classes at once?”', sub: '— Hermione, to Ron. Straight face.', lab: 'Ron vs Hermione' },
  g23: { img: 'img/ronaldo.jpg', back: 'ronaldo', c: '#0a4a7a', vert: true, q: '“CRISTIANO RONALDO! SIUUU!”', sub: 'young Speed, already a superfan', lab: 'SIUUU' },
  g20: { img: 'img/ronaldo.jpg', back: 'ronaldo', c: '#7a1020', vert: true, q: '“OH MY GOD! RONALDO!”', sub: 'Speed, meeting his idol', lab: 'Speed meets Ronaldo' },
  g21: { img: 'img/ronaldo.jpg', back: 'ronaldo', c: '#8a6a00', vert: true, q: '🥁 Drum lesson #1', sub: 'teacher: Cristiano Ronaldo', lab: 'Ronaldo teaches drums' },
  g22: { img: 'img/skinny_old.jpg', back: 'flex', c: '#2a2a5a', q: '😴 nap ✓', at: .55, q2: '“GET OUT.”', sub2: '— Speed, to everyone', lab: 'Speed napping' },
  g11: { img: 'img/three_herm.jpg', back: 'herm_close', c: '#5a1a3a', q: '“That felt good.” 👊', sub: '— Hermione, after punching Malfoy', lab: 'The punch' },
  g12: { img: 'img/skinny.jpg', back: 'skinny', c: '#1f5a2a', q: '🧪 Polyjuice Potion', sub: 'Chamber of Secrets, 2002', at: 3.5, q2: '“Bloody hell.”', sub2: 'the only correct reaction', lab: 'Polyjuice' },
  g08: { img: 'img/greatwall.jpg', back: 'greatwall', c: '#a0501a', q: '🔊🔊🔊', lab: 'Great Wall' },
};
const LIE = (u: number) => { const k = clamp(u / 2.8); return <><div style={{ position: 'absolute', left: 90, right: 90, top: 1560, height: 130, background: '#111', borderRadius: 24, border: '6px solid #fff', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${k * 100}%`, background: `hsl(${120 - 120 * k},85%,48%)` }} />
    <div style={{ position: 'absolute', inset: 0, lineHeight: '118px', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 50, color: '#fff', textShadow: '0 3px 6px #000' }}>🚨 LIE DETECTOR · {Math.round(k * 100)}%</div></div>
  {u > 2.85 && <Slam t={u} at0={2.85} text="LIE 🤥" y={520} c="#ff2b2b" s={230} r={-12} />}</>; };
const Bubbles = (u: number) => <>{Array.from({ length: 22 }, (_, i) => { const x = (i * 197) % 1000 + 40; const y = 1900 - ((u * 420 + i * 137) % 1800); const r = 18 + (i * 31) % 50;
  return <div key={i} style={{ position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: '50%', border: '5px solid #7dff6a', background: 'rgba(125,255,106,.18)', opacity: clamp(1.2 - u / 3.4) }} />; })}</>;
const Achieve = (u: number, title: string, line: string) => { const k = eout(clamp((u - .25) / .35)); return <div style={{ position: 'absolute', left: 90, right: 90, top: 40 - 260 * (1 - k), height: 150, background: 'rgba(20,20,20,.92)', borderRadius: 75, border: `5px solid ${Y}`, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', fontFamily: 'Mont', color: '#fff' }}>
  <div style={{ fontSize: 80 }}>🏆</div><div><div style={{ fontSize: 34, fontWeight: 700, color: Y }}>{title}</div><div style={{ fontSize: 46, fontWeight: 900 }}>{line}</div></div></div>; };
const FX: Record<string, (t: number, u: number) => React.ReactNode> = {
  g10: (t, u) => LIE(u),
  g01: (t, u) => <><Emoji t={u} at0={.2} e="⏳" x={900} y={250} s={170} r={u * 200} /><HandT text={'3 turns =\n3 hours back'} x={640} y={1500} u={u} at={.6} s={70} r={-5} c={Y} /></>,
  g12: (t, u) => <>{Bubbles(u)}{u > 3.5 && <Emoji t={u} at0={3.5} e="😱" x={880} y={300} s={190} />}</>,
  g11: (t, u) => u > .78 ? <><div style={{ ...FULL, background: '#fff', opacity: clamp(1 - (u - .78) / .15) }} /></> : null,
  g23: (t, u) => <>{u > 1.8 && <Slam t={u} at0={1.8} text="SIUUU!" y={640} c={Y} s={150} r={-8} />}</>,
  g20: (t, u) => <>{Achieve(u, 'ACHIEVEMENT UNLOCKED', 'Meet your idol 🐐')}{u > 2.4 && <Emoji t={u} at0={2.4} e="😭" x={880} y={1150} s={190} />}</>,
  g21: (t, u) => <>{u > 3.4 && <Slam t={u} at0={3.4} text="GRADE: A+ 💯" y={980} c="#7dff6a" s={120} r={-8} />}</>,
  g22: (t, u) => u < .55 ? <Emoji t={u} at0={0} e="💤" x={860} y={330} s={170} /> : <div style={{ ...FULL, boxShadow: 'inset 0 0 260px rgba(255,0,0,.55)' }} />,
};
const Live: React.FC<{ id: string; t: number; u: number }> = ({ id, t, u }) => { const g0 = GAP[id]; const two = g0.at !== undefined && u >= g0.at; const g = two ? { ...g0, q: g0.q2!, sub: g0.sub2 } : g0; const uq = two ? u - g0.at! : u; const v = g.vert;
  const sh = id === 'g11' && u > .78 && u < 1.1 ? Math.sin(u * 95) * 26 * (1 - (u - .78) / .32) : id === 'g22' && u > .55 ? (1.12 - .12 * eout(clamp((u - .55) / .2))) : 0;
  return <><Back n={g.back} c={g.c} /><Rays t={t * 1.5} c="#fff" /><Dots o={.15} />
    <div style={{ ...FULL, transform: id === 'g22' ? `scale(${sh || 1})` : `translate(${sh}px, ${-sh / 2}px)` }}><Clip n={id.slice(1)} file={`clones-${id}.mp4`} img={g.img} x={v ? 150 : 30} y={v ? 160 : 330} w={v ? 780 : 1020} h={v ? 1140 : 800} r={v ? 1.5 : -1} u={u} label={g.lab} /></div>
    <Chip text="🔊 LIVE" x={60} y={v ? 90 : 230} u={u} bg="rgba(232,32,42,.9)" />
    <div style={{ position: 'absolute', left: 50, right: 50, top: v ? 1340 : 1200, textAlign: 'center', transform: `scale(${pop(clamp((uq - (two ? 0 : .15)) / .3))})` }}>
      <div style={{ display: 'inline-block', fontFamily: g.q.includes('加') ? 'ZH' : 'Mont', fontWeight: 900, fontSize: 70, color: '#fff', background: 'rgba(0,0,0,.75)', padding: '14px 30px', borderRadius: 24, lineHeight: 1.15 }}>{g.q}</div>
      {g.sub && <div style={{ fontFamily: 'Mont', fontWeight: 700, fontSize: 44, color: Y, marginTop: 14, textShadow: '0 3px 8px #000' }}>{g.sub}</div>}</div>
    {FX[id] && FX[id](t, u)}
    {u < .12 && <div style={{ ...FULL, background: 'repeating-linear-gradient(0deg,rgba(255,255,255,.55) 0 3px,rgba(0,0,0,.6) 3px 7px)', transform: `translateY(${Math.floor(u * 300) % 7}px)` }} />}</>; };
const GAPS = (TL as { gaps: { id: string; t: number; dur: number }[] }).gaps;
const ALL: Sc[] = [...S, ...GAPS.map((g) => ({ from: g.t, gap: true, draw: (t: number, u: number) => <Live id={g.id} t={t} u={u} /> }))].sort((a, b) => a.from - b.from);

// v9 «СДВГ»: толчок кадра на каждом слове (сильнее на ключевых), хлёсткий сдвиг на каждой склейке
const KEY = /^(clones?|hermione|first|every|same|how|time|turner|spoiler|was|december|real|mandarin|three|months|streamer|indonesian|obama|films|skinny|polyjuice|pull|olympia|13|40|one|which|nap|invent|more|ronaldo|drum|magic|will|hard|you|built|different|comments)/i;
const WS = TL.lines.flatMap((l) => l.words.map((w) => ({ s: +w[1], k: KEY.test(String(w[0])) }))).sort((a, b) => a.s - b.s);
const kick = (t: number) => { let w = null as null | { s: number; k: boolean }; for (const x of WS) { if (x.s <= t) w = x; else break; } if (!w) return { sc: 1, r: 0 }; const d = t - w.s; const e = Math.exp(-d * 14);
  return { sc: 1 + (w.k ? .055 : .018) * e, r: w.k ? Math.sin(w.s * 77) * 1.6 * e : 0 }; };
export const Depth: React.FC = () => {
  const t = useCurrentFrame() / FPS; let i = 0; ALL.forEach((s, j) => { if (t >= s.from - .02) i = j; }); const u = t - ALL[i].from;
  return <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', overflow: 'hidden' }}>
    <div style={{ ...FULL, transform: `translateX(${(i % 2 ? 1 : -1) * 160 * Math.pow(clamp(1 - u / .12), 2)}px) scale(${kick(t).sc * (1 + .2 * Math.pow(clamp(1 - u / .12), 2))}) rotate(${kick(t).r}deg)`, filter: u < .08 ? `blur(${(1 - u / .08) * 10}px)` : undefined }}><Punch u={u}>{ALL[i].draw(t, u)}</Punch></div><Vig a={.45} /><Grain t={t} o={.1} /><Flash u={u} />{!ALL[i].gap && <Subs t={t} y={ALL[i].subY ?? 1440} />}</AbsoluteFill>;
};
export const Depth720: React.FC = () => <div style={{ position: 'relative', width: 1080, height: 1920, transform: 'scale(0.6666667)', transformOrigin: '0 0' }}><Depth /></div>;
