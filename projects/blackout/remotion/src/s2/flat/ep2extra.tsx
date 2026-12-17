// 2026-12-17 (разбор §6.1, §3.4, §9, P1): сумка Нурсултана «нолингом», штамп выбора зрителей, вставки сборов, флешбэк «по словам
// Нурсултана» (VHS), батарея у каждого в HUD.
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { ShotP } from '../common2';
import { ease, lerp, clamp, hash } from '../kit';

// ── документы РК: паспорт — обложка цвета флага, золотой герб тиснением (gov.kz: «обложка цвета Государственного Флага… герб
// золотистого цвета»), герб — настоящий SVG (public/kz/emblem.svg, Wikimedia, PD). Данные — выдуманные. ──
const Gold = () => <filter id="kzGold"><feColorMatrix type="matrix" values="0 0 0 0 .95  0 0 0 0 .8  0 0 0 0 .4  .6 .9 .1 0 -.25" /></filter>;
export const Passport: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}>
  <rect x={-125} y={-176} width={250} height={352} rx={14} fill="#000" opacity={.35} transform="translate(8,10)" />
  <defs><linearGradient id="ppCov" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1fb0cf" /><stop offset="1" stopColor="#0d86a6" /></linearGradient><Gold /></defs>
  <rect x={-125} y={-176} width={250} height={352} rx={14} fill="url(#ppCov)" /><rect x={-125} y={-176} width={14} height={352} rx={6} fill="#0a6f8a" />
  <text x={6} y={-128} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={17} letterSpacing={1} fill="#efd27a">ҚАЗАҚСТАН РЕСПУБЛИКАСЫ</text>
  <text x={6} y={-106} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={12} letterSpacing={2} fill="#efd27a">REPUBLIC OF KAZAKHSTAN</text>
  <image href={staticFile('kz/emblem.svg')} x={-64} y={-84} width={140} height={140} filter="url(#kzGold)" />
  <text x={6} y={96} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={24} letterSpacing={4} fill="#efd27a">ПАСПОРТ</text>
  <text x={6} y={122} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={15} letterSpacing={4} fill="#efd27a">PASSPORT</text>
  {/* значок биометрического чипа */}<g transform="translate(6,150)" stroke="#efd27a" strokeWidth={2.5} fill="none"><rect x={-14} y={-9} width={28} height={18} rx={2} /><circle r={5} /><line x1={-14} y1={0} x2={-5} y2={0} /><line x1={5} y1={0} x2={14} y2={0} /></g>
