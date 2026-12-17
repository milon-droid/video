// «Блэкаут» с.2 — финал по разбору 2026-12-17:
// 1) WhiteHL — засветка фар КамАЗа без «чистого белого»: последний кадр остаётся, силуэты героев и кабины читаются;
// 2) Case02 — CTA отдельной рисовкой: «Дело № 02», ксерокопия из городского архива. Белый свет фар сужается в полосу
//    фотобумаги → проявляется отпечаток КамАЗа → красный маркер ведёт маршрут и обводит кабину → штамп → вопрос зрителю.
//    Без иконок лайка/коммента/подписки; подписка — одной строкой внизу.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { ShotP } from '../common2';
import { ease, lerp, clamp, hash } from '../kit';
import { FT } from '../../fd/ftext';
import { Freeze } from '../ShotsB2';

export const WhiteHL: React.FC<ShotP> = ({ t, T, dur }) => { const k = ease(t, 0, .35), out = ease(t, dur - .35, dur);
  return <AbsoluteFill style={{ background: '#000' }}>
    <AbsoluteFill style={{ filter: `brightness(${1 + .7 * k}) contrast(${1 + .25 * k}) saturate(${1 - .6 * k})` }}><Freeze t={2.2} T={T} dur={2.5} /></AbsoluteFill>
    {/* две фары — центр засветки; края кадра остаются, силуэты не съедаются */}
    {[-1, 1].map(s => <div key={s} style={{ position: 'absolute', left: 540 + s * 200 - 260, top: 900 - 260, width: 520, height: 520, borderRadius: 260,
      background: 'radial-gradient(circle, #fffef6 0%, rgba(255,250,225,.85) 35%, rgba(255,240,200,0) 70%)', transform: `scale(${1 + k * 1.4})`, opacity: .25 + .25 * k }} />)}
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 47%, rgba(255,252,236,.55) 0%, rgba(255,248,225,.3) 35%, rgba(0,0,0,0) 65%)', opacity: k * (1 - .4 * out) + out * .9 }} />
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

