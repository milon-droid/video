// 2026-12-17 (разбор §6.1, §3.4, §9, P1): сумка Нурсултана «нолингом», штамп выбора зрителей, вставки сборов, флешбэк «по словам
// Нурсултана» (VHS), батарея у каждого в HUD.
import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { ShotP } from '../common2';
import { ease, lerp, clamp, hash } from '../kit';
import { Person, Who } from '../../s1/rig';
import { Fig } from './street';
import { glass, Corners } from '../../s1/ui';

// ── документы РК: паспорт — обложка цвета флага, золотой герб тиснением (gov.kz: «обложка цвета Государственного Флага… герб
// золотистого цвета»), герб — настоящий SVG (public/kz/emblem.svg, Wikimedia, PD). Данные — выдуманные. ──
const Gold = () => <filter id="kzGold"><feColorMatrix type="matrix" values="0 0 0 0 .95  0 0 0 0 .8  0 0 0 0 .4  .6 .9 .1 0 -.25" /></filter>;
export const Passport: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}>
  <rect x={-125} y={-176} width={250} height={352} rx={14} fill="#000" opacity={.35} transform="translate(8,10)" />
  <defs><linearGradient id="ppCov" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1fb0cf" /><stop offset="1" stopColor="#0d86a6" /></linearGradient><Gold /></defs>
  <rect x={-125} y={-176} width={250} height={352} rx={14} fill="url(#ppCov)" /><rect x={-125} y={-176} width={14} height={352} rx={6} fill="#0a6f8a" />
  <text x={6} y={-128} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={16} textLength={200} lengthAdjust="spacingAndGlyphs" fill="#efd27a">ҚАЗАҚСТАН РЕСПУБЛИКАСЫ</text>
  <text x={6} y={-106} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={12} textLength={180} lengthAdjust="spacingAndGlyphs" fill="#efd27a">REPUBLIC OF KAZAKHSTAN</text>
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
  <rect x={-170} y={-108} width={340} height={34} rx={14} fill="#1aa6c4" /><text x={0} y={-85} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={13} textLength={300} lengthAdjust="spacingAndGlyphs" fill="#fff">ҚАЗАҚСТАН РЕСПУБЛИКАСЫ · ЖЕКЕ КУӘЛІК</text>
  <clipPath id="idPh"><rect x={-155} y={-62} width={100} height={128} rx={6} /></clipPath><rect x={-155} y={-62} width={100} height={128} rx={6} fill="#dfe8ee" />
  <g clipPath="url(#idPh)">{/* фото на документ: сам Нурсултан, анфас, нейтрально */}<Person who="alish" x={-105} y={-30} s={.24} t={0} expr="neutral" look={[0, 0]} L={{ dark: 0 }} seed={1} /></g>
  {[['ТЕГІ / ФАМИЛИЯ', '█████████'], ['АТЫ / ИМЯ', 'НҰРСҰЛТАН'], ['ТУҒАН КҮНІ', '14.03.2008'], ['ЖСН / ИИН', '080314 5•••••']].map(([a, b], i) => <g key={i}><text x={-40} y={-54 + i * 32} fontFamily="Int" fontWeight={600} fontSize={9} fill="#4a6a72">{a}</text><text x={-40} y={-40 + i * 32} fontFamily="Int" fontWeight={800} fontSize={14} fill="#1a2a30">{b}</text></g>)}
  <image href={staticFile('kz/emblem.svg')} x={110} y={30} width={50} height={50} opacity={.85} />
</g>;

// ── мелкие улики ──
const Wraps: React.FC = () => <g>{[0, 1].map(k => <g key={k} transform={`translate(${k * 120},${k * 20}) rotate(${k * 30})`}><circle r={52} fill="#c8242a" /><circle r={52} fill="none" stroke="#8a1a1e" strokeWidth={6} /><circle r={18} fill="#6a1216" /><path d="M40,30 Q120,60 160,20" stroke="#c8242a" strokeWidth={34} fill="none" strokeLinecap="round" /></g>)}</g>;
const Medal: React.FC = () => <g><path d="M-40,-150 L-10,-40 M40,-150 L10,-40" stroke="#1a5ab0" strokeWidth={26} /><path d="M-40,-150 L-10,-40" stroke="#e8e0d0" strokeWidth={6} /><circle r={56} fill="#c89a3a" /><circle r={44} fill="none" stroke="#f4d880" strokeWidth={5} />
  {/* без надписи (правка автора): лавровая ветвь по кругу тиснением */}{Array.from({ length: 10 }, (_, i) => { const an = (-200 + i * 22) * Math.PI / 180, an2 = (20 - i * 22) * Math.PI / 180; return <g key={i}><ellipse cx={Math.cos(an) * 30} cy={Math.sin(an) * 30} rx={7} ry={3.5} transform={`rotate(${an * 57.3 + 60} ${Math.cos(an) * 30} ${Math.sin(an) * 30})`} fill="#a87a2a" /><ellipse cx={Math.cos(an2) * 30} cy={Math.sin(an2) * 30} rx={7} ry={3.5} transform={`rotate(${an2 * 57.3 - 60} ${Math.cos(an2) * 30} ${Math.sin(an2) * 30})`} fill="#a87a2a" /></g>; })}<circle r={14} fill="#d8aa4a" stroke="#a87a2a" strokeWidth={3} /><circle cx={-18} cy={-22} r={10} fill="#fff" opacity={.35} /></g>;
const Gloves2: React.FC = () => <g>{[-1, 1].map(k => <g key={k} transform={`translate(${k * 120},0) scale(${k},1) rotate(-12)`}>
  <path d="M-80,-40 Q-90,-150 20,-160 Q110,-160 110,-60 Q115,40 60,70 L-60,70 Q-110,40 -110,-10 Q-140,-20 -130,-60 Q-120,-90 -80,-70Z" fill="#c8242a" /><path d="M-60,70 L60,70 L60,130 L-60,130Z" fill="#f1ede4" />
  <path d="M-40,-130 Q30,-150 80,-90" stroke="#ff8a7a" strokeWidth={12} fill="none" opacity={.5} strokeLinecap="round" /><path d="M-100,-20 Q-60,-50 -40,-10" stroke="#8a1a1e" strokeWidth={5} fill="none" />{[0, 1, 2].map(i => <line key={i} x1={-40 + i * 40} y1={80} x2={-30 + i * 40} y2={122} stroke="#a8a090" strokeWidth={4} />)}</g>)}</g>;
