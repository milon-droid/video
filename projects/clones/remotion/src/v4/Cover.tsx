// Обложка ролика CLONES (2026-12-09): крючок-вопрос + Спид с клонами + Гермиона «сделала это первой». Всё важное — в центре 3:4 (сетка профиля режет края).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import '../fonts';
import { AR, Back, Rays, Dots, B3, HeroX, Echo, HandT, Doodle, Vig, Grain } from './Rich';
Object.assign(AR, { herm_close: 437 / 423 });
const Y = '#ffd23f';
export const Cover: React.FC = () => <AbsoluteFill style={{ width: 1080, height: 1920, background: '#000', overflow: 'hidden' }}>
  <Back n="tower_flag" c="#c8141e" /><Rays t={.3} c="#ffd23f" /><Dots o={.22} />
  <B3 text={'SPEED HAS\nCLONES?!'} y={250} s={235} c={Y} d="#6a1a00" u={1} />
  <Echo n="tower_flag" h={1300} cx={.55} u={1} spread={200} />
  <HeroX n="tower_flag" h={1300} cx={.55} u={1} />
  <div style={{ position: 'absolute', left: 50, top: 1130, width: 400, height: 400, borderRadius: '50%', overflow: 'hidden', border: '14px solid #fff', boxShadow: '0 20px 50px rgba(0,0,0,.7)', transform: 'rotate(-6deg)' }}>
    <Img src={staticFile('img/herm_close.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%' }} /></div>
  <div style={{ position: 'absolute', left: 330, top: 1120, fontSize: 150, transform: 'rotate(18deg)' }}>⏳</div>
  <HandT text={'she did it\nFIRST 🤫'} x={430} y={1500} u={1} at={0} s={96} r={-7} c="#fff" />
  <Doodle d="M520,1490 C470,1460 440,1430 420,1400 M420,1400 l8,45 M420,1400 l42,14" u={1} at={0} c={Y} w={12} />
  <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center' }}><span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 52, color: '#fff', background: '#e8202a', padding: '10px 26px', borderRadius: 16 }}>13 countries · 40 days · 1 guy</span></div>
  <Vig a={.35} /><Grain t={.5} o={.08} />
</AbsoluteFill>;
