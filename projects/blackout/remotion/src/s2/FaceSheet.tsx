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
// кто на кого похож — группы для сравнения (2026-12-18)
const NM = Object.fromEntries(FACES);
const GROUPS: [string, string, string[]][] = [
  ['Пучок + очки', 'разница только\nв цвете волос', ['mama', 'teach', 'babu']],
  ['Как Аружан', 'каштановые волосы,\nзелёные глаза', ['aru', 'aruK', 'k3']],
  ['Тимур', 'взрослый и маленький\nне похожи', ['tom', 'timur']],
  ['Женщины:\nкоса или хвост', 'одно лицо', ['k1', 's3', 'g5', 'c3']],
  ['Женщины:\nпучок', 'одно лицо', ['g3', 'shopw', 'zhen', 'k5']],
  ['Женщины:\nдлинные с чёлкой', 'одно лицо', ['anchor', 'c1', 's1', 'kid']],
  ['Мужчины:\nкепка', 'одно лицо\nпод кепкой', ['drv', 'thief', 'wash', 'c2', 'cond']],
  ['Мужчины:\nусы', 'усы — единственная\nпримета', ['dad', 'shopk', 'g4']],
  ['Мужчины:\nочки и ёжик', 'гость 7 —\nкопия гостя 4', ['g4', 'g7', 'k2', 'oper']],
  ['Мужчины:\nбез примет', 'короткие\nтёмные волосы', ['asaba', 'waiter', 'clerk', 'groom']],
  ['Мальчики', 'одно лицо,\nразные причёски', ['k4', 'k6', 's2']],
];
export const FaceGroups: React.FC = () => { const T = 262, CW = 160, RH = 160;
  return <AbsoluteFill style={{ background: '#1a1e28' }}><svg width={1080} height={1920}>
    <text x={540} y={44} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={34} fill="#fff">Кто на кого похож</text>
    {GROUPS.map(([h, sub, ws], r) => { const y = 66 + r * RH; return <g key={r} transform={`translate(0,${y})`}>
      <rect x={8} y={4} width={1064} height={RH - 8} rx={14} fill={r % 2 ? '#232838' : '#2a3044'} />
      {h.split('\n').map((l, k) => <text key={k} x={22} y={44 + k * 28} fontFamily="Int" fontWeight={800} fontSize={24} fill="#fff">{l}</text>)}
      {sub.split('\n').map((l, k) => <text key={k} x={22} y={44 + h.split('\n').length * 28 + 8 + k * 23} fontFamily="Int" fontWeight={500} fontSize={19} fill="#c8cbd6">{l}</text>)}
      {ws.map((w, i) => { const kid = /K$|^k\d|^kid|^timur/.test(w); return <g key={w} transform={`translate(${T + i * CW},10)`}>
        <rect width={CW - 10} height={RH - 20} rx={12} fill="#e8e4dc" />
        <svg width={CW - 10} height={RH - 46} viewBox={`0 0 ${CW - 10} ${RH - 46}`}>
          <Fig who={w as any} x={(CW - 10) / 2} y={kid ? 600 : 592} s={.52} t={1.2} seed={7 + i} dark={0} expr="neutral" noTorch /></svg>
        <text x={(CW - 10) / 2} y={RH - 28} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={17} fill="#222">{NM[w] || w}</text></g>; })}
    </g>; })}
  </svg></AbsoluteFill>; };
