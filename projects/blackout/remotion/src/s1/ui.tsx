// «Блэкаут» с.1 v6 — интерфейс: HUD (город · время · сеть), субтитры с биркой, улики, экран телефона (чат, лента, звонок),
// смарт-часы, пост (зерно, виньетка, хроматика).
import React from 'react'; import { SKYW } from '../s2/flat/moon';
import { AbsoluteFill, staticFile } from 'remotion';
import { clamp, lerp, out, spr, win, noise } from '../anim';
import { NAME, CLUES, CLUE_TOTAL } from './timeline.mjs';
import { fit, textW } from './fit';
import { AruAvatar } from './rig';

// цвета по характеру (2026-12-15): Бека — оранжевый (шутник, огонь), Алихан — холодный голубой (ум, план), Диас — золото (звезда потока),
// Нурсултан — красный (красный угол, боксёр), Аружан — розовый; рассказчик — янтарь. Акцент в субтитре — цветом говорящего.
export const WHO_COL: Record<string, string> = { sum: '#f7b2d0', tom: '#f0e6d6', alikT: '#5ac8ff', bekaT: '#ffa05a', diasT: '#ffd84a', gen: '#d8c8a8', neib: '#c8d8b0', dias: '#ffd84a', beka: '#ffa05a', alik: '#5ac8ff', anchor: '#d9e2ff', nar: '#e8d9b8', alish: '#ff6a5a', nurK: '#ff6a5a', nurP: '#ff6a5a', aru: '#f4a8c8', aruK: '#f4a8c8', diasK: '#ffd84a', timur: '#f0a8d8', teach: '#c8d8f0', man: '#c8c8c8', cred1: '#d8a070', cred2: '#d8a070', kid: '#f6e08a' };
const ACC = (who: string) => who === 'nar' ? '#ffc65a' : WHO_COL[who] || '#ffc65a';
const SUBF = 'Rub', DISP = 'Unb', APP = 'Int';

// ── v10 интерфейс в духе «Попал»: стекло, светящаяся рамка, уголки, блик; цвета — расследование (янтарь / холодный синий / тревожный красный) ──
// v11: свой стиль «Блэкаута», не как в «Попал»: матовая тёмная панель без свечения, острые углы, толстая полоса статуса слева
// (цвет = состояние сети), в правом краю — жёлто-чёрная «аварийная» насечка, как на электрощитке
export const glass = (col: string, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: 'relative', background: 'linear-gradient(180deg, rgba(22,23,27,.92), rgba(8,9,11,.95))',
  border: '1px solid rgba(255,255,255,.14)', borderLeft: `7px solid ${col}`, boxShadow: '0 6px 18px rgba(0,0,0,.5)', overflow: 'hidden', ...extra, borderRadius: 4 });
export const Corners: React.FC<{ col: string; sz?: number; w?: number }> = ({ sz = 14 }) => (<div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: Math.max(10, sz * .9),
  background: 'repeating-linear-gradient(135deg, #ffc400 0 6px, #111 6px 12px)', opacity: .85 }} />);
export const Shine: React.FC<{ t: number; period?: number; ph?: number }> = ({ t, period = 4.2, ph = 0 }) => { const k = ((t + ph) % period) / .8; if (k > 1) return null;
  return <div style={{ position: 'absolute', top: -20, bottom: -20, width: 70, left: `${-20 + k * 140}%`, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.22), rgba(255,255,255,0))', transform: 'skewX(-20deg)', pointerEvents: 'none' }} />; };

// ── HUD: «АЛМАТЫ · 20:03» + сеть — одна стеклянная панель ──
export const Hud: React.FC<{ t: number; clock: string; net: number; flash: boolean; top?: number; city?: string }> = ({ t, clock, net, flash, top = 120, city }) => {
  const blinkC = Math.floor(t * 2) % 2 === 0; const late = clock >= '20:03'; const bars = flash ? 1 : net ? 4 : 0;
  const col = late ? '#ff4d4f' : !bars ? '#ff8a5a' : '#ffc65a'; const alarm = !bars ? .55 + .45 * Math.sin(t * 6) : 1;
  return (<div data-box="ui" data-name="hud" style={{ ...glass(col), position: 'absolute', left: 44, top, borderRadius: 14, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: DISP, fontWeight: 700, color: '#f4f1ea', fontSize: 28, letterSpacing: 2, opacity: .98 }}>
    <Corners col={col} sz={10} />
    <span style={{ width: 12, height: 12, borderRadius: 6, background: col, boxShadow: `0 0 12px ${col}`, opacity: blinkC ? 1 : .4 }} />
    <span style={{ fontFamily: 'Mont', fontWeight: 800, fontSize: 30 }}>{city ?? 'АЛМАТЫ'}</span>{/* 2026-12-18 автор: в Unbounded нет Қ/Ң — название города целиком в Montserrat */}
    <span style={{ fontFamily: 'JBM', fontWeight: 800, color: late ? '#ff7070' : '#ffe2a6', fontSize: 30 }}>{clock.slice(0, 2)}<span style={{ opacity: blinkC ? 1 : .25 }}>:</span>{clock.slice(3)}</span>
    <span style={{ width: 2, height: 30, background: 'rgba(255,255,255,.2)' }} />
    <span style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 28 }}>{[0, 1, 2, 3].map(i => <span key={i} style={{ width: 7, height: 8 + i * 6, borderRadius: 2, background: i < bars ? (flash ? '#7dffb0' : '#f4f1ea') : 'rgba(255,255,255,.18)', boxShadow: flash && i < bars ? '0 0 12px #7dffb0' : 'none' }} />)}</span>
    {!bars && <span style={{ color: '#ff6a6a', fontSize: 20, letterSpacing: 1, opacity: alarm }}>НЕТ СЕТИ</span>}
    <Shine t={t} ph={.7} />
  </div>);
};

