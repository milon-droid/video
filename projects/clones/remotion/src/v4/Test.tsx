import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import '../fonts';
import { Breakout, Bubble, Caption, Page, Pan, Panel, Sfx, Speedlines } from './Comic';
import BT from '../../public/comic/bo_tower.json';
import BH from '../../public/comic/bo_herm.json';
export const Test: React.FC = () => { const f = useCurrentFrame(); const sc = Math.floor(f / 30); const t = 2.4 + (f % 30) / 30;
  if (sc === 0) { // хук: «у Спида клоны?» — три панели-клона + Гермиона снизу
    const P: Pan[] = [
      { src: 'tower_flag.jpg', x: 40, y: 330, w: 330, h: 520, at: 0, from: 't', fx: .5, fy: .2, poly: [0, 0, 1, .03, .96, 1, 0, .97] },
      { src: 'flex.jpg', x: 375, y: 300, w: 330, h: 560, at: .15, from: 't', fx: .5, fy: .3, poly: [.04, .02, 1, 0, 1, .98, 0, 1] },
      { src: 'award.jpg', x: 710, y: 330, w: 330, h: 520, at: .3, from: 't', fx: .45, fy: .2, poly: [0, .03, 1, 0, 1, 1, .04, .97] },
      { src: 'herm_class.jpg', x: 40, y: 900, w: 1000, h: 560, at: .6, from: 'b', fx: .75, fy: .3, tilt: -1, bo: { src: 'bo_herm.png', fr: BH } }];
    return <AbsoluteFill><Page c1="#1d1638" c2="#0e0b1e" dot="rgba(255,210,63,.12)" />{P.map((p, i) => <Panel key={i} t={t} p={p} ar={p.src === 'herm_class.jpg' ? 2.066 : p.src === 'award.jpg' ? 1.394 : 1.779} />)}
      <Breakout t={t} p={P[3]} ar={2.066} />
      <Sfx t={t} at={.2} x={540} y={200} text="SPEED HAS CLONES?!" size={104} rot={-4} dur={9} />
      <Bubble t={t} at={.9} x={330} y={1560} text="I did it first." tail={[200, -120]} size={62} />
      <Caption t={t} at={.4} x={70} y={1680} text="Hogwarts, year three" /></AbsoluteFill>; }
  if (sc === 1) { const p: Pan = { src: 'tower_flag.jpg', x: 30, y: 640, w: 1020, h: 880, at: 0, from: 'pop', fx: .5, fy: .5, zoom: [1.1, 1.2], tilt: 1.5, bo: { src: 'bo_tower.png', fr: BT }, poly: [0, .04, 1, 0, 1, 1, 0, .96] };
    return <AbsoluteFill><Page c1="#ffcf3f" c2="#ff8a2a" dot="rgba(160,20,20,.25)" /><Speedlines t={t} cy={1000} c="#c81e1e" o={.5} />
      <Panel t={t} p={p} ar={1.779} /><Breakout t={t} p={p} ar={1.779} />
      <Caption t={t} at={0} x={60} y={330} text="Shanghai · 600 m up" size={46} />
      <Bubble t={t} at={.3} x={780} y={500} text="大家好!" font="ZH" size={96} tail={[-90, 140]} shout />
      <Sfx t={t} at={.5} x={300} y={1640} text="IN MANDARIN!" size={120} c="#fff" dur={9} /></AbsoluteFill>; }
  if (sc === 2) { const A: Pan = { src: 'skinny.jpg', x: 40, y: 260, w: 1000, h: 640, at: 0, from: 'l', fx: .5, fy: .2, tilt: -1.5 }; const B: Pan = { src: 'bumstead.jpg', x: 40, y: 950, w: 1000, h: 640, at: .3, from: 'r', fx: .5, fy: .25, tilt: 1.2 };
    return <AbsoluteFill><Page c1="#2a2f3a" c2="#11141b" dot="rgba(125,255,165,.1)" /><Panel t={t} p={A} ar={1.611} /><Panel t={t} p={B} ar={1.576} />
      <Caption t={t} at={0} x={60} y={220} text="2022: skinny speed" /><Caption t={t} at={.3} x={560} y={1550} text="Now: next to Mr. Olympia" rot={1.5} w={460} />
      <Sfx t={t} at={.4} x={540} y={930} text="POLYJUICE?!" c="#7dff6a" size={130} dur={9} /></AbsoluteFill>; }
  const p: Pan = { src: 'herm_ward.jpg', x: 40, y: 300, w: 1000, h: 1180, at: 0, fx: .55, fy: .5, zoom: [1, 1.1], poly: [0, 0, 1, .02, .98, 1, .02, .98] };
  return <AbsoluteFill><Page c1="#0f1a3a" c2="#060a1a" dot="rgba(120,180,255,.12)" /><Panel t={t} p={p} ar={1.779} />
    <Sfx t={t} at={.1} x={540} y={200} text="TICK... TOCK..." c="#ffe14d" size={110} rot={-3} dur={9} />
    <Caption t={t} at={.3} x={60} y={1520} text="A clone? Nope. A Time-Turner." size={50} w={900} /></AbsoluteFill>;
};
