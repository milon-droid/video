// «Блэкаут» с.1 v6 — интерфейс: HUD (город · время · сеть), субтитры с биркой, улики, экран телефона (чат, лента, звонок),
// смарт-часы, пост (зерно, виньетка, хроматика).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, lerp, out, spr, win, noise } from '../anim';
import { NAME, CLUES, CLUE_TOTAL } from './timeline.mjs';
import { fit, textW } from './fit';
import { AruAvatar } from './rig';

export const WHO_COL: Record<string, string> = { dias: '#ffd27a', beka: '#7fb2ff', alik: '#ff9a7a', anchor: '#d9e2ff', nar: '#e8d9b8' };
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
export const Hud: React.FC<{ t: number; clock: string; net: number; flash: boolean; top?: number }> = ({ t, clock, net, flash, top = 120 }) => {
  const blinkC = Math.floor(t * 2) % 2 === 0; const late = clock >= '20:03'; const bars = flash ? 1 : net ? 4 : 0;
  const col = late ? '#ff4d4f' : !bars ? '#ff8a5a' : '#ffc65a'; const alarm = !bars ? .55 + .45 * Math.sin(t * 6) : 1;
  return (<div style={{ ...glass(col), position: 'absolute', left: 44, top, borderRadius: 14, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: DISP, fontWeight: 700, color: '#f4f1ea', fontSize: 28, letterSpacing: 2, opacity: .98 }}>
    <Corners col={col} sz={10} />
    <span style={{ width: 12, height: 12, borderRadius: 6, background: col, boxShadow: `0 0 12px ${col}`, opacity: blinkC ? 1 : .4 }} />
    <span>АЛМАТЫ</span>
    <span style={{ fontFamily: 'JBM', fontWeight: 800, color: late ? '#ff7070' : '#ffe2a6', fontSize: 30 }}>{clock.slice(0, 2)}<span style={{ opacity: blinkC ? 1 : .25 }}>:</span>{clock.slice(3)}</span>
    <span style={{ width: 2, height: 30, background: 'rgba(255,255,255,.2)' }} />
    <span style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 28 }}>{[0, 1, 2, 3].map(i => <span key={i} style={{ width: 7, height: 8 + i * 6, borderRadius: 2, background: i < bars ? (flash ? '#7dffb0' : '#f4f1ea') : 'rgba(255,255,255,.18)', boxShadow: flash && i < bars ? '0 0 12px #7dffb0' : 'none' }} />)}</span>
    {!bars && <span style={{ color: '#ff6a6a', fontSize: 20, letterSpacing: 1, opacity: alarm }}>НЕТ СЕТИ</span>}
    <Shine t={t} ph={.7} />
  </div>);
};

