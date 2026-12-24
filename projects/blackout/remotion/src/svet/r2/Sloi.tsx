// 2,5D: рисованные слои едут с разной скоростью. u 0…1 — ход камеры, T — секунды ролика (небо и облака живут сами)
import React from 'react'; import { continueRender, delayRender, staticFile } from 'remotion';
export const ST = { ris: false }; // true — рисованный вариант
type L = [string, number, number?]; // имя, глубина (0 — далеко, 1 — у героя, > 1 — перед ним), дрейф px/с
export const MESTA: Record<string, L[]> = {
  step: [['step_0', .06, 3], ['step_1', .18], ['step_2', .55], ['step_3', .5], ['step_4', .8]], step2: [['step2_0', .06, 3], ['step2_1', .16], ['step2_2', .7], ['step2_3', .4], ['step2_4', .4]],
  lager: [['lager_0', .02], ['lager_1', .06, 9], ['lager_2', .08, -13], ['lager_3', .14], ['lager_4', .3], ['lager_5', .55], ['lager_6', .62]], aero: [['aero_0', .05, 4], ['aero_1', .02], ['aero_2', .16], ['aero_3', .45], ['aero_4', .6]],
  orbit: [['orbit_0', .04], ['orbit_1', .16], ['orbit_2', .34, 5]], orbit2: [['orbit_0', .04], ['orbit2_1', .16], ['orbit2_2', .34, 5]], mimo: [['mimo_0', .04, 5], ['mimo_1', .16], ['mimo_2', .7, 16]],
  kuhnya: [['kuhnya_0', .1], ['kuhnya_1', .14], ['kuhnya_2', .5]], krysha: [['krysha_0', .03], ['krysha_1', .1], ['krysha_2', .2], ['krysha_3', .3], ['krysha_4', .5], ['krysha_5', .5]], lift: [['lift_0', .1], ['lift_1', .16], ['lift_2', .22]] };
const FR: Record<string, L[]> = { step: [['step_f', 1.7]], step2: [['step2_f', 1.7]], lager: [['lager_f', 1.6]], aero: [['aero_f', 1.7]], kuhnya: [['kuhnya_f', .5]] };
export const Im: React.FC<{ n: string }> = ({ n }) => { const u = staticFile(`svet/r2/${n}.webp`); const [q] = React.useState(() => delayRender(u)); React.useEffect(() => { const i = new Image(); i.onload = () => i.decode().then(() => continueRender(q)); i.onerror = () => { console.log('НЕТ СЛОЯ', u); continueRender(q); }; i.src = u; }, []); return <image href={u} x={-160} y={-80} width={1400} height={2080} />; };
const HOD = 110; // ход камеры в px для глубины 1
const Set1: React.FC<any> = ({ L, u, T }) => <g>{L.map(([n, f, dr = 0]: L) => { const c = (u - .5) * 2, z = 1 + .05 * f * (u + .1); return <g key={n} transform={`translate(${540 - c * HOD * f * .5 + Math.sin(T * .23) * dr * 2.4},${960}) scale(${z}) translate(-540,-960)`}><Im n={n} /></g>; })}</g>;
/** место целиком (за героем) и передний план (перед героем) */
export const Mesto: React.FC<{ n: string; u?: number; T?: number }> = ({ n, u = .5, T = 0 }) => <Set1 L={MESTA[n]} u={u} T={T} />;
export const Pered: React.FC<{ n: string; u?: number; T?: number }> = ({ n, u = .5, T = 0 }) => ST.ris && FR[n] ? <Set1 L={FR[n]} u={u} T={T} /> : null;
