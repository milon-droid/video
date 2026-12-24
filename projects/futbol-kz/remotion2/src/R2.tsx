// K1 «Чек» — кассовый аппарат печатает историю Комо; S1 «Сатпаев: 2026» — журнальная вёрстка
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT, ramp, spring, Stage, UI, useT, Fit} from './k';
import {dur, W} from './m';
import {Cap, Credit, img, Ln, Paper, RImg} from './r';
const INK = '#26222c', MONO = FONT.fx;
const T: React.FC<{l: string; r?: string; s?: number; b?: boolean}> = ({l, r, s = 44, b}) => <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: s, fontWeight: b ? 800 : 600, whiteSpace: 'nowrap', lineHeight: 1.25}}><span>{l}</span>{r && <><span style={{flex: 1, overflow: 'hidden', margin: '0 14px', letterSpacing: 8, opacity: 0.55}}>{'.'.repeat(50)}</span><span>{r}</span></>}</div>;
const Dash = () => <div style={{borderTop: `5px dashed ${INK}`, opacity: 0.7, margin: '14px 0'}} />;
const Onesie = () => <svg width={300} height={230} viewBox="0 0 300 230"><path d="M95 20 Q150 62 205 20 L275 70 L240 118 L214 100 L214 150 Q205 205 172 215 Q168 180 150 178 Q132 180 128 215 Q95 205 86 150 L86 100 L60 118 L25 70 Z" fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><circle cx={150} cy={112} r={25} fill={INK} /><path d="M150 96 L163 107 L158 124 L142 124 L137 107Z" fill="#f7f4ec" />{[136, 150, 164].map((x) => <circle key={x} cx={x} cy={196 - Math.abs(x - 150) * -0.5} r={4} fill={INK} />)}</svg>;
const Glasses = () => <svg width={760} height={190} viewBox="0 0 760 190">{Array.from({length: 14}, (_, i) => <g key={i} transform={`translate(${i * 54 + 6},${i % 2 ? 24 : 0})`}><path d="M4 30 L42 30 L37 140 Q23 150 9 140Z" fill="none" stroke={INK} strokeWidth={6} /><path d="M7 66 L39 66 L36 136 Q23 143 11 136Z" fill={INK} /><path d="M4 30 Q8 14 18 20 Q26 6 34 20 Q44 18 42 30" fill="none" stroke={INK} strokeWidth={6} /></g>)}</svg>;
const Bars = () => <div style={{display: 'flex', height: 130, justifyContent: 'center'}}>{Array.from({length: 62}, (_, i) => <div key={i} style={{width: 3 + ((i * 7919) % 4) * 3, marginRight: 3 + ((i * 104729) % 3) * 3, background: INK}} />)}</div>;
export const K1: React.FC = () => <Stage bg="#0d3b39"><K /></Stage>;
const K: React.FC = () => {
  const t = useT(), v = 'K1' as const, w = (i: number, x?: string, k = 0) => W(v, i, x, k), D = dur(v);
  /* строки: [когда, высота, что] */
  const rows: [number, number, React.ReactNode][] = [
    [-9, 40, null],
    [-9, 170, <div style={{fontSize: 150, fontWeight: 900, textAlign: 'center', lineHeight: 1.05, letterSpacing: 14}}>ЧЕК</div>],
    [-9, 74, <T l="ТАУАР" r="1 дана" />],
    [-9, 90, <T l="ФУТБОЛ КЛУБЫ" r="? €" s={56} b />],
    [w(0, 'міне'), 30, <Dash />],
    [w(1), 110, <div style={{fontSize: 88, fontWeight: 900, textAlign: 'center', lineHeight: 1.15}}>КОМО · 1907</div>],
    [w(1) + 0.25, 420, <RImg src={img('t-como.png')} style={{width: 760, height: 400, objectFit: 'cover', imageRendering: 'pixelated'}} />],
    [w(1, 'банкрот'), 76, <T l="БАНКРОТ" r="× 2" s={54} b />],
    [w(1, 'екі', 2), 104, <T l="2017" r="237 000 €" s={70} b />],
    [w(2), 30, <Dash />],
    [w(2, 'шамамен'), 104, <T l="2019" r="≈350 000 €" s={70} b />],
    [w(2, 'алған'), 66, <T l="АЛҒАН:" r="ХАРТОНО," />], [w(2, 'индонез'), 66, <T l="" r="ИНДОНЕЗИЯ" />],
    [w(3), 30, <Dash />],
    [w(3, 'әр'), 250, <div style={{textAlign: 'center'}}><Onesie /></div>],
    [w(3, 'клубтың'), 66, <T l="ӘР СӘБИГЕ КИІМ" />], [w(3, 'тегін'), 100, <T l="1 ДАНА" r="0 €" s={70} b />],
    [w(4, 'он'), 205, <Glasses />],
    [w(4, 'қонақ'), 66, <T l="ЖЕҢСЕ, 14 БАРДА" />], [w(4, 'ол'), 100, <T l="СУСЫН" r="0 €" s={70} b />],
    [w(5), 560, <div style={{textAlign: 'center'}}><RImg src={img('t-ces.png')} style={{height: 540, width: 700, objectFit: 'cover', imageRendering: 'pixelated'}} /></div>],
    [w(5, 'фаб'), 66, <T l="ФАБРЕГАС" r="БАПКЕР" />], [w(5, 'акц'), 66, <T l="" r="+ АКЦИОНЕР" />],
    [w(6), 100, <div style={{fontSize: 74, fontWeight: 900, textAlign: 'center', background: INK, color: '#f7f4ec', lineHeight: 1.2}}>ҚОРЫТЫНДЫ</div>],
    [w(6, 'төртінші'), 84, <T l="А СЕРИЯСЫ" r="4-ОРЫН" s={56} b />],
    [w(6, 'алғаш'), 84, <T l="ЧЕМП. ЛИГАСЫ" r="1-РЕТ" s={56} b />],
    [w(7, 'тоғыз'), 300, <div style={{fontSize: 280, fontWeight: 900, textAlign: 'center', lineHeight: 1.02}}>9:1</div>],
    [w(7, 'бұл'), 66, <T l="ЛАНС" r="ТУРНИР РЕКОРДЫ" />],
    [w(8), 30, <Dash />], [w(8, 'қай'), 160, <Bars />], [w(8, 'сатып'), 90, <div style={{textAlign: 'center', fontSize: 50, fontWeight: 800}}>САТЫП АЛАСЫҢ БА?</div>], [w(8, 'сатып'), 30, null],
  ];
  let H = 0, S = 0, jit = 0; for (const [a, h] of rows) { S += h; if (t > a) { const k = Math.min(1, (t - a) / Math.min(0.5, 0.12 + h / 900)); H += h * (Math.floor(k * 10) / 10 * 0.35 + k * 0.65); if (k < 1) jit = Math.sin(t * 190) * 1.6; } }
  const fin = w(8, 'сатып') + 0.75, z = ramp(t, fin, fin + 0.7), sl = 1290, fit = 0.62;
  const zm = 1 + [w(1, 'екі', 2), w(2, 'шамамен'), w(3, 'тегін'), w(4, 'ол'), w(7, 'тоғыз')].reduce((q, a) => q + 0.1 * ramp(t, a, a + 0.3, 0, 1, 'out') * (1 - ramp(t, a + 1.1, a + 1.7)), 0);
  const wob = Math.sin(t * 0.9) * 0.5;
  return <>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 26% 22%,#1c6a62,#0d3b39 58%,#072523)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(118deg,transparent 30%,rgba(255,240,200,.10) 30.3%,rgba(255,240,200,.10) 44%,transparent 44.3%,transparent 48%,rgba(255,240,200,.08) 48.3%,rgba(255,240,200,.08) 60%,transparent 60.3%)'}} /><Paper o={0.6} />
    <UI><div style={{position: 'absolute', inset: 0, transformOrigin: '540px 1150px', transform: `scale(${zm})`}}>
      <div style={{position: 'absolute', left: 110, top: 0, width: 860, height: sl, overflow: z > 0 ? 'visible' : 'hidden', clipPath: z > 0 ? undefined : 'inset(-400px -90px 0 -90px)'}}>
        <div style={{position: 'absolute', left: 0, top: (sl - H - 46) * (1 - z) + z * (1530 - S * 0.62), width: 860, height: S, transformOrigin: '50% 0', transform: `translateX(${jit}px) rotate(${wob * 0.5 * (1 - z) + z * -2.2}deg) scale(${1 + (fit - 1) * z})`, background: 'linear-gradient(90deg,#e9e4d8,#fbf9f2 12%,#fbf9f2 86%,#e4dfd2)', boxShadow: '26px 34px 50px rgba(0,0,0,.42)', padding: '0 50px', boxSizing: 'border-box', color: INK, fontFamily: MONO, clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: -14, height: 16, background: 'linear-gradient(135deg,#fbf9f2 50%,transparent 51%) 0 0/28px 16px,linear-gradient(225deg,#fbf9f2 50%,transparent 51%) 0 0/28px 16px'}} />
          {rows.map(([, h, n], i) => <div key={i} style={{height: h, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>{n}</div>)}
          <div style={{position: 'absolute', inset: 0, backgroundImage: `url(${img('paper.png')})`, backgroundSize: 420, opacity: 0.8}} />
        </div>
      </div>
      {/* аппарат: щель и экран с подписью */}
      <div style={{position: 'absolute', left: 0, top: z * 760, width: 1080, height: 1920}}>
        <div style={{position: 'absolute', left: 40, top: sl - 26, width: 1000, height: 780, borderRadius: '54px 54px 0 0', background: 'linear-gradient(#f3ede0,#d8cfbd 60%,#b9ae99)', boxShadow: '0 -14px 50px rgba(0,0,0,.35), inset 0 6px 0 #fffaf0'}} />
        <div style={{position: 'absolute', left: 92, top: sl - 8, width: 896, height: 34, borderRadius: 17, background: '#1a1715', boxShadow: 'inset 0 8px 10px #000, 0 3px 0 #fffaf0'}} />
        <div style={{position: 'absolute', left: 104, top: sl - 10, width: 872, height: 20, overflow: 'hidden'}}><div style={{position: 'absolute', left: 6, top: 0, width: 860, height: 14, background: 'linear-gradient(#e8e2d4,#8d8577)'}} /></div>
        <div style={{position: 'absolute', left: 100, top: sl + 70, width: 880, height: 170, borderRadius: 24, background: '#10231c', boxShadow: 'inset 0 8px 24px #000, 0 4px 0 #fffaf0'}} />
        <Cap v={v} y={sl + 112} x={140} w={800} size={56} font={FONT.on} weight={700} color="#b7ffcf" max={24} style={{textShadow: '0 0 18px #3cff8a66'}} />
        <div style={{position: 'absolute', left: 110, top: sl + 280, display: 'flex', gap: 24}}>{['#c8452f', '#2b2b2b', '#2b2b2b', '#2b2b2b'].map((c, i) => <div key={i} style={{width: 84, height: 60, borderRadius: 14, background: c, boxShadow: 'inset 0 -8px 0 rgba(0,0,0,.35)'}} />)}</div>
        <div style={{position: 'absolute', right: 116, top: sl + 298, width: 22, height: 22, borderRadius: 11, background: jit ? '#6dff8f' : '#27503a', boxShadow: jit ? '0 0 26px #6dff8f' : undefined}} />
      </div>
      </div>{z > 0.02 && <div style={{opacity: z}}><Cap v={v} y={1580} size={64} color="#fff" /></div>}
    </UI>
  </>;
};

// ————— S1 —————
const MON = ['ҚАҢ', 'АҚП', 'НАУ', 'СӘУ', 'МАМ', 'МАУ', 'ШІЛ', 'ТАМ', 'ҚЫР', 'ҚАЗ', 'ҚАР', 'ЖЕЛ'];
const Big: React.FC<{text: string; y: number; max?: number; c?: string; x?: number; w?: number; font?: string; o?: number; ls?: number}> = ({text, y, max = 400, c = '#111', x = 60, w = 960, font = FONT.os, o = 1, ls = 0}) => <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o}}><Fit text={text} w={w} max={max} font={font} weight={700} color={c} style={{lineHeight: 1.1, letterSpacing: ls}} /></div>;
const P: React.FC<{text: string; y: number; s?: number; c?: string; x?: number; b?: number; al?: any; w?: number}> = ({text, y, s = 50, c = '#111', x = 60, b = 700, al = 'left', w = 960}) => <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: FONT.on, fontWeight: b, fontSize: s, lineHeight: 1.25, color: c, textAlign: al, whiteSpace: 'pre-line'}}>{text}</div>;
export const S1: React.FC = () => <Stage bg="#ece7dc"><Sx /></Stage>;
const Sx: React.FC = () => {
  const t = useT(), v = 'S1' as const, w = (i: number, x?: string, k = 0) => W(v, i, x, k), D = dur(v);
  const B = Array.from({length: 11}, (_, i) => (i ? w(i) - 0.12 : 0)); B.push(99); const i = B.findIndex((b, k) => t >= b && t < B[k + 1]), a = B[i], e = Math.min(B[i + 1], D), k = (t - a) / (e - a), q = t - a;
  const Y = '#f6c519', BL = '#1238a8', CL = '#5b1230', PAP = '#ece7dc', BK = '#131313';
  const bg = [PAP, Y, Y, Y, PAP, BL, BL, CL, BK, CL, PAP][i], fg = [BK, BK, BK, BK, BK, '#fff', '#fff', '#fff', '#fff', '#fff', BK][i];
  const mo = [-1, 2, 3, 5, 5, 6, 7, 8, 11, 11, -1][i];
  const inn = ramp(q, 0, 0.45, 0, 1, 'out'), on = (x: number) => ramp(t, x - 0.05, x + 0.2, 0, 1, 'out');
  const F = (n: string, y: number, h: number, px = 50, py = 30) => <div style={{position: 'absolute', left: 0, top: y, width: 1080, height: h, overflow: 'hidden', clipPath: `inset(0 ${(1 - inn) * 100}% 0 0)`}}><RImg src={img(n)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${px}% ${py}%`, transform: `scale(${1.02 + k * 0.07})`}} /></div>;
  const C = (n: string, x: number, y: number, h: number, d = 0) => <RImg src={img(n)} style={{position: 'absolute', height: h, left: x - (h * 1200) / 662 / 2, top: y - h, transformOrigin: '50% 100%', transform: `translateX(${(1 - ramp(q, d, d + 0.6, 0, 1, 'out')) * 260}px) scale(${1 + k * 0.035})`, filter: 'contrast(1.05)'}} />;
  return <><AbsoluteFill style={{background: bg}} /><UI>
    {i === 0 && <><Big text="2026" y={330} max={620} w={1000} x={40} c="#c9c1b0" />{C('s-kai-cut.png', 480, 1520, 1060)}<div style={{position: 'absolute', left: 0, top: 1190, width: 1080, height: 730, background: BK}} /><Big text="ДАСТАН САТПАЕВ" y={1225} max={170} c="#fff" />{t > w(0, 'тек') && <P text="Жыл қорытындысы. Тек фактілер." y={1455} s={48} c={Y} />}</>}
    {i === 1 && <>{F('s-kai.jpg', 200, 830, 52)}<Big text="1:0" y={1010} max={430} w={560} />{on(w(1, 'жиырма')) > 0 && <div style={{opacity: on(w(1, 'жиырма'))}}><P text="22 800" y={1100} x={650} s={100} b={900} w={400} /><P text="көрермен" y={1220} x={650} s={50} w={400} /></div>}<P text="Қайрат — Ақтөбе. Жалғыз гол." y={1470} s={56} b={800} /></>}
    {i === 2 && <><Big text="4:0" y={210} max={640} />{C('s-kai-cut.png', 560, 1740, 1080)}<div style={{position: 'absolute', left: 0, top: 1400, width: 1080, height: 520, background: BK}} /><P text="Қайрат — Астана. 22-минут." y={1440} s={56} b={800} c={Y} /></>}
    {i === 3 && <>{F('s-kai.jpg', 200, 640, 50, 10)}<Big text="2 ГОЛ" y={850} max={430} /><P text="Қайрат — Қызылжар, 3:0" y={1310} s={56} b={800} /><P text="59' және 87'" y={1390} s={56} b={600} /></>}
    {i === 4 && <><Big text="7 ГОЛ" y={210} max={330} w={620} /><P text={'15 матч\nЕл чемпионаты'} y={300} x={720} s={48} w={320} />{[['16.03', 'Ақтөбе', 1], ['05.04', 'Астана', 1], ['11.04', 'Тобыл', 1], ['06.05', 'Қайсар', 1], ['10.05', 'Ұлытау', 1], ['17.06', 'Қызылжар', 2]].map(([d, n, g], j) => { const o = ramp(q, 0.15 + j * 0.16, 0.4 + j * 0.16, 0, 1, 'out'); return <div key={j} style={{position: 'absolute', left: 60, top: 640 + j * 142, width: 960, height: 142, borderTop: `4px solid ${BK}`, opacity: o, display: 'flex', alignItems: 'center', fontFamily: FONT.on, fontWeight: 800, fontSize: 64, color: BK}}><span style={{width: 250, fontWeight: 500, color: '#7a7263'}}>{d}</span><span style={{flex: 1}}>{n}</span>{Array.from({length: g as number}, (_, m) => <span key={m} style={{width: 52, height: 52, borderRadius: 26, background: Y, border: `7px solid ${BK}`, marginLeft: 14}} />)}</div>; })}</>}
    {i === 5 && <>{F('s-che2.jpg', 200, 860, 50)}<Big text="СИДНЕЙ" y={1060} max={330} c="#fff" /><div style={{opacity: on(w(5, 'алғаш'))}}><P text="Челсидегі алғашқы гол" y={1420} s={64} b={800} c={Y} /></div><div style={{opacity: on(w(5, 'матч'))}}><P text="Вестерн Сидней, жолдастық матч" y={1500} s={44} c="#cdd8ff" b={600} /></div></>}
    {i === 6 && <>{t < w(6, 'челсимен') && <><Big text="18 ЖАС" y={220} max={470} c="#ffffff" /><div style={{opacity: on(w(6, 'екі'))}}><P text="+ 2 күн" y={1370} s={92} b={900} c={Y} /></div></>}<Big text="7 ЖЫЛ" y={220} max={470} c="#ffffff" o={on(w(6, 'челсимен'))} />{C('s-che-cut.png', 560, 1330, 760)}<div style={{position: 'absolute', left: 0, top: 1326, width: 1080, height: 600, background: CL, transform: `translateY(${(1 - ramp(t, w(6, 'бірден') - 0.1, w(6, 'бірден') + 0.4, 0, 1, 'out')) * 620}px)`}}><P text="Челси → Бернли" y={50} s={92} b={900} c="#fff" /><P text="бір маусымға, жалға" y={180} s={52} c="#f0c7d3" b={600} /></div></>}
    {i === 7 && <>{F('s-run.png'.replace('png', 'jpg'), 200, 760, 72)}<P text="Бернли — Мидлсбро, 1:1" y={985} s={50} c="#f0c7d3" /><Big text="МАТЧТЫҢ ҮЗДІГІ" y={1050} max={200} c="#fff" />{Array.from({length: 18}, (_, j) => { const o = on(w(7, 'он') + j * 0.05); return <div key={j} style={{position: 'absolute', left: 62 + (j % 9) * 107, top: 1290 + Math.floor(j / 9) * 100, width: 84, height: 72, borderRadius: 10, background: j < 17 ? Y : 'transparent', border: `6px solid ${j < 17 ? Y : '#f0c7d3'}`, boxSizing: 'border-box', opacity: o}} />; })}<div style={{opacity: on(w(7, 'дәл'))}}><P text="18 пастың 17-сі дәл" y={1482} s={56} b={800} c="#fff" /></div></>}
    {i === 8 && <><div style={{filter: `grayscale(${1 - on(w(8, 'он'))})`}}>{F('s-bur.jpg', 200, 760, 56)}</div><P text="Алаңсыз күндер" y={1010} s={52} c="#aaa" b={600} />{Array.from({length: 4}, (_, j) => <div key={j} style={{position: 'absolute', left: 60 + j * 243, top: 1100, width: 231, height: 120, background: '#2a2a2a', overflow: 'hidden'}}><div style={{width: `${100 * Math.min(1, Math.max(0, ramp(t, w(8) + 0.2, w(8, 'он'), 0, 1, 'lin') * 3.62 - j))}%`, height: '100%', background: '#8b2348'}} /><div style={{position: 'absolute', left: 16, top: 30, fontFamily: FONT.on, fontWeight: 800, fontSize: 44, color: '#fff'}}>{MON[8 + j]}</div></div>)}<div style={{opacity: on(w(8, 'он'))}}><Big text="19 ЖЕЛТОҚСАН" y={1260} max={210} c="#fff" /><P text="Алаңға оралды. Сток — 3:3" y={1476} s={54} b={800} c={Y} /></div></>}
    {i === 9 && <><Big text="7 МАТЧ" y={210} max={330} c="#fff" /><Big text="0 ГОЛ" y={540} max={330} c={Y} />{C('s-bur-cut.png', 540, 1440, 560)}<div style={{position: 'absolute', left: 0, top: 1436, width: 1080, height: 490, background: BK}} /><div style={{opacity: on(w(9, 'келесі'))}}><P text="Келесі мақсат — алғашқы ресми гол" y={1462} s={52} b={800} c={Y} /></div></>}
    {i === 10 && <><Big text="? / 10" y={260} max={520} />{C('s-kai-cut.png', 560, 1540, 900)}{C('s-che-cut.png', 270, 1400, 560, 0.12)}{C('s-bur-cut.png', 850, 1400, 560, 0.24)}<div style={{position: 'absolute', left: 0, top: 1340, width: 1080, height: 580, background: BK}} /><P text="Бағаңды комментке жаз" y={1390} s={66} b={900} c={Y} al="center" /></>}
    {/* линейка года */}
    {i > 0 && i < 10 && <div style={{position: 'absolute', left: 60, top: 128, width: 960, display: 'flex', justifyContent: 'space-between', fontFamily: FONT.on, fontWeight: 800, fontSize: 28, color: fg}}>{MON.map((m, j) => <span key={m} style={{opacity: j === mo ? 1 : 0.32, borderBottom: j === mo ? `6px solid ${fg}` : '6px solid transparent', paddingBottom: 6}}>{m}</span>)}</div>}
    <Cap v={v} y={i === 0 ? 1560 : 1580} size={58} color={i === 0 || i === 10 || i === 2 || i === 9 || i === 6 ? '#fff' : fg} max={26} align="left" x={60} w={940} weight={600} />
    <Credit s={['Vesti.kz', 'Vesti.kz', 'Vesti.kz', 'Vesti.kz', '', 'Vesti.kz', 'Bes.media', 'Tengrinews', 'Sportarena.kz', 'Sportarena.kz', 'Vesti.kz, Bes.media, Sportarena.kz'][i] || 'Vesti.kz'} c={i === 4 ? 'transparent' : i === 0 || i === 10 || i === 2 || i === 9 ? '#ffffff88' : fg + '99'} />
  </UI><Paper o={0.55} /></>;
};
