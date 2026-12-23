// Рисунки «как в кино»: ENTRY=src/cut/kino.tsx node scripts/board.mjs <папка> K1A Z01 A01 …
import React from 'react'; import { registerRoot, Still } from 'remotion'; import '../fonts';
import { KINO1 } from '../s2/flat/kino'; import { KINO2A } from '../s2/flat/kino2'; import { KINO3 } from '../s2/flat/kino3'; import { KINO4 } from '../s2/flat/kino4'; import { KINO5 } from '../s2/flat/kino5'; import { KINO6 } from '../s2/flat/kino6'; import { KINO7 } from '../s2/flat/kino7'; import { KINO8 } from '../s2/flat/kino8';  import { KINO10 } from '../s2/flat/kino10'; import { KINO9 } from '../s2/flat/kino9';import { KINO11 } from '../s2/flat/kino11';
const ALL: Record<string, React.FC> = { ...KINO1, ...KINO2A, ...KINO3, ...KINO4, ...KINO5, ...KINO6, ...KINO7, ...KINO8, ...KINO9, ...KINO10, ...KINO11 };
const Board: React.FC<{ f: string; lit: number }> = ({ f }) => { const C = ALL[f]; return <C />; };
registerRoot(() => <Still id="Board" component={Board} width={1080} height={1920} defaultProps={{ f: 'K1A', lit: 1 }} />);
