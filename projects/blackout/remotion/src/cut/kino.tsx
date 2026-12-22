// Рисунки «как в кино»: ENTRY=src/cut/kino.tsx node scripts/board.mjs <папка> K1A K1B …
import React from 'react'; import { registerRoot, Still } from 'remotion'; import '../fonts'; import { KINO1 as K1 } from '../s2/flat/kino'; import { KINO2A } from '../s2/flat/kino2'; const KINO1: Record<string, React.FC> = { ...K1, ...KINO2A };
const Board: React.FC<{ f: string; lit: number }> = ({ f }) => { const C = KINO1[f]; return <C />; };
registerRoot(() => <Still id="Board" component={Board} width={1080} height={1920} defaultProps={{ f: 'K1A', lit: 1 }} />);
