// филлер 2D (2026-12-13): плоский декор в палитре с.1 — стенды и цветы казахстанской школы, комната Диаса.
// Рисунки в своих единицах (500 ед. ≈ 1 м), ставятся на стену через picZ (room3.tsx). Отзыв: «пустоватые комнаты, больше дополнения».
import React from 'react';
import { staticFile } from 'remotion';
import GEO from '../s1/geo.json';
import { FT } from './ftext';
const KZ = (GEO as any).countries.find((c: any) => c.name === 'Kazakhstan').d as string;
const F = 'Rub';
const T: React.FC<{ x: number; y: number; s: number; mw: number; c?: string; w?: number; a?: 'start' | 'middle' | 'end'; children: React.ReactNode; f?: string; it?: boolean }> = ({ x, y, s, mw, c = '#2A2018', w = 700, a = 'middle', children, f = F, it }) =>
  <FT mw={mw} x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={a} fontFamily={f} style={it ? { fontStyle: 'italic' } : undefined}>{children}</FT>;
const Frame: React.FC<{ w: number; h: number; c?: string; b?: string; r?: number }> = ({ w, h, c = '#F6EEDC', b = '#8A5A34', r = 6 }) =>
  <g><rect x={6} y={10} width={w} height={h} rx={r} fill="#000" opacity={.18} /><rect width={w} height={h} rx={r} fill={b} /><rect x={10} y={10} width={w - 20} height={h - 20} rx={r * .6} fill={c} /></g>;

// ── госсимволы: Ту · Елтаңба · Әнұран (950×330) ──
// v7 (2026-12-13): точные флаг и герб (официальные SVG, public/kz) в золочёных рамах; кривые самодельные и «сынып жетекшісі» — отвергнуты
export const StateSymbols: React.FC = () => (<g>
  <g transform="translate(0,40)"><Frame w={300} h={180} b="#B8903A" /><rect x={10} y={10} width={280} height={160} fill="#C8A050" /><image href={staticFile('kz/flag.svg')} x={14} y={14} width={272} height={152} preserveAspectRatio="none" />
    <rect x={14} y={14} width={272} height={152} fill="url(#ssGl)" /></g>
  <g transform="translate(345,0)"><Frame w={260} h={260} b="#B8903A" /><rect x={10} y={10} width={240} height={240} fill="#F4EEDC" /><image href={staticFile('kz/emblem.svg')} x={22} y={22} width={216} height={216} /><rect x={10} y={10} width={240} height={240} fill="url(#ssGl)" /></g>
  <defs><linearGradient id="ssGl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset=".35" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".12" /></linearGradient></defs>
  <g transform="translate(650,20)"><Frame w={300} h={220} c="#FBF6EA" b="#B8903A" /><T mw={260} x={150} y={50} s={30} c="#1E4A8A" w={800}>ӘНҰРАН</T>
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={40 + (i % 2) * 14} y={72 + i * 18} width={210 - (i % 3) * 30} height={6} rx={3} fill="#4A4A5A" opacity={.55} />)}</g>
</g>);;;

// ── ою-өрнек: полоса «қошқар мүйіз» (ширина w, высота 60) ──
export const Ornament: React.FC<{ w: number; c?: string; bg?: string }> = ({ w, c = '#E8B84A', bg = '#8A2A26' }) => (<g><rect width={w} height={60} fill={bg} />
  <rect y={10} width={w} height={5} fill={c} opacity={.85} /><rect y={45} width={w} height={5} fill={c} opacity={.85} /><rect y={26} width={w} height={8} fill={c} opacity={.35} /></g>);

// ── стенд «Біздің сынып · 7 «Б»» (800×550): фото класса, дежурные, звезда недели, дни рождения ──
export const ClassStand: React.FC<{ t?: number }> = () => { const heads = ['#2A1A12', '#4A2416', '#120E0C', '#3A2A20', '#241A14', '#5A3A2A', '#1A1512', '#0E0A08'];
  return (<g><Frame w={800} h={550} c="#E9DDB8" b="#7A4A2A" /><rect x={10} y={10} width={780} height={74} fill="#1E5A8A" />
    <T mw={740} x={400} y={60} s={46} c="#FFF4D0" w={800}>БІЗДІҢ СЫНЫП · 7 «Б»</T>
    <g transform="translate(40,110) rotate(-2)"><rect width={330} height={220} fill="#fff" /><rect x={12} y={12} width={306} height={170} fill="#9AC0D8" /><rect x={12} y={130} width={306} height={52} fill="#8A6A48" />
      {heads.map((c, i) => <g key={i} transform={`translate(${40 + (i % 4) * 75},${(i < 4 ? 78 : 118)})`}><circle r={18} fill="#E8B48E" /><path d="M-19,-2 Q-18,-22 0,-21 Q18,-22 19,-2 Q12,-14 0,-14 Q-12,-14 -19,-2Z" fill={c} /><rect x={-20} y={16} width={40} height={30} rx={10} fill="#1E2E52" /></g>)}
      <T mw={290} x={165} y={208} s={20} c="#555" w={600} f="HandC, HandL">1 қыркүйек 2019</T></g>
    <rect x={385} y={122} width={10} height={10} rx={5} fill="#D8283A" /><rect x={120} y={104} width={10} height={10} rx={5} fill="#2A7AC8" />
    <g transform="translate(410,110)"><rect width={350} height={200} fill="#FFF8E8" /><T mw={320} x={175} y={38} s={28} c="#8A2A26" w={800}>КЕЗЕКШІЛЕР</T>
      {['Дс — Тимур, Дана', 'Сс — Диас, Айгерим', 'Ср — Аружан, Ерлан', 'Бс — Мадина, Санжар', 'Жм — Алия, Нурлан'].map((s, i) => <T mw={310} key={i} x={24} y={74 + i * 27} s={22} a="start" w={500} c="#2A2A3A" f="HandC, HandL">{s}</T>)}</g>
    <g transform="translate(110,430)"><path d="M0,-60 L16,-18 L60,-18 L24,8 L38,52 L0,26 L-38,52 L-24,8 L-60,-18 L-16,-18Z" fill="#FEC50C" stroke="#C8901A" strokeWidth={4} /><T mw={170} x={0} y={92} s={22} c="#2A2018" w={700}>Апта үздігі</T></g>
    <g transform="translate(260,350)"><rect width={230} height={160} fill="#F8D8E0" /><T mw={206} x={115} y={36} s={24} c="#A82A4A" w={800}>ТУҒАН КҮН</T><rect x={85} y={80} width={60} height={44} rx={6} fill="#fff" stroke="#E86A8A" strokeWidth={4} /><rect x={112} y={60} width={6} height={20} fill="#3A8ACA" /><path d="M115,50 q6,6 0,12 q-6,-6 0,-12Z" fill="#FFA82A" /></g>
    <g transform="translate(520,345) rotate(3)"><rect width={240} height={170} fill="#D8ECD0" /><T mw={216} x={120} y={38} s={24} c="#2A6A3A" w={800}>СЫНЫП ЕРЕЖЕСІ</T>{[0, 1, 2, 3].map(i => <g key={i}><circle cx={26} cy={66 + i * 26} r={6} fill="#2A6A3A" /><rect x={42} y={61 + i * 26} width={160 - i * 18} height={8} rx={4} fill="#3A4A3A" opacity={.5} /></g>)}</g>
  </g>); };

