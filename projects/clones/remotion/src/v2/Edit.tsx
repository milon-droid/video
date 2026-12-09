// v2 монтаж в бит: 150 BPM, доля = 12 кадров, такт = 48. Каждый план — элемент SHOTS (длина в кадрах + содержимое).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import '../fonts';
import { cl, mix, pop, ramp, rnd } from '../lib';
import { TimeTurner, Clock } from '../Magic';
import { Big, Bolt, Card, CloneGrid, Cross, GOLD, GREEN, Glyphs, Lines, Night, Plate, RED, Rewind, Sticker } from './Fx';
import { fit } from '../fit';

type Shot = { d: number; C: React.FC<{ d: number }>; hit?: boolean; rgb?: boolean };
const FULL = { width: 1080, height: 1920 } as const;
const P = (src: string, focus?: string, tint?: string): React.FC<{ d: number }> => ({ d }) => <Plate src={src} focus={focus} d={d} tint={tint} />;

// Быстрая нарезка «везде одновременно»: 16 кадров по 6 кадров, поверх — счётчик.
const MONT: [string, string, string][] = [
  ['worldcup.jpg', '60% 40%', 'USA'], ['thailand.jpg', '50% 30%', 'THAILAND'], ['korea.jpg', '45% 10%', 'KOREA'], ['philippines.jpg', '55% 30%', 'PHILIPPINES'],
  ['japan.jpg', '50% 30%', 'JAPAN'], ['ronaldo.jpg', '50% 35%', 'RONALDO'], ['pacquiao.jpg', '65% 35%', 'PACQUIAO'], ['muaythai.jpg', '50% 40%', 'THAILAND'],
  ['zebras.jpg', '40% 40%', 'RACE VS ZEBRAS'], ['kungfu_crowd.jpg', '40% 30%', 'CHINA'], ['hangzhou_crowd.jpg', '70% 30%', 'HANGZHOU'], ['indo_flag.jpg', '50% 30%', 'JAKARTA'],
  ['greatwall.jpg', '50% 40%', 'BEIJING'], ['bali.jpg', '50% 40%', 'BALI'], ['tower_flag.jpg', '40% 30%', 'SHANGHAI'], ['obama.jpg', '50% 40%', 'CALL W/ OBAMA'],
];
const Montage: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame(); const i = Math.min(MONT.length - 1, Math.floor(f / 6)); const [src, focus, tag] = MONT[i]; const k = f - i * 6;
  return (
    <AbsoluteFill style={FULL}>
      <Sequence from={i * 6} durationInFrames={6} layout="none"><Plate src={src} focus={focus} d={6} /></Sequence>
      <div style={{ position: 'absolute', left: 90 + rnd(i) * 300, top: 820 + rnd(i + 3) * 300, transform: `rotate(${(rnd(i + 1) - .5) * 24}deg) scale(${k < 2 ? 1.5 : 1})`, border: `8px solid ${RED}`, color: RED, background: 'rgba(255,255,255,.85)', fontFamily: 'Anton', fontSize: 66, padding: '0 22px', borderRadius: 12 }}>{tag}</div>
      <Big t="13 COUNTRIES" y={300} size={150} at={0} />
      <Big t="40 DAYS" y={470} size={150} color={GOLD} at={36} />
      <Big t="ONE GUY?!" y={1150} size={170} color={GOLD} at={66} />
    </AbsoluteFill>
  );
};

// Доска теорий: три стикера с подписями, нитки к вопросу.
const Board: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame(); const g = ramp(f, 28, 36);
  const S: [string, string, number, number][] = [['s_headhands', 'CLONE?', 230, 0], ['s_kungfu', 'TIME-TURNER?', 790, 12], ['s_tongue', 'POLYJUICE?', 510, 24]];
  return (
    <AbsoluteFill style={FULL}>
      <Night dim={.2} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {[[230, 760], [790, 760], [510, 1180]].map(([x, y], i) => <line key={i} x1={x} y1={y} x2={mix(x, 510, g)} y2={mix(y, 1380, g)} stroke={RED} strokeWidth={10} />)}
      </svg>
      {S.map(([src, lab, x, at], i) => (
        <React.Fragment key={src}>
          <Sticker src={src} x={x} y={i < 2 ? 760 : 1180} h={i < 2 ? 430 : 400} rot={i === 0 ? -6 : i === 1 ? 6 : 0} at={at} anim="pop" />
          {f >= at && <div style={{ position: 'absolute', left: x - 250, width: 500, top: i < 2 ? 770 : 1190, textAlign: 'center', fontFamily: 'Anton', fontSize: fit(lab, 'Anton', 400, 70, 440, 'board'), color: '#fff', background: RED, border: '6px solid #000', transform: `rotate(${i === 0 ? -4 : 4}deg)` }}>{lab}</div>}
        </React.Fragment>
      ))}
      <Big t="WHICH ONE?!" y={300} size={170} color={GOLD} at={34} />
    </AbsoluteFill>
  );
};

