// Нарезка Бобика для раскадровки сезона 2 (прозрачный фон, 6 ячеек 600×1000)
import React from 'react';
import { Person, POSES } from './chars/Person';
const CELLS: any[] = [
  { expr: 'smug', blush: 1, hold: 'pan', pose: POSES.stand },
  { expr: 'shock', sweat: 1, hold: 'pan', pose: POSES.armsUp },
  { expr: 'happy', blush: .6, hold: 'pan', pose: POSES.shrug },
  { expr: 'scared', sweat: 1, hold: 'pan', pose: POSES.cover },
  { expr: 'determined', hold: 'pan', pose: POSES.heroic, panGlow: 1 },
  { expr: 'deadpan', hold: 'pan', pose: POSES.point },
];
export const BoardBobik: React.FC = () => <svg width={4800} height={1200} viewBox="0 0 4800 1200">
  {CELLS.map((c, i) => <Person key={i} x={400 + i * 800} y={1160} s={1.15} t={1} {...c} />)}
</svg>;