// ── стенд «Алгебра» (600×480) ──
export const MathStand: React.FC = () => (<g><Frame w={600} h={480} c="#EAF2F8" b="#2A4A7A" /><rect x={10} y={10} width={580} height={70} fill="#2A4A7A" /><T mw={540} x={300} y={60} s={44} c="#fff" w={800}>АЛГЕБРА</T>
  {['(a + b)² = a² + 2ab + b²', '(a − b)² = a² − 2ab + b²', 'a² − b² = (a − b)(a + b)'].map((s, i) => <T mw={520} key={i} x={40} y={136 + i * 52} s={32} a="start" w={600} c="#1A2A4A" it>{s}</T>)}
  <g transform="translate(60,300)"><line x1={0} y1={140} x2={220} y2={140} stroke="#333" strokeWidth={3} /><line x1={20} y1={150} x2={20} y2={0} stroke="#333" strokeWidth={3} /><line x1={0} y1={150} x2={200} y2={20} stroke="#D8283A" strokeWidth={5} /><T mw={140} x={150} y={30} s={26} c="#D8283A" w={700} it>y = kx + b</T></g>
  <g transform="translate(360,300)"><path d="M0,140 L180,140 L0,10Z" fill="#FFE9A8" stroke="#8A6A2A" strokeWidth={4} /><rect x={0} y={120} width={20} height={20} fill="none" stroke="#8A6A2A" strokeWidth={3} /><T mw={150} x={170} y={60} s={26} c="#2A2A3A" w={700} it>c² = a² + b²</T></g>
</g>);

// ── расписание «Сабақ кестесі» (420×520) ──
export const Schedule: React.FC = () => (<g><Frame w={420} h={520} c="#FFFDF4" b="#6A3A2A" /><T mw={380} x={210} y={56} s={34} c="#6A3A2A" w={800}>САБАҚ КЕСТЕСІ</T>
  {['Дс', 'Сс', 'Ср', 'Бс', 'Жм'].map((d, i) => <g key={i} transform={`translate(30,${82 + i * 84})`}><rect width={360} height={74} rx={6} fill={['#F8E0C8', '#E0ECF8', '#E0F4E0', '#F4E0F0', '#FFF0C0'][i]} />
    <T mw={60} x={16} y={46} s={30} a="start" c="#2A2018" w={800}>{d}</T>{[0, 1, 2].map(j => <rect key={j} x={80} y={14 + j * 18} width={250 - j * 40 - (i * 13) % 40} height={9} rx={4} fill="#4A4A5A" opacity={.45} />)}</g>)}</g>);

// ── баннер-лента (w×h): цитата/лозунг ──
export const Banner: React.FC<{ w: number; h: number; line1: string; line2?: string; bg?: string; c?: string; c2?: string }> = ({ w, h, line1, line2, bg = '#F4E6C8', c = '#6A2A1A', c2 = '#8A6A4A' }) => (<g>
  <rect x={5} y={8} width={w} height={h} rx={10} fill="#000" opacity={.16} /><rect width={w} height={h} rx={10} fill={bg} stroke="#B8903A" strokeWidth={6} />
  <T mw={w * .9} x={w / 2} y={line2 ? h * .48 : h * .64} s={h * (line2 ? .3 : .42)} c={c} w={800}>{line1}</T>{line2 && <T mw={w * .9} x={w / 2} y={h * .82} s={h * .2} c={c2} w={600} it>{line2}</T>}</g>);

// ── карта Казахстана (700×420), реальные границы из geo.json ──
export const KzMap: React.FC = () => (<g><Frame w={700} h={420} c="#CFE6F2" b="#5A3A24" /><g transform="translate(26,20) scale(.97)"><path d={KZ} transform="translate(-402,-161)" fill="#F4D58A" stroke="#A8783A" strokeWidth={3} />
  {[[1040 - 402, 470 - 161, 'Алматы'], [770 - 402, 260 - 161, 'Астана'], [520 - 402, 330 - 161, 'Атырау']].map(([x, y, n], i) => <g key={i}><circle cx={x as number} cy={y as number} r={8} fill="#D8283A" /><T mw={150} x={(x as number) + (i === 0 ? -16 : 12)} y={(y as number) - 12} s={24} c="#2A2018" w={700} a={i === 0 ? 'end' : 'start'}>{n}</T></g>)}</g>
  <T mw={620} x={350} y={404} s={26} c="#2A4A6A" w={800}>ҚАЗАҚСТАН РЕСПУБЛИКАСЫ</T></g>);

// ── цветы (низ рисунка — дно горшка) ──
const Pot: React.FC<{ w: number; h: number; c?: string }> = ({ w, h, c = '#B8623A' }) => <g><path d={`M${-w / 2},${-h} L${w / 2},${-h} L${w * .38},0 L${-w * .38},0Z`} fill={c} /><rect x={-w / 2 - 6} y={-h - 10} width={w + 12} height={16} rx={4} fill={c} /><rect x={-w / 2 - 6} y={-h - 10} width={w + 12} height={6} fill="#fff" opacity={.15} />
  <path d={`M${w * .1},${-h} L${w * .3},0`} stroke="#000" strokeWidth={w * .12} opacity={.1} /><ellipse cx={0} cy={2} rx={w * .48} ry={6} fill="#000" opacity={.2} /></g>;
