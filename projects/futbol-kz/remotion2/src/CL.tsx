// CL «Реал мен Барсаның чаты» — 124 года вражды одной перепиской. Лента едет сама; фото и видео матчей — вложения, главные раскрываются на весь экран.
import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import {clamp, Stage, UI, useT} from './k';
import {io, mx, out, sh, Logo} from './K9';
const FF = 'Rubik', PL = '#6b2fb3', GAR = '#a50044', BLU = '#143f8f', S = (n: string) => staticFile(n);
type M = {t: number; w: 'b' | 'r' | 'f' | 's' | 'd' | 'n'; x?: string; v?: string; s0?: number; r?: number; img?: string; h?: number; pos?: string; fs?: [number, number]; big?: number};
export const CLM: M[] = [
  {t: 2.5, w: 'd', x: '1902 жыл'},
  {t: 2.8, w: 'b', x: 'Сәлем, Мадрид! Бір ойнайық 😊'},
  {t: 4.4, w: 'r', x: 'Келіңдер. Қонақ боласыңдар'},
  {t: 6.0, w: 'b', x: '3:1. Жеңіп кеттік 😎'},
  {t: 7.6, w: 'd', x: '1943 жыл'},
  {t: 7.9, w: 'b', x: 'Тағы 3:0! Финалға дайындаламыз 🎉'},
  {t: 9.9, w: 'r', x: 'Қайтар ойын бар ғой…'},
  ...Array.from({length: 11}, (_, i) => ({t: 11.5 + i * 0.17, w: 'n' as const, x: String(i + 1)})),
  {t: 14.3, w: 'b', x: '11:1?! 😳'},
  {t: 15.9, w: 'd', x: '1953 жыл'},
  {t: 16.2, w: 'b', x: 'Ди Стефаноны сатып алдық!', img: 'z/w_dst.jpg', h: 620, pos: '50% 18%'},
  {t: 18.3, w: 'r', x: 'Жоқ, оны БІЗ сатып алдық'},
  {t: 19.9, w: 'f', x: 'Тыныш! Бір жыл Реалда, бір жыл Барсада ойнайды'},
  {t: 22.6, w: 'b', x: 'Ондай болса, керек емес! 😤'},
  {t: 24.2, w: 'r', x: 'Рақмет. Онымен бес рет Еуропа чемпионы болдық', },
  {t: 25.0, w: 'r', x: '🏆🏆🏆🏆🏆', big: 1},
  {t: 26.9, w: 'd', x: '2000 жыл'},
  {t: 27.2, w: 's', x: 'Фигу «Барса» тобынан шықты'},
  {t: 28.5, w: 's', x: '«Реал» Фигуды топқа қосты'},
  {t: 29.7, w: 'r', x: 'Жейдесі жарасып тұр ма?', v: 'z/fg_shirt', h: 700, pos: '50% 40%'},
  {t: 32.0, w: 'b', x: 'САТҚЫН!!!', big: 1},
  {t: 33.5, w: 'd', x: '2002 жыл'},
  {t: 33.8, w: 'b', x: 'Фигу бізге қонаққа келді. Күтіп аламыз 🙂', v: 'z/fg_thr', h: 760, fs: [35.6, 39.0]},
  {t: 39.2, w: 'r', x: 'Сендер оған шошқаның басын лақтырдыңдар ма?!'},
  {t: 41.6, w: 'b', x: '🐷', big: 1},
  {t: 42.9, w: 'd', x: '2017 жыл, сәуір'},
  {t: 43.2, w: 'b', x: 'Соңғы минут. Көріп ал: МЕССИ', v: 'z/cl17_m2', h: 760, fs: [44.5, 47.2]},
  {t: 47.4, w: 'r', x: 'Жақсы. Есте сақтаймыз'},
  {t: 48.9, w: 'd', x: '4 айдан кейін'},
  {t: 49.2, w: 'r', x: 'Енді сен көріп ал: РОНАЛДУ', v: 'z/cl17_r', h: 760, fs: [50.5, 53.3]},
  {t: 53.5, w: 'd', x: '2026 жыл'},
  {t: 53.8, w: 'f', x: 'Есепті айтайын. Реал — 107 жеңіс, Барса — 106'},
  {t: 56.4, w: 'b', x: 'Айырма бір-ақ жеңіс пе?! 😱'},
  {t: 58.0, w: 'r', x: 'Бәрібір біріншіміз 😏'},
];
const POLL = 59.8; export const CLD = 63.4;
const wrap = (s: string, w: number, z: number, fw = '500') => { const L: string[] = []; let c = ''; for (const q of s.split(' ')) { const n = c ? c + ' ' + q : q; if (c && measureText({text: n, fontFamily: FF, fontSize: z, fontWeight: fw}).width > w) { L.push(c); c = q; } else c = n; } if (c) L.push(c); return L; };
const Z = 62, LH = 76;
const useLay = () => React.useMemo(() => { let y = 0; return CLM.map((m, i) => { const p = CLM[i - 1], z = m.big ? (m.x!.length < 4 ? 190 : 104) : Z, L = m.x ? wrap(m.x, m.w === 's' || m.w === 'd' ? 900 : 740, m.w === 's' || m.w === 'd' ? 42 : z, m.big ? '800' : '500') : []; const gap = p && p.w === m.w ? 14 : 30;
  if (m.w === 'n') { const k = +m.x! - 1, h = k % 4 === 0 ? 170 : 0; if (h) y += 16; const o = {m, L, z, y: h ? y : y - 170, h: 170, k}; y += h; return o; }
  const h = m.w === 'd' || m.w === 's' ? 74 : (m.v || m.img ? (m.h ?? 700) + 22 : 0) + L.length * (m.big ? z * 1.12 : LH) + (m.big && m.x!.length < 4 ? 10 : 48); y += m.w === 'd' ? 44 : gap; const o = {m, L, z, y, h, k: 0}; y += h; return o; }); }, []);