// 10 000 ₸ образца 2024 — настоящее изображение оборота с сайта Нацбанка (public/kz/tenge10000-back.jpg, надпись «ҮЛГІ» убрана).
const Note: React.FC = () => <g><rect x={-160} y={-79} width={320} height={157} rx={4} fill="#000" opacity={.25} transform="translate(3,4)" /><image href={staticFile('kz/tenge10000-back.jpg')} x={-160} y={-79} width={320} height={157} preserveAspectRatio="none" /></g>;
const Cash: React.FC = () => <g>{Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${i * 3 - 8},${-i * 4}) rotate(${(hash(i) - .5) * 8})`}><Note /></g>)}
  <rect x={-34} y={-92} width={40} height={184} fill="#f2ead2" stroke="#c8b890" strokeWidth={1.5} /><text x={-14} y={0} textAnchor="middle" fontFamily="JBM" fontWeight={700} fontSize={11} fill="#6a5a3a" transform="rotate(-90 -14 0)">100 × 10 000 ₸</text></g>;
const PowerBank: React.FC<{ k: number }> = ({ k }) => <g><rect x={-70} y={-130} width={140} height={260} rx={22} fill="#1e2026" /><rect x={-70} y={-130} width={22} height={260} rx={10} fill="#fff" opacity={.08} />
  {[0, 1, 2, 3].map(i => <rect key={i} x={-34 + i * 20} y={90} width={14} height={14} rx={3} fill={k > .2 ? '#5aff7a' : '#2a2a2a'} />)}<text x={0} y={20} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={44} fill="#5aff7a" opacity={k}>100%</text></g>;
// ключи (правка автора «рисовка плохая»): кольцо, английский ключ с бородкой, плоский ключ от сейфовой двери, круглая таблетка
// домофона и оранжевый брелок «16» (улика); металл с бликом, тень
const KeyBlade: React.FC<{ kind: 'yale' | 'flat' }> = ({ kind }) => <g>
  <defs><linearGradient id={'kg' + kind} x1="0" x2="1"><stop offset="0" stopColor="#8a8e96" /><stop offset=".45" stopColor="#e8eaee" /><stop offset="1" stopColor="#9a9ea6" /></linearGradient></defs>
  <path d={kind === 'yale' ? 'M-30,-40 Q-34,-78 0,-80 Q34,-78 30,-40 Q28,-22 12,-18 L12,0 L-12,0 L-12,-18 Q-28,-22 -30,-40Z' : 'M-26,-30 L-26,-78 Q0,-92 26,-78 L26,-30 Q14,-20 12,-14 L12,0 L-12,0 L-12,-14 Q-14,-20 -26,-30Z'} fill={`url(#kg${kind})`} stroke="#6a6e76" strokeWidth={2} />
  <circle cy={-58} r={9} fill="#14161c" />
  {kind === 'yale' ? <path d="M-10,0 L-10,150 L4,158 L10,150 L10,138 L4,132 L10,124 L10,110 L4,104 L10,96 L10,82 L4,76 L10,68 L10,54 L4,48 L10,40 L10,0Z" fill={`url(#kg${kind})`} stroke="#6a6e76" strokeWidth={2} />
    : <><rect x={-11} y={0} width={22} height={150} rx={3} fill={`url(#kg${kind})`} stroke="#6a6e76" strokeWidth={2} />{[24, 52, 80, 108, 132].map(y => <circle key={y} cx={0} cy={y} r={4} fill="#7a7e86" />)}</>}
  <line x1={-2} y1={6} x2={-2} y2={140} stroke="#fff" strokeWidth={2} opacity={.5} /></g>;
const Keys: React.FC = () => <g>
  <ellipse cx={8} cy={70} rx={110} ry={130} fill="#000" opacity={.25} style={{ filter: 'blur(10px)' }} />
  <circle r={34} fill="none" stroke="#b8bcc4" strokeWidth={7} /><circle r={34} fill="none" stroke="#f4f6f8" strokeWidth={2} strokeDasharray="20 60" />
  <g transform="translate(-14,30) rotate(14)"><KeyBlade kind="yale" /></g><g transform="translate(18,30) rotate(-18)"><KeyBlade kind="flat" /></g>
  <g transform="translate(46,-14)"><circle r={26} fill="#2a5aa8" stroke="#163a78" strokeWidth={3} /><circle r={12} fill="#c8ccd4" /><circle cx={-8} cy={-8} r={6} fill="#fff" opacity={.35} /></g>
  {/* оранжевый брелок — как грузовик в финале (улика) */}<g transform="translate(-34,-80) rotate(-20)"><rect x={-40} y={-90} width={80} height={110} rx={18} fill="#f07a1a" stroke="#b8520a" strokeWidth={3} /><rect x={-32} y={-84} width={64} height={18} rx={9} fill="#fff" opacity={.3} /><circle cy={4} r={7} fill="#14161c" /><text x={0} y={-30} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={30} fill="#5a2a08">16</text></g></g>;
// билет: распечатанный посадочный купон электронного билета (как печатают в кассе/терминале), QR — настоящий (segno), без логотипа
const QR_D = 'M0 0.5h7m4 0h1m1 0h2m1 0h1m1 0h7m-25 1h1m5 0h1m1 0h1m3 0h1m1 0h1m3 0h1m5 0h1m-25 1h1m1 0h3m1 0h1m1 0h2m1 0h1m1 0h1m1 0h1m2 0h1m1 0h3m1 0h1m-25 1h1m1 0h3m1 0h1m1 0h1m4 0h2m1 0h1m1 0h1m1 0h3m1 0h1m-25 1h1m1 0h3m1 0h1m3 0h2m2 0h2m2 0h1m1 0h3m1 0h1m-25 1h1m5 0h1m2 0h4m1 0h1m3 0h1m5 0h1m-25 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-17 1h2m2 0h1m2 0h2m-17 1h1m5 0h1m1 0h1m1 0h3m3 0h3m2 0h3m-23 1h1m2 0h1m2 0h2m2 0h1m2 0h2m1 0h1m3 0h4m-24 1h1m4 0h3m1 0h1m1 0h1m1 0h1m2 0h1m3 0h2m-23 1h2m1 0h1m1 0h1m1 0h2m2 0h1m2 0h4m6 0h1m-25 1h1m2 0h1m1 0h2m1 0h1m3 0h1m2 0h1m1 0h1m1 0h1m1 0h2m-23 1h1m4 0h1m3 0h1m3 0h2m2 0h1m2 0h1m2 0h2m-25 1h1m5 0h1m4 0h5m2 0h1m2 0h1m2 0h1m-25 1h1m2 0h1m3 0h3m1 0h1m2 0h1m4 0h1m2 0h1m-23 1h1m1 0h2m1 0h2m4 0h1m1 0h9m-14 1h3m1 0h1m1 0h1m1 0h1m3 0h1m2 0h1m-24 1h7m2 0h1m1 0h1m4 0h1m1 0h1m1 0h1m2 0h1m-24 1h1m5 0h1m2 0h1m2 0h2m1 0h2m3 0h1m1 0h1m1 0h1m-25 1h1m1 0h3m1 0h1m2 0h2m1 0h1m2 0h6m1 0h1m1 0h1m-25 1h1m1 0h3m1 0h1m2 0h1m4 0h1m3 0h1m2 0h1m1 0h2m-25 1h1m1 0h3m1 0h1m4 0h2m1 0h2m2 0h1m2 0h2m1 0h1m-25 1h1m5 0h1m2 0h3m4 0h1m1 0h2m1 0h1m-22 1h7m1 0h1m1 0h1m1 0h7m1 0h1m1 0h3';
const Ticket: React.FC = () => <g><rect x={-210} y={-120} width={420} height={240} rx={4} fill="#000" opacity={.3} transform="translate(6,8)" />
  <rect x={-210} y={-120} width={420} height={240} rx={4} fill="#fbfbf7" /><path d="M-210,40 L210,40" stroke="#c8c8c0" strokeWidth={1.5} strokeDasharray="6 5" />
  <rect x={-210} y={-120} width={420} height={36} fill="#0b5aa8" /><text x={-196} y={-96} fontFamily="Int" fontWeight={800} fontSize={15} fill="#fff">ОТЫРҒЫЗУ ТАЛОНЫ · ПОСАДОЧНЫЙ КУПОН</text>
  <text x={-196} y={-60} fontFamily="Int" fontWeight={600} fontSize={12} fill="#5a6472">ПОЕЗД / ПОЙЫЗ 002Т · ВАГОН 07 · МЕСТО 12</text>
  <text x={-196} y={-30} fontFamily="Int" fontWeight={900} fontSize={24} fill="#14202c">АЛМАТЫ-2 → АСТАНА</text>
  <text x={-196} y={-10} fontFamily="Int" fontWeight={600} fontSize={12} fill="#5a6472">Нұрлы Жол</text>
  <text x={-196} y={22} fontFamily="JBM" fontWeight={800} fontSize={24} fill="#c8302a">17.12.2026 · 21:40</text>
  <text x={-196} y={66} fontFamily="Int" fontWeight={600} fontSize={12} fill="#5a6472">ПАССАЖИР</text><text x={-196} y={86} fontFamily="Int" fontWeight={800} fontSize={16} fill="#14202c">НҰРСҰЛТАН █████ · 1 ВЗР.</text>
  <text x={-196} y={108} fontFamily="Int" fontWeight={600} fontSize={11} fill="#5a6472">ОБРАТНЫЙ: НЕТ</text>
  <g transform="translate(96,-74) scale(4.4)"><rect x={-1} y={-1} width={27} height={27} fill="#fff" /><path d={QR_D} stroke="#111" strokeWidth={1} fill="none" /></g></g>;

// одежда повседневная (правка автора 2026-12-17: «не боксёрскую, а повседневную»), вид сверху, сложена.
// Рисуется сразу в масштабе нолинга: 1 см = KN_K px (размеры в комментариях — реальные).
const Hoodie: React.FC = () => <g>{/* серое худи, сложено 33×25 см */}
  <rect x={-165} y={-125} width={330} height={250} rx={22} fill="#8b8e95" /><rect x={-165} y={-125} width={330} height={250} rx={22} fill="url(#knKnit)" opacity={.5} />
  <path d="M-165,-30 Q0,-14 165,-30" stroke="#74777e" strokeWidth={4} fill="none" /><path d="M-165,60 Q0,74 165,60" stroke="#74777e" strokeWidth={3} fill="none" opacity={.7} />
  <path d="M-80,-125 Q-86,-40 0,-36 Q86,-40 80,-125" fill="#7c7f86" /><path d="M-56,-125 Q-60,-62 0,-58 Q60,-62 56,-125" fill="#5c5f66" />{/* капюшон */}
  {[-22, 22].map(x => <g key={x}><path d={`M${x},-60 Q${x * 1.2},-10 ${x * .9},20`} stroke="#e8e8e6" strokeWidth={4} fill="none" /><rect x={x * .9 - 3} y={18} width={6} height={12} rx={2} fill="#c8c8c4" /></g>)}
  <path d="M-110,40 L110,40 L96,110 L-96,110Z" fill="#82858c" stroke="#6e7178" strokeWidth={3} />{/* карман-кенгуру */}
  <rect x={-165} y={108} width={330} height={17} rx={6} fill="#7a7d84" /></g>;
const Tee: React.FC = () => <g>{/* тёмно-синяя футболка, сложена 25×30 см */}
  <rect x={-125} y={-150} width={250} height={300} rx={10} fill="#2a3550" /><path d="M-125,-60 L125,-60 M-125,60 L125,60" stroke="#222b42" strokeWidth={4} />
  <path d="M-46,-150 Q0,-104 46,-150" stroke="#1c2438" strokeWidth={10} fill="#1f2840" /><path d="M-125,-150 L-125,-40 M125,-150 L125,-40" stroke="#344062" strokeWidth={6} /></g>;
const Jeans: React.FC = () => <g>{/* джинсы, сложены в четыре 25×38 см */}
  <rect x={-125} y={-190} width={250} height={380} rx={8} fill="#3d5f8e" /><rect x={-125} y={-190} width={250} height={380} rx={8} fill="url(#knDenim)" opacity={.55} />
  <rect x={-125} y={-190} width={250} height={34} fill="#355483" />{[-90, -10, 70].map(x => <rect key={x} x={x} y={-194} width={14} height={40} rx={2} fill="#3a5a8a" stroke="#c89a4a" strokeWidth={1.5} />)}
  <circle cx={100} cy={-173} r={8} fill="#b8a070" stroke="#7a6a4a" strokeWidth={2} />
  <path d="M-95,-120 L-15,-120 L-18,-20 L-55,4 L-92,-20Z" fill="none" stroke="#e0a64a" strokeWidth={2.5} strokeDasharray="6 4" />{/* задний карман */}
  <path d="M-125,40 L125,40" stroke="#2e4a74" strokeWidth={6} /><path d="M0,-156 L0,190" stroke="#e0a64a" strokeWidth={2} strokeDasharray="6 5" opacity={.7} /></g>;
const Towel: React.FC = () => <g>{/* полотенце, свёрнуто валиком 25 см × Ø10 см */}
  <rect x={-125} y={-50} width={250} height={100} rx={18} fill="#d8c8a4" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-110 + i * 27},-48 Q${-104 + i * 27},0 ${-110 + i * 27},48`} stroke="#c4b48e" strokeWidth={3} fill="none" />)}
  <rect x={-125} y={18} width={250} height={10} fill="#b88a5a" opacity={.6} /><ellipse cx={125} cy={0} rx={22} ry={50} fill="#cbb994" /><path d="M125,0 m-4,-30 a16,30 0 1,1 -2,58 a10,20 0 1,1 2,-40" stroke="#a8986e" strokeWidth={3} fill="none" /></g>;
const Sneaker: React.FC<{ m?: number }> = ({ m = 1 }) => <g transform={`scale(${m},1)`}>{/* кроссовок сверху: носок вверху, пятка внизу; 11 см ширина */}
  <path d="M-56,126 Q-70,40 -58,-44 Q-50,-134 0,-146 Q54,-136 58,-52 Q68,40 54,126 Q0,150 -56,126Z" fill="#e8e2d6" stroke="#b8b0a2" strokeWidth={3} />{/* подошва выступает по краю */}
  <path d="M-56,126 Q0,150 54,126" stroke="#9a9286" strokeWidth={5} fill="none" />{[-30, -10, 10, 30].map(x => <path key={x} d={`M${x - 4},${-150 + Math.abs(x) * .2} l8,0`} stroke="#b8b0a2" strokeWidth={2} />)}
  <path d="M-48,120 Q-60,40 -50,-40 Q-44,-120 0,-132 Q46,-124 50,-50 Q58,40 46,120 Q0,140 -48,120Z" fill="#f6f6f4" stroke="#c8c8c4" strokeWidth={3} />
  <path d="M-40,-96 Q0,-136 40,-96 Q30,-118 0,-124 Q-30,-118 -40,-96Z" fill="#e2e2de" />{/* носок */}
  <path d="M-36,-70 Q0,-90 36,-70 L32,30 Q0,40 -32,30Z" fill="#1c1e24" />{[-50, -28, -6, 16].map(y => <path key={y} d={`M-26,${y} L26,${y + 8} M26,${y} L-26,${y + 8}`} stroke="#f4f4f2" strokeWidth={4} />)}
  <path d="M-34,60 Q-36,34 0,30 Q36,34 34,60 Q32,100 0,106 Q-32,100 -34,60Z" fill="#3a3c42" /><path d="M-24,66 Q0,52 24,66 Q22,92 0,96 Q-22,92 -24,66Z" fill="#c8b89a" />{/* горловина и стелька */}
  <path d="M-46,100 Q0,138 46,100 L44,116 Q0,146 -46,116Z" fill="#d82a2a" />{/* задник пятки */}<rect x={-9} y={118} width={18} height={22} rx={4} fill="#1c1e24" />{/* петля на пятке */}
  <path d="M-48,40 Q-50,70 -44,96 M48,40 Q50,70 44,96" stroke="#d82a2a" strokeWidth={6} fill="none" /></g>;

// ── 4б. СУМКА — нолинг: вид сверху, вещи по одной ложатся на чёрную куртку, каждая со звуком (тайминг — KNOLL) ──
export const KNOLL: [number, string][] = [[.1, 'gl'], [.34, 'wr'], [.58, 'md'], [.82, 'hd'], [1.06, 'te'], [1.3, 'so'], [1.54, 'tw'], [1.78, 'sn'], [2.02, 'pp'], [2.26, 'id'], [2.5, 'cs'], [2.74, 'pb'], [2.98, 'ky'], [3.3, 'tk']];
// правило размера вещей (автор 2026-12-17): всё в одном масштабе, 1 см = KN_K px. KN_SZ: [ширина рисунка в px, реальная ширина в см];
// масштаб вещи = см × KN_K / px. Проверка реальных размеров — scripts/factcheck.mjs. Мелкий текст билета читается за счёт наезда камеры.
export const KN_K = 13; // автор: «вещи по пропорции увеличь, чтобы было видно» — 10 → 13
export const KN_SZ: Record<string, [number, number]> = {
  gl: [240, 22], wr: [104, 5.5], md: [112, 6.5], hd: [330, 33], te: [250, 25], so: [250, 25], tw: [250, 25], sn: [100, 11],
  pp: [250, 8.8], id: [340, 8.56], cs: [320, 14.4], pb: [140, 7], ky: [68, 2.8], tk: [420, 15] };
const ksc = (id: string) => KN_SZ[id][1] * KN_K / KN_SZ[id][0];
export const Knoll: React.FC<ShotP> = ({ t }) => {
  const it = (id: string, x: number, y: number, r: number, node: React.ReactNode) => { const a = KNOLL.find(k => k[1] === id)![0]; const k = ease(t, a, a + .18); if (t < a) return null;
    const drop = 1 + (1 - k) * .35; return <g key={id} transform={`translate(${x},${y}) rotate(${r + (1 - k) * 12}) scale(${drop * ksc(id)})`} opacity={Math.min(1, k * 3)}>{node}</g>; };
  const last = ease(t, 3.4, 4.0); const TK: [number, number] = [930, 1530];
  const Z = lerp(1 + .05 * ease(t, 0, 3.4), 2.6, last), cx = lerp(540, TK[0], last), cy = lerp(960, TK[1], last);
  return <AbsoluteFill style={{ background: '#0a0a0c' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><pattern id="knKnit" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#fff" opacity=".12" /></pattern>
      <pattern id="knDenim" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="8" height="3" fill="#1a2a48" opacity=".5" /></pattern></defs>
    <g transform={`translate(540,960) scale(${Z}) translate(${-cx},${-cy})`}>
      {/* чёрный пуховик, расстеленный на полу прихожей (вид сверху): стёганые полосы */}
      <rect x={-400} y={-400} width={1880} height={2720} fill="#2a241e" /><path d="M40,240 L1040,240 L1080,1960 L0,1960Z" fill="#14161c" />{Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${50 - i * 3},${330 + i * 100} Q540,${350 + i * 100} ${1030 + i * 3},${330 + i * 100}`} stroke="#22252e" strokeWidth={10} fill="none" />)}
      <rect x={530} y={240} width={20} height={1720} fill="#3a3c44" />{Array.from({ length: 48 }, (_, i) => <rect key={i} x={533} y={270 + i * 36} width={14} height={14} fill="#8a8c94" />)}
      {/* ряд 1 — худи, футболка; ряд 2 — джинсы, перчатки; ряд 3 — бинты, медаль, кроссовки, полотенце; ряд 4 — документы и мелочи */}
      {it('hd', 255, 475, -3, <Hoodie />)}{it('te', 765, 495, 4, <Tee />)}
      {it('so', 230, 925, -2, <Jeans />)}{it('gl', 720, 875, -6, <Gloves2 />)}
      {it('wr', 200, 1250, 0, <Wraps />)}{it('md', 340, 1270, 12, <Medal />)}{it('sn', 590, 1245, 4, <><g transform="translate(-62,0) rotate(-4)"><Sneaker /></g><g transform="translate(62,10) rotate(6)"><Sneaker m={-1} /></g></>)}{it('tw', 900, 1190, 86, <Towel />)}
      {it('pp', 150, 1535, -6, <Passport />)}{it('id', 290, 1520, 8, <IdCard />)}{it('cs', 460, 1530, 4, <Cash />)}{it('pb', 640, 1545, -8, <PowerBank k={ease(t, 2.78, 3.0)} />)}{it('ky', 775, 1530, 0, <Keys />)}
      {it('tk', TK[0], TK[1], -4 + last * 4, <Ticket />)}
      <ellipse cx={540} cy={1000} rx={700} ry={900} fill="url(#knSpot)" opacity={1 - last} /><defs><radialGradient id="knSpot"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".6" /></radialGradient></defs>
    </g></svg></AbsoluteFill>; };