// Счётчик клонов: сетка размножается в бит.
const Multiply: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame(); const st = f < 12 ? 0 : f < 24 ? 1 : f < 36 ? 2 : 3;
  const g = [[1, 1], [2, 2], [3, 4], [5, 6]][st]; const n = [1, 4, 12, 30][st];
  return (
    <AbsoluteFill style={FULL}>
      <Night dim={.1} />
      <Sequence from={st * 12} durationInFrames={12} layout="none"><CloneGrid src="s_mouth" cols={g[0]} rows={g[1]} per={st === 3 ? .3 : 1} top={560} bottom={1520} /></Sequence>
      <Big t="CLONE COUNT:" y={250} size={110} />
      <Big t={st === 3 ? '∞' : String(n)} y={380} size={170} color={GOLD} at={st * 12} key={st} />
    </AbsoluteFill>
  );
};

// Наш список дел: заметки в телефоне, батарея 2 %.
const Notes: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={FULL}>
      <Night dim={.45} hue="#101020" />
      <div style={{ position: 'absolute', left: 170, top: 440, width: 680, height: 640, background: '#fffdf4', borderRadius: 50, border: '10px solid #111', boxShadow: '0 30px 60px rgba(0,0,0,.6)', padding: '40px 50px', transform: `rotate(-4deg) scale(${pop(f, 0)})` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Anton', fontSize: 44, color: '#111' }}><span>TO-DO</span><span style={{ color: RED }}>🔋 2%</span></div>
        {['laundry', 'one email', 'learn Mandarin', 'get abs'].map((s, i) => (
          <div key={s} style={{ fontFamily: 'Anton', fontSize: 64, color: i < 2 ? '#111' : '#aaa', marginTop: 26, textDecoration: i >= 2 && f > 20 + i * 4 ? 'line-through' : 'none', opacity: cl((f - 4 - i * 4) / 3) }}>{i < 2 ? '✅ ' : '⬜ '}{s}</div>
        ))}
      </div>
      <Big t="US:" y={280} size={150} at={0} />
      <Big t="2 THINGS → NAP" y={1150} size={140} color={GOLD} at={18} />
    </AbsoluteFill>
  );
};

const ClassCards: React.FC<{ d: number }> = () => (
  <AbsoluteFill style={FULL}>
    <Night />
    <Card t="DIVINATION" sub="9:00" x={420} y={330} rot={-6} at={0} />
    <Card t="MUGGLE STUDIES" sub="9:00" x={540} y={640} rot={5} at={12} color={GOLD} w={640} />
    <Card t="ARITHMANCY" sub="9:00" x={440} y={950} rot={-3} at={24} />
    <Big t="SAME TIME." y={1150} size={170} color={GOLD} at={26} />
  </AbsoluteFill>
);

const Turner: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={FULL}>
      <Night dim={.25} />
      <Clock x={510} y={900} r={480} t={f * 3} opacity={.9} />
      <div style={{ position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 40px rgba(255,210,90,.8))' }}><TimeTurner x={510} y={920} s={1.35} spin={f * .5} sand={1 - ramp(f, 0, 36)} /></div>
      <Lines color={GOLD} />
      <Rewind at={2} d={30} />
      <Big t="NOPE." y={270} size={170} at={0} />
      <Big t="TIME-TURNER" y={1150} size={170} color={GOLD} at={10} />
    </AbsoluteFill>
  );
};

const Duo: React.FC<{ d: number }> = () => (
  <AbsoluteFill style={FULL}>
    <Night dim={.1} />
    <Sticker src="h_close" x={300} y={1200} h={560} rot={-5} anim="left" />
    <Sticker src="s_smile" x={740} y={1220} h={620} rot={5} anim="right" at={4} />
    <Big t="NO MAGIC." y={280} size={170} at={0} />
    <Big t="JUST WILL." y={1150} size={180} color={GOLD} at={20} />
  </AbsoluteFill>
);