const leaf = (x: number, y: number, a: number, l: number, wd: number, c: string, k: string | number) => <path key={k} transform={`translate(${x},${y}) rotate(${a})`} d={`M0,0 Q${wd},${-l * .5} 0,${-l} Q${-wd},${-l * .5} 0,0Z`} fill={c} />;
export const Geranium: React.FC<{ t?: number; c?: string }> = ({ t = 0, c = '#E8323A' }) => (<g><g transform={`rotate(${Math.sin(t * .8) * 1.5})`}>
  {[-60, -30, 0, 30, 60, -45, 45].map((a, i) => <g key={i} transform={`translate(0,-70) rotate(${a})`}><line y2={-50} stroke="#4A7A2A" strokeWidth={4} /><circle cy={-58} r={30} fill="#4E8A3A" /><circle cy={-58} r={20} fill="none" stroke="#3A6A2A" strokeWidth={3} opacity={.5} /></g>)}
  {[[-40, -170], [20, -190], [55, -150], [-10, -150]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><line y2={50} stroke="#4A7A2A" strokeWidth={3} />{Array.from({ length: 7 }, (_, j) => <circle key={j} cx={Math.cos(j) * 14} cy={Math.sin(j) * 12} r={10} fill={c} />)}<circle r={6} fill="#fff" opacity={.4} /></g>)}</g><Pot w={90} h={70} /></g>);
export const Aloe: React.FC = () => (<g>{[-38, -22, -8, 8, 22, 38].map((a, i) => leaf(0, -60, a, 130 + (i % 3) * 25, 16, i % 2 ? '#5A9A6A' : '#4A8A5A', i))}<Pot w={80} h={60} c="#E8E4DC" /></g>);
export const Cactus: React.FC = () => (<g><rect x={-18} y={-120} width={36} height={80} rx={18} fill="#4A8A4A" /><rect x={-40} y={-100} width={18} height={40} rx={9} fill="#4A8A4A" /><circle cx={0} cy={-124} r={8} fill="#F07AA0" /><Pot w={60} h={44} /></g>);
export const Violets: React.FC = () => (<g>{Array.from({ length: 8 }, (_, i) => leaf(0, -44, -80 + i * 22, 46, 18, '#3A6A3A', i))}{Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-22 + i * 9} cy={-74 - (i % 2) * 10} r={8} fill="#8A4AC8" />)}<Pot w={56} h={42} c="#E8E4DC" /></g>);
export const Ficus: React.FC<{ t?: number }> = ({ t = 0 }) => (<g><path d="M0,-80 Q-6,-300 6,-560" stroke="#6A4A2A" strokeWidth={14} fill="none" />
  {Array.from({ length: 26 }, (_, i) => { const y = -140 - i * 17, sd = i % 2 ? 1 : -1; return leaf(sd * 8, y, sd * (50 + (i % 3) * 15) + Math.sin(t + i) * 2, 70 + (i % 4) * 8, 24, ['#2E6A3A', '#3A7A44', '#285E34'][i % 3], i); })}
  <g transform="translate(0,0)"><path d="M-70,-120 L70,-120 L56,0 L-56,0Z" fill="#7A4A2A" /><rect x={-76} y={-130} width={152} height={20} rx={5} fill="#8A5A34" /><ellipse cy={2} rx={66} ry={8} fill="#000" opacity={.25} /></g></g>);
export const Spider: React.FC<{ t?: number }> = ({ t = 0 }) => (<g>{Array.from({ length: 14 }, (_, i) => { const a = -150 + i * 23; const l = 90 + (i % 3) * 30; const r = (a * Math.PI) / 180;
  return <path key={i} d={`M0,-50 Q${Math.cos(r) * l * .6},${-50 + Math.sin(r) * l * .5} ${Math.cos(r) * l},${-50 + Math.sin(r) * l * .3 + (Math.abs(a + 60) > 60 ? 60 : 0) + Math.sin(t + i) * 3}`} stroke={i % 2 ? '#7AB04A' : '#E8F0C8'} strokeWidth={7} fill="none" strokeLinecap="round" />; })}
  <path d="M60,-30 Q90,40 70,120 M-50,-30 Q-80,60 -60,150" stroke="#7AB04A" strokeWidth={3} fill="none" /><circle cx={70} cy={124} r={14} fill="#7AB04A" /><circle cx={-60} cy={154} r={14} fill="#7AB04A" /><Pot w={80} h={56} c="#E8E4DC" /></g>);
// подставка для цветов (этажерка) с горшками — у окна/в углу (360×600)
export const FlowerStand: React.FC<{ t?: number }> = ({ t = 0 }) => (<g><rect x={-170} y={-440} width={14} height={440} fill="#5A3A24" /><rect x={156} y={-440} width={14} height={440} fill="#5A3A24" />
  {[-140, -300, -440].map((y, i) => <rect key={i} x={-180} y={y} width={360} height={16} rx={3} fill="#7A5030" />)}
  <g transform="translate(-90,-140)"><Geranium t={t} /></g><g transform="translate(90,-140)"><Violets /></g><g transform="translate(-80,-300)"><Aloe /></g><g transform="translate(90,-300)"><Cactus /></g><g transform="translate(0,-440)"><Spider t={t} /></g></g>);
export const Bin: React.FC = () => (<g><path d="M-55,-130 L55,-130 L44,0 L-44,0Z" fill="#3A5A8A" /><rect x={-58} y={-136} width={116} height={12} rx={4} fill="#2A4A7A" />{[[-20, -142], [14, -150], [36, -136]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={16} fill="#F4F0E4" stroke="#C8C0B0" strokeWidth={2} />)}<circle cx={90} cy={-12} r={14} fill="#F4F0E4" stroke="#C8C0B0" strokeWidth={2} /></g>);
// ── комната Диаса ──
export const Kilim: React.FC = () => (<g><rect width={900} height={600} rx={8} fill="#7A1A22" /><rect x={30} y={30} width={840} height={540} fill="#A8262E" />
  <rect x={30} y={30} width={840} height={540} fill="none" stroke="#E8B84A" strokeWidth={10} /><rect x={70} y={70} width={760} height={460} fill="none" stroke="#E8B84A" strokeWidth={4} opacity={.7} />
  <rect x={110} y={110} width={680} height={380} fill="#922028" /></g>);
export const Dombra: React.FC = () => (<g transform="rotate(-24)"><ellipse cx={0} cy={0} rx={70} ry={100} fill="#B8783A" /><ellipse cx={0} cy={0} rx={56} ry={86} fill="#D89A52" /><circle cx={0} cy={-10} r={14} fill="#5A3A1A" />
  <rect x={-12} y={-420} width={24} height={330} fill="#8A5A2A" />{[-380, -340, -300, -260, -220, -180, -140].map(y => <line key={y} x1={-12} y1={y} x2={12} y2={y} stroke="#E8D8B0" strokeWidth={3} />)}<rect x={-16} y={-470} width={32} height={60} rx={6} fill="#6A4020" />
  <line x1={-4} y1={-460} x2={-4} y2={60} stroke="#F4F0E0" strokeWidth={2} /><line x1={4} y1={-460} x2={4} y2={60} stroke="#F4F0E0" strokeWidth={2} /><rect x={-24} y={48} width={48} height={10} fill="#5A3A1A" /></g>);