// ── 2026-12-18 автор: «у Нурса не показана сумка, непонятно, что это сумка; надо больше заполненности — полна одежды и бытовых вещей» —
//    вид сверху на открытую спортивную сумку: корпус, ручки, ремень, молния; внутри битком одежда, полотенце, щётка с пастой, зарядка,
//    сверху перчатки; рукав худи и полотенце лезут через край; из бокового кармана торчит посадочный купон — к нему наезд в конце ──
export const BagFull: React.FC<ShotP> = ({ t, dur }) => { const end = ease(t, dur - 1.0, dur - .15); const z = lerp(1.12 + .08 * ease(t, 0, dur - 1), 2.1, end);
  const TK: [number, number] = [860, 1420]; const cx = lerp(540, TK[0] - 60, end), cy = lerp(1000, TK[1] - 20, end);
  return <AbsoluteFill style={{ background: '#050505' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><radialGradient id="bfL" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff1d0" stopOpacity=".28" /><stop offset="1" stopColor="#fff1d0" stopOpacity="0" /></radialGradient>
      <linearGradient id="bfBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2e3850" /><stop offset=".6" stopColor="#1c2232" /><stop offset="1" stopColor="#10141e" /></linearGradient>
      <filter id="bfSh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#000" floodOpacity=".6" /></filter><clipPath id="bfIn"><path d="M110,1000 Q540,300 970,1000 Q540,1700 110,1000Z" /></clipPath></defs>
    <g transform={`translate(540,1000) scale(${z}) translate(${-cx},${-cy})`}>
      {/* пол прихожей: ламинат */}<rect x={-300} y={-300} width={1700} height={2600} fill="#2e261e" />{Array.from({ length: 12 }, (_, i) => <line key={i} x1={-300} y1={i * 190} x2={1400} y2={i * 190 - 40} stroke="#221c16" strokeWidth={5} />)}
      {/* плечевой ремень уходит из кадра */}<path d="M80,820 Q-60,620 -120,300" stroke="#0e1118" strokeWidth={44} fill="none" /><rect x={50} y={780} width={70} height={56} rx={8} fill="#8a8e98" transform="rotate(-30 85 808)" />
      {/* тень и корпус сумки: раздутые бока */}<ellipse cx={560} cy={1040} rx={560} ry={560} fill="#000" opacity={.45} style={{ filter: 'blur(30px)' }} />
      <path d="M40,1000 Q20,560 540,510 Q1060,560 1040,1000 Q1060,1450 540,1500 Q20,1450 40,1000Z" fill="url(#bfBody)" />
      <path d="M90,760 Q300,640 520,690 M580,1360 Q800,1400 990,1260 M70,1100 Q120,1300 300,1400" stroke="#3a4560" strokeWidth={10} fill="none" opacity={.8} />
      {/* боковой карман с купоном */}<path d="M720,1300 Q900,1250 1000,1330 Q990,1470 850,1490 Q740,1480 720,1300Z" fill="#232a3c" stroke="#0e1118" strokeWidth={5} /><path d="M728,1320 Q880,1270 990,1345" stroke="#c8c8d0" strokeWidth={8} strokeDasharray="6 6" fill="none" />
      <g transform={`translate(${TK[0]},${TK[1] - 60}) rotate(-8) scale(.45)`}><Ticket /></g>
      <path d="M720,1360 Q880,1320 1000,1390 Q990,1470 850,1490 Q740,1480 720,1360Z" fill="#232a3c" />
      <rect x={300} y={1400} width={170} height={48} rx={10} fill="#d0442a" /><text x={385} y={1434} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={26} fill="#2a0e08">BOX</text>
      {/* ручки */}<path d="M310,620 Q540,330 770,620" stroke="#0d1017" strokeWidth={40} fill="none" strokeLinecap="round" /><path d="M310,620 Q540,350 770,620" stroke="#2a3248" strokeWidth={8} fill="none" opacity={.6} />
      {/* нутро, набитое до отказа — 2026-12-18 автор: вещи из прошлой версии (детальные паспорт, удостоверение, деньги…), в одном масштабе KN_K */}
      <g clipPath="url(#bfIn)"><rect x={100} y={400} width={900} height={1200} fill="#07080c" />
        {([['hd', 380, 800, -15, <Hoodie />], ['te', 730, 810, 12, <Tee />], ['so', 300, 1190, 78, <Jeans />], ['tw', 790, 1190, -72, <Towel />],
          ['sn', 600, 1430, 3, <><g transform="translate(-62,0) rotate(-4)"><Sneaker /></g><g transform="translate(62,10) rotate(6)"><Sneaker m={-1} /></g></>],
          ['wr', 240, 1000, 20, <Wraps />], ['gl', 640, 1150, -10, <Gloves2 />], ['md', 840, 1060, 14, <Medal />],
          ['pp', 370, 1080, -12, <Passport />], ['id', 735, 990, 9, <IdCard />], ['cs', 520, 1010, 5, <Cash />], ['pb', 380, 1330, -10, <PowerBank k={1} />], ['ky', 250, 1180, 18, <Keys />]] as [string, number, number, number, React.ReactNode][])
          .map(([id, x, y, r, node]) => <g key={id} transform={`translate(${x},${y}) rotate(${r}) scale(${ksc(id)})`} filter="url(#bfSh)">{node}</g>)}</g>
      {/* губы молнии, раскрытые */}{[-1, 1].map(d => <path key={d} d={`M110,1000 Q540,${1000 + d * 700} 970,1000`} stroke="#c8c8d0" strokeWidth={14} strokeDasharray="8 8" fill="none" />)}
      <g transform="translate(970,1000) rotate(-20)"><rect x={-12} y={-20} width={70} height={40} rx={10} fill="#b8bcc4" /><rect x={50} y={-10} width={40} height={20} rx={6} fill="#d0442a" /></g>
      <ellipse cx={540} cy={1000} rx={600} ry={560} fill="url(#bfL)" />
    </g></svg></AbsoluteFill>; };

// ── флешбэк «по словам Нурсултана»: VHS — строки, шум, дрожь цвета, бирка и REC-таймкод (разбор §3.2, §9.2) ──
export const Vhs: React.FC<{ t: number; T: number }> = ({ t, T }) => { const fr = Math.floor(T * 30); const jit = hash(fr) > .93 ? (hash(fr + 1) - .5) * 30 : 0; const k = Math.min(1, t / .2);
  return <AbsoluteFill style={{ pointerEvents: 'none' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><pattern id="vhsL" width="4" height="6" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".22" /></pattern></defs>
    <rect width={1080} height={1920} fill="url(#vhsL)" /><rect width={1080} height={1920} fill="#2a1a40" opacity={.12} style={{ mixBlendMode: 'screen' } as any} />
    {Array.from({ length: 3 }, (_, i) => { const y = (hash(fr * 3 + i) * 1920); return <rect key={i} x={0} y={y} width={1080} height={3 + hash(i + fr) * 8} fill="#fff" opacity={.12} transform={`translate(${jit},0)`} />; })}
    <rect x={0} y={(T * 220) % 2100 - 100} width={1080} height={60} fill="#fff" opacity={.05} />
    {/* 2026-12-18 автор: плашки «по словам Нурсултана» и «PLAY» убраны */}{void k}
  </svg></AbsoluteFill>; };

// ── детективный бит Алихана: время не сходится ──
export const Clue2Min: React.FC<{ t: number }> = ({ t }) => { const a = ease(t, .3, .6), b = ease(t, .8, 1.1), c = ease(t, 1.3, 1.55);
  const chip = (x: number, top: string, tm: string, k: number) => <g data-box="ui" data-name="clock" transform={`translate(${x},300)`} opacity={k}><rect x={-150} y={-60} width={300} height={130} rx={14} fill="#0a0e18" stroke="#5ac8ff" strokeWidth={3} opacity={.92} />
    <text x={0} y={-18} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={26} letterSpacing={3} fill="#5ac8ff">{top}</text><text x={0} y={46} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={58} fill="#f4f1ea">{tm}</text></g>;
  return <AbsoluteFill style={{ pointerEvents: 'none' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    {chip(250, 'ТОННЕЛЬ', '20:03', a)}{chip(830, 'У ДВЕРИ', '20:05', b)}
    <line x1={400} y1={305} x2={400 + 280 * c} y2={305} stroke="#ff5a4a" strokeWidth={6} strokeDasharray="14 10" />
    <g opacity={c} transform={`translate(540,420) rotate(-6) scale(${1 + (1 - c) * .6})`}><rect x={-150} y={-44} width={300} height={88} rx={10} fill="none" stroke="#ff5a4a" strokeWidth={7} /><text x={0} y={20} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={52} fill="#ff5a4a">2 МИН?</text></g>
  </svg></AbsoluteFill>; };

// ── штамп выбора зрителей S1 (число лайков не выдумываем — без цифры) ──
export const ChoiceStamp: React.FC<{ t: number }> = ({ t }) => { if (t < 0 || t > 2.2) return null; const k = clamp(t / .14); const sc = lerp(2.2, 1, k); const fade = 1 - ease(t, 1.8, 2.2);
  return <AbsoluteFill style={{ pointerEvents: 'none' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <g transform={`translate(540,1560) rotate(-6) scale(${sc * .8})`} opacity={k * fade}><rect x={-400} y={-92} width={800} height={184} rx={18} fill="rgba(229,56,59,.12)" stroke="#e5383b" strokeWidth={10} />
      <rect x={-384} y={-76} width={768} height={152} rx={12} fill="none" stroke="#e5383b" strokeWidth={3} />
      <text x={0} y={-14} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={42} letterSpacing={4} fill="#e5383b">ВЫ ВЫБРАЛИ:</text>
      <text x={0} y={62} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={78} letterSpacing={8} fill="#e5383b">ИДТИ</text></g>
    {t < .2 && <rect width={1080} height={1920} fill="#fff" opacity={(1 - t / .2) * .25} />}</svg></AbsoluteFill>; };

// ── вставки сборов (по 0,5 с): молния пуховика, щелчок фонаря, ключ в замке — без рук, крупно предмет ──
export const PackIns: React.FC<{ t: number }> = ({ t }) => { const i = Math.min(2, Math.floor(t / .55)); const k = (t - i * .55) / .55;
  return <AbsoluteFill style={{ background: '#0a0a0e' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><g transform={`translate(540,960) scale(${1 + k * .06}) translate(-540,-960)`}>
    {i === 0 && <g>{/* молния пуховика едет вверх */}<rect width={1080} height={1920} fill="#14161c" />{Array.from({ length: 9 }, (_, j) => <path key={j} d={`M0,${200 + j * 200} Q540,${240 + j * 200} 1080,${200 + j * 200}`} stroke="#22252e" strokeWidth={30} fill="none" />)}
      {Array.from({ length: 40 }, (_, j) => { const y = 1920 - j * 50; const closed = y > lerp(1500, 300, ease(k, 0, .9)); return <g key={j}><rect x={closed ? 526 : 500 - (1 - y / 1920) * 30} y={y} width={22} height={22} fill="#8a8c94" /><rect x={closed ? 532 : 558 + (1 - y / 1920) * 30} y={y + 25} width={22} height={22} fill="#8a8c94" /></g>; })}
      <g transform={`translate(540,${lerp(1500, 300, ease(k, 0, .9))})`}><rect x={-40} y={-40} width={80} height={110} rx={12} fill="#c8a040" /><rect x={-16} y={60} width={32} height={90} rx={10} fill="#c8a040" /><rect x={-40} y={-40} width={80} height={20} fill="#fff" opacity={.3} /></g></g>}
    {i === 1 && <g>{/* фонарь: щелчок — луч */}<rect width={1080} height={1920} fill="#08090c" />{k > .3 && <path d="M540,900 L-200,-100 L1280,-100Z" fill="#fff6d8" opacity={.22} />}
      <g transform="translate(540,1200) rotate(0)"><rect x={-70} y={-300} width={140} height={600} rx={30} fill="#2a2c32" /><rect x={-90} y={-360} width={180} height={90} rx={20} fill="#3a3c44" /><ellipse cx={0} cy={-360} rx={80} ry={22} fill={k > .3 ? '#fffbe8' : '#4a4c54'} />
        <rect x={-26} y={-60} width={52} height={70} rx={10} fill={k > .3 ? '#5aff7a' : '#c8302a'} transform={`translate(0,${k > .3 ? 6 : 0})`} /></g></g>}
    {i === 2 && <g>{/* ключ в замке поворачивается, брелок оранжевый */}<rect width={1080} height={1920} fill="#3a2a1e" /><rect x={240} y={500} width={600} height={900} rx={30} fill="#b8bcc4" /><rect x={240} y={500} width={600} height={60} rx={30} fill="#fff" opacity={.3} />
      <circle cx={540} cy={950} r={110} fill="#8a8e96" /><g transform={`rotate(${lerp(0, 90, ease(k, .2, .7))} 540 950)`}><rect x={520} y={700} width={40} height={250} rx={8} fill="#d8dce4" /><circle cx={540} cy={690} r={60} fill="#c8ccd4" />
        <g transform="translate(540,600) rotate(-15)"><rect x={-60} y={-150} width={120} height={160} rx={26} fill="#f07a1a" /><text x={0} y={-50} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={36} fill="#5a2a08">16</text></g></g></g>}
  </g></svg></AbsoluteFill>; };

// ── батарея у каждого (разбор §9.1): падает по ходу серии, у Беки умирает; у Нурсултана подозрительно 100% (пауэрбанк) ──
export const BATT: [string, string, number, number][] = [['ДИАС', '#ffd84a', 31, 9], ['БЕКА', '#ffa05a', 12, 0], ['АЛИХАН', '#5ac8ff', 54, 38], ['НУРС', '#ff6a5a', 100, 100]];
// 2026-12-17 (правка автора): заряд — только у героя, который сейчас в кадре крупно (говорит), в правом верхнем углу
export const BATT_WHO: Record<string, number> = { dias: 0, beka: 1, alik: 2, alish: 3 };
// 2026-12-18 автор: заряд — того же размера и в одном ряду с плашкой времени, просто справа
export const Battery: React.FC<{ p: number; T: number; who: string; o?: number }> = ({ p, T, who, o = 1 }) => <>
  {BATT.filter((_, i) => i === BATT_WHO[who]).map(([n, c, a, b]) => { const v = Math.round(lerp(a, b, clamp(p))); const dead = v <= 0; const low = v < 15 && !dead; const col = dead ? '#777' : c;
    return <div key={n} data-box="ui" data-name="battery" style={{ ...glass(col), position: 'absolute', right: 44, top: 120, borderRadius: 14, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'Unb', fontWeight: 700, fontSize: 28, letterSpacing: 2, color: col, opacity: o * (dead && Math.floor(T * 4) % 2 ? .5 : 1) }}><Corners col={col} sz={10} />
      <span>{n}</span>
      <svg width={44} height={22}><rect x={1.5} y={1.5} width={36} height={19} rx={4} fill="none" stroke={dead ? '#777' : '#f4f1ea'} strokeWidth={2.4} /><rect x={39} y={7} width={4} height={8} rx={1.5} fill={dead ? '#777' : '#f4f1ea'} />
        <rect x={4.5} y={4.5} width={30 * v / 100} height={13} rx={2} fill={low ? '#ff4a3a' : v > 90 ? '#5aff7a' : '#f4f1ea'} /></svg>
      <span style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 30, color: dead ? '#777' : low ? '#ff6a5a' : '#f4f1ea' }}>{dead ? '✕' : `${v}%`}</span></div>; })}</>;

// ── P2 (разбор §4.10): «Аружан?!… Нет. Не она.» — стоп-кадр и сканер лиц: фото из чата против девушки в такси, СОВПАДЕНИЕ 23% ──
export const FaceScan: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0 || t > 2.1) return null;
  const inn = ease(t, 0, .18), out = 1 - ease(t, 1.85, 2.1), sc = ease(t, .25, 1.2), pct = Math.round(lerp(0, 23, ease(t, .35, 1.25))), res = ease(t, 1.25, 1.4);
  const card = (x: number, who: Who, lab: string, col: string, seed: number) => <div style={{ position: 'absolute', left: x, top: 560, width: 400, height: 500, borderRadius: 18, overflow: 'hidden', background: '#11141c', border: `4px solid ${col}`, boxShadow: '0 20px 60px #000a' }}>
    <svg viewBox="0 0 400 500" width={400} height={500}><Person who={who} x={200} y={40} s={1.15} t={seed} expr="neutral" look={[0, 0]} L={{ dark: .25 }} seed={seed} />
      <rect y={lerp(0, 500, sc)} width={400} height={6} fill="#5be0ff" opacity={sc < 1 ? .9 : 0} />
      {[[120, 300], [280, 300], [200, 380], [150, 440], [250, 440]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r={6} fill="none" stroke="#5be0ff" strokeWidth={2} opacity={sc > i * .15 ? .9 : 0} />)}</svg>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '8px 0', background: '#000c', textAlign: 'center', fontFamily: 'JBM', fontWeight: 700, fontSize: 22, color: col }}>{lab}</div></div>;
  return (<AbsoluteFill style={{ opacity: inn * out }}>
    <AbsoluteFill style={{ background: 'rgba(4,8,16,.72)', backdropFilter: 'grayscale(1)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#5be0ff' }}>СКАНЕР ЛИЦ · ДИАС v1.0</div>
    {card(70, 'aru', 'АРУЖАН · ФОТО ИЗ ЧАТА', '#5be0ff', 2)}{card(610, 'c3', 'ДЕВУШКА В ТАКСИ', '#ffb347', 9)}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1100, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', padding: '12px 30px', borderRadius: 12, background: res > 0 ? '#e5383b' : '#1b2230', fontFamily: 'Unb', fontWeight: 900, fontSize: 58, color: '#fff' }}>СОВПАДЕНИЕ {pct}%</div>
      <div style={{ marginTop: 14, fontFamily: 'JBM', fontWeight: 700, fontSize: 28, color: '#f4f1ea', opacity: res }}>ОБЩЕЕ: ДВА ГЛАЗА, ОДИН НОС</div></div>
  </AbsoluteFill>);
};

// ── P2 (разбор §9, Караганда): плеер Тома — «There Is a Light That Never Goes Out» (ирония: свет, который не гаснет);
// на блэкауте трек обрывается: полоска встаёт, экран гаснет ──
export const NowPlaying: React.FC<{ t: number; off: number }> = ({ t, off }) => {
  const k = t - off; if (k > .9) return null;
  const fl = k > 0 && k < .25 && Math.sin(k * 90) > 0 ? .3 : 1, pos = 71 + Math.min(t, off); const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  return <div data-box="ui" data-name="nowplaying" style={{ position: 'absolute', left: 34, top: 228, width: 560, padding: '14px 18px', borderRadius: 16, background: 'rgba(10,12,18,.82)', border: '2px solid #ffffff22', display: 'flex', gap: 16, alignItems: 'center', opacity: ease(t, 0, .25) * (k > .25 ? 0 : fl) }}>
    <div style={{ width: 70, height: 70, borderRadius: 8, background: 'linear-gradient(135deg,#3a5f8a,#9ab8d0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Unb', fontWeight: 900, fontSize: 30, color: '#fff' }}>♪</div>
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: 'Int', fontWeight: 800, fontSize: 24, color: '#fff', whiteSpace: 'nowrap' }}>There Is a Light That Never Goes Out</div>
      <div style={{ fontFamily: 'Int', fontWeight: 600, fontSize: 20, color: '#c8d0dc', marginTop: 2 }}>The Smiths</div>
      <div style={{ marginTop: 8, height: 5, borderRadius: 3, background: '#ffffff33' }}><div style={{ width: `${pos / 244 * 100}%`, height: 5, borderRadius: 3, background: k > 0 ? '#e5383b' : '#fff' }} /></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JBM', fontSize: 16, color: '#aab3c0', marginTop: 4 }}><span>{mm(pos)}</span><span>4:04</span></div></div></div>;
};

// ── P2 (разбор §9, «между городами 1–2 с героев»): над Алматы без света впервые видно Млечный Путь. Камера опускается с неба
// на четвёрку, идущую по тёмной улице; у Беки гаснет телефон (батарея 0), Алихан смотрит вверх ──
export const Stars: React.FC<ShotP> = ({ t }) => {
  const tilt = ease(t, 0, 2.0), oy = lerp(0, -760, tilt * tilt * (3 - 2 * tilt)), bk = t < 1.25 ? 1 : (t < 1.4 && Math.sin(t * 120) > 0 ? .5 : 0);
  const hero: [any, number, number][] = [['alish', 330, 3], ['beka', 470, 2], ['dias', 610, 1], ['alik', 750, 0]];
  return (<AbsoluteFill style={{ background: '#02030a' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#02030a" /><stop offset=".6" stopColor="#0a1430" /><stop offset="1" stopColor="#142246" /></linearGradient>
      <radialGradient id="stTorch" cx="0" cy=".5" r="1"><stop offset="0" stopColor="#fff3d0" stopOpacity=".5" /><stop offset="1" stopColor="#fff3d0" stopOpacity="0" /></radialGradient></defs>
    <g transform={`translate(0,${oy})`}>
      <rect y={-200} width={1080} height={2300} fill="url(#stSky)" />
      {/* Млечный Путь: диагональная полоса из размытого света и плотных звёзд */}
      <g transform="rotate(-28 540 900)"><ellipse cx={540} cy={900} rx={900} ry={120} fill="#8fa6d8" opacity={.16} style={{ filter: 'blur(40px)' }} /><ellipse cx={540} cy={900} rx={700} ry={40} fill="#c8d4f0" opacity={.14} style={{ filter: 'blur(18px)' }} />
        {Array.from({ length: 260 }, (_, i) => <circle key={i} cx={-200 + hash(i + 3 * 1000) * 1480} cy={900 + (hash(i + 4 * 1000) - .5) * 260 * (hash(i + 5 * 1000) + .3)} r={.8 + hash(i + 6 * 1000) * 1.6} fill="#eef2ff" opacity={.4 + .5 * hash(i + 7 * 1000)} />)}</g>
      {Array.from({ length: 320 }, (_, i) => <circle key={'s' + i} cx={hash(i + 1 * 1000) * 1080} cy={-200 + hash(i + 2 * 1000) * 1900} r={.7 + hash(i + 8 * 1000) * 2.2} fill="#f4f6ff" opacity={(.35 + .55 * hash(i + 9 * 1000)) * (.75 + .25 * Math.sin(t * 3 + i))} />)}
      {/* горы и тёмный город — ни одного окна */}
      <path d="M0,1900 L120,1720 L260,1800 L420,1600 L560,1760 L700,1640 L860,1790 L1080,1660 L1080,2100 L0,2100Z" fill="#0b1226" />
      <path d="M420,1600 L470,1650 L440,1660Z M700,1640 L740,1680 L715,1690Z" fill="#3a4766" opacity={.6} />
      {Array.from({ length: 14 }, (_, i) => { const w = 60 + hash(i + 11 * 1000) * 70, h = 120 + hash(i + 12 * 1000) * 260; return <rect key={'b' + i} x={i * 80 - 20} y={2060 - h} width={w} height={h + 200} fill="#05070f" />; })}
      <rect y={2240} width={1080} height={500} fill="#04050b" />
    </g>
    {/* четвёрка идёт по улице: силуэты, фонарь Алихана, у Беки гаснет экран */}
    <g opacity={ease(t, .6, 1.1)}>
      {hero.map(([w, x, i]) => <Fig key={w} who={w} x={540 + (x - 540) * lerp(1, 1.2, t / 2.2)} y={lerp(1660, 1790, t / 2.2)} s={lerp(.28, .34, t / 2.2)} t={t} walk={1} seed={i} dark={.92} torch={w === 'alik' ? 1 : 0} look={w === 'alik' ? [.1, -.6] : [.2, 0]} phone={w === 'beka' && bk > 0 ? 1 : 0} />)}
      {bk > 0 && <circle cx={540 + (470 - 540) * lerp(1, 1.2, t / 2.2) + 22} cy={lerp(1660, 1790, t / 2.2) - 230} r={26} fill="#9ec6ff" opacity={.35 * bk} style={{ filter: 'blur(10px)' }} />}
    </g>
  </svg></AbsoluteFill>);
};
