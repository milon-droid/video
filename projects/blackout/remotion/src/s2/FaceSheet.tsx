// лист лиц всех персонажей (2026-12-18, «будем сравнивать кто на кого похож») — только для превью
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Fig } from './flat/street';

export const FACES: [string, string][] = [
  ['dias', 'Диас'], ['beka', 'Бека'], ['alik', 'Алихан'], ['alish', 'Нурсултан'], ['aru', 'Аружан'], ['sum', 'Жазира'], ['tom', 'Тимур'], ['mama', 'мама Беки'],
  ['anchor', 'ведущая'], ['teach', 'учитель'], ['timur', 'Тимур реб.'], ['diasK', 'Диас реб.'], ['aruK', 'Аружан реб.'], ['nurK', 'Нурс реб.'], ['k1', 'k1'], ['k2', 'k2'], ['k3', 'k3'], ['k4', 'k4'], ['k5', 'k5'], ['k6', 'k6'],
  ['s1', 's1'], ['s2', 's2'], ['s3', 's3'], ['s4', 's4'],
  ['sher', 'певец (Шерхан)'], ['tamada', 'тамада'], ['groom', 'жених'], ['bride', 'невеста'], ['asaba', 'асаба'], ['g1', 'гость 1'], ['g2', 'гость 2'], ['g3', 'гость 3'], ['g4', 'гость 4'], ['g5', 'гость 5'], ['g6', 'гость 6'], ['g7', 'гость 7'], ['waiter', 'официант'],
  ['shopw', 'продавщица'], ['shopk', 'продавец'], ['babu', 'бабушка'], ['apa', 'апа'], ['oper', 'оператор'], ['dad', 'отец'], ['drv', 'водитель'], ['c1', 'c1'], ['c2', 'c2'], ['c3', 'c3'], ['c4', 'c4'],
  ['thief', 'вор'], ['tour1', 'турист'], ['tour2', 'туристка'], ['cond', 'кондуктор'], ['zhen', 'женщина'], ['kid', 'ребёнок'], ['clerk', 'кассир'], ['wash', 'мойщик'], ['melon', 'бахча'],
];
const C = 6, W = 180, H = 190;
export const FaceSheet: React.FC<{ hy?: number; fs?: number }> = ({ hy = 0, fs = .6 }) => (<AbsoluteFill style={{ background: '#1a1e28' }}><svg width={1080} height={1920}>
  {FACES.map(([w, n], i) => { const x = (i % C) * W, y = Math.floor(i / C) * H; const kid = /K$|^k\d|^kid/.test(w);
    return <g key={w} transform={`translate(${x},${y})`}><rect x={6} y={6} width={W - 12} height={H - 12} rx={14} fill="#e8e4dc" />
      <svg x={6} y={6} width={W - 12} height={H - 42} viewBox={`0 0 ${W - 12} ${H - 42}`}>
        <Fig who={w as any} x={(W - 12) / 2} y={(kid ? 700 : 695) + hy} s={fs} t={1.2} seed={7 + i} dark={0} expr="neutral" noTorch /></svg>
      <text x={W / 2} y={H - 14} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={19} fill="#222">{n}</text></g>; })}
</svg></AbsoluteFill>);
export const SherTest: React.FC = () => (<AbsoluteFill style={{ background: '#d8d6d2' }}><svg width={1080} height={1920}>
  <Fig who="sher" x={300} y={3000} s={2.4} t={1.2} seed={3} dark={0} expr="smile" look={[0, 0]} noTorch />
  <Fig who="sher" x={820} y={1850} s={.95} t={1.2} seed={3} dark={0} expr="neutral" noTorch /></svg></AbsoluteFill>);
