// с.2 в 2D: наборы мест (одна рисовка на все планы места; крупные планы — та же сцена другой камерой Cam2).
import React from 'react';
import { Layer, Cam2, FDefs, Sky, Alatau, Block, Palace, Tree, Pave, Aryk, Curb, Road, laneY, Haze, Lamp, TLight, Stop, AddrSign, Car, Crowd, Wires, Plaque, W } from './street';

// ── ПРОСПЕКТ АБАЯ у Дворца Балуана Шолака: смотрим с северного тротуара на юг — через проспект дворец, за ним горы.
// Ярусы (y на ближнем слое): небо 0–760, горы ~700, дальний тротуар 1000, дорога 1030–1290, арык 1300, ближний тротуар 1330+.
export const ABAY = { far: 1000, road0: 1030, road1: 1290, aryk: 1296, near: 1334 };
export const AbayBack: React.FC<{ t: number; cam: Cam2 }> = ({ t, cam }) => <g>
  <FDefs />
  <Layer cam={cam} p={.08}><Sky t={t} /></Layer>
  <Layer cam={cam} p={.18}><Alatau y={700} s={1.05} /></Layer>
  <Layer cam={cam} p={.42}>
    <Block x={-520} base={1000} w={440} fl={9} col="#b8a890" seed={3} t={t} shops={[{ l1: 'ДӘРІХАНА', l2: 'аптека · 24', bg: '#1e6a4a' }, { l1: 'БАНК', l2: 'банкомат', bg: '#2a3a6a' }]} />
    <Palace x={-40} base={1000} s={1} t={t} />
    <Block x={900} base={1000} w={420} fl={5} col="#c8a890" seed={7} t={t} brick shops={[{ l1: 'КАФЕ «ЖЕРУЙЫК»', l2: 'бизнес-ланч', bg: '#6a2a2a' }]} />
    {[-430, -250, 120, 330, 560, 760, 960, 1150].map((x, i) => <Tree key={i} x={x} base={1004} s={.62} t={t} seed={i} poplar={i % 3 === 0} />)}
    {[-300, 380, 840, 1300].map((x, i) => <Lamp key={i} x={x} base={1004} s={.6} />)}
    <Haze y0={560} y1={1010} o={.55} />
  </Layer>
</g>;
// дорога и машины (слой .7): cars — список {x0, v, lane(0..5), col, kind, brake}
export type CarSpec = { x0: number; v: number; lane: number; col?: string; kind?: any; stop?: number; brakeAt?: number; lights?: number };
export const carX = (c: CarSpec, t: number) => { if (c.stop == null) return c.x0 + c.v * t; const ts = (c.stop - c.x0) / c.v; if (ts <= 0) return c.stop; const tb = c.brakeAt ?? ts * .7; if (t < tb) return c.x0 + c.v * t; const k = Math.min(1, (t - tb) / (ts - tb) / 1.6); const x1 = c.x0 + c.v * tb; return x1 + (c.stop - x1) * (1 - (1 - k) * (1 - k)); };
export const RoadLayer: React.FC<{ t: number; cam: Cam2; cars: CarSpec[]; zebra?: [number, number]; median?: boolean; y0?: number; y1?: number; tl?: number[] }> = ({ t, cam, cars, zebra, median = true, y0 = ABAY.road0, y1 = ABAY.road1, tl = [] }) => { const ly = (u: number) => y0 + laneY(u) * (y1 - y0);
  return <Layer cam={cam} p={.7}>
    <Curb y={y0 - 20} /><Road y0={y0} y1={y1} lanes={3} zebra={zebra} median={median} />
    {[...cars].sort((a, b) => a.lane - b.lane).map((c, i) => { const y = ly((c.lane + .85) / 6); const dir = c.lane < 3 ? -1 : 1; const x = carX(c, t); const braking = c.stop != null && t > (c.brakeAt ?? 0) && Math.abs(x - c.stop) > 2;
      return <Car key={i} x={x} y={y} s={.42 + c.lane * .05} dir={dir as any} col={c.col} kind={c.kind} t={t} brake={braking || (c.stop != null && Math.abs(x - c.stop) < 3) ? 1 : 0} lights={c.lights ?? 1} />; })}
    {tl.map((x, i) => <TLight key={i} x={x} base={y1 + 30} s={.9} hang={90} />)}
  </Layer>; };