// ── субтитры: слова загораются, акцент — тёплый янтарь, бирка имени ──
type Word = { text: string; t: number; accent: boolean };
export const Captions: React.FC<{ t: number; caps: any[]; top?: number; topBy?: Record<string, number>; small?: boolean; names?: (who: string) => boolean; place?: Record<string, any> }> = ({ t, caps, top: top0 = 1300, topBy, small, names, place }) => {
  const p = caps.find(q => t >= q.a && t < q.b); if (!p) return null; const top = place?.[p.key] ?? topBy?.[p.who] ?? top0; const plate = !!place?._plate?.includes?.(p.key); /* подложка — только где текст неизбежно на фигуре (крупный план), §4.2.3 */ /* 2026-12-19 правки v2 §4.2: place — высота, выбранная по замеру кадров (scripts/capplace.mjs) */ /* V5: в сплите — субтитр внутри панели говорящего */ const fa = out(win(t, p.a - .02, p.a + .14)); const col = WHO_COL[p.who] || '#fff';
  return (<div data-box="capwrap" data-name={String(top) + (plate ? 'p' : '')} style={{ position: 'absolute', left: 70, width: 940, top, transform: `translate(0,-50%) translateY(${(1 - fa) * 18}px)`, opacity: fa, textAlign: 'center' }}>
    {(!names || names(p.who)) && <div data-box="cap" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: small ? 8 : 14, padding: '6px 20px 6px 14px', borderRadius: 10, ...glass(col), color: col, fontFamily: DISP, fontWeight: 800, fontSize: small ? 20 : 24, letterSpacing: 2 }}><Corners col={col} sz={7} w={2} />
      <span style={{ width: 12, height: 12, borderRadius: 6, background: col, boxShadow: `0 0 10px ${col}` }} />{NAME[p.who]}</div>}
    <div style={{ ...(plate ? { display: 'inline-block', background: 'rgba(6,8,14,.66)', borderRadius: 16, padding: '8px 22px 10px', boxShadow: '0 6px 24px rgba(0,0,0,.45)' } : {}), fontFamily: SUBF, fontWeight: 800, fontSize: small ? 44 : 58, lineHeight: 1.12, fontStyle: /T$/.test(p.who) ? 'italic' : undefined, opacity: /T$/.test(p.who) ? .92 : 1, color: '#fff', textShadow: '0 4px 0 rgba(0,0,0,.55), 0 0 18px rgba(0,0,0,.8)', WebkitTextStroke: '2px rgba(0,0,0,.65)', paintOrder: 'stroke fill' as any }}>
      {(p.words as Word[]).map((w, i) => { const k = out(win(t, w.t - .04, w.t + .08));
        return <span key={i} data-box="cap" style={{ display: 'inline-block', marginRight: 14, opacity: .28 + .72 * k, /* 2026-12-19 правки v2 §4.2.4: строка раскладывается один раз, слово только проявляется на своём месте — без подъёма и масштаба (было «прыгают») */ color: w.accent ? ACC(p.who) : '#fff', textShadow: w.accent ? `0 0 22px ${ACC(p.who)}99, 0 4px 0 rgba(0,0,0,.55)` : undefined }}>{w.text}</span>; })}
    </div>
    {p.tr && <div style={{ marginTop: 10, fontFamily: SUBF, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,.7)', textShadow: '0 2px 6px #000' }}>({p.tr})</div>}
  </div>);
};

// ── улики v8: бирка вещдока на нитке (крафт, дырочка, печатный текст, красный штамп) → улетает в счётчик-папку ──
export const Clues: React.FC<{ t: number; showCount: boolean }> = ({ t, showCount }) => {
  const got = CLUES.filter(c => t >= c.t + 2.0).length; const cur = CLUES.find(c => t >= c.t && t < c.t + 2.6);
  const kraft = '#d8c296', ink = '#2a1d10', red = '#b3261e';
  return (<>
    {showCount && got > 0 && (() => { const pop = Math.max(0, 1 - (t - (CLUES[got - 1].t + 2.0)) * 4); return <div style={{ ...glass('#d8c296'), position: 'absolute', right: 44, top: 120, borderRadius: 14, padding: '9px 16px', display: 'flex', alignItems: 'center', gap: 12,
      fontFamily: 'JBM', fontWeight: 800, fontSize: 22, color: '#f1e2bf', transform: `scale(${1 + .3 * pop})`, transformOrigin: '100% 50%', boxShadow: `0 0 ${18 + 30 * pop}px rgba(216,194,150,${.35 + .5 * pop})` }}><Corners col="#d8c296" sz={9} />
      <svg width={30} height={24} viewBox="0 0 30 24"><path d="M1,4 L11,4 L14,8 L29,8 L29,23 L1,23Z" fill="#d8c296" /><path d="M1,10 L29,10" stroke="#8a7348" strokeWidth={2} /></svg>
      <span>ВЕЩДОКИ</span><span style={{ display: 'flex', gap: 4 }}>{Array.from({ length: CLUE_TOTAL }, (_, i) => <span key={i} style={{ width: 12, height: 18, borderRadius: 3, background: i < got ? '#ffc65a' : 'rgba(255,255,255,.14)', boxShadow: i < got ? '0 0 8px #ffc65a' : 'none' }} />)}</span>
      <span style={{ color: '#ffc65a' }}>{got}/{CLUE_TOTAL}</span><Shine t={t} ph={2.1} /></div>; })()}
    {cur && (() => { const a = t - cur.t; const drop = spr(t, cur.t, { damping: 9, stiffness: 120 }); const sw = Math.sin(a * 5.5) * 7 * Math.exp(-a * 1.6);
      const fly = out(win(a, 1.9, 2.5)); const typed = cur.text.slice(0, Math.round(cur.text.length * win(a, .35, 1.15))); const st = spr(t, cur.t + .3, { damping: 10, stiffness: 260 });
      return (<div style={{ position: 'absolute', left: lerp(80, SKYW.on ? 1700 : 860, fly), top: lerp(300, 120, fly), transform: `scale(${lerp(1, .15, fly)})`, transformOrigin: '0 0', opacity: 1 - fly }}>
        <div style={{ position: 'absolute', left: 52, top: -400, width: 3, height: 400 + 0, background: '#e9e2d2', opacity: .8, transform: `translateY(${(drop - 1) * 300}px)` }} />
        <div style={{ position: 'relative', width: 600, transform: `translateY(${(drop - 1) * 300}px) rotate(${sw - 2}deg)`, transformOrigin: '52px 0' }}>
          <div style={{ background: `linear-gradient(170deg, #e6d3aa, ${kraft} 60%, #c8ae7c)`, clipPath: 'polygon(36px 0,100% 0,100% 100%,36px 100%,0 calc(100% - 36px),0 36px)', padding: '22px 28px 22px 86px', boxShadow: '0 12px 30px rgba(0,0,0,.6)', minHeight: 120 }}>
            <div style={{ position: 'absolute', left: 38, top: 50, width: 28, height: 28, borderRadius: 14, background: '#1a120a', boxShadow: 'inset 0 0 0 5px #b89a64' }} />
            <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 22, color: red, letterSpacing: 2 }}>ДЕЛО «БЛЭКАУТ» · №{cur.n}</div>
            <div style={{ marginTop: 8, fontFamily: 'JBM', fontWeight: 700, fontSize: 31, lineHeight: 1.25, color: ink }}>{typed}<span style={{ opacity: a < 1.2 && Math.floor(a * 6) % 2 ? 1 : 0 }}>▍</span></div></div>
          <div style={{ position: 'absolute', right: 18, bottom: -26, padding: '4px 14px', border: `5px solid ${red}`, borderRadius: 8, color: red, fontFamily: DISP, fontWeight: 900, fontSize: 34, letterSpacing: 3,
            transform: `rotate(-9deg) scale(${lerp(2.2, 1, st)})`, opacity: a > .3 ? .9 : 0, mixBlendMode: 'multiply' as any, background: 'rgba(216,194,150,.35)' }}>УЛИКА</div>
        </div></div>); })()}
  </>);
};

