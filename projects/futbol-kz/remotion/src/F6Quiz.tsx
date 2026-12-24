// Формат 6 «3 секунд» — викторина: варианты под слова, таймер, ответ
import React from 'react';
import {Abs, Caps, Credit, F, Fit, Pic, Stage, at, ease, usePop, useT} from './kit';

const Opt: React.FC<{y: number; l: string; n: string; t0: number; win: number; right?: boolean}> = ({y, l, n, t0, win, right}) => {
  const p = usePop(t0), t = useT(); const w = ease(t, win, win + 0.2);
  return p < 0.01 ? null : <Abs x={440} y={y} w={580} h={190} s={p * (right ? 1 + w * 0.08 : 1 - w * 0.08)} o={right ? 1 : 1 - w * 0.6} style={{background: right && w > 0.5 ? '#12B76A' : '#fff', borderRadius: 40, boxShadow: '0 14px 0 #00000026', fontFamily: F.dyna, fontWeight: 900, color: right && w > 0.5 ? '#fff' : '#3B0CA3', display: 'flex', alignItems: 'center', padding: '0 44px', gap: 40}}>
    <span style={{fontSize: 70, opacity: 0.6}}>{l}</span><span style={{fontSize: 150, lineHeight: 1}}>{n}</span></Abs>;
};
export const QUIZ_WIN = at('f6', 17) + 3;
export const F6: React.FC = () => {
  const t = useT(); const s = at('f6', 17), win = QUIZ_WIN; const left = Math.max(0, 1 - (t - s) / (win - s)); const h = usePop(win), c = usePop(-0.3);
  return (
    <Stage bg="#FF4F9A">
      <div style={{position: 'absolute', left: -400, top: -100, width: 1900, height: 1900, transform: `rotate(${t * 7}deg)`, background: 'repeating-conic-gradient(#FF6CAB 0 12deg, #FF4F9A 12deg 24deg)', borderRadius: '50%'}} />
      <Abs x={60} y={180} w={960} s={0.85 + 0.15 * c} style={{background: '#3B0CA3', borderRadius: 44, padding: '34px 40px 40px', color: '#fff'}}>
        <Fit text="Бір жылда ең көп" w={880} font={F.dyna} weight={900} max={110} style={{textAlign: 'center', lineHeight: 1.1}} /><Fit text="қанша гол соқты?" w={880} font={F.dyna} weight={900} max={110} style={{textAlign: 'center', lineHeight: 1.1, color: '#FFE14A'}} /></Abs>
      <Opt y={560} l="A" n="63" t0={at('f6', 8)} win={win} /><Opt y={790} l="B" n="69" t0={at('f6', 10)} win={win} right /><Opt y={1020} l="C" n="75" t0={at('f6', 13)} win={win} />
      <Abs x={t > win ? 25 : -150} y={640 - Math.abs(Math.sin(t * 3.2)) * 14} r={-5 - h * 6} s={1.02 + h * 0.12} style={{filter: 'drop-shadow(12px 0 0 #fff) drop-shadow(-12px 0 0 #fff) drop-shadow(0 -12px 0 #fff) drop-shadow(0 18px 0 #0003)'}}><Pic src={t > win ? 'c7s.png' : 'c28.png'} w={t > win ? 470 : 580} /></Abs>
      <div style={{position: 'absolute', left: 60, width: 960, top: 1385, height: 44, borderRadius: 22, background: '#3B0CA3', overflow: 'hidden', opacity: t > s ? 1 : 0}}><div style={{width: `${left * 100}%`, height: '100%', background: left < 0.35 ? '#FFE14A' : '#fff'}} /></div>
      {h > 0.01 && <Abs x={90} y={1450} w={900} s={h} style={{background: '#fff', borderRadius: 40, padding: '22px 40px'}}><Fit text="69 гол — 2013 жыл" w={820} font={F.dyna} weight={900} max={110} style={{color: '#12B76A', textAlign: 'center'}} /></Abs>}
      <Caps id="f6" font={F.dyna} weight={900} hot="#FFE14A" size={76} box="#3B0CA3" y={1470} until={win - 0.1} />
      <Credit text={t > win ? 'Фото: 2025' : 'Фото: 2018'} x={64} y={126} />
    </Stage>
  );
};
