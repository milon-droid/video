// KD «Дубль»: весь экран — киношная хлопушка. Каждый факт = сцена, хлопок меняет её. Фильм «Escape to Victory» (1981).
import React from 'react';
import {OffthreadVideo, Sequence, staticFile} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import {clamp, Stage, UI, useT} from './k';
import {io, out} from './K9';
const BG = '#0f5e63', DK = '#0a4347', Y = '#ffcf33', W = '#fdf6e6', OR = '#ff7a3d', FX = 'FiraX', OS = 'Oswald'; export const KDD = 44.5;
/** хлопки: [с, сцена, дубль] */
const SC: [number, string, string][] = [[0, '1', '1'], [4.6, '2', '1'], [7, '3', '1'], [12, '4', '7'], [19.2, '5', '13'], [27, '6', '1'], [38.4, '?', '?']];
const V: [number, number, string, number, number, string][] = [
  [0, 1.2, 'vc_st', 0.6, 1, '50% 14%'], [1.2, 2.6, 'vc_pele', 0.7, 1, '50% 20%'], [2.6, 4.6, 'vc_run', 1.2, 1, '50% 50%'], [4.6, 5.9, 'vc_camp', 0, 1, '50% 60%'], [5.9, 7, 'vc_wide', 0, 1, '50% 50%'],
  [7, 8.4, 'vc_ext', 0.8, 1, '55% 40%'], [8.4, 9.6, 'vc_kick', 0.2, 1, '50% 50%'], [9.6, 10.8, 'vc_grp', 0, 1, '60% 30%'], [10.8, 12, 'vc_l2', 0, 0.9, '50% 14%'],
  [12, 14.4, 'vc_gk', 0, 0.9, '50% 14%'], [14.4, 16.8, 'vc_st', 1.6, 0.9, '50% 14%'], [16.8, 18, 'vc_gk2', 0.4, 0.8, '50% 14%'], [18, 19.2, 'vc_kick', 1, 0.9, '50% 50%'],
  [19.2, 20.6, 'vc_st2', 0, 0.9, '50% 14%'], [20.6, 22, 'vc_mc', 0.4, 1, '50% 14%'], [22, 24.2, 'vc_stal', 0, 0.8, '50% 14%'], [24.2, 25.6, 'vc_ball', 0, 1, '50% 70%'], [25.6, 27, 'vc_goal', 0.2, 0.9, '50% 60%'],
  [27, 28.9, 'vc_pele', 0.5, 0.9, '50% 14%'], [28.9, 31.8, 'vc_bic', 0.2, 1.15, '50% 50%'], [31.8, 33, 'vc_bic2', 2.35, 1, '50% 50%'], [33, 35.8, 'vc_hug', 0.3, 0.9, '50% 40%'], [35.8, 38.4, 'vc_cry', 0.6, 0.8, '50% 40%'],
  [38.4, 40.2, 'vc_run', 2.2, 0.6, '50% 50%'], [40.2, 42.2, 'vc_l3', 0.2, 0.6, '50% 14%'], [42.2, 46, 'vc_wide', 0, 0.35, '50% 50%']];
const TX: [number, number, string[]][] = [
  [-0.3, 2.6, ['Қақпада — Сталлоне.', 'Шабуылда — Пеле']], [2.6, 4.6, ['Бұл арман емес:', '1981 жылғы фильм']], [4.7, 7, ['Тұтқындар неміс', 'құрамасымен ойнайды']],
  [7.1, 9.6, ['Актерлердің көбі —', 'нағыз футболшы']], [9.6, 12, ['Бобби Мур. Ардилес.', '«Ипсвич» ойыншылары']],
  [12.1, 14.4, ['Ал Сталлоне футболды', 'білмейтін']], [14.4, 16.8, ['Оны Гордон Бэнкс', 'жаттықтырды']], [16.8, 19.2, ['Сталлоне: «Пеле', 'саусағымды сындырды»']],
  [19.3, 22, ['Сталлоненің шарты:', '«Жеңіс голын мен соғам!»']], [22, 24.2, ['Қақпашы', 'бола тұра!']], [24.2, 27, ['Зорға көндірді.', 'Есесіне пенальти қайтарды']],
  [27.1, 29, ['Ал Пелеге айла', 'керек емес']], [29, 33, ['Мына голды', 'өзі соқты!']], [33, 35.8, ['Әріптесі Уорк:', '«Бір-ақ дубль жетті»']], [35.8, 38.4, ['Ол кезде Пеле', '39 жаста еді']],
  [38.5, 41.4, ['Футбол туралы', 'ең мықты фильм қайсы?']], [41.4, 99, ['Комментке', 'атын жаз!']]];
