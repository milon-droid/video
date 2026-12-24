// Общие детали всех форматов: холст 1080×1920, субтитры по словам, счётчик, вырезка фото
import React from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {fitText} from '@remotion/layout-utils';
import {loadFont} from '@remotion/fonts';
import words from '../public/vo/words.json';

export const F = {sofia: 'FiraX', shantell: 'Shantell', robotoc: 'RobotoC', handjet: 'Handjet', dyna: 'Rubik', fira: 'Fira'};
export const fontsReady = Promise.all(Object.values(F).map((f) => loadFont({family: f, url: staticFile(`fonts/${f}.ttf`), weight: '100 1000'})));

export type Id = keyof typeof words;
export const vo = (id: Id) => words[id];
/** время начала n-го слова реплики */
export const at = (id: Id, n: number) => words[id].words[n].s;
export const useT = () => useCurrentFrame() / useVideoConfig().fps;
export const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const usePop = (t0: number, damping = 11) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return spring({frame: f - t0 * fps, fps, config: {damping, stiffness: 190, mass: 0.6}});
};
/** удар: дрожь камеры после момента t0 */
export const shake = (t: number, t0: number, amp = 16) => (t < t0 || t > t0 + 0.4 ? 0 : Math.sin((t - t0) * 70) * amp * (1 - (t - t0) / 0.4));

/** сцены рисуются в 1080×1920, холст может быть 720×1280 */
export const Stage: React.FC<{children: React.ReactNode; bg: string}> = ({children, bg}) => {
  const {width} = useVideoConfig(); const [ok, setOk] = React.useState(false); const [h] = React.useState(() => delayRender('шрифты')); // замер текста — только после загрузки шрифтов
  React.useEffect(() => { fontsReady.then(() => setOk(true)).catch(cancelRender); }, []);
  React.useEffect(() => { if (ok) continueRender(h); }, [ok, h]);
  if (!ok) return null;
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden'}}>{children}</div>
    </AbsoluteFill>
  );
};
export const Abs: React.FC<{x: number; y: number; w?: number; h?: number; r?: number; s?: number; o?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, r = 0, s = 1, o = 1, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${r}deg) scale(${s})`, opacity: o, ...style}}>{children}</div>
);
/** строка, которая никогда не выходит за ширину w */
export const Fit: React.FC<{text: string; w: number; font: string; weight?: number; max?: number; style?: React.CSSProperties}> = ({text, w, font, weight = 900, max = 400, style}) => {
  const {fontSize} = fitText({text, withinWidth: w, fontFamily: font, fontWeight: weight});
  return <div style={{fontFamily: font, fontWeight: weight, fontSize: Math.min(fontSize * 0.98, max), lineHeight: 0.95, whiteSpace: 'nowrap', ...style}}>{text}</div>;
};
export const Pic: React.FC<{src: string; w: number; style?: React.CSSProperties}> = ({src, w, style}) => <Img src={staticFile(`img/${src}`)} style={{width: w, display: 'block', ...style}} />;

/** субтитры: 2–4 слова, текущее слово цветом. y — низ кадра, но выше кнопок TikTok */
export const Caps: React.FC<{id: Id; font: string; color?: string; hot: string; hotText?: string; box?: string; y?: number; size?: number; weight?: number; until?: number}> = ({id, font, color = '#fff', hot, hotText, box, y = 1470, size = 74, weight = 800, until}) => {
  const t = useT(); const v = vo(id);
  const pages = React.useMemo(() => { // страница не переходит через конец предложения
    const sent: (typeof v.words)[] = [[]];
    v.words.forEach((w) => { sent[sent.length - 1].push(w); if (/[.!?,]$/.test(w.w)) sent.push([]); });
    return sent.filter((x) => x.length).flatMap((x) => createTikTokStyleCaptions({
      combineTokensWithinMilliseconds: 1100,
      captions: x.map((w, i) => ({text: (i ? ' ' : '') + w.w, startMs: w.s * 1000, endMs: w.e * 1000, timestampMs: w.s * 1000, confidence: 1})),
    }).pages);
  }, [v]);
  if (until && t > until) return null;
  const p = pages.findIndex((q, i) => t * 1000 >= q.startMs && (i === pages.length - 1 || t * 1000 < pages[i + 1].startMs));
  if (p < 0 || t > v.dur + 0.3) return null;
  const pop = ease(t, pages[p].startMs / 1000, pages[p].startMs / 1000 + 0.12, 0.88, 1);
  return (
    <div style={{position: 'absolute', left: 70, width: 940, top: y, textAlign: 'center', transform: `scale(${pop})`, fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.12}}>
      <span style={{background: box, padding: box ? '6px 26px 12px' : 0, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', borderRadius: 14}}>
        {pages[p].tokens.map((k, i) => {
          const on = t * 1000 >= k.fromMs && t * 1000 < k.toMs + 60;
          return <span key={i} style={{color: on ? (hotText ?? hot) : color, whiteSpace: 'pre-wrap'}}>{k.text}</span>;
        })}
      </span>
    </div>
  );
};
/** подпись под архивным фото: год и место снимка — честно */
export const Credit: React.FC<{text: string; color?: string; x?: number; y?: number}> = ({text, color = '#fff', x = 60, y = 130}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: F.robotoc, fontWeight: 700, fontSize: 30, color, opacity: 0.85}}>{text}</div>
);
