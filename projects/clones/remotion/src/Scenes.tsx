// Сцены ролика CLONES. Время — локальные кадры сцены (30 fps). Тайминг сцен — SCENES в Video.tsx.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, cl, mix, pop, ramp, shake } from './lib';
import { Banner, Bubble, Cap, Paper, Photo, Sparks, Stamp } from './Kit';
import { Cauldron, Clock, InkSpeed, InkYou, MapPlan, TimeTurner, Trail } from './Magic';
import { fit } from './fit';

const Lines: React.FC<{ x: number; y: number; w: number; n: number; seed?: number }> = ({ x, y, w, n, seed = 1 }) => (
  <>{Array.from({ length: n }, (_, i) => <div key={i} style={{ position: 'absolute', left: x, top: y + i * 26, width: w * (.7 + ((i * 37 + seed * 13) % 30) / 100), height: 9, background: 'rgba(40,25,10,.35)', borderRadius: 3 }} />)}</>
);

// 1. ХУК: «Ежедневный пророк» влетает с вращением, фото Спида раздваивается на троих.
export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const p = ramp(f, 0, 14); const sh = shake(f, 14, 22);
  const cloneP = pop(f, 26, 12);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #4a2c12, #120a04 75%)' }}>
      <div style={{ position: 'absolute', left: 60, top: 230, width: 960, height: 1060, transform: `translate(${sh.x}px,${sh.y}px) rotate(${mix(-700, -2, p)}deg) scale(${mix(.08, 1, p)})`, boxShadow: '0 30px 60px rgba(0,0,0,.7)', overflow: 'visible' }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}><Paper /></div>
        <div style={{ position: 'absolute', top: 26, left: 0, right: 0, textAlign: 'center', fontFamily: 'Prophet', fontSize: 118, color: C.ink }}>The Daily Prophet</div>
        <div style={{ position: 'absolute', top: 170, left: 40, right: 40, borderTop: `4px solid ${C.ink}`, borderBottom: `2px solid ${C.ink}`, padding: '6px 0', display: 'flex', justifyContent: 'space-between', fontFamily: 'FellSC', fontSize: 30, color: C.ink }}><span>Tuesday, 9 December 2026</span><span>Price: 1 Knut</span></div>
        <div style={{ position: 'absolute', top: 236, left: 0, right: 0, textAlign: 'center', fontFamily: 'Prophet', fontSize: fit('There Are Three Speeds', 'Prophet', 400, 112, 880, 'hook'), color: C.red, opacity: cl((f - 18) / 4), transform: `scale(${f > 18 ? mix(1.4, 1, pop(f, 18)) : 1.4})` }}>There Are Three Speeds</div>
        <Lines x={50} y={890} w={400} n={5} seed={2} /><Lines x={510} y={890} w={400} n={5} seed={5} />
      </div>
      {/* клоны выезжают из-за главного фото */}
      <Photo src="tower_flag.jpg" x={540 - 300 * cloneP} y={880 + 40 * cloneP} w={500} h={400} at={26} drop={false} rot={-9 * cloneP} sepia={.7} focus="40% 30%" />
      <Photo src="tower_flag.jpg" x={540 + 300 * cloneP} y={880 + 40 * cloneP} w={500} h={400} at={26} drop={false} rot={9 * cloneP} sepia={.7} focus="40% 30%" />
      {f >= 10 && <Photo src="tower_flag.jpg" x={540} y={850} w={640} h={460} at={10} sepia={.4} focus="40% 30%" />}
      <Sparks x={540} y={860} at={26} />
      <Cap text="...and *Hermione* had two." at={42} y={1340} color="#f3e3bd" acc={C.gold2} size={84} />
    </AbsoluteFill>
  );
};

// 2. Хогвартс, 3-й курс: три урока в одно время.
export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const rows = ['9:00  Divination', '9:00  Muggle Studies', '9:00  Arithmancy'];
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper />
      <Banner text="Hogwarts · Year Three" at={0} />
      <Photo src="herm_close.jpg" x={330} y={700} w={520} h={600} rot={-4} at={2} focus="50% 35%" label="Hermione Granger" />
      <div style={{ position: 'absolute', left: 560, top: 470, width: 470, height: 560, background: '#f6ecd3', boxShadow: '0 18px 30px rgba(0,0,0,.4)', transform: `rotate(4deg) scale(${pop(f, 8)})`, padding: '28px 30px', border: `3px solid ${C.ink2}` }}>
        <div style={{ fontFamily: 'FellSC', fontSize: 50, color: C.ink, textAlign: 'center', borderBottom: `3px solid ${C.ink}`, paddingBottom: 8 }}>Timetable</div>
        {rows.map((r, i) => (
          <div key={r} style={{ position: 'relative', fontFamily: 'Fell', fontSize: fit(r, 'Fell', 400, 44, 330, 'tt'), color: C.ink, marginTop: 44, whiteSpace: 'nowrap' }}>
            {r}
            {f > 18 + i * 9 && <svg width={70} height={60} style={{ position: 'absolute', right: -20, top: -10 }}><path d="M8 32 L26 50 L64 6" fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round" strokeDasharray={90} strokeDashoffset={90 * (1 - ramp(f, 18 + i * 9, 24 + i * 9))} /></svg>}
          </div>
        ))}
      </div>
      <Cap text="Three classes. *Same hour.*" at={44} y={1320} />
    </AbsoluteFill>
  );
};