// ── пост: зерно, виньетка, полосы ──
export const Post: React.FC<{ t: number; vig?: number; grain?: number }> = ({ t, vig = .65, grain = .07 }) => (<AbsoluteFill style={{ pointerEvents: 'none' }}>
  <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${vig}) 100%)` }} />
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: grain, mixBlendMode: 'overlay' }}><filter id="grainF"><feTurbulence type="fractalNoise" baseFrequency=".9" seed={Math.floor(t * 24) % 50} numOctaves={2} /></filter><rect width={1080} height={1920} filter="url(#grainF)" /></svg>
</AbsoluteFill>);
export const BottomShade: React.FC = () => <div style={{ position: 'absolute', left: 0, right: 0, top: 1080, height: 840, background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.36) 40%, rgba(0,0,0,.47))' /* v17 (ТЗ): низ темнее на треть меньше */ }} />;

// ── экран телефона: чат ──
export type Msg = { side: 'in' | 'out'; text: string[]; at: number; time: string; st?: 'read' | 'sent' | 'wait' | 'fail' | 'one'; stAt?: [number, string][]; old?: boolean; emoji?: string; hl?: boolean; hl2?: boolean };
// V4: общая история переписки с Аружан — одна во всех трёх чатах (верх экрана не пустой, старые сообщения не исчезают)
export const ARU_HIST: Msg[] = [ // V5: два его «не смогу» (их приближает камера) и «ок» вместо чувств
  { side: 'out', text: ['Привет 🙂'], at: -9, time: '8 нояб.', old: true, st: 'read' }, // V5: «тут напиши что-то — привет или ок от него»
  { side: 'in', text: ['Ну что, в пятницу кино? 🎬'], at: -9, time: '8 нояб.', old: true },
  { side: 'out', text: ['Давай в другой раз 🙏'], at: -9, time: '8 нояб.', old: true, st: 'read', hl: true },
  { side: 'out', text: ['Прости, сегодня не смогу 😔'], at: -9, time: '15 нояб.', old: true, st: 'read', hl: true },
  { side: 'in', text: ['Я весь вечер ждала…', 'мог бы хоть позвонить'], at: -9, time: '15 нояб.', old: true },
  { side: 'out', text: ['ок'], at: -9, time: '15 нояб.', old: true, st: 'read' },
  { side: 'in', text: ['Если опять отменишь —', 'больше не пиши 😤'], at: -9, time: 'позавчера', old: true },
];
export const ARU_TAXI: Msg[] = [
  { side: 'in', text: ['Уже в такси 🚕'], at: -9, time: '19:59' },
  { side: 'in', text: ['Буду у кафе на Арбате', 'через полчаса'], at: -9, time: '19:59' },
  { side: 'out', text: ['Ок, выхожу через 5 минут 🙂'], at: -9, time: '20:00', st: 'read' },
];
const ST = { read: '✓✓', sent: '✓', one: '✓', wait: '◷', fail: '!' } as any;
// v17 (правка: «интерфейс переписки получше, в сравнении с другими нашими — обычный»): тёмная тема в стиле «Блэкаута» —
// графитовые обои с узором, стеклянная шапка, пузыри с хвостиками, исходящие — синий→фиолетовый градиент, галочки рисованные;
// «не доставлено» — пузырь краснеет, значок «!», строка «Не доставлено · Повторить», сверху выезжает аварийная плашка «Нет сети»
const Tick: React.FC<{ x: number; y: number; n: number; c: string }> = ({ x, y, n, c }) => (<g transform={`translate(${x},${y})`} stroke={c} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d="M0,0 l6,6 l12,-13" />{n > 1 && <path d="M9,6 l3,0 l12,-13" />}</g>);
const Clock: React.FC<{ x: number; y: number; c: string; t: number }> = ({ x, y, c, t }) => (<g transform={`translate(${x},${y})`} stroke={c} strokeWidth={2.6} fill="none"><circle r={9} /><path d={`M0,0 L${Math.sin(t * 6) * 6},${-Math.cos(t * 6) * 6}`} /></g>);
export const NoNetToast: React.FC<{ t: number; a: number; text?: string; sub?: string; w?: number }> = ({ t, a, text = 'Нет сети', sub = 'Сообщения не будут доставлены', w = 652 }) => { const k = spr(t, a, { damping: 14, stiffness: 180 }); if (t < a) return null;
  return (<g transform={`translate(44,${lerp(-140, 236, k)})`}><rect width={w} height={104} rx={26} fill="#1a0d10" stroke="#e5383b" strokeWidth={3} />
    <rect width={w} height={104} rx={26} fill="url(#hazTx)" opacity={.18} /><defs><pattern id="hazTx" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={11} height={22} fill="#ffc400" /></pattern></defs>
    <g transform="translate(56,52)"><circle r={30} fill="#e5383b" opacity={.85 + .15 * Math.sin(t * 9)} />{[0, 1, 2].map(i => <rect key={i} x={-14 + i * 10} y={6 - i * 8} width={7} height={8 + i * 8} rx={2} fill="#fff" />)}<path d="M-18,-18 L18,18" stroke="#fff" strokeWidth={4} /></g>
    <text x={104} y={46} fontFamily={APP} fontWeight={800} fontSize={32} fill="#fff">{text}</text><text x={104} y={80} fontFamily={APP} fontWeight={500} fontSize={22} fill="#ff9a9a">{sub}</text></g>); };
export const ChatScreen: React.FC<{ t: number; msgs: Msg[]; typing?: { text: string; a: number; b: number; del?: [number, number]; text2?: string; a2?: number; b2?: number; clear?: number }; clock: string; net: number; flash?: boolean; title?: string; sub?: string; dark?: number; hl?: number; hl2?: number }> = ({ t, msgs, typing, clock, net, flash, title = 'Аружан ❤️', sub, dark = 0, hl = 0, hl2 = 0 }) => {
  let typed = ''; if (typing) { const { text, a, b, del, text2, a2, b2 } = typing; typed = text.slice(0, Math.round(text.length * win(t, a, b)));
    if (del && t >= del[0]) typed = text.slice(0, Math.round(text.length * (1 - win(t, del[0], del[1]))));
    if (text2 && a2 != null && b2 != null && t >= a2) typed = text2.slice(0, Math.round(text2.length * win(t, a2, b2)));
    if (typing.clear != null && t >= typing.clear) typed = ''; }
  const vis = msgs.filter(m => t >= m.at); let y = 1130;
  if (typed && vis.some(m => m.side === 'out' && m.text.join(' ').replace(/\s+/g, ' ') === typed.trim())) console.log('OVERFLOW chat: отправленное сообщение осталось в поле ввода'); // checks.md
  const failAt = Math.min(...vis.flatMap(m => (m.stAt || []).filter(([o, s]) => s === 'fail' && t >= o).map(([o]) => o)), 99);
  const rows: React.ReactNode[] = [];
  [...vis].reverse().forEach((m, i) => { let st = m.st; (m.stAt || []).forEach(([o, s]) => { if (t >= o) st = s as any; });
    const fail = st === 'fail'; const h = 40 + m.text.length * 50 + 34 + (fail ? 0 : 0); y -= h + (fail ? 56 : 22); const k = spr(t, m.at, { damping: 13, stiffness: 200 }); const out_ = m.side === 'out';
    const w = Math.min(590, Math.max(190, ...m.text.map(s => textW(s, 'Int', 500, 38))) + 70); const x0 = out_ ? 676 - w : 50;
    const tail = out_ ? `M${w - 4},${h - 30} Q${w + 4},${h - 4} ${w + 18},${h} Q${w - 8},${h + 2} ${w - 26},${h - 10}Z` : `M4,${h - 30} Q-4,${h - 4} -18,${h} Q8,${h + 2} 26,${h - 10}Z`;
    const fill = fail ? '#3a1418' : out_ ? 'url(#bubOut)' : '#232731';
    rows.push(<g key={i} transform={`translate(${x0},${y}) scale(${k})`} style={{ transformOrigin: out_ ? `${w}px ${h}px` : `0 ${h}px` } as any} opacity={m.old ? (m.hl ? lerp(.55, 1, hl) : lerp(.55, .35, hl)) : 1}>
      <path d={tail} fill={fail ? '#3a1418' : out_ ? '#6b54ff' : '#232731'} /><rect width={w} height={h} rx={30} fill={fill} stroke={fail ? '#e5383b' : 'none'} strokeWidth={3} />
      {m.hl2 && hl2 > 0 && <rect x={-8} y={-8} width={w + 16} height={h + 16} rx={36} fill="none" stroke="#ff5a5a" strokeWidth={5} opacity={hl2} />}
      {m.hl && hl > 0 && <rect x={-8} y={-8} width={w + 16} height={h + 16} rx={36} fill="none" stroke="#ff5a5a" strokeWidth={5} opacity={hl} />}
      {out_ && !fail && <rect x={2} y={2} width={w - 4} height={h / 2} rx={28} fill="#fff" opacity={.07} />}
      {m.text.map((s, j) => <text key={j} x={30} y={58 + j * 50} fontFamily={APP} fontWeight={500} fontSize={fit(s, 'Int', 500, 38, 540, 'chat')} fill={fail ? '#ffd6d6' : '#f2f3f7'}>{s}</text>)}
      <text x={w - (out_ && st ? 58 : 24)} y={h - 14} textAnchor="end" fontFamily={APP} fontSize={21} fill={fail ? '#ff8a8a' : 'rgba(255,255,255,.6)'}>{m.time}</text>
      {out_ && (st === 'read' || st === 'sent' || st === 'one') && <Tick x={w - 48} y={h - 22} n={st === 'read' ? 2 : 1} c={st === 'read' ? '#7ff0c8' : 'rgba(255,255,255,.75)'} />}
      {out_ && st === 'wait' && <Clock x={w - 36} y={h - 22} c="rgba(255,255,255,.75)" t={t} />}
      {fail && <><g transform={`translate(${-40},${h / 2})`}><circle r={22} fill="#e5383b" opacity={.8 + .2 * Math.sin(t * 10)} /><text y={10} textAnchor="middle" fontFamily={APP} fontWeight={900} fontSize={30} fill="#fff">!</text></g>
        <text x={w} y={h + 36} textAnchor="end" fontFamily={APP} fontWeight={700} fontSize={23} fill="#ff6b6b">Не доставлено · <tspan fill="#ffc65a">↻ Повторить</tspan></text></>}
    </g>); });
  return (<g>
    <defs><linearGradient id="bubOut" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3d7bff" /><stop offset="1" stopColor="#7a4dff" /></linearGradient>
      <pattern id="chWall" width={120} height={120} patternUnits="userSpaceOnUse"><rect width={120} height={120} fill="#0f1218" /><circle cx={20} cy={24} r={7} fill="none" stroke="#1b2029" strokeWidth={3} /><path d="M70,20 l14,0 l-7,12Z" fill="none" stroke="#1b2029" strokeWidth={3} /><path d="M30,80 q10,-12 20,0 t20,0" fill="none" stroke="#1b2029" strokeWidth={3} /><rect x={86} y={76} width={16} height={16} rx={4} fill="none" stroke="#1b2029" strokeWidth={3} /></pattern>
      <clipPath id="chScr"><rect x={14} y={14} width={712} height={1472} rx={58} /></clipPath></defs>
    <rect x={0} y={0} width={740} height={1500} rx={70} fill="#050608" /><rect x={3} y={3} width={734} height={1494} rx={68} fill="none" stroke="#3a3d46" strokeWidth={3} />
    <g clipPath="url(#chScr)">
    <rect x={14} y={14} width={712} height={1472} fill="url(#chWall)" />
    {/* статус-бар */}
    <text x={80} y={74} fontFamily={APP} fontWeight={700} fontSize={30} fill="#fff">{clock}</text><rect x={300} y={40} width={140} height={40} rx={20} fill="#000" />
    <g transform="translate(560,54)">{[0, 1, 2, 3].map(i => <rect key={i} x={i * 12} y={18 - i * 6} width={8} height={8 + i * 6} rx={2} fill={(flash ? i < 1 : net && i < 4) ? (flash ? '#30c25a' : '#fff') : 'rgba(255,255,255,.22)'} />)}
      {!net && !flash && <path d="M-4,-4 L50,28" stroke="#ff5a5a" strokeWidth={4} />}<rect x={64} y={2} width={46} height={22} rx={6} fill="none" stroke="#fff" strokeWidth={2.5} /><rect x={68} y={6} width={30} height={14} rx={3} fill="#fff" /></g>
    {/* шапка: стекло, назад, аватар с кольцом, имя, статус, иконки звонка */}
    <rect x={14} y={96} width={712} height={128} fill="#161a22" opacity={.94} /><rect x={14} y={223} width={712} height={2} fill="#262b36" />
    <path d="M58,140 l-18,20 l18,20" stroke="#ffc65a" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <g transform="translate(124,160)"><circle r={48} fill="none" stroke={net || flash ? '#30c25a' : '#5a5f6a'} strokeWidth={4} /><AruAvatar r={42} /></g>
    <text x={190} y={152} fontFamily={APP} fontWeight={800} fontSize={36} fill="#fff">{title}</text>
    <text x={190} y={192} fontFamily={APP} fontSize={24} fill={net || flash ? '#30c25a' : '#ff6b6b'}>{sub ?? (flash ? 'в сети' : net ? 'была недавно' : 'ожидание сети…')}</text>
    <g transform="translate(600,160)" stroke="#ffc65a" strokeWidth={4} fill="none" strokeLinecap="round"><path d="M-14,-14 q-4,18 14,32 q14,10 24,4 l-6,-10 l-10,4 q-10,-6 -14,-16 l6,-8Z" /></g>
    <g transform="translate(672,160)" stroke="#ffc65a" strokeWidth={4} fill="none"><rect x={-20} y={-12} width={28} height={24} rx={6} /><path d="M8,-4 l14,-8 l0,24 l-14,-8" /></g>
    <svg x={14} y={226} width={712} height={1104}><g transform="translate(0,-40)">{rows}</g></svg>
    {/* поле ввода */}
    <rect x={14} y={1340} width={712} height={146} fill="#12151c" />
    <g transform="translate(60,1412)" stroke="#8a90a0" strokeWidth={4} fill="none" strokeLinecap="round"><path d="M0,-14 L0,14 M-14,0 L14,0" /></g>
    <rect x={100} y={1370} width={500} height={84} rx={42} fill="#1d212b" stroke={typed ? '#3d7bff' : '#2a2f3a'} strokeWidth={2} />
    <text x={134} y={1424} fontFamily={APP} fontSize={32} fill={typed ? '#fff' : 'rgba(255,255,255,.35)'}>{typed ? (typed.length > 22 ? '…' + typed.slice(-22) : typed) : 'Сообщение'}{typed && Math.floor(t * 3) % 2 ? '|' : ''}</text>
    <circle cx={660} cy={1412} r={42} fill={typed ? 'url(#bubOut)' : '#2a2f3a'} /><path d="M644,1412 l32,0 m-13,-13 l13,13 l-13,13" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
    {failAt < 99 && <NoNetToast t={t} a={failAt + .1} sub="Сообщение не доставлено" />}
    <rect x={14} y={14} width={712} height={1472} fill="#000" opacity={dark} />
    </g>
  </g>);
};

// ── смарт-часы Беки ──
export const WatchFace: React.FC<{ t: number; mode: 'call' | 'missed' | 'calling' | 'nonet'; vib?: boolean; wrist?: number }> = ({ t, mode, vib, wrist = 150 }) => {
  const sx = vib ? Math.sin(t * 90) * 4 : 0; const W2 = 118; const nL = Math.ceil((wrist - 140) / 24) + 1;
  // v11: часы детально — браслет из звеньев обхватывает запястье (тень к краям = изгиб), ушки, полированный корпус, безель, колёсико с насечкой, кнопка, блик стекла
  return (<g transform={`translate(${sx},0)`}>
    <defs><linearGradient id="wfMet" x1="0" x2="1"><stop offset="0" stopColor="#3a3d44" /><stop offset=".3" stopColor="#c9ced8" /><stop offset=".55" stopColor="#8a909c" /><stop offset=".8" stopColor="#e6eaf0" /><stop offset="1" stopColor="#4a4e58" /></linearGradient>
      <linearGradient id="wfWrap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={.75} /><stop offset=".22" stopColor="#000" stopOpacity={0} /><stop offset=".78" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={.75} /></linearGradient>
      <linearGradient id="wfCase" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2f4f8" /><stop offset=".35" stopColor="#9aa0ab" /><stop offset=".7" stopColor="#5a5f6a" /><stop offset="1" stopColor="#c9ced8" /></linearGradient>
      <linearGradient id="wfGl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={.22} /><stop offset=".45" stopColor="#fff" stopOpacity={0} /></linearGradient></defs>
    {/* браслет: звенья сверху и снизу корпуса, до края запястья, с затемнением на изгибе */}
    {[-1, 1].map(d => <g key={d}>{Array.from({ length: nL }, (_, i) => { const y = d * (140 + i * 24); return <g key={i}>
      <rect x={-W2} y={y - (d < 0 ? 22 : 0)} width={W2 * 2} height={22} rx={6} fill="url(#wfMet)" stroke="#2a2c32" strokeWidth={2} />
      <path d={`M${-W2 * .34},${y - (d < 0 ? 22 : 0)} L${-W2 * .34},${y + (d < 0 ? 0 : 22)} M${W2 * .34},${y - (d < 0 ? 22 : 0)} L${W2 * .34},${y + (d < 0 ? 0 : 22)}`} stroke="#2a2c32" strokeWidth={3} /></g>; })}
      <rect x={-W2 - 2} y={d < 0 ? -140 - nL * 24 : 140} width={W2 * 2 + 4} height={nL * 24} fill="url(#wfWrap)" transform={d < 0 ? '' : `rotate(180 0 ${140 + nL * 12})`} opacity={.9} /></g>)}
    {/* ушки */}
    {[-1, 1].map(d => <path key={'l' + d} d={`M${-W2 - 6},${d * 128} L${-W2 + 20},${d * 150} L${W2 - 20},${d * 150} L${W2 + 6},${d * 128}Z`} fill="url(#wfCase)" />)}
    {/* корпус и кнопки */}
    <rect x={-176} y={-156} width={352} height={312} rx={84} fill="url(#wfCase)" stroke="#2a2c32" strokeWidth={3} />
    <rect x={172} y={-70} width={22} height={56} rx={8} fill="url(#wfMet)" stroke="#2a2c32" strokeWidth={2} />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M174,${-64 + i * 9} L192,${-64 + i * 9}`} stroke="#2a2c32" strokeWidth={2} />)}
    <rect x={172} y={10} width={12} height={70} rx={5} fill="#7a808c" stroke="#2a2c32" strokeWidth={2} />
    <rect x={-162} y={-142} width={324} height={284} rx={74} fill="#0b0c10" />
    <rect x={-150} y={-130} width={300} height={260} rx={66} fill="#050608" />
    {/* v17 (правка: «интерфейс смарт-часов получше»): экран с градиентом, аватар с кольцами, кнопки с трубками, статус-иконки, понятные состояния */}
    <defs><radialGradient id="wfScr" cx=".5" cy=".2" r=".9"><stop offset="0" stopColor="#1a2234" /><stop offset="1" stopColor="#040507" /></radialGradient>
      <linearGradient id="wfAva" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb36b" /><stop offset="1" stopColor="#e5536b" /></linearGradient>
      <clipPath id="wfClip"><rect x={-150} y={-130} width={300} height={260} rx={66} /></clipPath></defs>
    <g clipPath="url(#wfClip)">
    <rect x={-150} y={-130} width={300} height={260} fill={mode === 'nonet' || mode === 'missed' ? '#0a0405' : 'url(#wfScr)'} />
    {(mode === 'nonet' || mode === 'missed') && <rect x={-150} y={-130} width={300} height={260} fill="#e5383b" opacity={.12 + (mode === 'nonet' ? .06 * Math.sin(t * 8) : 0)} />}
    <text x={-96} y={-98} fontFamily={APP} fontWeight={700} fontSize={20} fill="#fff">{mode === 'call' || mode === 'missed' ? '19:58' : '20:02'}</text>
    <g transform="translate(70,-104)">{[0, 1, 2].map(i => <rect key={i} x={i * 7} y={8 - i * 4} width={5} height={6 + i * 4} rx={1} fill={mode === 'nonet' ? 'rgba(255,255,255,.25)' : '#fff'} />)}{mode === 'nonet' && <path d="M-3,-4 L24,18" stroke="#ff5a5a" strokeWidth={3} />}</g>
    {mode === 'call' && <g>
      {[0, 1, 2].map(k => { const p = (t * 1.3 + k / 3) % 1; return <circle key={k} cx={0} cy={-62} r={28 + p * 26} fill="none" stroke="#30c25a" strokeWidth={3} opacity={(1 - p) * .9} />; })}
      <circle cx={0} cy={-62} r={28} fill="url(#wfAva)" /><text y={-52} textAnchor="middle" fontFamily={APP} fontWeight={800} fontSize={28} fill="#fff">М</text>
      <text y={14} textAnchor="middle" fontFamily={APP} fontWeight={800} fontSize={38} fill="#fff">Мама</text>
      <text y={40} textAnchor="middle" fontFamily={APP} fontWeight={500} fontSize={18} fill="#9fb0c8">входящий вызов</text>
      <g transform="translate(-64,86)"><circle r={28} fill="#e5383b" /><path d="M-14,4 q14,-14 28,0 l-2,6 l-8,-2 l0,-4 q-4,-2 -8,0 l0,4 l-8,2Z" fill="#fff" /></g>
      <g transform={`translate(64,86) scale(${1 + .08 * Math.sin(t * 9)})`}><circle r={28} fill="#30c25a" /><path d="M-10,-10 q-2,12 8,20 q10,8 16,2 l-4,-7 l-6,2 q-5,-3 -7,-9 l3,-5Z" fill="#fff" /></g></g>}
    {mode === 'missed' && <g>
      <g transform="translate(0,-46)"><circle r={32} fill="#e5383b" /><path d="M-12,-8 q-2,10 8,18 q9,7 14,2 l-3,-6 l-6,2 q-4,-3 -6,-8 l3,-4Z" fill="#fff" /><path d="M8,-16 l10,10 m0,-8 l0,8 l-8,0" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" /></g>
      <text y={6} textAnchor="middle" fontFamily={APP} fontWeight={700} fontSize={20} fill="#ff6b6b" letterSpacing={1}>ПРОПУЩЕННЫЙ</text>
      <text y={44} textAnchor="middle" fontFamily={APP} fontWeight={800} fontSize={38} fill="#fff">Мама</text>
      <rect x={-104} y={62} width={208} height={42} rx={21} fill="#1f2a1f" stroke="#30c25a" strokeWidth={2} /><text y={90} textAnchor="middle" fontFamily={APP} fontWeight={700} fontSize={19} fill="#7fe09a">✓ «Перезвоню»</text></g>}
    {(mode === 'calling' || mode === 'nonet') && <g>
      {mode === 'calling' && [0, 1, 2].map(k => { const p = (t * 1.2 + k / 3) % 1; return <circle key={k} cx={0} cy={-64} r={28 + p * 24} fill="none" stroke="#7fb2ff" strokeWidth={3} opacity={1 - p} />; })}
      <circle cx={0} cy={-64} r={28} fill={mode === 'nonet' ? '#4a4f5a' : 'url(#wfAva)'} /><text y={-54} textAnchor="middle" fontFamily={APP} fontWeight={800} fontSize={28} fill="#fff">М</text>
      {mode === 'nonet' && <g transform="translate(22,-44)"><circle r={15} fill="#e5383b" stroke="#0a0405" strokeWidth={3} /><path d="M-6,-6 L6,6 M6,-6 L-6,6" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" /></g>}
      <text y={14} textAnchor="middle" fontFamily={APP} fontWeight={800} fontSize={34} fill="#fff">Мама</text>
      {mode === 'calling' ? <text y={44} textAnchor="middle" fontFamily={APP} fontWeight={500} fontSize={19} fill="#9fb0c8">Вызов{'.'.repeat(1 + Math.floor(t * 3) % 3)}</text>
        : <g><rect x={-90} y={26} width={180} height={34} rx={17} fill="#e5383b" /><text y={50} textAnchor="middle" fontFamily={APP} fontWeight={800} fontSize={19} fill="#fff">НЕТ СЕТИ</text></g>}
      <g transform="translate(0,90)"><circle r={26} fill={mode === 'nonet' ? '#5a2a2e' : '#e5383b'} /><path d="M-13,4 q13,-13 26,0 l-2,6 l-7,-2 l0,-4 q-4,-2 -8,0 l0,4 l-7,2Z" fill="#fff" /></g></g>}
    </g>
    <rect x={-150} y={-130} width={300} height={260} rx={66} fill="url(#wfGl)" />
  </g>);
};

