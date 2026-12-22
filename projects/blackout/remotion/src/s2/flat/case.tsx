// «Блэкаут» с.2 — финал по разбору 2026-12-17:
// 1) WhiteHL — засветка фар КамАЗа без «чистого белого»: последний кадр остаётся, силуэты героев и кабины читаются;
// 2) Case02 — CTA отдельной рисовкой: «Дело № 02», ксерокопия из городского архива. Белый свет фар сужается в полосу
//    фотобумаги → проявляется отпечаток КамАЗа → красный маркер ведёт маршрут и обводит кабину → штамп → вопрос зрителю.
//    Без иконок лайка/коммента/подписки; подписка — одной строкой внизу.
import { Pov46 } from './p4v46';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { ShotP } from '../common2';
import { ease, lerp, clamp, hash } from '../kit';
import { FT } from '../../fd/ftext';
import { Freeze } from '../ShotsB2';

export const WhiteHL: React.FC<ShotP> = ({ t, T, dur }) => { const k = ease(t, 0, .25), out = ease(t, dur - .35, dur);
  return <AbsoluteFill style={{ background: '#000' }}>
    <AbsoluteFill style={{ filter: `brightness(${1 - k}) saturate(${1 - .7 * k})` /* правки v2 §10: герои — тёмные силуэты в контровом свете, без «призраков» */ }}><Freeze t={2.2} T={T} dur={2.5} /></AbsoluteFill>
    {/* две фары — центр засветки; края кадра остаются, силуэты не съедаются */}
    {[-1, 1].map(s => <div key={s} style={{ position: 'absolute', left: 540 + s * 200 - 260, top: 900 - 260, width: 520, height: 520, borderRadius: 260,
      background: 'radial-gradient(circle, #fffef6 0%, rgba(255,250,225,.85) 35%, rgba(255,240,200,0) 70%)', transform: `scale(${1 + k * 1.4})`, opacity: .25 + .25 * k }} />)}
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 47%, rgba(255,252,236,.55) 0%, rgba(255,248,225,.3) 35%, rgba(0,0,0,0) 65%)', opacity: .45 * k * (1 - .4 * out) + out * .9, mixBlendMode: 'screen' }} />
    {/* к концу свет сжимается в горизонтальную полосу — она станет фотобумагой карточки */}
    <AbsoluteFill style={{ background: '#05060a', clipPath: `polygon(0 0,100% 0,100% ${lerp(0, 27, out)}%,0 ${lerp(0, 27, out)}%)` }} />
    <AbsoluteFill style={{ background: '#05060a', clipPath: `polygon(0 ${lerp(100, 58, out)}%,100% ${lerp(100, 58, out)}%,100% 100%,0 100%)` }} />
  </AbsoluteFill>; };

const INK = '#1d1b18', PAPER = '#ece3cf', RED = '#c8211b';
// КамАЗ анфас — печатный силуэт (кабина, лобовое, решётка, фары, бампер, колёса)
const Kamaz: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-150} y={-20} width={300} height={30} fill={INK} />{[-120, 120].map(dx => <rect key={dx} x={dx - 34} y={10} width={68} height={70} rx={10} fill={INK} />)}
  <path d="M-160,-20 L-160,-250 Q-160,-280 -130,-284 L130,-284 Q160,-280 160,-250 L160,-20Z" fill={INK} />
  <path d="M-138,-262 L138,-262 L130,-160 L-130,-160Z" fill={PAPER} opacity={.85} />
  {/* силуэт водителя за стеклом — лица не видно */}<circle cx={-60} cy={-205} r={22} fill={INK} /><path d="M-100,-160 Q-60,-200 -20,-160Z" fill={INK} />
  {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-110} y={-140 + i * 16} width={220} height={7} fill={PAPER} opacity={.55} />)}
  {[-1, 1].map(d => <circle key={d} cx={d * 128} cy={-62} r={22} fill={PAPER} />)}
  <rect x={-40} y={-300} width={80} height={14} fill={INK} />
</g>;

