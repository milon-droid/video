// 2026-12-19 (правки v2 §4.0–4.2): автопроверка по готовому кадру — браузер отдаёт точные рамки лиц (data-box="face"/"nape" в риге),
// субтитров (data-box="cap") и плашек (data-box="ui") в координатах кадра 1080×1920. Работает только при inputProps.probe
// (scripts/overlapcheck.mjs), в обычном рендере ничего не делает.
import React from 'react';
import { continueRender, delayRender, getInputProps, useCurrentFrame } from 'remotion';
export const BoxProbe: React.FC<{ root: React.RefObject<HTMLDivElement | null> }> = ({ root }) => {
  const f = useCurrentFrame(); const on = !!(getInputProps() as any).probe; 
  React.useLayoutEffect(() => {
    if (!on || !root.current) return; const h = delayRender('probe'); const el = root.current;
    (document as any).fonts.ready.then(() => { /* rAF в headless-рендере не срабатывает — мерим сразу */
      const R = el.getBoundingClientRect(), k = 1080 / R.width; const out: any[] = [];
      el.querySelectorAll('[data-box]').forEach(n => { const r = (n as Element).getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
        let o = 1, p: Element | null = n as Element; while (p && p !== el) { const s = getComputedStyle(p); o *= +s.opacity; if (s.display === 'none' || s.visibility === 'hidden') o = 0; p = p.parentElement; }
        if (o < .15 && n.getAttribute('data-box') !== 'cap') return;
        if (n.getAttribute('data-box') === 'face' || n.getAttribute('data-box') === 'body') { /* закрыто ли лицо/тело другим предметом сцены: 9 точек, верхний элемент сцены (не оверлей) должен быть этим человеком */
          const own = (n as Element).closest('[data-person]'); let vis = 0, tot = 0;
          for (const fx of [.2, .5, .8]) for (const fy of [.25, .5, .75]) { const px = r.left + r.width * fx, py = r.top + r.height * fy; if (px < R.left || px > R.right || py < R.top || py > R.bottom) continue; tot++;
            const top = document.elementsFromPoint(px, py).find(e => !e.closest('[data-overlay]')); if (top && own && own.contains(top)) vis++; }
          if (!tot || vis / tot < .34) return; }
        out.push({ k: n.getAttribute('data-box'), w: n.getAttribute('data-who') || n.getAttribute('data-name') || '', x: Math.round((r.left - R.left) * k), y: Math.round((r.top - R.top) * k), W: Math.round(r.width * k), H: Math.round(r.height * k) }); });
      console.log('BOXES ' + JSON.stringify({ f, b: out })); continueRender(h); });
  }, [f, on]);
  return null;
};
