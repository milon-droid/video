import React from 'react';
import { Frame } from '../ui/Ui';
import { Mita } from './Mita';
import { Person } from '../chars/Person';
export const MitaTest: React.FC = () => <Frame bg="#f3d9e4">
  <Mita x={140} y={860} s={1.0} t={1} pose="pray" expr="happy" />
  <Mita x={400} y={860} s={1.0} t={1} pose="wave" expr="cute" />
  <Mita x={660} y={860} s={1.0} t={1} pose="beckon" expr="creepy" />
  <Person x={930} y={860} s={1.0} t={1} expr="smug" blush={1} />
  <g transform="translate(0,1060)"><rect width={1080} height={860} fill="#ffd2e0" /><clipPath id="cl"><rect width={1080} height={860} /></clipPath>
  <g clipPath="url(#cl)"><Mita x={290} y={1700} s={2.3} t={1} pose="wave" expr="cute" mouth={.5} /><Mita x={810} y={1700} s={2.3} t={1} pose="beckon" expr="creepy" mouth={.4} /></g></g>
</Frame>;
