import React from 'react';
import { Frame } from '../ui/Ui';
import { Mita } from './Mita';
import { Person } from '../chars/Person';
export const MitaTest: React.FC = () => <Frame bg="#f3d9e4">
  <Mita x={170} y={880} s={1.0} t={1} pose="down" expr="cute" />
  <Mita x={420} y={880} s={1.0} t={1} pose="wave" expr="happy" />
  <Person x={720} y={880} s={1.0} t={1} expr="smug" blush={1} />
  <Mita x={950} y={880} s={1.0} t={1} pose="hip" expr="shy" />
  <g transform="translate(0,940)"><rect width={1080} height={980} fill="#ffd2e0" /><clipPath id="cl"><rect width={1080} height={980} /></clipPath>
  <g clipPath="url(#cl)"><Mita x={280} y={2500} s={3.3} t={1} pose="pray" expr="cute" mouth={.4} /><Mita x={820} y={2500} s={3.3} t={1} pose="beckon" expr="creepy" mouth={.4} /></g></g>
</Frame>;