</g>;
// удостоверение личности (ID-карта): светлая карта с голубым узором, фото слева, ИИН — выдуманные
export const IdCard: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}>
  <rect x={-170} y={-108} width={340} height={216} rx={16} fill="#000" opacity={.35} transform="translate(6,8)" />
  <defs><linearGradient id="idBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e4f4f6" /><stop offset=".6" stopColor="#bfe6ee" /><stop offset="1" stopColor="#f4ecd4" /></linearGradient></defs>
  <rect x={-170} y={-108} width={340} height={216} rx={16} fill="url(#idBg)" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-170,${-80 + i * 26} Q0,${-110 + i * 26} 170,${-80 + i * 26}`} stroke="#7ac8d8" strokeWidth={1.5} fill="none" opacity={.5} />)}
  <rect x={-170} y={-108} width={340} height={34} rx={14} fill="#1aa6c4" /><text x={0} y={-85} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={13} fill="#fff">ҚАЗАҚСТАН РЕСПУБЛИКАСЫ · ЖЕКЕ КУӘЛІК</text>
  <rect x={-155} y={-62} width={100} height={128} rx={6} fill="#d8c8b4" /><circle cx={-105} cy={-20} r={26} fill="#8a6a50" /><path d="M-145,62 Q-105,10 -65,62Z" fill="#2a2a30" /><path d="M-130,-40 Q-105,-66 -80,-40 L-80,-30 Q-105,-50 -130,-30Z" fill="#1a1412" />
  {[['ТЕГІ / ФАМИЛИЯ', '█████████'], ['АТЫ / ИМЯ', 'НҰРСҰЛТАН'], ['ТУҒАН КҮНІ', '14.03.1996'], ['ЖСН / ИИН', '960314 3•••••']].map(([a, b], i) => <g key={i}><text x={-40} y={-54 + i * 32} fontFamily="Int" fontWeight={600} fontSize={9} fill="#4a6a72">{a}</text><text x={-40} y={-40 + i * 32} fontFamily="Int" fontWeight={800} fontSize={14} fill="#1a2a30">{b}</text></g>)}
  <image href={staticFile('kz/emblem.svg')} x={110} y={30} width={50} height={50} opacity={.85} />
</g>;

// ── мелкие улики ──
const Wraps: React.FC = () => <g>{[0, 1].map(k => <g key={k} transform={`translate(${k * 120},${k * 20}) rotate(${k * 30})`}><circle r={52} fill="#c8242a" /><circle r={52} fill="none" stroke="#8a1a1e" strokeWidth={6} /><circle r={18} fill="#6a1216" /><path d="M40,30 Q120,60 160,20" stroke="#c8242a" strokeWidth={34} fill="none" strokeLinecap="round" /></g>)}</g>;
const Medal: React.FC = () => <g><path d="M-40,-150 L-10,-40 M40,-150 L10,-40" stroke="#1a5ab0" strokeWidth={26} /><path d="M-40,-150 L-10,-40" stroke="#e8e0d0" strokeWidth={6} /><circle r={56} fill="#c89a3a" /><circle r={44} fill="none" stroke="#f4d880" strokeWidth={5} />
  <text x={0} y={10} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={30} fill="#7a5a1a">КМС</text><path d="M-30,30 Q0,44 30,30" stroke="#7a5a1a" strokeWidth={4} fill="none" /><circle cx={-18} cy={-22} r={10} fill="#fff" opacity={.35} /></g>;
const Gloves2: React.FC = () => <g>{[-1, 1].map(k => <g key={k} transform={`translate(${k * 120},0) scale(${k},1) rotate(-12)`}>
  <path d="M-80,-40 Q-90,-150 20,-160 Q110,-160 110,-60 Q115,40 60,70 L-60,70 Q-110,40 -110,-10 Q-140,-20 -130,-60 Q-120,-90 -80,-70Z" fill="#c8242a" /><path d="M-60,70 L60,70 L60,130 L-60,130Z" fill="#f1ede4" />
  <path d="M-40,-130 Q30,-150 80,-90" stroke="#ff8a7a" strokeWidth={12} fill="none" opacity={.5} strokeLinecap="round" /><path d="M-100,-20 Q-60,-50 -40,-10" stroke="#8a1a1e" strokeWidth={5} fill="none" />{[0, 1, 2].map(i => <line key={i} x1={-40 + i * 40} y1={80} x2={-30 + i * 40} y2={122} stroke="#a8a090" strokeWidth={4} />)}</g>)}</g>;
const Cash: React.FC = () => <g>{Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${i * 4 - 10},${-i * 5}) rotate(${(hash(i) - .5) * 10})`}><rect x={-150} y={-70} width={300} height={140} rx={6} fill="#2a8a9a" /><rect x={-140} y={-60} width={280} height={120} rx={4} fill="none" stroke="#9ad8d0" strokeWidth={3} />
  <text x={80} y={30} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={44} fill="#e8f8f0">10 000</text><circle cx={-80} cy={0} r={38} fill="#9ad8d0" opacity={.5} /></g>)}<rect x={-20} y={-80} width={40} height={140} fill="#e8d8a0" opacity={.9} transform="translate(-10,-25)" /></g>;
const PowerBank: React.FC<{ k: number }> = ({ k }) => <g><rect x={-70} y={-130} width={140} height={260} rx={22} fill="#1e2026" /><rect x={-70} y={-130} width={22} height={260} rx={10} fill="#fff" opacity={.08} />
  {[0, 1, 2, 3].map(i => <rect key={i} x={-34 + i * 20} y={90} width={14} height={14} rx={3} fill={k > .2 ? '#5aff7a' : '#2a2a2a'} />)}<text x={0} y={20} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={44} fill="#5aff7a" opacity={k}>100%</text></g>;
const Keys: React.FC = () => <g><circle r={30} fill="none" stroke="#c8ccd4" strokeWidth={8} />{[[-30, 60, 20], [30, 70, -20]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><rect x={-12} y={-10} width={24} height={110} rx={6} fill="#c8ccd4" /><path d="M12,60 l14,0 l0,10 l-8,0 l0,10 l8,0 l0,10 l-14,0" fill="#c8ccd4" /><circle cy={-10} r={22} fill="#b8bcc4" /></g>)}
  {/* оранжевый брелок — как грузовик в финале (улика) */}<g transform="translate(-20,-70) rotate(-20)"><rect x={-40} y={-80} width={80} height={110} rx={18} fill="#f07a1a" /><rect x={-40} y={-80} width={80} height={20} rx={10} fill="#fff" opacity={.25} /><text x={0} y={-12} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={24} fill="#5a2a08">16</text></g></g>;