// 3. «Как ты была в двух местах?!» → Маховик времени, часы назад.
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const rev = ramp(f, 36, 48);
  const ty = mix(-500, 820, ramp(f, 36, 50));
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper dark={rev * .25} />
      <div style={{ opacity: 1 - rev * .85, transform: `scale(${1 - rev * .1})` }}>
        <Photo src="herm_ward.jpg" x={540} y={560} w={940} h={540} rot={2} at={0} focus="55% 35%" />
      </div>
      {f < 38 && <Bubble text="How were you in two places?!" sub="— Ron, all year long" at={8} x={540} y={900} w={900} size={62} />}
      {f >= 36 && <Clock x={540} y={820} r={420} t={f - 36} opacity={rev} />}
      {f >= 36 && <TimeTurner x={540} y={ty} s={1.15} spin={(f - 36) * .35} sand={1 - ramp(f, 40, 90)} />}
      <Sparks x={540} y={840} at={50} n={34} r={420} />
      <Cap text="Not a clone. A *Time-Turner.*" at={52} y={1330} />
    </AbsoluteFill>
  );
};

// 4. Мост: новый сериал HBO 25 декабря.
export const S4: React.FC = () => (
  <AbsoluteFill style={{ width: 1080, height: 1920 }}>
    <Paper />
    <Photo src="hbo_trio.jpg" x={540} y={620} w={980} h={440} rot={-2} at={0} focus="50% 30%" label="the new Hermione: Arabella Stanton" />
    <Stamp text="DEC 25 · HBO" at={14} x={760} y={900} rot={-10} size={84} />
    <Cap text="New Hogwarts arrives *Dec 25.*" at={6} y={1130} size={78} />
    <Cap text="But the real Hermione today?" at={34} y={1300} size={62} color={C.ink2} />
  </AbsoluteFill>
);

// 5. Карта Мародёров мира: одно имя — четыре следа.
const MID: [number, number] = [500, 760];
export const TRAILS: [number, number][][] = [
  [MID, [300, 760], [250, 560]],
  [MID, [700, 760], [790, 520]],
  [MID, [500, 980], [740, 1070]],
  [MID, [320, 820], [230, 1030]],
];
export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const u = ramp(f, 0, 12);
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper dark={.05} />
      <div style={{ position: 'absolute', inset: 0, transform: `scaleX(${mix(.05, 1, u)})`, opacity: cl(u * 2) }}>
        <MapPlan />
        {TRAILS.map((t, i) => <Trail key={i} pts={t} at={14 + i * 3} speed={.9} />)}
      </div>
      <div style={{ position: 'absolute', top: 186, left: 0, right: 0, textAlign: 'center', fontFamily: 'Fell', fontStyle: 'italic', fontSize: 52, color: C.ink, clipPath: `inset(0 ${100 - ramp(f, 4, 30) * 100}% 0 0)` }}>I solemnly swear I am up to no good</div>
      <Cap text="One name. *Four places.*" at={40} y={1330} />
    </AbsoluteFill>
  );
};

// 6. Улика №1: Шанхай, речь на мандаринском с небоскрёба.
export const S6: React.FC = () => (
  <AbsoluteFill style={{ width: 1080, height: 1920 }}>
    <Paper />
    <Banner text="Evidence #1 · Shanghai, Dec 7" at={0} />
    <Photo src="tower_flag.jpg" x={540} y={640} w={960} h={620} rot={-2} at={0} focus="38% 30%" sepia={.25} />
    <Photo src="tower_harness.jpg" x={860} y={1010} w={300} h={340} rot={8} at={26} frame="card" focus="50% 30%" sepia={.2} />
    <Bubble text="大家好，我是甲亢哥！" sub="“Hi everyone, it's Speed!”" at={10} x={390} y={900} w={600} font="ZH" size={60} tail="r" />
    <Cap text={"Opens his China tour\nin *Mandarin.* From a skyscraper."} at={34} y={1250} size={74} />
    <Cap text="fans: “he learned it in ~3 months”" at={62} y={1450} size={46} font="Hand" color={C.ink2} />
  </AbsoluteFill>
);