export const Calendar2020: React.FC = () => (<g><rect width={300} height={340} rx={6} fill="#FBF6EA" stroke="#C8B89A" strokeWidth={3} /><rect width={300} height={80} rx={6} fill="#D8283A" /><T mw={270} x={150} y={56} s={40} c="#fff" w={800}>АҚПАН 2020</T>
  {Array.from({ length: 29 }, (_, i) => { const d = i + 1, c = (i + 5) % 7, r = Math.floor((i + 5) / 7); const x = 30 + c * 40, y = 120 + r * 44; return <g key={i}><T mw={36} x={x} y={y} s={22} c={c > 4 ? '#D8283A' : '#3A3A4A'} w={600}>{d}</T>{d === 14 && <circle cx={x} cy={y - 8} r={20} fill="none" stroke="#D8283A" strokeWidth={4} />}</g>; })}</g>);
export const Shelf: React.FC = () => (<g><rect y={0} width={600} height={18} fill="#7A5030" />{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <rect key={i} x={20 + i * 34} y={-110 + (i % 3) * 12} width={28} height={110 - (i % 3) * 12} fill={['#C83A3A', '#3A6AB0', '#E8C050', '#3A8A5A', '#6A3A8A', '#E8E4DC', '#2A2A3A', '#B8682A'][i]} />)}
  <g transform="translate(400,0)"><rect x={-22} y={-60} width={44} height={60} rx={6} fill="#8A8A9A" /><circle cx={0} cy={-80} r={26} fill="#9A9AAA" /><circle cx={-9} cy={-82} r={6} fill="#4AC8F0" /><circle cx={9} cy={-82} r={6} fill="#4AC8F0" /></g>
  <g transform="translate(520,-10)"><line x1={-20} y1={-120} x2={0} y2={-60} stroke="#3A6AB0" strokeWidth={6} /><line x1={20} y1={-120} x2={0} y2={-60} stroke="#D8283A" strokeWidth={6} /><circle cx={0} cy={-40} r={26} fill="#E8B84A" stroke="#B8883A" strokeWidth={4} /><T mw={40} x={0} y={-32} s={22} c="#8A5A1A" w={800}>1</T></g></g>);
export const Lights: React.FC<{ w: number; t: number }> = ({ w, t }) => (<g><path d={`M0,0 Q${w / 4},40 ${w / 2},10 Q${w * .75},40 ${w},0`} stroke="#3A3A2A" strokeWidth={3} fill="none" />
  {Array.from({ length: 14 }, (_, i) => { const x = (i + .5) / 14 * w, y = 10 + Math.sin((i + .5) / 14 * Math.PI * 2) * -14 + 22; const on = .55 + .45 * Math.sin(t * 2 + i * 1.7); return <g key={i}><circle cx={x} cy={y} r={20} fill="#FFD27A" opacity={.25 * on} /><circle cx={x} cy={y} r={8} fill={['#FFD27A', '#FF9A8A', '#9AD8FF'][i % 3]} opacity={.6 + .4 * on} /></g>; })}</g>);
// ── выпускной: шары, стол с пуншем, фотостена «Түлектер 2024» ──
export const Balloons: React.FC<{ t: number; cs?: string[] }> = ({ t, cs = ['#F4C542', '#FFFFFF', '#E84A6A', '#8AC8FF', '#F4C542'] }) => (<g>{cs.map((c, i) => { const x = -60 + i * 30 + Math.sin(t * 1.2 + i) * 6, y = -300 - (i % 2) * 60;
  return <g key={i}><path d={`M0,0 Q${x * .5},${y * .5} ${x},${y + 50}`} stroke="#ccc" strokeWidth={2} fill="none" /><ellipse cx={x} cy={y} rx={44} ry={52} fill={c} stroke="#00000022" strokeWidth={3} /><ellipse cx={x - 14} cy={y - 18} rx={10} ry={14} fill="#fff" opacity={.45} /></g>; })}</g>);