// 2026-12-17 (разбор 2, §13): CTA — доска улик, механика как в S1 (лайк / коммент / подписка привязаны к сюжету).
// Полароид КамАЗа проявляется из вспышки → красные нити от водителя к трём подозреваемым А/Б/В → штамп «ДЕЛО № 02» целиком в кадре.
// Текст не мельче 44 px (≈ 29 px на 720), правые 12 % и нижние 20 % — под интерфейс Shorts.
const Sus: React.FC<{ x: number; y: number; k: number; L: string; a: string; b: string; r: number }> = ({ x, y, k, L, a, b, r }) => <g opacity={k} transform={`translate(${x},${y + (1 - k) * 30}) rotate(${r})`}>
  <rect x={0} y={0} width={290} height={330} fill="#f1ead8" /><rect x={18} y={18} width={254} height={210} fill="#2a2620" />
  {/* v46: версии импульса — самолёт без огней, ракета, Солнце */}<g fill="#f1ead8" stroke="none" transform="translate(145,122)" opacity={.9}>{L === 'А' ? <path d="M0,-78 Q12,-62 12,-34 L86,18 L86,34 L12,14 L9,48 L32,66 L32,78 L0,70 L-32,78 L-32,66 L-9,48 L-12,14 L-86,34 L-86,18 L-12,-34 Q-12,-62 0,-78Z" transform="rotate(32)" />
    : L === 'Б' ? <g><path d="M0,-88 Q28,-54 26,24 L-26,24 Q-28,-54 0,-88Z M-26,-4 L-52,44 L-26,34Z M26,-4 L52,44 L26,34Z" /><circle cy={-34} r={11} fill="#2a2620" /><path d="M-16,30 L0,82 L16,30Z" fill={RED} /></g>
    : <g><circle r={34} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M-6,-44 L0,${i % 2 ? -66 : -82} L6,-44Z`} transform={`rotate(${i * 30})`} />)}</g>}</g>
  <circle cx={250} cy={36} r={34} fill={RED} /><g fontFamily="Unb" fontWeight={900} fill="#fff" textAnchor="middle"><text x={250} y={52} fontSize={44}>{L}</text></g>
  <g fontFamily="HandC" fontWeight={600} fill={INK} textAnchor="middle"><FT mw={260} x={145} y={272} fontSize={44}>{a}</FT><FT mw={260} x={145} y={316} fontSize={34} fill="#5a4030">{b}</FT></g>
  <rect x={110} y={-14} width={70} height={30} fill="#e8e0c4" opacity={.8} transform="rotate(-5,145,0)" /></g>;
const Bell = () => <path d="M0,-20 Q-16,-20 -16,0 L-16,10 L-22,18 L22,18 L16,10 L16,0 Q16,-20 0,-20Z M-6,22 Q0,30 6,22Z" fill="#ffc65a" />;
const Heart = () => <path d="M0,18 C-30,-4 -20,-26 0,-12 C20,-26 30,-4 0,18Z" fill="#ff5a5a" />;
const Bubble = () => <path d="M-22,-16 L22,-16 Q28,-16 28,-10 L28,8 Q28,14 22,14 L-4,14 L-14,24 L-12,14 L-22,14 Q-28,14 -28,8 L-28,-10 Q-28,-16 -22,-16Z" fill="#9ad0ff" />;
/* 2026-12-19 правки v2 §3.4: CTA на весь экран — заголовок в верхних 12 %, фото крупнее по центру, полароиды по ~27 % ширины, строки CTA ниже
   (y 1440–1600), в конце петля — фары КамАЗа, как первый кадр хука ч.1 */
export const Case02: React.FC<ShotP> = ({ t, dur }) => {
  const dev = ease(t, .25, 1.0); const sus = [ease(t, 1.0, 1.3), ease(t, 1.25, 1.55), ease(t, 1.5, 1.8)]; const thr = [ease(t, 1.0, 1.4), ease(t, 1.25, 1.65), ease(t, 1.5, 1.9)];
  const st = t < 1.95 ? 0 : clamp((t - 1.95) / .12); const shk = t > 1.95 && t < 2.25 ? Math.sin(t * 90) * 10 * (1 - (t - 1.95) / .3) : 0;
  const head = ease(t, .5, 1.0), cta = [ease(t, 2.3, 2.55), ease(t, 2.6, 2.85), ease(t, 2.9, 3.15)];
  const fr = Math.floor(t * 12); const flash = 1 - ease(t, 0, .3);
  const drv: [number, number] = [520, 560]; const SX = [30, 340, 650]; const loop = ease(t, dur - .55, dur); // правый край ≤ 950 — справа кнопки Shorts
  return <AbsoluteFill style={{ background: '#16140f', transform: `scale(${1 + .06 * ease(t, 2.6, dur)})`, transformOrigin: '50% 60%' }} /* медленный наезд: доска не стоит 2,5 с */>
    <svg width={1080} height={1920}><g transform={`translate(${shk},${shk * .4})`}>
      <defs><filter id="cxg"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves={2} seed={fr % 7} /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncA type="table" tableValues="0 .22" /></feComponentTransfer></filter>
        <pattern id="cxd" width={7} height={7} patternUnits="userSpaceOnUse"><circle cx={3.5} cy={3.5} r={1.4} fill={INK} opacity={.35} /></pattern>
        <radialGradient id="cxv" cx=".5" cy=".45" r=".8"><stop offset=".6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={.7} /></radialGradient></defs>
      <rect x={-20} y={-20} width={1120} height={1960} fill="#231f18" /><rect width={1080} height={1920} filter="url(#cxg)" />
      {/* заголовок маркером */}
      <g opacity={head} fontFamily="HandC" fontWeight={600} fill={RED}><FT mw={880} x={490} y={190} textAnchor="middle" fontSize={132}>Что это был за импульс?</FT></g>
      {/* полароид КамАЗа: проявляется из белого */}
      <g transform="translate(490,590) rotate(-3) scale(1.1) translate(-500,-600)">
        <rect x={250} y={300} width={500} height={590} fill="#f6f1e4" /><rect x={275} y={325} width={450} height={430} fill={lerp(0, 1, dev) > .5 ? PAPER : '#fffdf4'} />
        <g opacity={dev}><svg x={275} y={325} width={450} height={430} viewBox="90 560 900 860">
          <path d="M110,1210 L470,700 M970,1210 L610,700" stroke={INK} strokeWidth={6} opacity={.6} /><Kamaz x={540} y={980} s={1.25} />
          {[-260, -190, 180, 250].map((dx, i) => <g key={i} transform={`translate(${540 + dx},1150)`}><circle cx={0} cy={-92} r={15} fill={INK} /><path d="M-22,-74 L22,-74 L18,0 L-18,0Z" fill={INK} /></g>)}
          <rect x={90} y={560} width={900} height={860} fill="url(#cxd)" /></svg></g>
        <rect x={275} y={325} width={450} height={430} fill="#fffdf4" opacity={flash} />
        <g opacity={dev} fontFamily="HandC" fontWeight={600} fill={INK}><FT mw={450} x={500} y={830} textAnchor="middle" fontSize={46}>20:42 · пр. Назарбаева</FT></g>
        {/* штамп — целиком внутри кадра */}
        <g opacity={st} transform={`translate(640,700) rotate(-10) scale(${lerp(1.6, 1, st)})`}>
          <rect x={-150} y={-52} width={300} height={104} rx={10} fill="none" stroke={RED} strokeWidth={8} opacity={.9} />
          <g fontFamily="Unb" fontWeight={900} fill={RED} opacity={.9}><FT mw={270} x={0} y={18} textAnchor="middle" fontSize={50} letterSpacing={2}>ДЕЛО № 02</FT></g></g>
      </g>
      {/* нити от водителя к подозреваемым */}
      {SX.map((x, i) => <path key={i} d={`M${drv[0]},${drv[1]} Q${(drv[0] + x + 145) / 2},${(drv[1] + 1040) / 2 + 60} ${x + 145},${1045}`} stroke={RED} strokeWidth={5} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - thr[i]} />)}
      <circle cx={drv[0]} cy={drv[1]} r={14} fill={RED} opacity={thr[0]} />
      <Sus x={SX[0]} y={1040} k={sus[0]} L="А" a="Самолёт?" b="без огней, 19:58" r={-3} />
      <Sus x={SX[1]} y={1055} k={sus[1]} L="Б" a="Космодром?" b="Байконур, 19:49" r={2} />
      <Sus x={SX[2]} y={1040} k={sus[2]} L="В" a="Солнце?" b="вспышка" r={-2} />
      {/* механика S1 */}
      {[[<Bubble />, 'Коммент — твоя буква: А, Б или В'], [<Heart />, 'Лайк — если Нурсултан врал'], [<Bell />, 'Подписка — ответ в деле № 03']].map(([ic, tx], i) =>
        <g key={i} opacity={cta[i]} transform={`translate(${60 + (1 - cta[i]) * -30},${1465 + i * 72})`}><g transform="translate(24,-14)">{ic}</g>
          <g fontFamily="Mont" fontWeight={800} fill="#f4ecd8"><FT mw={800} x={70} y={0} fontSize={46}>{tx as string}</FT></g></g>)}
      <rect width={1080} height={1920} fill="url(#cxv)" />
    </g>
      {loop > 0 && <g>{/* петля → хук: доска темнеет, из темноты — две фары */}<rect width={1080} height={1920} fill="#000" opacity={loop * .92} />
        {[310, 770].map(x => <circle key={x} cx={x} cy={1300} r={40 + loop * 260} fill="#fff4d0" opacity={loop * .9} style={{ filter: 'blur(30px)' }} />)}</g>}</svg>
  </AbsoluteFill>; };

// 2026-12-17 (разбор 2, §3.2): ХУК-флешфорвард 0–1,8 с — четверо и девочка в фарах КамАЗа (взгляд из кабины), 20:42,
// свет нарастает → вспышка → «37 МИНУТ НАЗАД» штампом на чёрном → рекап
export const Hook: React.FC<ShotP> = ({ t, T }) => { const w = ease(t, .7, 1.15); const txt = t > 1.2; const st = clamp((t - 1.2) / .12);
  return <AbsoluteFill style={{ background: '#000' }}>
    {!txt && <AbsoluteFill style={{ filter: `brightness(${1 + w * 1.2}) contrast(${1 + w * .3})` }}><Pov46 t={t} T={T} dur={1.3} hide="alish" /* v48: хук в рисовке финала; hideAlish */ /* хук не палит Нурсултана (правка автора) */ /></AbsoluteFill>}
    {!txt && [-1, 1].map(s => <div key={s} style={{ position: 'absolute', left: 540 + s * 230 - 220, top: 1500 - 220, width: 440, height: 440, borderRadius: 220, background: 'radial-gradient(circle, #fffef4 0%, rgba(255,246,214,.7) 35%, rgba(255,240,200,0) 70%)', transform: `scale(${1 + w * 2.5})`, opacity: .5 + .5 * w }} />)}
    {!txt && <AbsoluteFill style={{ background: '#fffdf4', opacity: ease(t, 1.0, 1.2) }} />}
    {txt && <svg width={1080} height={1920}><g transform={`translate(540,930) scale(${lerp(1.5, 1, st)}) rotate(-3)`} opacity={st}>
      <rect x={-400} y={-95} width={800} height={190} rx={14} fill="none" stroke="#e5383b" strokeWidth={10} />
      <g fontFamily="Unb" fontWeight={900} fill="#e5383b" textAnchor="middle"><FT mw={740} x={0} y={-8} fontSize={84}>37 МИНУТ</FT><FT mw={740} x={0} y={72} fontSize={60} letterSpacing={8}>НАЗАД</FT></g></g></svg>}
  </AbsoluteFill>; };