// 7. Улика №2: речь «Стример года» на индонезийском, Обама.
export const S7: React.FC = () => (
  <AbsoluteFill style={{ width: 1080, height: 1920 }}>
    <Paper />
    <Banner text="Evidence #2 · Streamer Awards" at={0} />
    <Photo src="award.jpg" x={480} y={600} w={780} h={600} rot={-3} at={0} focus="50% 30%" sepia={.25} />
    <Photo src="obama.jpg" x={760} y={1000} w={520} h={300} rot={5} at={40} frame="card" sepia={.2} />
    <Bubble text="Aku suka nonton film Indonesia" sub="“I like watching Indonesian films” — to Obama" at={48} x={420} y={760} w={640} size={50} tail="r" />
    <Cap text={"Streamer of the Year speech —\nentirely in *Indonesian.*"} at={8} y={1260} size={74} />
  </AbsoluteFill>
);

// 8. Улика №3: тело — «оборотное зелье».
export const S8: React.FC = () => {
  const f = useCurrentFrame();
  const dive = ramp(f, 20, 32);
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper />
      <Banner text="Evidence #3 · The Body" at={0} />
      <Cauldron x={540} y={950} s={1.0} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1075, textAlign: 'center', fontFamily: 'FellSC', fontSize: 50, color: '#e9dcb8', letterSpacing: 4 }}>Polyjuice?</div>
      {f < 33 && <div style={{ transform: `translateY(${dive * 420}px) scale(${1 - dive * .9}) rotate(${dive * 40}deg)`, transformOrigin: '540px 520px' }}><Photo src="skinny.jpg" x={540} y={520} w={600} h={400} rot={-3} at={0} label="the old Speed" focus="50% 40%" /></div>}
      <Sparks x={540} y={820} at={33} color="#9be38a" n={36} r={380} />
      {f >= 36 && <Photo src="bumstead.jpg" x={540} y={540} w={860} h={540} rot={2} at={36} focus="60% 40%" sepia={.2} label="posing with Chris Bumstead" />}
      <Cap text={"Skinny streamer →\nposing with *Mr. Olympia.*"} at={44} y={1260} size={76} />
      <Cap text="his “potion”: a pull-up bar" at={66} y={1450} size={46} font="Hand" color={C.ink2} />
    </AbsoluteFill>
  );
};

// 9. Улика №4: везде одновременно — карта с метками и фото.
export const S9: React.FC = () => {
  const f = useCurrentFrame();
  const more: [number, number][][] = [...TRAILS, [MID, [700, 760], [930, 830]], [MID, [480, 900], [470, 960]]];
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper dark={.05} />
      <MapPlan />
      {more.map((t, i) => <Trail key={i} pts={t} at={i * 2} speed={1.6} label="" />)}
      <Photo src="worldcup.jpg" x={250} y={500} w={330} h={220} rot={-6} at={6} frame="card" sepia={.2} label="World Cup" />
      <Photo src="hangzhou.jpg" x={800} y={480} w={330} h={220} rot={5} at={12} frame="card" sepia={.2} label="Hangzhou" />
      <Photo src="bali.jpg" x={790} y={1070} w={330} h={210} rot={-4} at={18} frame="card" sepia={.2} label="Bali" />
      <Photo src="obama.jpg" x={240} y={1010} w={320} h={190} rot={6} at={24} frame="card" sepia={.2} label="call with Obama" />
      <Stamp text="13 COUNTRIES · 40 DAYS" at={34} x={540} y={770} rot={-6} size={72} maxW={900} />
      <Cap text="One guy. *Everywhere.* At once." at={42} y={1330} />
    </AbsoluteFill>
  );
};

// 10. Доска теорий: клоны? маховик? зелье? — нитки к Спиду.
export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const g = ramp(f, 14, 26);
  const pins: [number, number][] = [[220, 600], [540, 520], [860, 600]];
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {pins.map(([x, y], i) => <line key={i} x1={x} y1={y} x2={mix(x, 540, g)} y2={mix(y, 900, g)} stroke={C.red} strokeWidth={6} />)}
      </svg>
      <Photo src="tower_harness.jpg" x={220} y={520} w={300} h={360} rot={-7} at={0} frame="card" label="CLONE?" focus="50% 30%" />
      <Photo src="award.jpg" x={540} y={440} w={300} h={360} rot={3} at={5} frame="card" label="TIME-TURNER?" focus="50% 30%" />
      <Photo src="shirtless.jpg" x={860} y={520} w={300} h={360} rot={7} at={10} frame="card" label="POLYJUICE?" focus="70% 40%" />
      {f >= 20 && <div style={{ transform: `scale(${pop(f, 20)})`, transformOrigin: '540px 1300px' }}><InkSpeed x={540} y={1300} s={.8} pose="yell" t={f} /></div>}
      <Cap text="...or *none* of them?" at={36} y={1340} />
    </AbsoluteFill>
  );
};