const Final: React.FC<{ d: number }> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={FULL}>
      <Night />
      <TimeTurner x={510} y={980} s={.9} spin={f * .35} sand={ramp(f, 0, 48)} />
      <Big t="COMMENT" y={300} size={190} at={0} />
      <Big t="CLONE OR NOT?" y={1110} size={150} color={GOLD} at={8} />
      <Big t="mischief managed." y={1440} size={70} at={22} font="Cinzel" />
    </AbsoluteFill>
  );
};

export const SHOTS: Shot[] = [
  // ХУК (такт 0)
  { d: 12, hit: true, rgb: true, C: () => <AbsoluteFill style={FULL}><Night /><Lines /><Sticker src="s_shock" x={510} y={1600} h={1050} /><Bolt /><Big t="SPEED HAS" y={300} size={170} /></AbsoluteFill> },
  { d: 12, hit: true, C: () => <AbsoluteFill style={FULL}><Night /><Sticker src="s_shock" x={250} y={1500} h={700} rot={-10} anim="left" /><Sticker src="s_shock" x={790} y={1500} h={700} rot={10} anim="right" flip /><Sticker src="s_shock" x={510} y={1620} h={900} anim="pop" /><Big t="CLONES?!" y={290} size={220} color={GOLD} /></AbsoluteFill> },
  { d: 12, hit: true, rgb: true, C: () => <AbsoluteFill style={FULL}><Night /><CloneGrid src="s_shock" cols={3} rows={3} per={.6} top={420} bottom={1560} /></AbsoluteFill> },
  { d: 12, hit: true, C: () => <AbsoluteFill style={FULL}><Night hue="#2a0b40" /><Sticker src="h_wand" x={600} y={1620} h={1000} /><Big t="HERMIONE" y={250} size={170} /><Big t="DID IT FIRST" y={420} size={130} color={GOLD} /></AbsoluteFill> },
  // ГЕРМИОНА (такты 1–5)
  { d: 24, hit: true, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="hog_castle.jpg" d={d} /><Big t="HOGWARTS" y={300} size={180} /><Big t="YEAR 3" y={480} size={150} color={GOLD} at={8} /></AbsoluteFill> },
  { d: 36, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="herm_class.jpg" d={d} focus="70% 40%" /><Big t="SHE TOOK" y={300} size={170} /><Big t="EVERY CLASS" y={1150} size={160} color={GOLD} at={8} /></AbsoluteFill> },
  { d: 36, C: ClassCards },
  { d: 36, hit: true, rgb: true, C: () => <AbsoluteFill style={FULL}><Night hue="#3a1408" /><Lines /><Sticker src="r_ron" x={510} y={1580} h={980} /><Big t="HOW?!" y={290} size={240} color={GOLD} /></AbsoluteFill> },
  { d: 24, C: () => <AbsoluteFill style={FULL}><Night /><Sticker src="h_hand" x={300} y={1500} h={820} rot={-6} anim="left" /><Sticker src="h_hand" x={720} y={1500} h={820} rot={6} anim="right" flip /><Big t="A CLONE?" y={290} size={190} /><Cross at={14} x={510} y={1080} s={760} /></AbsoluteFill> },
  { d: 36, hit: true, C: Turner },
  { d: 24, hit: true, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="three_herm.jpg" d={d} focus="50% 30%" /><Big t="NEW SERIES" y={300} size={160} /><Big t="DEC 25" y={1110} size={220} color={GOLD} at={6} /></AbsoluteFill> },
  { d: 24, C: () => <AbsoluteFill style={FULL}><Night dim={.35} /><Sticker src="s_shush" x={510} y={1640} h={1080} anim="up" /><Big t="BUT IN REAL LIFE..." y={300} size={120} style="type" /></AbsoluteFill> },
  // ДРОП (такты 6–15): Китай
  { d: 12, hit: true, rgb: true, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="tower_flag.jpg" d={d} focus="38% 30%" /><Bolt /><Big t="SHANGHAI" y={300} size={200} /></AbsoluteFill> },
  { d: 24, C: () => <AbsoluteFill style={FULL}><Night hue="#4a0606" /><Glyphs text="大家好我是" /><Sticker src="s_flag" x={510} y={1640} h={640} anim="up" /><Big t="SPEECH IN MANDARIN" y={1150} size={120} color={GOLD} at={8} /></AbsoluteFill> },
  { d: 12, hit: true, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="greatwall.jpg" d={d} /><Big t="3 MONTHS?!" y={300} size={200} color={GOLD} /><Big t="*fans say" y={500} size={70} /></AbsoluteFill> },
  { d: 12, rgb: true, C: P('kungfu_fire.jpg', '50% 40%') },
  { d: 12, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="shaolin.jpg" d={d} focus="30% 30%" /><Big t="SHAOLIN" y={1150} size={170} /></AbsoluteFill> },
  { d: 24, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="hangzhou.jpg" d={d} /><Big t="DAY 3 IN CHINA" y={300} size={140} /></AbsoluteFill> },
  // Индонезийский
  { d: 24, hit: true, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="award.jpg" d={d} focus="50% 30%" /><Big t="STREAMER" y={300} size={180} /><Big t="OF THE YEAR" y={480} size={150} color={GOLD} at={6} /></AbsoluteFill> },
  { d: 24, rgb: true, C: () => <AbsoluteFill style={FULL}><Night hue="#3a0b0b" /><Lines /><Sticker src="s_award" x={510} y={1620} h={1000} /><Big t="SPEECH:" y={290} size={150} /><Big t="IN INDONESIAN" y={1150} size={150} color={GOLD} at={6} /></AbsoluteFill> },
  { d: 24, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="obama.jpg" d={d} /><Big t="“AKU SUKA NONTON" y={1020} size={110} /><Big t="FILM INDONESIA”" y={1160} size={110} color={GOLD} at={6} /><Big t="— to OBAMA" y={300} size={90} /></AbsoluteFill> },
  { d: 12, C: P('indo_flag.jpg', '50% 30%') },
  { d: 12, C: P('bali.jpg', '50% 40%') },
  // Тело
  { d: 12, hit: true, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="skinny.jpg" d={d} /><Big t="BEFORE" y={300} size={200} /></AbsoluteFill> },
  { d: 24, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="polyjuice.jpg" d={d} tint="rgba(60,255,80,.35)" /><Big t="POLYJUICE?" y={300} size={190} color={GREEN} /></AbsoluteFill> },
  { d: 24, hit: true, C: () => <AbsoluteFill style={FULL}><Night /><Sticker src="s_pullup" x={510} y={1620} h={1080} anim="up" /><Big t="NOPE." y={270} size={170} /><Big t="A PULL-UP BAR" y={430} size={130} color={GOLD} at={6} /></AbsoluteFill> },
  { d: 12, rgb: true, C: P('flex.jpg', '60% 40%') },
  { d: 24, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="bumstead.jpg" d={d} focus="60% 40%" bright={1.5} /><Big t="NEXT TO" y={300} size={150} /><Big t="MR. OLYMPIA" y={470} size={160} color={GOLD} at={6} /></AbsoluteFill> },
  // Везде одновременно
  { d: 96, hit: true, C: Montage },
  // Теории
  { d: 48, hit: true, C: Board },
  { d: 48, hit: true, rgb: true, C: Multiply },
  // ПРОИГРЫШ (такты 16–19)
  { d: 48, C: Notes },
  { d: 48, C: () => <AbsoluteFill style={FULL}><Night dim={.2} /><CloneGrid src="s_smile" cols={3} rows={3} per={2} top={560} bottom={1500} /><Big t="SO WE INVENT" y={280} size={140} style="rise" /><Big t="CLONES." y={1150} size={200} color={GOLD} at={16} style="rise" /></AbsoluteFill> },
  { d: 48, C: ({ d }) => <AbsoluteFill style={FULL}><Plate src="hangzhou.jpg" d={d} /><Big t="MAYBE HE JUST" y={290} size={130} style="rise" /><Big t="WANTS IT MORE." y={1140} size={150} color={GOLD} at={14} style="rise" /></AbsoluteFill> },
  { d: 48, C: Duo },
  // ФИНАЛ (такты 20–21)
  { d: 48, hit: true, rgb: true, C: () => <AbsoluteFill style={FULL}><Night /><Lines color={GOLD} /><Sticker src="s_tongue" x={510} y={1600} h={1000} /><Bolt /><Big t="CLONE" y={260} size={190} /><Big t="OR BUILT DIFFERENT?" y={430} size={110} color={GOLD} at={8} /></AbsoluteFill> },
  { d: 48, hit: true, C: Final },
];
// v3: длительности планов — под голос (ElevenLabs, vo/align2.json): группа планов = одна реплика.
import AL from './align.json';
const GROUPS: [string, number[]][] = [['hook', [0, 1, 2, 3]], ['year3', [4, 5, 6]], ['ron', [7]], ['turner', [8, 9]], ['series', [10]], ['real', [11]],
  ['china', [12, 13]], ['months', [14, 15, 16, 17]], ['award', [18, 19]], ['obama', [20, 21, 22]], ['skinny', [23, 24]], ['pullup', [25, 26, 27]],
  ['count', [28]], ['board', [29, 30]], ['nap', [31]], ['invent', [32]], ['wants', [33]], ['will', [34]], ['cta', [35, 36]]];
