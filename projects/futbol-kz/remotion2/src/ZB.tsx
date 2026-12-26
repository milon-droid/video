// ZB «Бір сызық»: Замбия-1993/2012. Одна медная линия рисует всю историю на бумаге; живые кадры появляются только в 2012-м.
import React from 'react';
import {OffthreadVideo, Sequence, staticFile} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import {clamp, Stage, UI, useT} from './k';
import {io, mx, out} from './K9';
const PA = '#f3eee4', CU = '#b5622b', G = '#12402d', NU = 'Nunito'; export const ZBD = 60;
const Ln: React.FC<{d: string; a: number; dur: number; b?: number; w?: number; c?: string}> = ({d, a, dur, b = 99, w = 12, c = CU}) => { const t = useT(); if (t < a || t > b + 0.6) return null; return <path d={d} pathLength={1} strokeDasharray="1 1.01" strokeDashoffset={1 - io(t, a, dur)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={1 - clamp((t - b) / 0.6)} />; };
const wave = (y: number, amp: number, ph: number) => 'M-20 ' + y + Array.from({length: 56}, (_, i) => `L${-20 + i * 20} ${(y + Math.sin(i * 0.55 + ph) * amp).toFixed(1)}`).join('');
/** 30 огней: рядами в самолёте → над морем → звёзды */
const seat = (i: number) => [270 + (i % 10) * 60, 660 + Math.floor(i / 10) * 60], star = (i: number) => [110 + (i % 6) * 172 + Math.sin(i * 7.3) * 62, 230 + Math.floor(i / 6) * 160 + Math.cos(i * 4.1) * 58];
const V: [number, number, string, number, number, string][] = [
  [24.2, 26.8, 'zm_drf', 0, 0.9, '50% 30%'], [26.8, 29.2, 'zm_fans', 0.6, 0.7, '50% 50%'], [29.2, 31.8, 'zm_save', 0, 0.8, '50% 50%'],
  [31.8, 35, 'zm_song', 0.3, 0.9, '50% 50%'], [35, 37.4, 'zm_kolo', 0.7, 0.7, '50% 50%'], [37.4, 39.4, 'zm_sz', 0, 0.65, '50% 35%'],
  [39.4, 42.2, 'zm_szk', 0.3, 1, '50% 50%'], [42.2, 44.4, 'zm_szr', 0, 0.9, '50% 50%'], [44.4, 46.6, 'zm_19', 0.5, 0.9, '55% 40%'], [46.6, 49, 'zm_pile', 0.2, 0.9, '50% 50%'],
];
const TX: [number, number, string[]][] = [
  [-0.3, 2.6, ['30 адам.', 'Бір ұшақ']], [2.6, 5.6, ['1993. Замбия', 'құрамасы ұшты']],
  [6, 8.8, ['Ұшақ теңізге құлады.', 'Либревиль, Габон']], [8.8, 11.2, ['Ешкім аман', 'қалмады']],
  [11.6, 14.2, ['Капитан Калуша', 'ұшақта болмаған']], [14.2, 16.4, ['Ол Еуропадан', 'бөлек ұшпақ еді']],
  [16.8, 19, ['19 жыл өтті']], [19, 21.6, ['Африка кубогы.', 'Финал. Сол қала']], [21.6, 24.2, ['Ойын алдында', 'теңізге гүл апарды']],
  [24.4, 26.8, ['Қарсыласы —', 'Дрогба командасы']], [26.8, 29.2, ['120 минут. 0:0.', 'Пенальти']], [29.2, 31.8, ['Жетіге жеті…']], [31.8, 35, ['Замбия тізерлеп,', 'ән айтып тұрды']],
  [35, 37.4, ['Коло Туре, Жервиньо', 'мүлт кетті']], [37.4, 39.8, ['Соңғы соққы —', 'Сунзу']], [41.2, 44.4, ['Гол!']], [44.4, 49, ['Замбия — Африка', 'чемпионы. Алғаш рет']],
  [49.4, 52.2, ['Федерация басшысы', 'кім еді?']], [52.2, 54.8, ['Калуша. Ұшаққа', 'мінбеген капитан']], [54.8, 57, ['30 адам. 30 жұлдыз']], [57, 99, ['Бұл тарихты', 'білдің бе?']],
];
export const ZB: React.FC = () => <Stage bg={PA}><In /></Stage>;
const In: React.FC = () => { const t = useT(), film = t >= 24.2 && t < 49, night = io(t, 54.4, 1.4), ox = mx(0, -1, 0), yrs = io(t, 16.9, 2);
  const l = TX.find(([a, b]) => t >= a && t < b), dk = film || night > 0.5, bob = Math.sin(t * 0.9) * 8;
  return <UI><div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: PA}}>
    <div style={{position: 'absolute', inset: 0, background: '#0d2a35', opacity: night}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {t < 9 && <g transform={`translate(${ox + mx(0, 60, io(t, 5.6, 2.4))} ${bob + mx(0, 760, clamp((t - 6) / 1.9) ** 2)}) rotate(${mx(0, 16, io(t, 5.9, 1.6))} 540 720)`} opacity={1 - clamp((t - 7.5) / 0.4)}><Ln a={-0.6} dur={2.6} d="M960 720C960 640 900 600 800 600H330C260 600 215 560 170 470L110 470 150 660C130 740 190 850 330 850H800C900 850 960 800 960 720ZM610 850 480 1010H400L460 850M590 600 500 480H430L470 600" /></g>}
      <Ln a={5.6} dur={1.4} b={16.4} d={wave(1090, 16, t * 1.4)} /><Ln a={6} dur={1.4} b={16.4} w={6} d={wave(1140, 12, t * 1.1 + 2)} /><Ln a={6.3} dur={1.4} b={16.4} w={4} d={wave(1185, 9, t + 4)} />
      {t < 16.6 && Array.from({length: 30}, (_, i) => { const [x, y] = seat(i), off = clamp((t - 8.4 - i * 0.075) / 0.35), dy = mx(0, 300, io(t, 7.2, 1.2)), fl = t < 7.2 ? bob + mx(0, 330, clamp((t - 6) / 1.9) ** 2) : 330 * (1.2 / 1.9) ** 2 - dy + 60; return <circle key={i} cx={x} cy={y + fl} r={17 * out(t, 0.2 + i * 0.04, 0.3)} fill={CU} opacity={(1 - 0.88 * off) * (1 - clamp((t - 16) / 0.5))} />; })}
      {t > 11.4 && t < 17 && <g opacity={(1 - clamp((t - 16.2) / 0.5))}><circle cx={160} cy={330 + bob} r={26 * out(t, 11.5, 0.5)} fill={G} /><circle cx={160} cy={330 + bob} r={26 + ((t * 40) % 70)} fill="none" stroke={G} strokeWidth={4} opacity={1 - ((t * 40) % 70) / 70} /></g>}
      <Ln a={14.2} dur={1.6} b={16.2} w={6} c={G} d="M200 330C420 200 700 260 800 560" />
      {t > 16.6 && t < 21.8 && <g opacity={1 - clamp((t - 21.4) / 0.4)}><Ln a={16.7} dur={2.2} d="M100 760H980" w={10} />{Array.from({length: 20}, (_, i) => { const on = yrs >= i / 19 - 0.01; return <g key={i} opacity={on ? 1 : 0}><path d={`M${100 + i * 46.3} ${i % 19 === 0 ? 690 : 730}V${i % 19 === 0 ? 830 : 790}`} stroke={i === 19 ? G : CU} strokeWidth={8} strokeLinecap="round" /></g>; })}<text x={90} y={640} fontFamily={NU} fontWeight={900} fontSize={84} fill={CU}>1993</text>{yrs > 0.98 && <text x={990} y={640} textAnchor="end" fontFamily={NU} fontWeight={900} fontSize={84} fill={G}>2012</text>}<text x={540} y={1010} textAnchor="middle" fontFamily={NU} fontWeight={900} fontSize={230} fill={CU}>{1993 + Math.round(yrs * 19)}</text></g>}
      <Ln a={21.5} dur={1.6} b={24.2} d={wave(1060, 14, t * 1.4)} /><g transform={`translate(0 ${bob * 1.5}) rotate(${Math.sin(t) * 3} 540 900)`}><Ln a={21.7} dur={1.7} b={24.2} d="M540 1040C530 900 560 800 540 660C470 690 400 640 420 570C340 540 360 440 440 440C440 350 550 330 580 410C660 370 730 450 680 520C740 590 660 680 590 640C570 650 555 655 540 660M545 850C620 780 690 790 720 820C680 880 600 890 545 850" /><Ln a={22.6} dur={0.8} b={24.2} c={G} d="M500 530A48 48 0 1 0 596 530A48 48 0 1 0 500 530" /></g>
    </svg>
    {film && <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: `inset(0 ${100 - 100 * io(t, 24.2, 0.6)}% 0 0)`, background: '#000'}}>{V.map(([a, b, n, s, r, pos], i) => <Sequence key={i} from={Math.round(a * 30)} durationInFrames={Math.round((b - a) * 30)} layout="none"><OffthreadVideo muted src={staticFile(`z/${n}.mp4`)} startFrom={Math.round(s * 30)} playbackRate={r} style={{position: 'absolute', width: n === 'zm_sz' ? '112%' : '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} /></Sequence>)}<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(transparent 52%,rgba(6,30,22,.86) 74%)'}} /></div>}
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {film && <Ln a={24.4} dur={24} w={12} c="#f08a45" d="M60 1290H1020" />}
      {t > 49 && <g opacity={1 - clamp((t - 54.2) / 0.5)}><Ln a={49.1} dur={2.2} d="M370 420C360 640 420 800 540 800C660 800 720 640 710 420ZM370 480C240 470 250 660 410 680M710 480C840 470 830 660 670 680M540 800V930M430 1000C430 940 650 940 650 1000ZM400 1000H680V1060H400Z" />{t > 52.2 && <circle cx={540} cy={580} r={44 * out(t, 52.2, 0.5)} fill={G} />}</g>}
      {t > 54.4 && <><path d={wave(1130, 16, t * 1.2)} fill="none" stroke="#f08a45" strokeWidth={9} opacity={night} /><path d={wave(1180, 11, t + 2)} fill="none" stroke="#f08a45" strokeWidth={5} opacity={night} />{Array.from({length: 30}, (_, i) => { const [x, y] = star(i), q = out(t, 54.8 + i * 0.05, 0.4); return <circle key={i} cx={x} cy={mx(1130, y, q)} r={(9 + (i % 3) * 3) * (0.85 + 0.2 * Math.sin(t * 3 + i))} fill="#ffd9a0" opacity={q} />; })}</>}
    </svg>
    {l && (() => { const [a, , L] = l, z0 = 118, z = Math.min(z0, Math.floor(z0 * 950 / Math.max(...L.map((s) => measureText({text: s, fontFamily: NU, fontWeight: '900', fontSize: z0}).width)))), p = io(t, a, 0.45); return <div style={{position: 'absolute', left: 65, top: 1330, opacity: p}}>{L.map((s, i) => <div key={i} style={{fontFamily: NU, fontWeight: 900, fontSize: z, lineHeight: `${z * 1.18}px`, whiteSpace: 'nowrap', color: dk ? '#fff' : i ? CU : G}}>{s}</div>)}</div>; })()}
  </div></UI>; };