// 11. Мы vs он: два дела — и на диван; у него свиток дел не кончается.
const TASKS = ['Learn Mandarin', 'Learn Indonesian', 'Get jacked', '13 countries', 'World Cup streams', 'Call Obama', 'Launch shoes'];
export const S11: React.FC = () => {
  const f = useCurrentFrame();
  const B = 50;
  if (f < B) return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper />
      <Banner text="Us" at={0} color={C.ink2} />
      <div style={{ position: 'absolute', left: 290, top: 330, width: 500, padding: '20px 30px', background: '#f6ecd3', border: `3px solid ${C.ink2}`, transform: `rotate(-3deg) scale(${pop(f, 2)})`, fontFamily: 'Hand', fontSize: 50, color: C.ink, boxShadow: '0 12px 20px rgba(0,0,0,.3)' }}>
        <div>To-do:</div><div>✓ laundry</div><div>✓ one email</div>
      </div>
      <InkYou x={540} y={1150} s={1.25} t={f} />
      {[0, 1, 2].map(i => <div key={i} style={{ position: 'absolute', left: 700 + i * 40, top: 700 - i * 60 - (f % 30) * 1.5, fontFamily: 'Hand', fontSize: 50 + i * 14, color: C.ink2, opacity: cl((f - 10 - i * 6) / 6) }}>z</div>)}
      <Cap text="We do *two* things... and need a nap." at={8} y={1330} size={78} />
    </AbsoluteFill>
  );
  const t = f - B;
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper />
      <Banner text="Him" at={B} />
      <div style={{ position: 'absolute', left: 170, top: 300, width: 740, height: mix(80, 560, ramp(t, 0, 26)), overflow: 'hidden', background: '#f6ecd3', border: `4px solid ${C.ink2}`, borderRadius: 8, boxShadow: '0 14px 24px rgba(0,0,0,.35)', padding: '14px 40px' }}>
        {TASKS.map((s, i) => (
          <div key={s} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Fell', fontSize: 50, color: C.ink, lineHeight: '74px', opacity: cl((t - i * 3.5) / 3) }}>
            <span>{s}</span><span style={{ color: C.red, fontFamily: 'Osw' }}>{t > i * 3.5 + 3 ? '✓' : ''}</span>
          </div>
        ))}
      </div>
      <InkSpeed x={540} y={1280} s={.68} pose="run" t={f} />
      {[0, 1, 2].map(i => <div key={i} style={{ position: 'absolute', left: 260 - ((t * 30 + i * 70) % 200), top: 1000 + i * 70, width: 120, height: 8, borderRadius: 4, background: C.ink2, opacity: .5 }} />)}
      <Cap text="So we invent *clones.*" at={B + 12} y={1330} size={88} />
    </AbsoluteFill>
  );
};

// 12. Вывод: проще поверить в магию, чем в желание.
export const S12: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper />
      <Photo src="herm_close.jpg" x={300} y={620} w={450} h={560} rot={-4} at={0} focus="50% 35%" label="Hermione" />
      <Photo src="hangzhou.jpg" x={780} y={620} w={450} h={560} rot={4} at={4} focus="50% 30%" label="Speed" sepia={.25} />
      <Sparks x={540} y={620} at={58} n={30} r={500} />
      <Cap text="Easier than admitting:" at={8} y={1110} size={62} color={C.ink2} out={56} />
      <Cap text="he just *wants it* more." at={22} y={1200} size={94} out={56} />
      <Cap text={"No clones. No Time-Turner.\nJust *will.*"} at={60} y={1130} size={86} />
      {f > 60 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1380, textAlign: 'center', fontFamily: 'Fell', fontStyle: 'italic', fontSize: 50, color: C.ink2, opacity: ramp(f, 78, 90) }}>Hermione had it too.</div>}
    </AbsoluteFill>
  );
};

// 13. «Шалость удалась» + вопрос в комментарии.
export const S13: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ width: 1080, height: 1920 }}>
      <Paper dark={.08} />
      <TimeTurner x={540} y={760} s={.75} spin={f * .3} sand={ramp(f, 0, 60)} />
      <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: 'Fell', fontStyle: 'italic', fontSize: 96, color: C.ink, clipPath: `inset(0 ${100 - ramp(f, 0, 18) * 100}% 0 0)` }}>Mischief managed.</div>
      <Cap text="Clone — or just *built different?*" at={16} y={1200} size={76} />
      <Stamp text="TELL US IN THE COMMENTS" at={30} x={540} y={1400} rot={-3} size={56} maxW={860} />
    </AbsoluteFill>
  );
};
