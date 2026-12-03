// тест-лист рук: все позы кисти × ракурсы (HandSheet) и типовые позы героев (ArmTest). Рендер: node scripts/sheet.mjs …
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { RigDefs, lightOf, Person, LOOKS } from './rig';
import { Hand, HAND_POSES, Item, HandPose, ItemKind } from './arm';
const ITEM: Partial<Record<HandPose, ItemKind>> = { phone_grip: 'phone', paper_grip: 'paper', remote_grip: 'remote', cup_grip: 'cup', bowl_support: 'bowl' };
const VIEWS = ['palm', 'back', 'side', '3q'] as const;
export const HandSheet: React.FC = () => { const lt = lightOf({}); const skin = LOOKS.beka.skin;
  return (<AbsoluteFill style={{ background: '#e9e2d6' }}><svg width={1400} height={3500}><RigDefs />
    {HAND_POSES.map((p, i) => <g key={p} transform={`translate(0,${i * 190 + 40})`}>
      <text x={20} y={100} fontFamily="Int" fontWeight={800} fontSize={30} fill="#222">{p}</text>
      {[...VIEWS, 'def'].map((v, j) => <g key={v} transform={`translate(${340 + j * 215},20)`}><g filter="url(#rimLit)">
        <g transform="translate(0,0)"><Hand pose={p} view={v === 'def' ? undefined : (v as any)} flip={1} k={1.6} lt={lt} skin={skin} detail item={ITEM[p] ? <Item kind={ITEM[p]!} k={1.5} lt={lt} /> : undefined} /></g>
        <g transform="translate(-60,0)" opacity={.0} /></g>{i === 0 && <text y={-14} fontFamily="Int" fontSize={20} fill="#555">{v}</text>}</g>)}
    </g>)}</svg></AbsoluteFill>); };
const C: [number, number][] = [[180, 200], [540, 200], [900, 200], [180, 840], [540, 840], [900, 840], [180, 1480], [540, 1480], [900, 1480]];
export const ArmTest: React.FC = () => { const t = useCurrentFrame() / 30;
  const P = (i: number, who: any, arms: any, lbl: string, extra: any = {}) => <g key={i}><Person who={who} x={C[i][0]} y={C[i][1]} s={.36} t={t} arms={arms} {...extra} />
    <text x={C[i][0]} y={C[i][1] + 440} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={24} fill="#222">{lbl}</text></g>;
  return (<AbsoluteFill style={{ background: '#e9e2d6' }}><svg width={1080} height={1920}><RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
    {P(0, 'dias', [{ hand: [-90, 560], pose: 'relaxed' }, { hand: [90, 560], pose: 'relaxed' }], 'нейтр.')}
    {P(1, 'beka', [{ hand: [-150, 470], pose: 'hip_rest', hint: [-1, -.2] }, { hand: [90, 560] }], 'на поясе')}
    {P(2, 'alik', [{ hand: [-90, 560] }, { hand: [200, 600], pose: 'point_down' }], 'указ. вниз')}
    {P(3, 'dias', [{ hand: [-40, 330], pose: 'phone_grip', item: 'phone', wrist: 40 }, { hand: [90, 560] }], 'телефон')}
    {P(4, 'beka', [{ hand: [-20, 300], pose: 'watch_check', view: 'back' }, { hand: [90, 560] }], 'часы')}
    {P(5, 'anchor', [{ hand: [-60, 380], pose: 'relaxed' }, { hand: [40, 280], pose: 'paper_grip', item: 'paper' }], 'бумага')}
    {P(6, 'alik', [{ hand: [-90, 560] }, { hand: [150, 330], pose: 'remote_grip', item: 'remote', hint: [1, .6] }], 'пульт')}
    {P(7, 'beka', [{ hand: [-40, 380], pose: 'bowl_support', item: 'bowl' }, { hand: [90, 560] }], 'доширак')}
    {P(8, 'dias', [{ hand: [60, 330], pose: 'relaxed', hint: [-.3, 1] }, { hand: [-60, 360], pose: 'relaxed', hint: [.3, 1] }], 'скрещ.')}
  </svg></AbsoluteFill>); };