export const Case02: React.FC<ShotP> = ({ t }) => {
  const dev = ease(t, .25, 1.2);                 // проявка отпечатка
  const route = ease(t, 1.2, 2.0);               // красная линия маршрута
  const ring = ease(t, 1.95, 2.35);              // обвод кабины
  const st = t < 2.35 ? 0 : clamp((t - 2.35) / .14); const stS = lerp(1.7, 1, st); // штамп падает
  const head = ease(t, 2.6, 3.3), notes = [ease(t, 3.0, 3.3), ease(t, 3.3, 3.6)], q = ease(t, 3.8, 4.3), sub = ease(t, 4.4, 4.8);
  const fr = Math.floor(t * 12); const jit = (i: number) => (hash(fr * 3 + i) - .5) * 2;
  const R = 'M120,1020 C260,990 300,900 420,880 S560,840 560,720';
  return <AbsoluteFill style={{ background: '#16140f' }}>
    <svg width={1080} height={1920}>
      <defs>
        <filter id="cxg"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves={2} seed={fr % 7} /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncA type="table" tableValues="0 .22" /></feComponentTransfer></filter>
        <pattern id="cxd" width={7} height={7} patternUnits="userSpaceOnUse"><circle cx={3.5} cy={3.5} r={1.4} fill={INK} opacity={.35} /></pattern>
        <radialGradient id="cxv" cx=".5" cy=".5" r=".75"><stop offset=".55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={.75} /></radialGradient>
      </defs>
      {/* тёмная бумага архива */}<rect width={1080} height={1920} fill="#1e1b15" /><rect width={1080} height={1920} filter="url(#cxg)" />
      {/* фотобумага: та же полоса, в которую сжался свет фар */}
      <g transform={`translate(540,1060) rotate(${lerp(0, -2.5, ease(t, 0, .5))}) translate(-540,-1060)`}>
        <rect x={lerp(0, 90, ease(t, 0, .4))} y={lerp(518, 600, ease(t, 0, .4))} width={lerp(1080, 900, ease(t, 0, .4))} height={lerp(596, 620, ease(t, 0, .4))} fill={t < .25 ? '#fffdf2' : PAPER} />
        <g opacity={dev}>
          {/* улица на отпечатке: обочины в перспективу, зебра */}
          <path d="M110,1210 L470,700 M970,1210 L610,700" stroke={INK} strokeWidth={6} opacity={.6} />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={330 + i * 70} y={1110} width={40} height={60} fill={INK} opacity={.35} transform={`skewX(${(i - 2.5) * -8})`} />)}
          <Kamaz x={540} y={980} s={1.25} />
          {/* четверо наших — мелкие силуэты перед машиной */}
          {[-260, -190, 180, 250].map((dx, i) => <g key={i} transform={`translate(${540 + dx},1150)`}><circle cx={0} cy={-92} r={15} fill={INK} /><path d="M-22,-74 L22,-74 L18,0 L-18,0Z" fill={INK} /></g>)}
          <rect x={90} y={600} width={900} height={620} fill="url(#cxd)" />
        </g>
        {/* время и место — ручкой на полях */}
        <g opacity={dev} fontFamily="JBM" fontWeight={700} fontSize={28} fill={INK}><FT mw={420} x={120} y={650}>20:42 · пр. НАЗАРБАЕВА</FT></g>
        {/* красный маркер: маршрут наших и обвод кабины */}
        <path d={R} stroke={RED} strokeWidth={11} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - route} />
        <ellipse cx={490} cy={735} rx={110 * ring + 1} ry={70 * ring + 1} stroke={RED} strokeWidth={9} fill="none" opacity={ring > 0 ? 1 : 0} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} transform="rotate(-8,490,735)" />
        <g opacity={ring} fontFamily="HandC" fontWeight={600} fontSize={96} fill={RED}><text x={620} y={760}>?</text></g>
        {/* штамп */}
        <g opacity={st} transform={`translate(790,1140) rotate(-9) scale(${stS}) translate(-800,-700)`}>
          <rect x={640} y={640} width={330} height={120} rx={10} fill="none" stroke={RED} strokeWidth={8} opacity={.85} />
          <g fontFamily="Unb" fontWeight={900} fontSize={52} fill={RED} opacity={.85}><FT mw={290} x={805} y={720} textAnchor="middle" letterSpacing={2}>ДЕЛО № 02</FT></g>
        </g>
      </g>
      {/* заголовок маркером */}
      <g opacity={head} transform={`translate(${jit(1) * 1.5},${(1 - head) * 20})`} fontFamily="HandC" fontWeight={600} fill={RED}>
        <FT mw={900} x={540} y={430} textAnchor="middle" fontSize={124}>Кто за рулём?</FT></g>
      {/* вырезки на скотче */}
      {[{ x: 80, y: 1300, r: -3, a: 'Нурсултан:', b: '«Это же… он…»' }, { x: 545, y: 1330, r: 4, a: 'Бека:', b: '«Он что… не тормозит?!»' }].map((n, i) => <g key={i} opacity={notes[i]} transform={`translate(${n.x},${n.y + (1 - notes[i]) * 30}) rotate(${n.r})`}>
        <rect x={0} y={0} width={450} height={150} fill="#d9cfb8" /><rect x={170} y={-18} width={110} height={36} fill="#e8e0c4" opacity={.75} transform="rotate(-4,225,0)" />
        <g fontFamily="JBM" fontWeight={700} fill={INK}><FT mw={390} x={24} y={62} fontSize={28}>{n.a}</FT><FT mw={390} x={24} y={112} fontSize={28}>{n.b}</FT></g></g>)}
      {/* вопрос зрителю */}
      <g opacity={q} transform={`translate(0,${(1 - q) * 16})`} fontFamily="Mont" fontWeight={800} fill="#f4ecd8" textAnchor="middle">
        <FT mw={860} x={540} y={1600} fontSize={52}>Кого узнал Нурсултан?</FT>
        <FT mw={860} x={540} y={1665} fontSize={38} fill="#e8c9a0">Напиши свою версию в комментариях —</FT>
        <FT mw={860} x={540} y={1712} fontSize={38} fill="#e8c9a0">проверим в следующем деле</FT></g>
      <g opacity={sub} fontFamily="Mont" fontWeight={600} fill="rgba(244,236,216,.7)" textAnchor="middle"><FT mw={900} x={540} y={1800} fontSize={30}>Подпишись, чтобы увидеть продолжение дела</FT></g>
      <rect width={1080} height={1920} fill="url(#cxv)" />
    </svg>
  </AbsoluteFill>; };