export const PunchTable: React.FC<{ t: number }> = ({ t }) => (<g><rect x={-300} y={-160} width={600} height={20} fill="#F4F0E4" /><path d="M-300,-140 L300,-140 L290,-40 L-290,-40Z" fill="#E8E0D0" />
  {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-300 + i * 50},-140 q25,30 50,0`} stroke="#C8B89A" strokeWidth={3} fill="none" />)}<rect x={-280} y={-40} width={14} height={40} fill="#5A4A3A" /><rect x={266} y={-40} width={14} height={40} fill="#5A4A3A" />
  <path d="M-80,-160 Q-90,-250 -60,-270 L60,-270 Q90,-250 80,-160Z" fill="#F07A5A" opacity={.85} /><ellipse cx={0} cy={-270} rx={60} ry={10} fill="#FFB8A0" />
  {[-220, -170, 130, 180, 230].map((x, i) => <g key={i}><rect x={x - 14} y={-210} width={28} height={50} rx={4} fill="#F4F4F8" opacity={.8} /><rect x={x - 14} y={-190} width={28} height={30} fill="#F07A5A" opacity={.8} /></g>)}
  <g transform="translate(-160,-160)"><Geranium t={t} c="#FFFFFF" /></g></g>);
export const PhotoWall: React.FC = () => (<g><Frame w={900} h={520} c="#1E2A4A" b="#C8A050" /><T mw={820} x={450} y={80} s={60} c="#F4C542" w={800}>ТҮЛЕКТЕР · 2024</T>
  {Array.from({ length: 12 }, (_, i) => { const x = 60 + (i % 6) * 135, y = 120 + Math.floor(i / 6) * 180; return <g key={i} transform={`translate(${x},${y}) rotate(${(i % 3 - 1) * 4})`}><rect width={110} height={140} fill="#fff" /><rect x={8} y={8} width={94} height={100} fill={['#9AC0D8', '#D8C09A', '#C0D89A', '#D89AB0'][i % 4]} />
    <circle cx={55} cy={62} r={22} fill="#E8B48E" /><path d={`M33,58 Q34,34 55,34 Q76,34 77,58 Q68,44 55,44 Q42,44 33,58Z`} fill={['#2A1A12', '#4A2416', '#120E0C'][i % 3]} /><rect x={30} y={86} width={50} height={22} rx={8} fill="#1E2E52" /></g>; })}
  {Array.from({ length: 10 }, (_, i) => <path key={i} transform={`translate(${40 + i * 92},${490 - (i % 2) * 20})`} d="M0,-14 L4,-4 L14,-4 L6,2 L9,12 L0,6 L-9,12 L-6,2 L-14,-4 L-4,-4Z" fill="#F4C542" />)}</g>);
// ── КБТУ: афиши и стенды (440×620) ──
export const Poster: React.FC<{ title: string; sub: string; bg: string; c?: string; shape?: number }> = ({ title, sub, bg, c = '#fff', shape = 0 }) => (<g><rect x={6} y={10} width={440} height={620} fill="#000" opacity={.15} /><rect width={440} height={620} fill={bg} />
  {shape === 0 ? <g opacity={.35}>{[0, 1, 2, 3].map(i => <circle key={i} cx={220} cy={250} r={60 + i * 40} fill="none" stroke={c} strokeWidth={8} />)}</g>
    : shape === 1 ? <g opacity={.4}>{Array.from({ length: 6 }, (_, i) => <rect key={i} x={60 + i * 55} y={380 - i * 45} width={40} height={i * 45 + 20} fill={c} />)}</g>
    : <g opacity={.4}><path d="M80,380 L220,120 L360,380Z" fill="none" stroke={c} strokeWidth={10} /><path d="M140,380 L220,230 L300,380Z" fill={c} /></g>}
  <T mw={400} x={220} y={500} s={54} c={c} w={900}>{title}</T><T mw={400} x={220} y={560} s={28} c={c} w={600}>{sub}</T><rect x={20} y={20} width={14} height={14} rx={7} fill="#fff" opacity={.8} /></g>);
// ── двор: клумба из крашеных шин с бархатцами, скамейка ──
export const TireBed: React.FC<{ c?: string }> = ({ c = '#E8E4DC' }) => (<g>{[-120, 0, 120].map((x, i) => <g key={i} transform={`translate(${x},0)`}><ellipse cx={0} cy={-40} rx={62} ry={40} fill={['#E8E4DC', '#3A8AC8', '#E8C050'][i] || c} /><ellipse cx={0} cy={-52} rx={40} ry={20} fill="#3A2A1E" />
  {Array.from({ length: 6 }, (_, j) => <g key={j} transform={`translate(${-28 + j * 11},${-62 - (j % 2) * 12})`}><line y2={18} stroke="#3A6A2A" strokeWidth={3} /><circle r={9} fill={j % 2 ? '#F49A1A' : '#E8C020'} /><circle r={3} fill="#8A4A10" /></g>)}</g>)}</g>);
export const Bench: React.FC = () => (<g><rect x={-200} y={-90} width={400} height={18} rx={4} fill="#5A8A4A" /><rect x={-200} y={-140} width={400} height={16} rx={4} fill="#5A8A4A" /><rect x={-200} y={-112} width={400} height={14} rx={4} fill="#4A7A3A" />
  {[-170, 170].map(x => <g key={x}><rect x={x - 8} y={-150} width={16} height={150} fill="#2A2A30" /></g>)}</g>);
// ── выпускной (2026-12-13, «наполни как класс»): арка из шаров, микрофон, колонки, экран со слайдами 2013→2024, букеты, стулья, блики диско-шара ──
export const BalloonArch: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => { const n = 46, cs = ['#F4C542', '#FFFFFF', '#E8C9A0', '#00AFCA'];
  return <g>{Array.from({ length: n }, (_, i) => { const a = Math.PI * (i / (n - 1)); const x = w / 2 - Math.cos(a) * (w / 2 - 50), y = h - Math.sin(a) * (h - 60) + Math.sin(t * 1.3 + i) * 3;
    return <g key={i}>{[-18, 18].map((d, j) => <g key={j}><circle cx={x + d * Math.sin(a)} cy={y + d * Math.cos(a) * .4} r={40} fill={cs[(i + j) % 4]} stroke="#00000022" strokeWidth={3} /><circle cx={x + d * Math.sin(a) - 12} cy={y - 14} r={9} fill="#fff" opacity={.45} /></g>)}</g>; })}</g>; };
export const MicStand: React.FC = () => (<g><path d="M-60,0 L0,-30 L60,0" stroke="#1A1A1E" strokeWidth={8} fill="none" /><rect x={-5} y={-520} width={10} height={500} fill="#2A2A30" /><path d="M0,-520 L60,-570" stroke="#2A2A30" strokeWidth={8} />
  <rect x={50} y={-612} width={26} height={54} rx={12} fill="#3A3A40" transform="rotate(-40 63 -585)" /><circle cx={70} cy={-598} r={16} fill="#8A8A9A" /></g>);
export const Speaker: React.FC = () => (<g><rect x={-90} y={-330} width={180} height={330} rx={10} fill="#1E1E24" /><circle cx={0} cy={-110} r={62} fill="#2E2E36" /><circle cx={0} cy={-110} r={34} fill="#141418" /><circle cx={0} cy={-250} r={34} fill="#2E2E36" /><circle cx={0} cy={-250} r={16} fill="#141418" /><circle cx={60} cy={-310} r={6} fill="#4AF07A" /></g>);
export const SlideScreen: React.FC<{ t: number }> = ({ t }) => { const k = Math.floor(t / 1.6) % 3; const yrs = ['1 СЫНЫП · 2013', '7 «Б» · 2019', '11 «Б» · 2024'];
  return <g><rect width={1200} height={700} fill="#0E1018" /><rect x={20} y={20} width={1160} height={600} fill={['#9AC0D8', '#D8C09A', '#E8B8C8'][k]} />
    {Array.from({ length: k === 0 ? 10 : 8 }, (_, i) => { const x = 120 + (i % 5) * 230, y = (i < 5 ? 300 : 470) - (k === 0 ? 40 : 0), s = k === 0 ? .8 : k === 1 ? 1 : 1.15;
      return <g key={i} transform={`translate(${x},${y}) scale(${s})`}><circle r={44} fill="#E8B48E" /><path d="M-46,-6 Q-44,-50 0,-48 Q44,-50 46,-6 Q30,-30 0,-30 Q-30,-30 -46,-6Z" fill={['#2A1A12', '#4A2416', '#120E0C', '#3A2A20'][i % 4]} /><rect x={-50} y={40} width={100} height={80} rx={20} fill={k === 2 ? '#2A2A34' : '#1E2E52'} /></g>; })}
    <rect x={20} y={620} width={1160} height={60} fill="#000" opacity={.6} /><T mw={760} x={420} y={666} s={44} c="#F4C542" w={800}>{yrs[k]}</T></g>; };
export const Bouquets: React.FC = () => (<g><rect x={-260} y={-180} width={520} height={20} fill="#F4F0E4" /><path d="M-260,-160 L260,-160 L250,0 L-250,0Z" fill="#E8E0D0" />
  {[-180, -60, 60, 180].map((x, i) => <g key={i} transform={`translate(${x},-170)`}><path d="M-30,0 L-50,-140 L50,-140 L30,0Z" fill={['#F4E8F0', '#E8F4F8', '#FFF4E0', '#F0F4E8'][i]} stroke="#C8B8C8" strokeWidth={2} />
    {Array.from({ length: 7 }, (_, j) => <circle key={j} cx={-34 + (j % 4) * 22 + (j > 3 ? 11 : 0)} cy={-160 - (j > 3 ? 26 : 0)} r={19} fill={[['#E84A6A', '#F07A9A'], ['#FFFFFF', '#F4E8C8'], ['#F49A1A', '#E8C020'], ['#C83A8A', '#E87AC0']][i][j % 2]} />)}</g>)}</g>);
export const ChairRow: React.FC<{ n?: number }> = ({ n = 6 }) => (<g>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${80 + i * 170},0)`}><rect x={-60} y={-330} width={120} height={140} rx={10} fill="#8A2A3A" /><rect x={-64} y={-190} width={128} height={30} rx={6} fill="#A83A4A" />
  <rect x={-58} y={-160} width={8} height={160} fill="#2A2A30" /><rect x={50} y={-160} width={8} height={160} fill="#2A2A30" />{i % 3 === 1 && <path d="M-40,-200 L40,-200 L30,-170 L-30,-170Z" fill="#F4F0E4" />}</g>)}</g>);