const Vid: React.FC<{n: string; a: number; st?: React.CSSProperties}> = ({n, a, st}) => <Sequence from={Math.round(a * 30)} layout="none"><OffthreadVideo muted src={S(n + '.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover', ...st}} /></Sequence>;
const Dots: React.FC<{t: number; c: string}> = ({t, c}) => <div style={{display: 'flex', gap: 12}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 18, height: 18, borderRadius: 9, background: c, transform: `translateY(${-Math.max(0, Math.sin(t * 9 - i * 0.9)) * 12}px)`}} />)}</div>;
// обои и шапка меняются по эпохам
const ERA: [number, string, string, string][] = [[0, '#ead9b8', '#cdb585', '#5b4425'], [7.5, '#c9ccd1', '#a9adb6', '#33373f'], [15.8, '#d3e3cf', '#a9c6a3', '#28452a'], [26.8, '#cfe0fb', '#a5c1ee', '#173a78'], [42.8, '#ece4f5', '#c9b8e0', '#3b2a57'], [53.4, '#191427', '#332a4d', '#6b2fb3']];
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), lerp = (a: string, b: string, k: number) => `rgb(${hx(a).map((v, i) => Math.round(mx(v, hx(b)[i], k))).join()})`;
const era = (t: number, c: 1 | 2 | 3) => { let i = 0; while (i + 1 < ERA.length && t >= ERA[i + 1][0]) i++; return i ? lerp(ERA[i - 1][c], ERA[i][c], io(t, ERA[i][0], 0.4)) : ERA[0][c]; };
const TOP = 268, BOT = 1500;
export const CL: React.FC = () => <Stage bg="#0b0b14"><Chat /></Stage>;
const Chat: React.FC = () => {
  const t = useT(), G = useLay(); let i = -1; while (i + 1 < G.length && t >= G[i + 1].m.t) i++;
  const target = (k: number) => k < 0 ? 150 - (BOT - TOP) : G[k].y + G[k].h - (BOT - TOP - 40); const sc = i < 0 ? target(-1) : (() => { let v = target(-1); for (let k = 0; k <= i; k++) v = mx(v, target(k), out(t, G[k].m.t, 0.34)); return v; })();
  const nx = CLM.find((m) => m.t > t && 'br'.includes(m.w)), ty = nx && nx.t - t < 0.85 && nx.t - t > 0.05 && t > 2.4 ? nx.w : null, F = CLM.find((m) => m.fs && t >= m.fs[0] - 0.02 && t < m.fs[1] + 0.3);
  const spam = t > 11.5 && t < 13.7 ? 1 : 0, shk = spam ? CLM.reduce((q, m) => q + (m.w === 'n' ? sh(t, m.t, 0.2, 60) : 0), 0) * 12 : 0, hk = io(t, 1.95, 0.55), cz = CLM.reduce((q, m) => q + (m.big || m.x === '11:1?! 😳' ? (out(t, m.t, 0.16) - io(t, m.t + 0.75, 0.4)) * 0.13 : 0), 0), pl = out(t, POLL, 0.45);
  return <UI><div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: era(t, 1)}}>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 74%', transform: `translate(${shk}px,${-shk * 0.6}px) scale(${mx(1.28, 1, hk) + cz}) rotate(${mx(-5, 0, hk)}deg)`, filter: hk < 1 ? `blur(${(1 - hk) * 9}px)` : undefined}}>
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.75}}>{Array.from({length: 60}, (_, k) => { const x = (k % 6) * 190 + ((k / 6 | 0) % 2) * 95 + 40, y = (k / 6 | 0) * 200 + 60 - (sc * 0.25) % 400; return <g key={k} transform={`translate(${x} ${y}) rotate(${k * 47})`} fill="none" stroke={era(t, 2)} strokeWidth={5} strokeLinejoin="round">{k % 3 === 0 ? <><circle r={34} /><path d="M0-14 13-4 8 12-8 12-13-4ZM0-14V-34M13-4 32-11M8 12 20 27M-8 12-20 27M-13-4-32-11" /></> : k % 3 === 1 ? <path d="M-22-28H22V-4A22 22 0 0 1-22-4ZM0 18V32M-16 34H16M-22-20H-36V-8L-22 2M22-20H36V-8L22 2" /> : <path d="M-14-30-36-16-28 2-20-2V32H20V-2L28 2 36-16 14-30Q0-16-14-30Z" />}</g>; })}</svg>
      <div style={{position: 'absolute', left: 0, top: TOP, width: 1080, height: BOT - TOP + 420, overflow: 'hidden'}}><div style={{position: 'absolute', left: 0, top: 24, width: 1080, transform: `translateY(${-sc}px)`}}>
        {G.map(({m, L, z, y, h, k}, j) => { if (j > i || y + h < sc - 300) return null; const p = out(t, m.t, 0.3), pop = p < 1 ? 0.6 + 0.4 * p + Math.sin(p * Math.PI) * 0.06 : 1, mine = m.w === 'r' || m.w === 'n';
          if (m.w === 'd' || m.w === 's') return <div key={j} style={{position: 'absolute', left: 0, top: y, width: 1080, textAlign: 'center', opacity: p, transform: `scale(${pop})`}}><span style={{display: 'inline-block', background: m.w === 'd' ? era(t, 3) : '#ffffffe6', color: m.w === 'd' ? '#fff' : '#3b2a57', fontFamily: FF, fontWeight: 700, fontSize: 42, lineHeight: '50px', padding: '11px 32px 13px', borderRadius: 40}}>{m.x}</span></div>;
          if (m.w === 'n') return <div key={j} style={{position: 'absolute', left: 60 + (k % 4) * 243, top: y, width: 230, height: 158, borderRadius: 40, background: '#fff', color: PL, display: 'grid', placeItems: 'center', fontFamily: FF, fontWeight: 900, fontSize: 104, transform: `scale(${pop})`, boxShadow: '0 4px 0 rgba(30,10,60,.16)'}}>{m.x}</div>;
          const bare = m.big && m.x!.length < 4, bg = bare ? 'transparent' : m.w === 'b' ? `linear-gradient(120deg,${BLU},${GAR})` : m.w === 'f' ? '#ffc93c' : '#fff', col = m.w === 'b' ? '#fff' : '#1d1430', med = m.v || m.img;
          return <div key={j} style={{position: 'absolute', top: y, [mine ? 'right' : 'left']: 46, display: 'flex', alignItems: 'flex-end', gap: 16, flexDirection: mine ? 'row-reverse' : 'row', transformOrigin: mine ? '100% 100%' : '0 100%', transform: `scale(${pop})`, opacity: clamp(p * 3)}}>
            <div style={{width: 104, height: 104, borderRadius: 52, background: m.w === 'f' ? '#1d1430' : '#fff', display: 'grid', placeItems: 'center', flex: 'none', boxShadow: '0 3px 0 rgba(30,10,60,.16)', fontSize: 60}}>{m.w === 'f' ? '⚖️' : <Logo n={m.w === 'b' ? 'bar' : 'rma'} s={78} />}</div>
            <div style={{background: bg, color: col, borderRadius: 44, [mine ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 10, padding: med ? 14 : bare ? 0 : '22px 34px 26px', boxShadow: bare ? 'none' : '0 4px 0 rgba(30,10,60,.16)', fontFamily: FF, fontWeight: m.big ? 800 : 500, fontSize: z, lineHeight: `${m.big ? z * 1.12 : LH}px`, letterSpacing: '-.01em', width: med ? 800 : undefined, boxSizing: 'border-box', height: h}}>
              {med && <div style={{width: 772, height: m.h, borderRadius: 34, overflow: 'hidden', background: '#000'}}>{m.v ? <Vid n={m.v} a={m.t} st={{objectPosition: m.pos}} /> : <Img src={S(m.img!)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: m.pos, transform: `scale(${mx(1, 1.12, clamp((t - m.t) / 3))})`}} />}</div>}
              <div style={{padding: med ? '12px 18px 0' : 0, whiteSpace: 'nowrap'}}>{L.map((q, n) => <div key={n}>{q}</div>)}</div></div></div>; })}
      </div></div>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: TOP, background: '#fff', boxShadow: '0 3px 0 rgba(30,10,60,.16)'}}>
        <div style={{position: 'absolute', left: 40, top: 128, display: 'flex', alignItems: 'center'}}><svg width={44} height={70}><path d="M32 10 10 35 32 60" fill="none" stroke={PL} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg><div style={{width: 108, height: 108, borderRadius: 54, background: '#f3edfa', display: 'grid', placeItems: 'center', marginLeft: 14}}><Logo n="rma" s={82} /></div><div style={{width: 108, height: 108, borderRadius: 54, background: '#f3edfa', border: '6px solid #fff', display: 'grid', placeItems: 'center', marginLeft: -34}}><Logo n="bar" s={80} /></div>
          <div style={{marginLeft: 26, fontFamily: FF}}><div style={{fontWeight: 800, fontSize: 54, color: '#1d1430', lineHeight: '60px'}}>Эль Класико</div><div style={{fontWeight: 500, fontSize: 36, color: ty ? PL : '#8a7ca3', lineHeight: '46px'}}>{ty ? (ty === 'b' ? 'Барса жазып жатыр…' : 'Реал жазып жатыр…') : 'Реал, Барса, Федерация'}</div></div></div></div>
      {ty && !spam && <div style={{position: 'absolute', top: BOT + 22, [ty === 'r' ? 'right' : 'left']: 166, background: ty === 'b' ? BLU : '#fff', borderRadius: 40, padding: '30px 36px'}}><Dots t={t} c={ty === 'b' ? '#fff' : PL} /></div>}
    </div>
    {F && (() => { const k = io(t, F.fs![0], 0.35) - io(t, F.fs![1] - 0.05, 0.3), m = F.w === 'r'; if (k <= 0) return null; const x0 = m ? 248 : 180, y0 = BOT - F.h! - 170; return <div style={{position: 'absolute', left: mx(x0, 0, k), top: mx(y0, 0, k), width: mx(772, 1080, k), height: mx(F.h!, 1920, k), borderRadius: mx(34, 0, k), overflow: 'hidden', background: '#000'}}>{F.v === 'z/cl17_r' && t < F.fs![0] + 1.25 ? <Vid n="z/cl17_g" a={F.fs![0] - 0.4} /> : <Vid n={F.v!} a={F.v === 'z/cl17_r' ? F.fs![0] + 1.25 : F.fs![0]} />}
      <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: 760, background: 'linear-gradient(transparent,rgba(12,6,24,.8))', opacity: k}} />
      <div style={{position: 'absolute', left: 60, top: 1290, width: 960, opacity: k, fontFamily: FF, fontWeight: 700, fontSize: 64, lineHeight: '78px', color: '#fff'}}>{F.v === 'z/fg_thr' ? 'Бөтелке, тиын, тіпті шошқаның басы ұшты' : F.v === 'z/cl17_m2' ? 'Месси Мадридте жейдесін көрсетті. 2:3' : 'Роналду Барселонада жейдесін шешті. 1:3'}</div></div>; })()}
    {hk < 1 && <div style={{position: 'absolute', inset: 0, opacity: 1 - hk, transform: `scale(${1 + hk * 0.2})`}}><Vid n="z/ms11_brawl" a={0} /><div style={{position: 'absolute', inset: 0, background: 'rgba(16,8,34,.38)'}} />
      {(['Реал мен Барса', '124 жыл ұрысып келеді', 'Міне, чаты'] as const).map((q, k) => { const p = out(t, [0, 0.35, 1.15][k], 0.28), r = k === 2; return p <= 0 ? null : <div key={k} style={{position: 'absolute', left: r ? undefined : 54, right: r ? 54 : undefined, top: [560, 740, 940][k], background: r ? '#fff' : `linear-gradient(120deg,${BLU},${GAR})`, color: r ? '#1d1430' : '#fff', fontFamily: FF, fontWeight: 800, fontSize: r ? 104 : 74, lineHeight: r ? '116px' : '88px', padding: r ? '26px 50px 34px' : '26px 42px 32px', borderRadius: 54, [r ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 12, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: r ? '100% 100%' : '0 100%', whiteSpace: 'nowrap'}}>{q}</div>; })}</div>}
    {pl > 0 && <div style={{position: 'absolute', left: 50, top: mx(2000, 560, pl), width: 980, borderRadius: 60, background: '#fff', padding: '56px 50px 60px', boxSizing: 'border-box', boxShadow: '0 40px 120px rgba(40,10,80,.45)', fontFamily: FF}}>
      <div style={{fontWeight: 800, fontSize: 88, lineHeight: '100px', color: '#1d1430'}}>Сен кім жақсың?</div>
      {([['rma', 'Реал', '#e7dcf6', 0], ['bar', 'Барса', '#cfdcf5', 1]] as const).map(([l, n, c, k]) => { const r1 = Math.round(50 + Math.sin((t - POLL) * 2.6) * 4 * clamp(t - POLL - 0.5)), g = out(t, POLL + 0.35, 0.7) * (k ? 100 - r1 : r1); return <div key={n} style={{position: 'relative', height: 170, marginTop: 34, borderRadius: 40, background: '#f5f1fa', overflow: 'hidden'}}><div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${g}%`, background: c}} /><div style={{position: 'absolute', left: 34, top: 25}}><Logo n={l} s={120} /></div><div style={{position: 'absolute', left: 186, top: 44, fontWeight: 700, fontSize: 68, color: '#1d1430'}}>{n}</div><div style={{position: 'absolute', right: 40, top: 48, fontWeight: 700, fontSize: 60, color: PL}}>{Math.round(g)}%</div></div>; })}
      <div style={{marginTop: 40, fontWeight: 600, fontSize: 54, color: PL}}>Дауысыңды комментке жаз</div></div>}
  </div></UI>;
};