export const VO_LEAD = 0;
{
  const al = AL as { id: string; start: number; end: number }[];
  GROUPS.forEach(([id, idx], gi) => {
    const a = al.find(x => x.id === id)!; const next = gi + 1 < GROUPS.length ? al.find(x => x.id === GROUPS[gi + 1][0])!.start : a.end + 1.2;
    const G = Math.round(next * 30) - Math.round(a.start * 30); const sum = idx.reduce((s, i) => s + SHOTS[i].d, 0);
    let used = 0; idx.forEach((i, k) => { const d = k === idx.length - 1 ? G - used : Math.max(6, Math.round(SHOTS[i].d * G / sum)); SHOTS[i].d = d; used += d; });
  });
}
export const STARTS2 = SHOTS.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + SHOTS[i - 1].d : 0], []);
export const DUR2 = SHOTS.reduce((s, x) => s + x.d, 0);

// Оболочка плана: удар-наезд, вспышка, тряска, RGB-сдвиг на ударах + пульс на каждую долю.
const Shell: React.FC<{ s: Shot; abs: number }> = ({ s, abs }) => {
  const f = useCurrentFrame(); const C = s.C;
  const punch = mix(1.1, 1, ramp(f, 0, 5));
  const beat = (abs + f) % 12; const pulse = 1 + (beat < 3 ? (3 - beat) * .006 : 0);
  const sh = s.hit && f < 8 ? (8 - f) * 2.4 : 0;
  const rgb = (s.rgb && f < 6) || (s.hit && f < 3);
  return (
    <AbsoluteFill style={{ ...FULL, overflow: 'hidden' }}>
      <AbsoluteFill style={{ ...FULL, transform: `translate(${Math.sin(f * 7.1) * sh}px,${Math.cos(f * 5.3) * sh}px) scale(${punch * pulse})`, filter: rgb ? 'drop-shadow(10px 0 0 rgba(255,0,70,.75)) drop-shadow(-10px 0 0 rgba(0,230,255,.75))' : undefined }}>
        <C d={s.d} />
      </AbsoluteFill>
      {s.hit && f < 3 && <AbsoluteFill style={{ ...FULL, background: '#fff', opacity: (3 - f) / 3 * .7 }} />}
    </AbsoluteFill>
  );
};