export const DiscoSpots: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => (<g>{Array.from({ length: 26 }, (_, i) => { const x = ((i * 137 + t * (40 + (i % 5) * 12)) % w), y = ((i * 89) % h) + Math.sin(t + i) * 20;
  return <circle key={i} cx={x} cy={y} r={10 + (i % 3) * 5} fill={['#FFFFFF', '#FFD27A', '#9AD8FF', '#FF9AC8'][i % 4]} opacity={.35 + .25 * Math.sin(t * 4 + i)} />; })}</g>);
// ── школьный двор: флагшток, «Қош келдіңіз!», яблоня с побелкой, велосипеды, доска объявлений, кольцо ──
// ── флаг на ветру (v7): точный векторный флаг (public/kz/flag.svg), порезан на полоски — каждая смещается по волне, складки темнеют/светлеют ──
export const WavyFlag: React.FC<{ t: number; w?: number; h?: number; wet?: boolean; id?: string }> = ({ t, w = 520, h = 260, wet, id = 'wf' }) => { const N = 40, sw = w / N; const sp = wet ? 2.4 : 4.2, amp = wet ? .55 : 1;
  const wave = (x: number) => Math.sin(t * sp - x / w * 7.5) * (4 + x / w * 26) * amp, slope = (x: number) => Math.cos(t * sp - x / w * 7.5);
  return <g>{Array.from({ length: N }, (_, i) => { const x = i * sw, dy = wave(x + sw / 2) + (wet ? x / w * 30 : 0), sl = slope(x + sw / 2) * (.4 + x / w * .6);
    return <g key={i} transform={`translate(0,${dy})`}><clipPath id={`${id}${i}`}><rect x={x - .6} y={0} width={sw + 1.2} height={h} /></clipPath>
      <g clipPath={`url(#${id}${i})`}><image href={staticFile('kz/flag.svg')} x={0} y={0} width={w} height={h} preserveAspectRatio="none" />
        <rect x={x - 1} y={0} width={sw + 2} height={h} fill={sl > 0 ? '#000' : '#fff'} opacity={Math.abs(sl) * (sl > 0 ? .22 : .16)} /></g></g>; })}
    {wet && <rect x={0} y={0} width={w} height={h} fill="#0A3A5A" opacity={.18} />}</g>; };
export const FlagPole: React.FC<{ t: number; wet?: boolean }> = ({ t, wet }) => (<g><rect x={-8} y={-1500} width={16} height={1500} fill="#C8CCD4" /><rect x={-8} y={-1500} width={5} height={1500} fill="#fff" opacity={.4} /><circle cx={0} cy={-1508} r={14} fill="#E8C050" /><rect x={-70} y={-20} width={140} height={20} fill="#8A8A86" />
  <path d="M8,-1478 L8,-1220" stroke="#8A8A90" strokeWidth={3} /><g transform="translate(8,-1480)"><WavyFlag t={t} w={500} h={250} wet={wet} id="fpf" /></g></g>);
export const GateSign: React.FC = () => (<g><path d="M0,120 Q450,-30 900,120" stroke="#2A3A4A" strokeWidth={14} fill="none" /><rect x={140} y={20} width={620} height={110} rx={14} fill="#1E5A9A" stroke="#F4C542" strokeWidth={6} /><T mw={570} x={450} y={98} s={64} c="#fff" w={800}>ҚОШ КЕЛДІҢІЗ!</T></g>);
export const AppleTree: React.FC<{ t: number }> = ({ t }) => (<g><path d="M-22,0 L-16,-360 L16,-360 L22,0Z" fill="#6A4A30" /><rect x={-22} y={-150} width={44} height={150} fill="#F2F0EA" /><path d="M-10,-340 L-120,-520 M10,-340 L110,-540 M0,-360 L0,-600" stroke="#6A4A30" strokeWidth={18} />
  <g transform={`rotate(${Math.sin(t * .9) * 1.2} 0 -360)`}>{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={Math.cos(i * 2.4) * (90 + (i % 4) * 40)} cy={-560 + Math.sin(i * 2.4) * (70 + (i % 3) * 30)} r={90 - (i % 4) * 12} fill={['#7A8A3A', '#8A9A3A', '#C8A030', '#9A7A2A'][i % 4]} />)}
    {Array.from({ length: 12 }, (_, i) => <circle key={'a' + i} cx={Math.cos(i * 1.9) * 160} cy={-540 + Math.sin(i * 1.9) * 110} r={14} fill="#C8323A" />)}</g>
  {Array.from({ length: 5 }, (_, i) => <circle key={'f' + i} cx={-120 + i * 60} cy={-6} r={13} fill="#C8323A" opacity={.85} />)}</g>);
export const Bikes: React.FC = () => (<g><rect x={-300} y={-100} width={600} height={10} fill="#8A8A90" />{[-220, -40, 160].map((x, i) => <g key={i} transform={`translate(${x},0)`}>{[-60, 60].map(d => <circle key={d} cx={d} cy={-50} r={48} fill="none" stroke="#1A1A1E" strokeWidth={7} />)}
  <path d="M-60,-50 L-10,-130 L50,-130 L60,-50 M-10,-130 L0,-50 L50,-130 M-20,-150 L0,-150 M50,-130 L44,-165 L70,-170" stroke={['#D8283A', '#2A6AB0', '#2A8A4A'][i]} strokeWidth={9} fill="none" strokeLinejoin="round" /></g>)}</g>);