const Ticket: React.FC = () => <g><rect x={-200} y={-100} width={400} height={200} rx={10} fill="#f6f2e8" /><rect x={-200} y={-100} width={400} height={44} rx={10} fill="#1a5aa8" />
  <text x={-180} y={-70} fontFamily="Mont" fontWeight={800} fontSize={20} fill="#fff">ЖОЛАУШЫ БИЛЕТІ · ПОЕЗД 002Х</text>
  <text x={-180} y={-14} fontFamily="Mont" fontWeight={900} fontSize={30} fill="#1a2a3a">АЛМАТЫ-2 → АСТАНА</text>
  <text x={-180} y={26} fontFamily="JBM" fontWeight={800} fontSize={26} fill="#c8302a">17.12 · 21:40</text><text x={-180} y={62} fontFamily="Int" fontWeight={600} fontSize={16} fill="#4a5a6a">ВАГОН 07 · МЕСТО 12 · ОДИН</text>
  <g transform="translate(130,30)">{Array.from({ length: 36 }, (_, i) => hash(i + 70) > .45 ? <rect key={i} x={-48 + (i % 6) * 16} y={-48 + Math.floor(i / 6) * 16} width={16} height={16} fill="#111" /> : null)}</g>
  {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={-200} cy={-80 + i * 18} r={5} fill="#1a1a1e" />)}</g>;

// ── 4б. СУМКА — нолинг: вид сверху, вещи по одной ложатся на чёрную куртку, каждая со звуком (тайминг — KNOLL) ──
export const KNOLL: [number, string][] = [[.1, 'gl'], [.45, 'wr'], [.8, 'md'], [1.15, 'pp'], [1.5, 'id'], [1.85, 'cs'], [2.2, 'pb'], [2.55, 'ky'], [2.95, 'tk']];
export const Knoll: React.FC<ShotP> = ({ t }) => { const z = 1 + .05 * ease(t, 0, 4);
  const it = (id: string, x: number, y: number, r: number, node: React.ReactNode) => { const a = KNOLL.find(k => k[1] === id)![0]; const k = ease(t, a, a + .18); if (t < a) return null;
    const drop = 1 + (1 - k) * .35; return <g key={id} transform={`translate(${x},${y}) rotate(${r + (1 - k) * 12}) scale(${drop})`} opacity={Math.min(1, k * 3)}>{node}</g>; };
  const last = ease(t, 2.95, 3.2);
  return <AbsoluteFill style={{ background: '#0a0a0c' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
      {/* чёрный пуховик, расстеленный на полу прихожей (вид сверху): стёганые полосы */}
      <rect width={1080} height={1920} fill="#2a241e" /><path d="M60,260 L1020,260 L1060,1700 L20,1700Z" fill="#14161c" />{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${50 - i * 3},${330 + i * 100} Q540,${350 + i * 100} ${1030 + i * 3},${330 + i * 100}`} stroke="#22252e" strokeWidth={10} fill="none" />)}
      <rect x={530} y={260} width={20} height={1440} fill="#3a3c44" />{Array.from({ length: 40 }, (_, i) => <rect key={i} x={533} y={270 + i * 36} width={14} height={14} fill="#8a8c94" />)}
      {it('gl', 300, 470, -8, <Gloves2 />)}{it('wr', 800, 430, 0, <Wraps />)}{it('md', 830, 700, 14, <Medal />)}
      {it('pp', 290, 860, -6, <Passport />)}{it('id', 760, 960, 8, <IdCard />)}{it('cs', 300, 1250, 10, <Cash />)}
      {it('pb', 860, 1380, -10, <PowerBank k={ease(t, 2.25, 2.5)} />)}{it('ky', 560, 1500, 0, <Keys />)}{it('tk', 560, 1240, -4 + last * 4, <g transform={`scale(${1 + last * .25})`}><Ticket /></g>)}
      <ellipse cx={540} cy={1000} rx={700} ry={900} fill="url(#knSpot)" /><defs><radialGradient id="knSpot"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".6" /></radialGradient></defs>
    </g></svg></AbsoluteFill>; };
