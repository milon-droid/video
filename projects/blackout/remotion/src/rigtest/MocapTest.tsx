// Проба №2: движения из записей CMU (посадка, подъём, ходьба) + ручные куски; Диас в профиль в стиле «Блэкаута».
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { RigDefs, Cel, lightOf, Person } from '../s1/rig';
import { ProfileDias, LEN } from './ProfileDias';
import data from './pose.json';
import dataBo from './pose-bo.json';

const LEN0 = { ...LEN };
const FR = data.frames as any[];
export const MOCAP_FRAMES = FR.length;
const lt = lightOf({});
const Furniture: React.FC<{ S: any }> = ({ S }) => { let n = 0; const k = () => 'f' + n++; const { FL, SEAT, CHAIR_X, TY, TABLE, SOFA, SOFA_X0, SOFA_X1, ARM } = S;
  const sw = SOFA_X1 - SOFA_X0;
  return (<g>
    <rect x={-1200} y={-400} width={3600} height={FL + 400} fill="#EFE8DF" /><rect x={-1200} y={FL - 16} width={3600} height={16} fill="#E2D7C9" />
    <rect x={-1200} y={FL} width={3600} height={900} fill="#CDB89D" /><rect x={-1200} y={FL} width={3600} height={6} fill="#B79F82" />
    {/* диван */}
    <ellipse cx={(SOFA_X0 + SOFA_X1) / 2} cy={FL + 4} rx={sw * .55} ry={12} fill="#000" opacity={.12} />
    <Cel id={k()} lt={lt} c="#7E8C6E" d={`M${SOFA_X0 + 30},${SOFA - 30} L${SOFA_X0 + 30},${SOFA - 205} Q${SOFA_X0 + 30},${SOFA - 228} ${SOFA_X0 + 54},${SOFA - 228} L${SOFA_X1 - 54},${SOFA - 228} Q${SOFA_X1 - 30},${SOFA - 228} ${SOFA_X1 - 30},${SOFA - 205} L${SOFA_X1 - 30},${SOFA - 30} Z`} off={12} />
    {[0, 1].map(i => <Cel key={i} id={k()} lt={lt} c="#8E9C7D" d={`M${SOFA_X0 + 52 + i * (sw - 104) / 2},${SOFA - 8} L${SOFA_X0 + 52 + i * (sw - 104) / 2},${SOFA - 190} Q${SOFA_X0 + 52 + i * (sw - 104) / 2},${SOFA - 206} ${SOFA_X0 + 70 + i * (sw - 104) / 2},${SOFA - 206} L${SOFA_X0 + 40 + (i + 1) * (sw - 104) / 2},${SOFA - 206} Q${SOFA_X0 + 56 + (i + 1) * (sw - 104) / 2},${SOFA - 206} ${SOFA_X0 + 56 + (i + 1) * (sw - 104) / 2},${SOFA - 190} L${SOFA_X0 + 56 + (i + 1) * (sw - 104) / 2},${SOFA - 8}Z`} off={10} />)}
    <Cel id={k()} lt={lt} c="#6F7D60" d={`M${SOFA_X0 + 14},${SOFA} L${SOFA_X1 - 14},${SOFA} L${SOFA_X1 - 14},${FL - 22} L${SOFA_X0 + 14},${FL - 22}Z`} off={8} />
    <Cel id={k()} lt={lt} c="#9AA889" d={`M${SOFA_X0 + 40},${SOFA + 14} Q${SOFA_X0 + 40},${SOFA - 2} ${SOFA_X0 + 60},${SOFA - 2} L${SOFA_X1 - 60},${SOFA - 2} Q${SOFA_X1 - 40},${SOFA - 2} ${SOFA_X1 - 40},${SOFA + 14}Z`} off={6} />
    {[SOFA_X0, SOFA_X1 - 64].map((x, i) => <Cel key={'a' + i} id={k()} lt={lt} c="#7E8C6E" d={`M${x},${FL - 22} L${x},${ARM + 22} Q${x},${ARM} ${x + 32},${ARM} Q${x + 64},${ARM} ${x + 64},${ARM + 22} L${x + 64},${FL - 22}Z`} off={8} />)}
    {[SOFA_X0 + 18, SOFA_X1 - 30].map((x, i) => <rect key={'l' + i} x={x} y={FL - 22} width={12} height={22} fill="#4a3a2c" />)}
    {/* стул (спинка слева) */}
    <ellipse cx={CHAIR_X} cy={FL + 4} rx={78} ry={8} fill="#000" opacity={.12} />
    <Cel id={k()} lt={lt} c="#A8743F" d={`M${CHAIR_X - 66},${FL} L${CHAIR_X - 66},${SEAT - 165} Q${CHAIR_X - 66},${SEAT - 176} ${CHAIR_X - 56},${SEAT - 176} L${CHAIR_X - 50},${SEAT - 176} L${CHAIR_X - 50},${FL}Z`} off={5} />
    <Cel id={k()} lt={lt} c="#B9844C" d={`M${CHAIR_X - 70},${SEAT - 172} L${CHAIR_X - 44},${SEAT - 172} L${CHAIR_X - 44},${SEAT - 104} L${CHAIR_X - 70},${SEAT - 104}Z`} off={5} />
    <Cel id={k()} lt={lt} c="#9A6834" d={`M${CHAIR_X + 50},${SEAT} L${CHAIR_X + 64},${SEAT} L${CHAIR_X + 64},${FL} L${CHAIR_X + 50},${FL}Z`} off={4} />
    <Cel id={k()} lt={lt} c="#C99456" d={`M${CHAIR_X - 72},${SEAT} L${CHAIR_X + 70},${SEAT} L${CHAIR_X + 70},${SEAT + 18} L${CHAIR_X - 72},${SEAT + 18}Z`} off={5} />
    {/* стол */}
    <ellipse cx={(TABLE[0] + TABLE[1]) / 2} cy={FL + 4} rx={130} ry={8} fill="#000" opacity={.12} />
    {[TABLE[0] + 10, TABLE[1] - 26].map((x, i) => <Cel key={'t' + i} id={k()} lt={lt} c="#8C939E" d={`M${x},${TY} L${x + 16},${TY} L${x + 16},${FL} L${x},${FL}Z`} off={4} />)}
    <Cel id={k()} lt={lt} c="#B9C0C9" d={`M${TABLE[0] + 4},${TY + 16} L${TABLE[1] - 4},${TY + 16} L${TABLE[1] - 4},${TY + 38} L${TABLE[0] + 4},${TY + 38}Z`} off={4} />
    <Cel id={k()} lt={lt} c="#DCE1E7" d={`M${TABLE[0] - 8},${TY} L${TABLE[1] + 8},${TY} L${TABLE[1] + 8},${TY + 18} L${TABLE[0] - 8},${TY + 18}Z`} off={4} />
    <Cel id={k()} lt={lt} c="#E2683F" d={`M${TABLE[1] - 50},${TY - 34} L${TABLE[1] - 22},${TY - 34} L${TABLE[1] - 22},${TY} L${TABLE[1] - 50},${TY}Z`} off={4} />
  </g>); };

