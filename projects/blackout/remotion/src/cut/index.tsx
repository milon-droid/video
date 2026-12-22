// Вырезки героев с прозрачным фоном для 3D-раскадровки (scripts/cut.mjs → storyboard/blender)
import React from 'react'; import { registerRoot, Still } from 'remotion'; import { Person, RigDefs } from '../s1/rig'; import { walkRig, walkArms } from '../s2/kit';
const Cut: React.FC<any> = ({ p }) => <svg viewBox="0 0 1200 1400" width="100%" height="100%"><style>{`ellipse[fill="url(#footSh)"]{display:none}`}</style><RigDefs />
  <defs><filter id="cutInk" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius={1.5} result="d" /><feFlood floodColor="#0b0910" result="i" /><feComposite in="i" in2="d" operator="in" result="o" /><feMerge><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
  <Person x={600} y={270} s={1} t={1.3} seed={2} rimId="cutInk" L={{ dark: 0 }} {...p} {...(p.walk ? { rig: walkRig(p.walk, 110, 1.9, 0, p.amp ?? 1.6), arms: p.arms ?? walkArms(p.walk, 110, 1.9, 0, p.phone ?? 0, p.amp ?? 1.6) } : {})} /></svg>;
registerRoot(() => <Still id="Cut" component={Cut} width={1200} height={1400} defaultProps={{ p: { who: 'beka' } }} />);