export const NoticeBoard: React.FC = () => (<g><rect x={-12} y={-560} width={20} height={560} fill="#4A4A50" /><rect x={392} y={-560} width={20} height={560} fill="#4A4A50" /><rect x={0} y={-620} width={400} height={300} rx={8} fill="#2A5A3A" /><rect x={14} y={-606} width={372} height={272} fill="#C8A878" />
  <T mw={340} x={200} y={-570} s={30} c="#2A2018" w={800}>ХАБАРЛАНДЫРУ</T>{[[30, -540, '#FFF4C0'], [150, -548, '#E0ECF8'], [262, -536, '#FFFFFF'], [60, -450, '#F8D8E0'], [210, -456, '#E0F4E0']].map(([x, y, c], i) => <g key={i} transform={`translate(${x},${y}) rotate(${(i % 3 - 1) * 4})`}><rect width={100} height={80} fill={c as string} />{[0, 1, 2].map(j => <rect key={j} x={10} y={16 + j * 18} width={78 - j * 14} height={6} fill="#555" opacity={.5} />)}<circle cx={50} cy={4} r={5} fill="#D8283A" /></g>)}</g>);
export const Hoop: React.FC = () => (<g><rect x={-12} y={-1000} width={24} height={1000} fill="#3A4A6A" /><rect x={-180} y={-1060} width={260} height={180} fill="#F4F4F0" stroke="#D8283A" strokeWidth={8} /><rect x={-100} y={-990} width={100} height={70} fill="none" stroke="#D8283A" strokeWidth={6} />
  <ellipse cx={-50} cy={-905} rx={56} ry={12} fill="none" stroke="#E86A1A" strokeWidth={8} />{Array.from({ length: 6 }, (_, i) => <line key={i} x1={-100 + i * 20} y1={-900} x2={-80 + i * 12} y2={-840} stroke="#fff" strokeWidth={3} />)}</g>);

// ── стена подростка (v7, вместо ковра): пробковая доска с полароидами, билетами, стикерами; постер с мячом (900×624) ──
export const TeenWall: React.FC = () => { const pins = ['#E8323A', '#2A7AD8', '#F4C542', '#3AAA5A'];
  const pol = (x: number, y: number, r: number, scene: React.ReactNode, cap: string, i: number) => <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><rect x={-4} y={4} width={150} height={176} fill="#00000040" /><rect width={150} height={176} fill="#FBFAF4" /><g transform="translate(10,10)"><clipPath id={'tw' + i}><rect width={130} height={120} /></clipPath><g clipPath={`url(#tw${i})`}>{scene}</g></g>
    <FT mw={130} x={75} y={160} textAnchor="middle" fontFamily="HandC, HandL" fontSize={20} fill="#3A3A4A">{cap}</FT><circle cx={75} cy={6} r={8} fill={pins[i % 4]} /><circle cx={73} cy={4} r={3} fill="#fff" opacity={.6} /></g>;
  return <g>
    {/* доска */}<rect x={0} y={0} width={560} height={420} rx={8} fill="#6A4A2A" /><rect x={14} y={14} width={532} height={392} fill="#C8955A" />
    {Array.from({ length: 140 }, (_, i) => <circle key={i} cx={20 + ((i * 97) % 520)} cy={20 + ((i * 61) % 380)} r={1.5 + (i % 3)} fill={i % 2 ? '#A87440' : '#D8A86A'} opacity={.6} />)}
    {pol(40, 40, -6, <g><rect width={130} height={120} fill="#8AC8F0" /><path d="M0,120 L40,50 L70,90 L95,40 L130,110 L130,120Z" fill="#E8EEF4" /><path d="M0,120 L40,70 L70,100 L95,60 L130,120Z" fill="#5A7A9A" /></g>, 'Шымбұлақ', 0)}
    {pol(210, 30, 4, <g><rect width={130} height={120} fill="#F4E0B0" /><circle cx={65} cy={70} r={34} fill="#F4F4F4" stroke="#222" strokeWidth={4} /><path d="M65,48 l14,10 l-5,16 h-18 l-5,-16Z" fill="#222" /></g>, '5 «Б» — чемпион!', 1)}
    {pol(380, 50, -3, <g><rect width={130} height={120} fill="#2A3A5A" /><circle cx={100} cy={30} r={16} fill="#F4F0D8" />{Array.from({ length: 14 }, (_, k) => <circle key={k} cx={(k * 37) % 130} cy={(k * 53) % 90} r={1.6} fill="#fff" />)}</g>, 'звёзды', 2)}
    {/* билет и стикеры */}
    <g transform="translate(60,250) rotate(5)"><rect width={180} height={70} rx={6} fill="#F4C542" /><path d="M140,0 L140,70" stroke="#C89A2A" strokeWidth={3} strokeDasharray="6 4" /><FT mw={120} x={14} y={30} fontFamily="Int" fontWeight={800} fontSize={18} fill="#5A3A10">КИНО</FT><FT mw={120} x={14} y={54} fontFamily="Int" fontSize={14} fill="#5A3A10">ряд 7 · место 12</FT><circle cx={90} cy={-2} r={7} fill="#2A7AD8" /></g>
    <g transform="translate(280,240) rotate(-4)"><rect width={110} height={110} fill="#9AE0A8" /><FT mw={96} x={10} y={36} fontFamily="HandC, HandL" fontSize={22} fill="#1A4A2A">алгебра</FT><FT mw={96} x={10} y={66} fontFamily="HandC, HandL" fontSize={22} fill="#1A4A2A">№ 214!!</FT><circle cx={55} cy={2} r={7} fill="#E8323A" /></g>
    <g transform="translate(420,250) rotate(7)"><rect width={110} height={130} fill="#F4F4F8" /><path d="M10,20 h90 M10,40 h80 M10,60 h90 M10,80 h60" stroke="#8A8AA0" strokeWidth={4} /><FT mw={96} x={10} y={115} fontFamily="Int" fontWeight={700} fontSize={14} fill="#2A2A3A">расписание</FT><circle cx={55} cy={2} r={7} fill="#F4C542" /></g>
    {/* постер справа */}
    <g transform="translate(600,0)"><rect width={300} height={420} rx={4} fill="#1E2A4A" /><circle cx={150} cy={170} r={90} fill="#F4F4F4" /><path d="M150,110 l40,30 l-15,48 h-50 l-15,-48Z" fill="#1A1A1E" />
      {[[150, 80, 0], [232, 150, 72], [200, 250, 144], [100, 250, 216], [68, 150, 288]].map(([x, y], k) => <path key={k} d={`M${x - 14},${y} l14,-10 l14,10 l-5,16 h-18Z`} fill="#1A1A1E" opacity={.9} />)}
      <path d="M40,300 Q150,280 260,300" stroke="#E8323A" strokeWidth={10} fill="none" /><FT mw={260} x={150} y={360} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={44} fill="#F4C542">ФУТБОЛ</FT><FT mw={260} x={150} y={398} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={20} fill="#C8D0E8">школьная лига · 2019</FT></g>
  </g>; };