// Субтитры по голосу: куски ≤ 5 слов, время — пропорционально буквам внутри реплики.
const CHUNKS = (AL as { text: string; start: number; end: number }[]).flatMap(l => {
  const w = l.text.split(' '); const parts: string[] = []; for (let i = 0; i < w.length; i += 3) parts.push(w.slice(i, i + 3).join(' '));
  const tot = parts.reduce((s, p) => s + p.length, 0); let t = l.start;
  return parts.map(p => { const d = (l.end - l.start) * p.length / tot; const c = { t: p, a: t, b: t + d }; t += d; return c; });
});
const Subs: React.FC = () => {
  const f = useCurrentFrame(); const s = f / 30; const c = CHUNKS.find(x => s >= x.a && s < x.b + .12); if (!c) return null;
  return <div style={{ position: 'absolute', left: 90, width: 840, top: 1415, textAlign: 'center', fontFamily: 'Anton', fontSize: fit(c.t, 'Anton', 400, 76, 820, 'subs'), color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 4px 0 #000', whiteSpace: 'nowrap' }}>{c.t}</div>;
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...FULL, pointerEvents: 'none' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: .09, mixBlendMode: 'overlay' }}>
        <filter id="g2"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={f % 10} /></filter>
        <rect width={1080} height={1920} filter="url(#g2)" />
      </svg>
      <AbsoluteFill style={{ ...FULL, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(0,0,0,.45) 100%)' }} />
    </AbsoluteFill>
  );
};

export const Edit: React.FC = () => (
  <AbsoluteFill style={{ ...FULL, background: '#000' }}>
    {SHOTS.map((s, i) => (
      <Sequence key={i} from={STARTS2[i]} durationInFrames={s.d} layout="none"><Shell s={s} abs={STARTS2[i]} /></Sequence>
    ))}
    <Subs />
    <Grain />
  </AbsoluteFill>
);
export const Edit720: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <div style={{ position: 'relative', width: 1080, height: 1920, transform: 'scale(0.6666667)', transformOrigin: '0 0' }}><Edit /></div>
  </AbsoluteFill>
);