const smoothX = (FR: any[], f: number) => { let s = 0, w = 0; for (let i = -24; i <= 24; i++) { const j = Math.min(FR.length - 1, Math.max(0, f + i)); const g = Math.exp(-(i * i) / 200); s += FR[j].x * g; w += g; } return s / w; };
// bo — Диас из сериала: пропорции Person (build.py RIG=bo), голова — настоящая голова Person (3/4 к камере)
const SideScene: React.FC<{ bo?: boolean }> = ({ bo }) => {
  const D = (bo ? dataBo : data) as any; const S = D.scene; const FR = D.frames as any[];
  Object.assign(LEN, bo ? S.L : LEN0);
  const f = Math.min(FR.length - 1, useCurrentFrame()); const P = FR[f]; const t = f / 30;
  const z = bo ? 1.2 : 1.75, cx = smoothX(FR, f) + (bo ? 40 : -10), cy = S.FL - (bo ? 360 : 300);
  const head = bo ? <g transform={`scale(${1 / 1.69})`}><Person who="dias" x={0} y={0} s={1} t={t} hx={.75} noBody expr={(P.smile || 0) > .4 ? 'smile' : 'neutral'} /></g> : undefined;
  const sx = (P.flip ?? P.face) as number;
  return (<AbsoluteFill style={{ background: '#EFE8DF' }}>
    <svg viewBox={`${cx - 540 / z} ${cy - 960 / z} ${1080 / z} ${1920 / z}`} width="100%" height="100%">
      <RigDefs />
      <Furniture S={S} />
      <g transform={`translate(${P.x},${P.y}) scale(${Math.abs(sx) < .15 ? .15 * Math.sign(sx || 1) : sx},1)`} filter="url(#rimLit)">
        <ProfileDias P={P} lt={lt} t={t} uid="pd" head={head} />
      </g>
    </svg>
  </AbsoluteFill>);
};

export const MocapTest: React.FC = () => <SideScene />;
export const SideBoTest: React.FC = () => <SideScene bo />;
export const SIDEBO_FRAMES = (dataBo as any).frames.length;