// ── стеллажи библиотеки (1600×1040): 4 полки, корешки разной высоты и цвета, лежачие стопки, таблички разделов ──
export const Shelves: React.FC = () => { const cs = ['#8A2A2A', '#2A4A7A', '#3A6A3A', '#C89A3A', '#5A3A6A', '#2A2A30', '#B85A2A', '#E8E0D0', '#4A6A8A', '#7A5A3A'];
  return <g><rect width={1600} height={1040} fill="#5A3A22" />{[0, 1, 2, 3].map(r => { const y0 = 30 + r * 250; let x = 30; const books: React.ReactNode[] = []; let k = r * 31;
    while (x < 1560) { k++; const lying = k % 17 === 0; if (lying) { for (let j = 0; j < 4; j++) books.push(<rect key={k + '-' + j} x={x} y={y0 + 200 - (j + 1) * 26} width={150} height={24} rx={2} fill={cs[(k + j) % 10]} />); x += 170; continue; }
      const w = 22 + (k * 7) % 20, h = 150 + (k * 13) % 50, c = cs[(k * 3) % 10];
      books.push(<g key={k}><rect x={x} y={y0 + 200 - h} width={w} height={h} rx={2} fill={c} /><rect x={x + 3} y={y0 + 214 - h} width={w - 6} height={6} fill="#E8C878" opacity={.7} /><rect x={x + 3} y={y0 + 182} width={w - 6} height={4} fill="#E8C878" opacity={.5} /><rect x={x} y={y0 + 200 - h} width={4} height={h} fill="#fff" opacity={.12} /></g>);
      x += w + 2 + ((k % 9 === 0) ? 30 : 0); }
    return <g key={r}><rect x={0} y={y0 - 20} width={1600} height={250} fill="#3A2414" />{books}<rect x={0} y={y0 + 200} width={1600} height={26} fill="#7A5232" /><rect x={0} y={y0 + 200} width={1600} height={6} fill="#9A7252" /></g>; })}
    {[0, 400, 800, 1200, 1580].map(x => <rect key={x} x={x} y={0} width={20} height={1040} fill="#6A4428" />)}
    {[['ФИЗИКА', 200], ['МАТЕМАТИКА', 600], ['IT · КОДИНГ', 1000], ['ӘДЕБИЕТ', 1400]].map(([t, x]) => <g key={t as string}><rect x={(x as number) - 90} y={4} width={180} height={34} rx={6} fill="#F4ECD8" /><FT mw={170} x={x as number} y={29} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={20} fill="#3A2414">{t}</FT></g>)}</g>; };

// ── вещи на парте (v7, «парты пустые»): у каждого места свой набор — тетрадь открытая/закрытая, учебник, пенал, линейка, бутылка. 1240×520 (1 px = 1 мм) ──
export const DeskStuff: React.FC<{ seed: number }> = ({ seed }) => { const cs = ['#2A6AB0', '#C83A3A', '#3A8A5A', '#E8A030', '#7A4AA0', '#2A2A30'];
  const side = (x0: number, k: number) => { const c = cs[k % 6], c2 = cs[(k + 2) % 6]; const open = k % 3 !== 1;
    return <g transform={`translate(${x0},0)`}>
      {open ? <g transform={`translate(70,150) rotate(${(k % 5) - 2})`} filter="url(#dsS)"><rect width={330} height={200} fill="#FAFBF8" /><rect x={163} width={4} height={200} fill="#D8DCE0" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={10} y1={22 + i * 15} x2={320} y2={22 + i * 15} stroke="#B8D0E8" strokeWidth={1.2} />)}
        {Array.from({ length: 5 + k % 4 }, (_, i) => <path key={i} d={`M${18 + (i > 5 ? 170 : 0)},${30 + (i % 6) * 15} l${60 + ((i * 37 + k * 13) % 80)},0`} stroke="#1D3FA8" strokeWidth={2.4} strokeLinecap="round" opacity={.75} />)}</g>
        : <g transform={`translate(90,170) rotate(${3 - k % 4})`} filter="url(#dsS)"><rect width={170} height={210} rx={3} fill={c} /><rect x={20} y={30} width={130} height={40} fill="#fff" opacity={.85} /><path d="M30,46 h100 M30,58 h70" stroke="#555" strokeWidth={3} /></g>}
      <g transform={`translate(${open ? 420 : 300},${120 + (k % 3) * 30}) rotate(${(k * 7) % 14 - 7})`} filter="url(#dsS)"><rect width={150} height={210} rx={4} fill={c2} /><rect width={14} height={210} fill="#000" opacity={.2} /><rect x={24} y={24} width={110} height={70} rx={4} fill="#fff" opacity={.3} /></g>
      {k % 2 === 0 && <g transform="translate(110,40) rotate(2)" filter="url(#dsS)"><rect width={260} height={60} rx={26} fill={cs[(k + 4) % 6]} /><rect y={26} width={260} height={8} fill="#000" opacity={.2} /></g>}
      {k % 3 === 0 && <g transform="translate(330,420) rotate(-6)" filter="url(#dsS)"><rect width={240} height={34} fill="#E8E0A0" opacity={.9} />{Array.from({ length: 24 }, (_, i) => <line key={i} x1={i * 10} y1={0} x2={i * 10} y2={i % 5 ? 10 : 18} stroke="#333" strokeWidth={1.5} />)}</g>}
      {k % 4 === 1 && <g transform="translate(470,60)" filter="url(#dsS)"><circle r={34} fill="#9AD0F0" opacity={.85} /><circle r={20} fill="#3A7AC8" /></g>}
      <g transform={`translate(${300 + (k % 3) * 40},${400 - (k % 2) * 30}) rotate(${-30 + k * 11})`}><rect width={140} height={10} rx={5} fill={cs[(k + 1) % 6]} /><path d="M140,0 l14,5 l-14,5Z" fill="#E8D8B0" /></g></g>; };
  return <g><defs><filter id="dsS" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="-6" dy="6" stdDeviation="4" floodColor="#2A1608" floodOpacity=".4" /></filter></defs>{side(0, seed)}{side(620, seed * 3 + 1)}</g>; };
