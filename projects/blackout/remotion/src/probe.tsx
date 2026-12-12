// Проверочный прогон кадров (scripts/framecheck.mjs): Person, рука с предметом и тексты пишут в лог, что видно в кадре.
// В обычном рендере выключено (флаг inputProps.framecheck), стоимость — ноль.
import React, { useEffect } from 'react';
import { getInputProps } from 'remotion';

export const PROBE: boolean = (() => { try { return typeof window !== 'undefined' && !!(getInputProps() as any)?.framecheck; } catch { return false; } })();
export const probeLog = (k: string, d: object) => console.log('FC ' + JSON.stringify({ k, ...d }));
/** итоговая прозрачность элемента с учётом всех родителей */
export const effOpacity = (el: Element | null) => { let o = 1; for (let e = el; e && e instanceof Element; e = e.parentElement) {
  const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
/** текст сверху или закрыт другим (проверка по 3 точкам) */
const visible = (el: Element) => { const r = el.getBoundingClientRect(); const pts = [[.5, .5], [.3, .5], [.7, .5]];
  return pts.some(([u, v]) => { const h = document.elementFromPoint(r.x + r.width * u, r.y + r.height * v); return !!h && (h === el || el.contains(h) || h.contains(el)); }); };
export const rectOf = (el: Element) => { const r = el.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };

/** все тексты кадра (SVG <text> и HTML с собственным текстом): где, каким цветом, с какой прозрачностью — для «бледных титров».
 *  Зовётся из Person и RigDefs; за один кадр — один раз. */
export const scanTexts = () => { if (!PROBE) return; const w = window as any; if (w.__fcScan) return; w.__fcScan = 1;
  setTimeout(() => { w.__fcScan = 0;
    // предмет в руке (arm.tsx оборачивает свой предмет в data-fcitem): рамка в системе кисти, (0,0) — точка хвата
    document.querySelectorAll('[data-fcitem]').forEach(el => { const b = (el as SVGGraphicsElement).getBBox(); if (!b.width) return;
      probeLog('item', { seed: el.getAttribute('data-fcitem'), x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), vis: effOpacity(el) > .3 }); });
    document.querySelectorAll('text').forEach(el => { const s = (el.textContent || '').trim(); if (!s) return; const cs = getComputedStyle(el);
      probeLog('text', { s: s.slice(0, 60), r: rectOf(el), fill: cs.fill, stroke: cs.stroke, sw: parseFloat(cs.strokeWidth) || 0, fs: parseFloat(cs.fontSize) || 0,
        op: +(effOpacity(el) * (+cs.fillOpacity || 1)).toFixed(3), vis: visible(el) }); });
    document.querySelectorAll('div, span, p, h1, h2, h3').forEach(el => { const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(); if (!own) return;
      const cs = getComputedStyle(el); probeLog('text', { s: (el.textContent || '').trim().slice(0, 60), r: rectOf(el), fill: cs.color, stroke: cs.webkitTextStrokeColor,
        sw: parseFloat(cs.webkitTextStrokeWidth) || 0, fs: parseFloat(cs.fontSize) || 0, op: +effOpacity(el).toFixed(3), html: 1, vis: visible(el), bgc: cs.backgroundColor }); }); }, 0); };
export const TextProbe: React.FC = () => { useEffect(scanTexts); return null; };