// ── субтитры: слова загораются, акцент — тёплый янтарь, бирка имени ──
type Word = { text: string; t: number; accent: boolean };
export const Captions: React.FC<{ t: number; caps: any[]; top?: number }> = ({ t, caps, top = 1300 }) => {
  const p = caps.find(q => t >= q.a && t < q.b); if (!p) return null; const fa = out(win(t, p.a - .02, p.a + .14)); const col = WHO_COL[p.who] || '#fff';
  return (<div style={{ position: 'absolute', left: 70, width: 940, top, transform: `translate(0,-50%) translateY(${(1 - fa) * 18}px)`, opacity: fa, textAlign: 'center' }}>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 14, padding: '6px 20px 6px 14px', borderRadius: 10, ...glass(col), color: col, fontFamily: DISP, fontWeight: 800, fontSize: 24, letterSpacing: 2 }}><Corners col={col} sz={7} w={2} />
      <span style={{ width: 12, height: 12, borderRadius: 6, background: col, boxShadow: `0 0 10px ${col}` }} />{NAME[p.who]}</div>
    <div style={{ fontFamily: SUBF, fontWeight: 800, fontSize: 58, lineHeight: 1.12, color: '#fff', textShadow: '0 4px 0 rgba(0,0,0,.55), 0 0 18px rgba(0,0,0,.8)', WebkitTextStroke: '2px rgba(0,0,0,.65)', paintOrder: 'stroke fill' as any }}>
      {(p.words as Word[]).map((w, i) => { const k = spr(t, w.t - .04, { damping: 14, stiffness: 220 }); const on = t >= w.t - .04;
        return <span key={i} style={{ display: 'inline-block', marginRight: 14, opacity: on ? 1 : .0, transform: `translateY(${(1 - k) * 14}px) scale(${.9 + .1 * k})`, color: w.accent ? '#ffc65a' : '#fff', textShadow: w.accent ? '0 0 22px rgba(255,170,60,.6), 0 4px 0 rgba(0,0,0,.55)' : undefined }}>{w.text}</span>; })}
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
      return (<div style={{ position: 'absolute', left: lerp(80, 860, fly), top: lerp(300, 120, fly), transform: `scale(${lerp(1, .15, fly)})`, transformOrigin: '0 0', opacity: 1 - fly }}>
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
export const BottomShade: React.FC = () => <div style={{ position: 'absolute', left: 0, right: 0, top: 1080, height: 840, background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.55) 40%, rgba(0,0,0,.7))' }} />;

// ── экран телефона: чат ──
export type Msg = { side: 'in' | 'out'; text: string[]; at: number; time: string; st?: 'read' | 'sent' | 'wait' | 'fail' | 'one'; stAt?: [number, string][]; old?: boolean; emoji?: string };
const ST = { read: '✓✓', sent: '✓', one: '✓', wait: '◷', fail: '!' } as any;
export const ChatScreen: React.FC<{ t: number; msgs: Msg[]; typing?: { text: string; a: number; b: number; del?: [number, number]; text2?: string; a2?: number; b2?: number; clear?: number }; clock: string; net: number; flash?: boolean; title?: string; sub?: string; dark?: number }> = ({ t, msgs, typing, clock, net, flash, title = 'Аружан ❤️', sub, dark = 0 }) => {
  let typed = ''; if (typing) { const { text, a, b, del, text2, a2, b2 } = typing; typed = text.slice(0, Math.round(text.length * win(t, a, b)));
    if (del && t >= del[0]) typed = text.slice(0, Math.round(text.length * (1 - win(t, del[0], del[1]))));
    if (text2 && a2 != null && b2 != null && t >= a2) typed = text2.slice(0, Math.round(text2.length * win(t, a2, b2)));
    if (typing.clear != null && t >= typing.clear) typed = ''; } // v12: отправленное уходит из поля ввода
  const vis = msgs.filter(m => t >= m.at); let y = 1130;
  if (typed && vis.some(m => m.side === 'out' && m.text.join(' ').replace(/\s+/g, ' ') === typed.trim())) console.log('OVERFLOW chat: отправленное сообщение осталось в поле ввода'); // checks.md
  const rows: React.ReactNode[] = [];
  [...vis].reverse().forEach((m, i) => { let st = m.st; (m.stAt || []).forEach(([o, s]) => { if (t >= o) st = s as any; });
    const h = 34 + m.text.length * 52 + 30; y -= h + 20; const k = spr(t, m.at, { damping: 13, stiffness: 200 }); const out_ = m.side === 'out'; const w = Math.min(600, Math.max(170, ...m.text.map(s => textW(s, 'Int', 500, 40))) + 64);
    rows.push(<g key={i} transform={`translate(${out_ ? 680 - w : 60},${y}) scale(${k})`} style={{ transformOrigin: out_ ? `${w}px ${h}px` : `0 ${h}px` } as any}>
      <rect width={w} height={h} rx={28} fill={out_ ? '#2f7cf6' : '#e6e7ec'} />{out_ && <rect width={w} height={h / 2} rx={28} fill="#fff" opacity={.08} />}
      {m.text.map((s, j) => <text key={j} x={28} y={56 + j * 52} fontFamily={APP} fontWeight={500} fontSize={fit(s, 'Int', 500, 40, 560, 'chat')} fill={out_ ? '#fff' : '#15171c'}>{s}</text>)}
      <text x={w - 22} y={h - 12} textAnchor="end" fontFamily={APP} fontSize={22} fill={st === 'fail' ? '#e5383b' : out_ ? 'rgba(255,255,255,.75)' : 'rgba(20,22,28,.5)'}>{m.time}{out_ && st ? '  ' + ST[st] : ''}</text>
      {st === 'fail' && <g transform={`translate(${-44},${h / 2})`}><circle r={20} fill="#e5383b" /><text y={9} textAnchor="middle" fontFamily={APP} fontWeight={900} fontSize={28} fill="#fff">!</text></g>}
    </g>); });
  const fail = vis.some(m => (m.stAt || []).some(([o, s]) => s === 'fail' && t >= o));
  return (<g>
    <rect x={0} y={0} width={740} height={1500} rx={70} fill="#0c0d12" />
    <rect x={14} y={14} width={712} height={1472} rx={58} fill="#f3f3f6" />{/* v13: светлая тема — как экран телефона на гладильной доске */}
    {/* статус-бар */}
    <text x={80} y={78} fontFamily={APP} fontWeight={700} fontSize={30} fill="#111">{clock}</text>
    <g transform="translate(560,58)">{[0, 1, 2, 3].map(i => <rect key={i} x={i * 12} y={18 - i * 6} width={8} height={8 + i * 6} rx={2} fill={(flash ? i < 1 : net && i < 4) ? (flash ? '#1fa45a' : '#111') : 'rgba(0,0,0,.18)'} />)}
      {!net && !flash && <path d="M-4,-4 L50,28" stroke="#ff5a5a" strokeWidth={4} />}<rect x={64} y={2} width={46} height={22} rx={6} fill="none" stroke="#111" strokeWidth={2.5} /><rect x={68} y={6} width={30} height={14} rx={3} fill="#111" /></g>
    <rect x={14} y={100} width={712} height={120} fill="#ffffff" /><rect x={14} y={219} width={712} height={2} fill="#dcdde3" />
    <g transform="translate(110,160)"><AruAvatar r={42} /></g>
    <text x={170} y={154} fontFamily={APP} fontWeight={700} fontSize={36} fill="#111">{title}</text>
    <text x={170} y={194} fontFamily={APP} fontSize={24} fill={net || flash ? '#1fa45a' : '#e5383b'}>{sub ?? (flash ? 'в сети' : net ? 'была недавно' : 'ожидание сети…')}</text>
    <svg x={14} y={220} width={712} height={1110}><g transform="translate(0,-40)">{rows}</g></svg>
    {/* поле ввода */}
    <rect x={40} y={1360} width={560} height={84} rx={42} fill="#ffffff" stroke="#dcdde3" strokeWidth={2} />
    <text x={76} y={1414} fontFamily={APP} fontSize={32} fill={typed ? '#111' : 'rgba(0,0,0,.35)'}>{typed ? (typed.length > 26 ? '…' + typed.slice(-26) : typed) : 'Сообщение'}{typed && Math.floor(t * 3) % 2 ? '|' : ''}</text>
    <circle cx={655} cy={1402} r={40} fill={typed ? '#2f7cf6' : '#c9cbd3'} /><path d="M640,1402 l30,0 m-12,-12 l12,12 l-12,12" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
    {fail && <rect x={14} y={1300} width={712} height={50} fill="rgba(229,56,59,.12)" />}{fail && <text x={370} y={1334} textAnchor="middle" fontFamily={APP} fontWeight={700} fontSize={26} fill="#e5383b">Не доставлено</text>}
    <rect x={14} y={14} width={712} height={1472} rx={58} fill="#000" opacity={dark} />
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
    {mode === 'call' && <><text y={-50} textAnchor="middle" fontFamily={APP} fontWeight={600} fontSize={30} fill="#9aa">Входящий</text><text y={6} textAnchor="middle" fontFamily={APP} fontWeight={900} fontSize={56} fill="#fff">Мама</text>
      <circle cx={-70} cy={74} r={34} fill="#e5383b" /><circle cx={70} cy={74} r={34} fill="#30c25a" opacity={.6 + .4 * Math.sin(t * 8)} /></>}
    {mode === 'missed' && <><text y={-46} textAnchor="middle" fontFamily={APP} fontWeight={600} fontSize={28} fill="#ff6b6b">Пропущенный</text><text y={12} textAnchor="middle" fontFamily={APP} fontWeight={900} fontSize={56} fill="#fff">Мама</text><text y={66} textAnchor="middle" fontFamily={APP} fontSize={24} fill="#9aa">«Перезвоню» ✓</text></>}
    {/* v11: обычный простой экран вызова, как в стандартных часах: время, кружок с буквой, «Мама», «Атырау», красная кнопка */}
    {(mode === 'calling' || mode === 'nonet') && <g>
      <text x={110} y={-92} textAnchor="end" fontFamily={APP} fontWeight={600} fontSize={22} fill="#fff">20:02</text>
      <circle cx={0} cy={-62} r={34} fill="#6b7280" /><text y={-50} textAnchor="middle" fontFamily={APP} fontWeight={600} fontSize={34} fill="#fff">М</text>
      {mode === 'calling' && [0, 1].map(k => { const p = (t * 1.2 + k / 2) % 1; return <circle key={k} cx={0} cy={-62} r={34 + p * 22} fill="none" stroke="#30c25a" strokeWidth={3} opacity={1 - p} />; })}
      <text y={2} textAnchor="middle" fontFamily={APP} fontWeight={600} fontSize={40} fill="#fff">Мама</text>
      <text y={36} textAnchor="middle" fontFamily={APP} fontWeight={400} fontSize={24} fill={mode === 'nonet' ? '#ff5a5a' : '#9aa0a8'}>{mode === 'nonet' ? 'Нет сети' : 'Атырау · вызов…'}</text>
      <circle cx={0} cy={86} r={28} fill="#e5383b" /><path d="M-14,88 q14,-12 28,0" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></g>}
    <rect x={-150} y={-130} width={300} height={260} rx={66} fill="url(#wfGl)" />
  </g>);
};

// ── лента паблика «АЛМАТЫ СЕЙЧАС» ──
export const FeedScreen: React.FC<{ t: number; freeze: number }> = ({ t, freeze }) => {
  const sc = Math.min(1, t / freeze) ** .7 * 880; const spin = t * 400;
  return (<g>
    <rect x={0} y={0} width={740} height={1500} rx={70} fill="#0c0d12" /><rect x={14} y={14} width={712} height={1472} rx={58} fill="#f3f3f5" />
    <rect x={14} y={14} width={712} height={190} rx={58} fill="#fff" /><text x={60} y={160} fontFamily={APP} fontWeight={900} fontSize={40} fill="#111">Лента · Казахстан</text>
    <svg x={14} y={210} width={712} height={1270}><g transform={`translate(0,${-sc})`}>
      {/* v11: лента из разных городов, не только Алматы */}{([['Астана: метель, на Кабанбай батыра 9 баллов 🚗', '#a8b8c9', 0, 'astana_today', '#2a7ad1', 'AT'], ['Орал: свет моргнул по всему городу ⚡', '#c9b8a8', 0, 'uralsk.live', '#d1802a', 'UL'], ['Что за вспышки над Актобе??', '#f8f8ff', 1, 'aktobe_24', '#c4202e', 'A24'], ['Шымкент: у кого-нибудь есть связь?', '#c9c1a8', 0, 'shymkent.city', '#1a9a6a', 'SC']] as [string, string, number, string, string, string][]).map(([s, c, v, acc, ac, ini], i) => (<g key={i} transform={`translate(30,${30 + i * 520})`}>
        <circle cx={34} cy={34} r={28} fill={ac} /><text x={34} y={44} textAnchor="middle" fontFamily={APP} fontWeight={800} fontSize={ini.length > 2 ? 18 : 22} fill="#fff">{ini}</text><text x={80} y={46} fontFamily={APP} fontWeight={700} fontSize={28} fill="#222">{acc}</text>
        <rect x={0} y={84} width={652} height={360} rx={18} fill={c as string} />
        {v && <><rect x={0} y={84} width={652} height={360} rx={18} fill="url(#flashSky)" /><g transform="translate(326,264)" opacity={.95}><circle r={52} fill="rgba(0,0,0,.55)" /><path d={`M0,-30 A30,30 0 1 1 -28,10`} stroke="#fff" strokeWidth={8} fill="none" transform={`rotate(${spin})`} strokeLinecap="round" /></g>
          <text x={326} y={400} textAnchor="middle" fontFamily={APP} fontWeight={600} fontSize={26} fill="#333">Connecting…</text></>}
        <text x={0} y={490} fontFamily={APP} fontWeight={700} fontSize={32} fill="#111">{s}</text></g>))}
    </g></svg>
    <defs><radialGradient id="flashSky" cx=".5" cy=".7" r=".7"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#dfe8ff" /><stop offset="1" stopColor="#8a9ac8" /></radialGradient></defs>
  </g>);
};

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
