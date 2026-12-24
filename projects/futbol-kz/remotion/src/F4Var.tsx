// Формат 4 «VAR тексереді» — спор: монитор VAR, три претендента, решение
import React from 'react';
import {Abs, Caps, F, Fit, Pic, Stage, at, ease, shake, usePop, useT} from './kit';

const Card: React.FC<{y: number; name: string; n: string; tag: string; t0: number; c: string; dim?: number}> = ({y, name, n, tag, t0, c, dim = 0}) => {
  const p = usePop(t0, 14);
  return <Abs x={60 - (1 - p) * 1200} y={y} w={960} h={300} style={{background: c, filter: `brightness(${1 - dim * 0.6})`, overflow: 'hidden', borderRadius: 10}}>
    <Abs x={40} y={26} style={{fontFamily: F.robotoc, fontWeight: 800, fontSize: 74, color: '#fff'}}>{name}</Abs>
    <Abs x={34} y={104} w={560}><Fit text={n} w={520} font={F.robotoc} weight={800} max={196} style={{color: '#fff'}} /></Abs>
    <Abs x={590} y={140} w={340} style={{fontFamily: F.robotoc, fontWeight: 700, fontSize: 38, lineHeight: 1.1, color: '#fff', textAlign: 'right'}}>{tag}</Abs>
  </Abs>;
};
export const F4: React.FC = () => {
  const t = useT(); const rom = at('f4', 4), me = at('f4', 8), v = at('f4', 11); const m = usePop(me, 14), k = usePop(v - 0.05, 12); const dim = ease(t, me, me + 0.4); const glitch = shake(t, v - 0.1, 26);
  return (
    <Stage bg="#15171F">
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${glitch}px)`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 96, background: '#6B1FE0', display: 'flex', alignItems: 'center', padding: '0 60px', justifyContent: 'space-between', fontFamily: F.robotoc, fontWeight: 800, fontSize: 52, color: '#fff'}}>
          <span>1000 гол: кім бірінші?</span><span style={{opacity: Math.sin(t * 9) > 0 ? 1 : 0.25, color: '#39FFB0'}}>● REC</span></div>
        <Card y={290} name="Пеле" n="1279" tag="Гиннес есебі, жолдастық ойындармен" t0={-0.35} c="#0B7A3B" dim={dim} />
        <Card y={620} name="Ромарио" n="1000+" tag="өз есебі, жолдастық ойындармен" t0={rom} c="#B3541E" dim={dim} />
        {m > 0.01 && <Abs x={60 + (1 - m) * 1200} y={950} w={960} h={460} style={{background: '#D7DCE6', overflow: 'hidden', borderRadius: 10}}>
          <Abs x={500} y={-6} s={1 + ease(t, me, me + 3, 0, 0.09)}><Pic src="c28.png" w={450} /></Abs>
          <Abs x={40} y={40} style={{fontFamily: F.robotoc, fontWeight: 800, fontSize: 84, color: '#15171F'}}>Роналду</Abs>
          <Abs x={36} y={142} w={480}><Fit text="992" w={440} font={F.robotoc} weight={800} max={260} style={{color: '#6B1FE0'}} /></Abs>
          <Abs x={40} y={378} style={{fontFamily: F.robotoc, fontWeight: 700, fontSize: 40, color: '#15171F'}}>ресми есеп</Abs>
        </Abs>}
        {t > me && t < v + 1.5 && <div style={{position: 'absolute', left: 60, width: 960, height: 8, background: '#39FFB0', top: 950 + ((t * 0.9) % 1) * 460, boxShadow: '0 0 40px 10px #39FFB088'}} />}
        {k > 0.01 && <Abs x={100} y={400} w={880} s={k} style={{background: '#0A0B10', border: '10px solid #39FFB0', borderRadius: 26, padding: '34px 40px', textAlign: 'center', boxShadow: '0 40px 90px #000c'}}>
          <Fit text="VAR" w={780} font={F.robotoc} weight={800} max={330} style={{color: '#fff'}} />
          <div style={{fontFamily: F.robotoc, fontWeight: 800, fontSize: 70, color: '#39FFB0'}}>тексеріп жатыр{'.'.repeat(1 + (Math.floor(t * 4) % 3))}</div></Abs>}
      </div>
      <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(transparent 0 5px, rgba(0,0,0,.12) 5px 7px)'}} />
      <Caps id="f4" font={F.robotoc} hot="#39FFB0" y={1475} size={82} />
    </Stage>
  );
};