// ближний тротуар: арык, плитка, стволы деревьев, табличка на столбе
export const NearWalk: React.FC<{ t: number; cam: Cam2; sign?: { kz: string; ru: string; no?: string; x: number }; stop?: { x: number; broke: number }; trees?: number[] }> = ({ t, cam, sign, stop, trees = [-60, 700] }) => <Layer cam={cam} p={1}>
  <Aryk y={ABAY.aryk} /><Pave y0={ABAY.near} y1={2400} />
  {/* по месту на земле: дальше — раньше (деревья 1330 → столб 1340 → остановка 1440); framecheck СЛОЙ 2026-12-15 */}
  {trees.map((x, i) => <Tree key={i} x={x} base={1330} s={1.25} t={t} seed={20 + i} />)}
  {sign && <g><rect x={sign.x + 40} y={980} width={12} height={360} fill="#3a3c44" /><AddrSign x={sign.x} y={900} s={1} kz={sign.kz} ru={sign.ru} no={sign.no} /></g>}
  {stop && <Stop x={stop.x} base={1440} s={1} broke={stop.broke} t={t} />}
</Layer>;

// ── ДВОР «Абая 101»: старый алматинский 4-этажный кирпичный дом фронтально, подъезд с козырьком, лавка, «жигули», карагачи ──
export const YardSet: React.FC<{ t: number; cam: Cam2; door?: number }> = ({ t, cam, door = 0 }) => <g>
  <FDefs />
  <Layer cam={cam} p={.08}><Sky t={t} /></Layer>
  <Layer cam={cam} p={.2}><Alatau y={640} s={1} /></Layer>
  <Layer cam={cam} p={.6}>
    <Block x={-420} base={1240} w={1920} fl={4} col="#b08a6a" seed={12} t={t} brick fh={150} s={1} lit={.1} />
    {/* подъезд: козырёк, железная дверь с домофоном, лампочка не горит, табличка с номерами квартир */}
    <rect x={430} y={1000} width={220} height={240} fill="#0a0c12" />
    <g transform={`translate(450,1010)`}><rect width={180} height={230} fill="#3a4250" stroke="#1a1e26" strokeWidth={6} /><rect x={20} y={20} width={140} height={90} fill="#2e3540" /><rect x={20} y={124} width={140} height={90} fill="#2e3540" />
      <rect x={146} y={110} width={18} height={30} rx={3} fill="#1a1a1a" /><rect x={-60} y={60} width={34} height={54} rx={4} fill="#9aa0a8" /><circle cx={-43} cy={74} r={6} fill="#2a2c34" />
      {door > 0 && <rect width={180 * door} height={230} fill="#05060a" />}</g>
    <rect x={410} y={975} width={260} height={24} fill="#5a5a64" /><rect x={410} y={999} width={260} height={8} fill="#000" opacity={.4} />
    <rect x={530} y={950} width={22} height={22} fill="#2a2c34" /><Plaque x={680} y={1020} w={150} h={46} l1="кв. 1–16" bg="#1b4f9c" />
    <AddrSign x={160} y={800} s={.8} kz="Абай даңғылы" ru="проспект Абая" no="101" />
    {[-260, 120, 980, 1260].map((x, i) => <Tree key={i} x={x} base={1300} s={1.15} t={t} seed={40 + i} poplar={i === 3} leaves={.25} />)}
    {/* лавка, урна, «жигули» у подъезда */}
    <rect x={180} y={1200} width={200} height={14} fill="#6a4a2a" /><rect x={190} y={1214} width={8} height={40} fill="#2a2c34" /><rect x={362} y={1214} width={8} height={40} fill="#2a2c34" />
    <Car x={880} y={1300} s={.62} dir={-1} col="#8a3a2a" t={t} lights={0} />
    <Haze y0={700} y1={1300} o={.3} />
  </Layer>
  <Layer cam={cam} p={1}><Pave y0={1260} y1={2400} /></Layer>
</g>;
export { Wires, Crowd, W };