export const KD: React.FC = () => <Stage bg={BG}><In /></Stage>;
const Str: React.FC<{y: number; f: 1 | -1}> = ({y, f}) => <g transform={`translate(0 ${y})`}><rect x={-40} width={1200} height={104} fill={W} />{Array.from({length: 7}, (_, i) => <path key={i} d={f > 0 ? `M${i * 190 - 60} 0h95l-70 104h-95Z` : `M${i * 190 - 130} 0h95l70 104h-95Z`} fill={i % 2 ? OR : DK} />)}</g>;
const In: React.FC = () => { const t = useT(); const nx = SC.find(([a]) => a > t - 0.16), pr = [...SC].reverse().find(([a]) => a <= t)!; const op = nx && nx[0] > 0 ? clamp((t - nx[0] + 0.5) / 0.38) * (t < nx[0] ? 1 : clamp(1 - (t - nx[0]) / 0.1)) : 0; const hit = clamp(1 - (t - pr[0]) / 0.28) * (pr[0] > 0 && t >= pr[0] + 0.08 ? 1 : 0), sh = Math.sin(t * 95) * 11 * hit;
  const l = TX.find(([a, b]) => t >= a && t < b), F: React.FC<{x: number; k: string; v: string; w: number}> = ({x, k, v, w}) => <div style={{position: 'absolute', left: x, top: 330 - 520 * (io(t, 28.9, 0.35) - io(t, 32.8, 0.3)), width: w, height: 150, borderLeft: x > 60 ? `5px solid ${W}` : undefined, paddingLeft: x > 60 ? 26 : 0, boxSizing: 'border-box', color: W}}><div style={{fontFamily: OS, fontWeight: 500, fontSize: 40, lineHeight: '46px', opacity: 0.85}}>{k}</div><div style={{fontFamily: OS, fontWeight: 700, fontSize: 92, lineHeight: '100px', color: Y}}>{v}</div></div>;
  const fs = io(t, 28.9, 0.35) - io(t, 32.8, 0.3);
  return <UI><div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: BG}}><div style={{position: 'absolute', inset: 0, transform: `translateY(${sh}px)`}}>
    <svg width={1080} height={420} style={{position: 'absolute', overflow: 'visible', top: -520 * fs}}><Str y={196} f={-1} /><g transform={`rotate(${-15 * op} 20 190)`}><Str y={88} f={1} /></g><circle cx={42} cy={194} r={24} fill={Y} stroke={DK} strokeWidth={8} /></svg>
    <F x={60} k="КӨРІНІС" v={pr[1]} w={240} /><F x={310} k="ДУБЛЬ" v={pr[2]} w={250} /><F x={580} k="ФИЛЬМ" v="1981" w={440} />
    <div style={{position: 'absolute', left: 0, top: 510 - 510 * fs, width: 1080, height: 800 + 1120 * fs, overflow: 'hidden', background: DK, borderTop: `6px solid ${W}`, borderBottom: `6px solid ${W}`, boxSizing: 'border-box'}}>{V.map(([a, b, n, s, r, pos], i) => <Sequence key={i} from={Math.round(a * 30)} durationInFrames={Math.round((b - a) * 30)} layout="none"><OffthreadVideo muted src={staticFile(`z/${n}.mp4`)} startFrom={Math.round(s * 30)} playbackRate={r} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} /></Sequence>)}</div>
    {fs > 0 && <div style={{position: 'absolute', inset: 0, opacity: fs, background: 'linear-gradient(transparent 60%,rgba(6,50,54,.9) 80%)'}} />}
    {l && (() => { const [a, , L] = l, z0 = 142, z = Math.min(z0, Math.floor(z0 * 960 / Math.max(...L.map((s) => measureText({text: s, fontFamily: FX, fontWeight: '900', fontSize: z0}).width)))); return <div style={{position: 'absolute', left: 60, top: 1350}}>{L.map((s, i) => { const p = out(t, a + i * 0.14, 0.22); return <div key={i} style={{fontFamily: FX, fontWeight: 900, fontSize: z, lineHeight: `${z * 1.12}px`, whiteSpace: 'nowrap', color: i ? Y : W, opacity: p, transform: `translateX(${(p - 1) * 60}px)`}}>{s}</div>; })}</div>; })()}
  </div></div></UI>; };