// ── лента паблика: v17 (правка: «телефон с сайтом — интерфейс получше»; ТЗ: «меньше пустых серых блоков») —
// тёмное приложение «АЛМАТЫ СЕЙЧАС»: шапка с логотипом, сторис, посты с фото города, лайки/комменты; видео «вспышки» не грузится;
// сеть пропадает — лента застывает, картинки ниже превращаются в мерцающие заглушки, выезжает плашка «Нет сети»
// v18: «адресная строка сайта; стал как инстаграм» → новостной сайт в браузере: адресная строка, шапка, рубрики, статьи с заголовками
const POSTS: { cat: string; img?: string; video?: boolean; h: string[]; lead: string; ago: string }[] = [
  { cat: 'ПРОИСШЕСТВИЯ', img: 'city-lit.jpg', h: ['Над Алатау пролетел самолёт', 'без бортовых огней'], lead: 'Очевидцы сняли его над жилыми кварталами', ago: '2 мин назад' },
  { cat: 'ВИДЕО · АКТОБЕ', video: true, h: ['Вспышки над Актобе:', 'видео очевидцев'], lead: 'Ролик набрал 18 тысяч просмотров за пять минут', ago: '5 мин назад' },
  { cat: 'ОРАЛ', img: 'arbat-blackout.jpg', h: ['В Орале погас свет', 'по всему городу'], lead: 'Энергетики не выходят на связь', ago: '9 мин назад' },
];
export const FEED_IMGS = ['city-lit.jpg', 'arbat-blackout.jpg', 'tv-substation-aftermath.jpg'];
export const FeedScreen: React.FC<{ t: number; freeze: number }> = ({ t, freeze }) => {
  const sc = Math.min(1, t / freeze) ** .7 * 560; const spin = t * 400; const off = t > freeze; const shim = (t * 1.6) % 1; const prog = off ? .62 : Math.min(.9, t / freeze);
  return (<g>
    <defs><clipPath id="fdScr"><rect x={14} y={14} width={712} height={1472} rx={58} /></clipPath><radialGradient id="flashSky" cx=".5" cy=".7" r=".7"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#dfe8ff" /><stop offset="1" stopColor="#8a9ac8" /></radialGradient>
      <linearGradient id="fdShim" x1="0" x2="1"><stop offset="0" stopColor="#1c2029" /><stop offset=".5" stopColor="#2c323e" /><stop offset="1" stopColor="#1c2029" /></linearGradient></defs>
    <rect x={0} y={0} width={740} height={1500} rx={70} fill="#050608" /><rect x={3} y={3} width={734} height={1494} rx={68} fill="none" stroke="#3a3d46" strokeWidth={3} />
    <g clipPath="url(#fdScr)"><rect x={14} y={14} width={712} height={1472} fill="#101217" />
    <svg x={14} y={380} width={712} height={1106}><g transform={`translate(0,${-sc})`}>
      {POSTS.map((p, i) => { const y0 = i * 640; const loading = off && i > 0; return <g key={i} transform={`translate(0,${y0})`}>
        <rect x={32} y={30} width={6} height={22} fill="#e5383b" /><text x={48} y={49} fontFamily={APP} fontWeight={800} fontSize={20} fill="#e5383b" letterSpacing={1.5}>{p.cat}</text>
        <text x={680} y={49} textAnchor="end" fontFamily={APP} fontSize={19} fill="#7d8494">{p.ago}</text>
        {p.h.map((l, k) => <text key={k} x={32} y={100 + k * 44} fontFamily={APP} fontWeight={800} fontSize={fit(l, 'Int', 800, 38, 650, 'feedh')} fill="#f4f5f8">{l}</text>)}
        <svg x={32} y={150} width={648} height={360}><rect width={648} height={360} rx={14} fill="#1a1d24" />{p.img && !loading && <g clipPath="url(#fdImgR)"><PostImg src={p.img} /></g>}{(p.video || loading) && <rect width={648} height={360} rx={14} fill={loading ? 'url(#fdShim)' : 'url(#flashSky)'} opacity={loading ? 1 : .9} />}
          {loading && <rect x={-200 + shim * 1000} y={0} width={160} height={360} fill="#fff" opacity={.05} transform="skewX(-20)" />}
          {p.video && <><rect x={18} y={18} width={88} height={34} rx={6} fill="#e5383b" /><text x={62} y={42} textAnchor="middle" fontFamily={APP} fontWeight={800} fontSize={19} fill="#fff">ВИДЕО</text>
            <g transform="translate(324,170)"><circle r={52} fill="rgba(0,0,0,.55)" /><path d="M0,-30 A30,30 0 1 1 -28,10" stroke="#fff" strokeWidth={8} fill="none" transform={`rotate(${spin})`} strokeLinecap="round" /></g>
            <text x={324} y={268} textAnchor="middle" fontFamily={APP} fontWeight={700} fontSize={24} fill="#223">{off ? 'Нет подключения' : 'Загрузка…'}</text>
            <rect x={0} y={352} width={648} height={8} fill="#333" /><rect x={0} y={352} width={80} height={8} fill="#e5383b" /></>}</svg>
        <text x={32} y={552} fontFamily={APP} fontSize={23} fill="#a3a9b8">{p.lead}</text>
        <rect x={32} y={600} width={648} height={2} fill="#22262f" /></g>; })}
    </g></svg>
    <defs><clipPath id="fdImgR"><rect width={648} height={360} rx={14} /></clipPath></defs>
    {/* статус-бар */}
    <rect x={14} y={14} width={712} height={366} fill="#15171d" />
    <text x={80} y={74} fontFamily={APP} fontWeight={700} fontSize={30} fill="#fff">20:01</text><rect x={300} y={40} width={140} height={40} rx={20} fill="#000" />
    <g transform="translate(560,54)">{[0, 1, 2, 3].map(i => <rect key={i} x={i * 12} y={18 - i * 6} width={8} height={8 + i * 6} rx={2} fill={!off ? '#fff' : 'rgba(255,255,255,.22)'} />)}{off && <path d="M-4,-4 L50,28" stroke="#ff5a5a" strokeWidth={4} />}<rect x={64} y={2} width={46} height={22} rx={6} fill="none" stroke="#fff" strokeWidth={2.5} /><rect x={68} y={6} width={30} height={14} rx={3} fill="#fff" /></g>
    {/* адресная строка браузера + полоска загрузки */}
    <rect x={34} y={104} width={672} height={62} rx={31} fill="#262a33" />
    <g transform="translate(66,135)"><rect x={-9} y={-3} width={18} height={14} rx={3} fill="#9aa1b0" /><path d="M-6,-3 v-5 a6,6 0 0 1 12,0 v5" stroke="#9aa1b0" strokeWidth={3} fill="none" /></g>
    <text x={92} y={144} fontFamily={APP} fontSize={25} fill="#e8eaf0">almaty-seychas.kz<tspan fill="#8a90a0">/live</tspan></text>
    <g transform="translate(670,135)" stroke="#c9cdd6" strokeWidth={3.2} fill="none" strokeLinecap="round">{off ? <path d="M-9,-9 L9,9 M9,-9 L-9,9" /> : <><path d="M8,-6 A10,10 0 1 0 9,4" /><path d="M9,-12 L9,-5 L2,-5" /></>}</g>
    <rect x={14} y={180} width={712 * prog} height={4} fill={off ? '#e5383b' : '#4a8cff'} />
    {/* шапка сайта */}
    <rect x={14} y={184} width={712} height={110} fill="#101217" />
    <rect x={34} y={212} width={56} height={56} rx={10} fill="#e5383b" /><text x={62} y={250} textAnchor="middle" fontFamily={DISP} fontWeight={900} fontSize={26} fill="#fff">АС</text>
    <text x={106} y={238} fontFamily={DISP} fontWeight={900} fontSize={30} fill="#fff" letterSpacing={1}>АЛМАТЫ СЕЙЧАС</text><text x={106} y={266} fontFamily={APP} fontSize={18} fill="#8a90a0">городские новости · онлайн</text>
    <g transform="translate(680,240)" stroke="#fff" strokeWidth={3.5} strokeLinecap="round">{[-10, 0, 10].map(y => <line key={y} x1={-16} y1={y} x2={16} y2={y} />)}</g>
    {/* рубрики */}
    <rect x={14} y={294} width={712} height={86} fill="#15171d" />
    {[['Главное', 34, 1], ['Казахстан', 182, 0], ['Происшествия', 352, 0], ['Погода', 574, 0]].map(([n, x, on]) => <g key={n as string}><text x={x as number} y={346} fontFamily={APP} fontWeight={on ? 800 : 600} fontSize={24} fill={on ? '#fff' : '#8a90a0'}>{n as string}</text>{on ? <rect x={x as number} y={360} width={104} height={5} rx={2} fill="#e5383b" /> : null}</g>)}
    <g transform="translate(0,0)"><rect x={540} y={312} width={0} height={0} /></g>
    <rect x={14} y={378} width={712} height={2} fill="#232731" />
    <NoNetToast t={t} a={freeze + .05} text="Нет подключения" sub="Страница не обновляется" />
    </g>
  </g>);
};
const PostImg: React.FC<{ src: string }> = ({ src }) => <image href={staticFile('v6/' + src)} width={648} height={360} preserveAspectRatio="xMidYMid slice" />;

