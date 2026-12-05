// Проба №3: Диас из сериала (Person из rig.tsx, без перерисовки) двигается по записям CMU — вид спереди/вполоборота.
// Позы и мебель — projects/rigtest/mocap/front.py → front.json.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { RigDefs, Cel, lightOf, Person, BodyRig } from '../s1/rig';
import { mix } from '../anim';
import dataM from './front.json';
import dataK from './front-keys.json';  // вариант «ключи, как в сериале, но с приёмами анимации» (build.py MODE=keys)

export const FRONT_FRAMES = dataM.frames.length, KEYS_FRAMES = dataK.frames.length;
let FR: any[] = dataM.frames;
const lt = lightOf({});
const COL: Record<string, string> = { wood: '#B9844C', table: '#DCE1E7', metal: '#8C939E', sofa: '#7E8C6E', cushion: '#98A687' };
const shade = (c: string, face: string) => face === 'top' ? mix(c, '#fff8ec', .18) : face === 'side' ? mix(c, '#2a1c2a', .28) : c;
let n = 0;
const Obj: React.FC<{ o: any }> = ({ o }) => <g>{[...o.faces].sort((a: any, b: any) => a.z - b.z).map((fc: any, i: number) =>
  <Cel key={i} id={'fu' + (n++)} lt={lt} c={shade(COL[o.kind], fc.face)} off={4} d={'M' + fc.pts.map((p: number[]) => p.join(',')).join(' L') + 'Z'} />)}</g>;
const always = (o: any) => /стул|диван/.test(o.name);

const smooth = (f: number, key: (P: any) => number, w = 24) => { let s = 0, g0 = 0; for (let i = -w; i <= w; i++) { const j = Math.min(FR.length - 1, Math.max(0, f + i)); const g = Math.exp(-(i * i) / (w * w / 3)); s += key(FR[j]) * g; g0 += g; } return s / g0; };
const armsOf = (P: any) => P.arms.map((A: any) => { const mx = (A.s[0] + A.w[0]) / 2, my = (A.s[1] + A.w[1]) / 2;
  return { hand: A.w, pose: A.pose === 'open_palm' ? 'open_palm' : 'relaxed', hint: [A.e[0] - mx, A.e[1] - my], behind: A.z < -25 }; });

const FrontScene: React.FC<{ data: any }> = ({ data }) => {
  n = 0; FR = data.frames; const FURN = data.furn as any[];
  const f = Math.min(FR.length - 1, useCurrentFrame()); const P = FR[f]; const t = f / 30;
  const z = .74, cx = smooth(f, Q => Q.hip[0]) + 40, cy = -470;
  const rig: BodyRig = { hip: P.hip, neck: P.neck, lat: P.lat, tilt: P.tilt, sit: P.sit, legs: P.legs };
  const back = FURN.filter(o => always(o) || o.z < P.z).sort((a, b) => a.z - b.z), front = FURN.filter(o => !always(o) && o.z >= P.z).sort((a, b) => a.z - b.z);
  const anyOver = P.over.legs.some(Boolean) || P.over.arms.some(Boolean);
  const person = (part?: 'over') => <Person who="dias" x={0} y={0} s={1} t={t} hx={P.hx} expr={P.smile > .4 ? 'smile' : 'neutral'} arms={armsOf(P)}
    rig={{ ...rig, part, over: P.over }} />;
  const gy = data.KZ * P.z * data.K; // пол под тазом (наклон камеры)
  return (<AbsoluteFill style={{ background: '#EFE8DF' }}>
    <svg viewBox={`${cx - 540 / z} ${cy - 960 / z} ${1080 / z} ${1920 / z}`} width="100%" height="100%">
      <RigDefs />
      <rect x={-4000} y={-3000} width={8000} height={3000 - 260} fill="#EFE8DF" />
      <rect x={-4000} y={-260} width={8000} height={3000} fill="#CDB89D" /><rect x={-4000} y={-262} width={8000} height={10} fill="#B79F82" />
      {FURN.map((o, i) => { const c = o.faces[0].pts; const xs = c.map((p: number[]) => p[0]); const yb = Math.max(...o.faces.flatMap((fc: any) => fc.pts.map((p: number[]) => p[1])));
        return /ножка|подушка|спинка: /.test(o.name) ? null : <ellipse key={'sh' + i} cx={(Math.min(...xs) + Math.max(...xs)) / 2} cy={yb} rx={(Math.max(...xs) - Math.min(...xs)) * .55} ry={14} fill="#000" opacity={.1} />; })}
      {back.map((o, i) => <Obj key={'b' + i} o={o} />)}
      <ellipse cx={P.hip[0]} cy={gy} rx={150} ry={22} fill="#000" opacity={.14} />
      {person()}
      {front.map((o, i) => <Obj key={'f' + i} o={o} />)}
      {anyOver && front.length > 0 && person('over')}
    </svg>
  </AbsoluteFill>);
};

export const FrontTest: React.FC = () => <FrontScene data={dataM} />;
export const KeysTest: React.FC = () => <FrontScene data={dataK} />;
