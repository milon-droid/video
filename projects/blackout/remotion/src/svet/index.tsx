import React from 'react'; import { registerRoot, Still } from 'remotion'; import '../fonts'; import { SVET } from './kadry';
const Board: React.FC<{ f: string; lit: number }> = ({ f }) => { const C = SVET[f]; return <C />; };
registerRoot(() => <Still id="Board" component={Board} width={1080} height={1920} defaultProps={{ f: 'E1', lit: 1 }} />);