// ── v12: досье героя — «живые» карточки со шкалами (отзыв: плашки неговорящие, легко пропустить; пример — оценки в «ПОПАЛ») ──
export type DossierRow = { label: string; v: number; txt?: string; col?: string };
export const Dossier: React.FC<{ t: number; a: number; b: number; x: number; y: number; name: string; role: string; col: string; rows: DossierRow[]; icon?: string; w?: number; side?: 1 | -1 }> =
  ({ t, a, b, x, y, name, role, col, rows, icon, w = 600, side = 1 }) => {
  if (t < a || t > b + .4) return null; const k = spr(t, a, { damping: 13, stiffness: 190 }); const gone = out(win(t, b, b + .3));
  return (<div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${(1 - k) * -side * 140 + gone * side * 160}px) rotate(${(1 - k) * -4 * side}deg)`, opacity: clamp(k * 1.6) * (1 - gone) }}>
    <div style={{ ...glass(col), borderRadius: 18, padding: '18px 24px 20px', borderLeft: `10px solid ${col}` }}><Corners col={col} sz={14} /><Shine t={t} ph={a} />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
        <div style={{ fontFamily: DISP, fontWeight: 900, fontSize: name.length > 7 ? 40 : 50, color: col, letterSpacing: 2, lineHeight: 1, whiteSpace: 'nowrap' }}>{icon ? icon + ' ' : ''}{name}</div>
        <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 20, color: 'rgba(255,255,255,.55)', letterSpacing: 2 }}>ДОСЬЕ</div></div>
      <div style={{ fontFamily: SUBF, fontWeight: 700, fontSize: 30, color: '#f1ece2', marginTop: 6 }}>{role}</div>
      {rows.map((r, i) => { const rk = out(win(t, a + .25 + i * .18, a + .75 + i * .18)); const c = r.col || col;
        return (<div key={i} style={{ marginTop: 12, opacity: clamp(rk * 2), transform: `translateX(${(1 - rk) * -30}px)` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JBM', fontWeight: 800, fontSize: 24, color: '#e8e4dc', letterSpacing: 1 }}><span>{r.label}</span><span style={{ color: c }}>{r.txt ?? `${Math.round(r.v * rk)}/10`}</span></div>
          <div style={{ marginTop: 5, height: 14, borderRadius: 7, background: 'rgba(255,255,255,.12)', overflow: 'hidden' }}><div style={{ width: `${r.v * 10 * rk}%`, height: '100%', borderRadius: 7, background: `linear-gradient(90deg, ${c}88, ${c})`, boxShadow: `0 0 12px ${c}` }} /></div></div>); })}
    </div></div>); };
