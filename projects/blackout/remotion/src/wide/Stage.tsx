// Горизонтальная версия: сцены 1080×1920 рисуются без обрезки по краям, фоны/затемнения шириной в кадр растягиваются (widen)
import React from 'react'; import { AbsoluteFill, Sequence } from 'remotion';
import '../fonts'; import * as M1 from '../s1/S1'; import * as M2 from '../s2/S2'; import { LIP } from '../s1/rig'; import { Ins, INS1, INS2 } from '../cut/plan';
import { SHOTS as SH1, mouth as m1 } from '../s1/timeline.mjs'; import { SHOTS as SH2, mouth as m2 } from '../s2/timeline.mjs';
import { SKYW } from '../s2/flat/moon';
const EX = 1700; // на сколько тянуть в каждую сторону
type W = { x: number; w: number; sx: string; sw: string };
const near = (v: number, t: number) => Math.abs(v - t) < 1.5;
export const widen = (root: HTMLElement) => {
  root.querySelectorAll<HTMLElement>('div').forEach(d => { const w = d.offsetWidth, h = d.offsetHeight; if (!near(w, 1080) || d.dataset.nw) return;
    if (h >= 1900) d.style.setProperty('overflow', 'visible', 'important');
    const s = d.style; if (!s.background && !s.backgroundColor && !s.backgroundImage) return;
    if (!d.children.length && !(d.textContent || '').trim()) { d.dataset.nw = '1'; s.left = -EX + 'px'; s.right = 'auto'; s.width = 1080 + 2 * EX + 'px'; }
    else if (h >= 1900) { const g = /gradient/.test(s.background) ? (s.background.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/gi) || []).pop() : s.backgroundColor; if (g) s.boxShadow = `0 0 0 ${EX}px ${g}`; } });
  root.querySelectorAll<SVGForeignObjectElement>('foreignObject').forEach(f => { if (+(f.getAttribute('width') || 0) === 1080) f.style.setProperty('overflow', 'visible', 'important'); });
  root.querySelectorAll<SVGLineElement>('line').forEach(l => { if (l.getAttribute('x1') === '-500' && l.getAttribute('x2') === '1580') { l.setAttribute('x1', '-1800'); l.setAttribute('x2', '2880'); } });
  root.querySelectorAll<SVGSVGElement>('svg').forEach(v => { const r = [v.clientWidth || +(v.getAttribute('width') || 0), v.clientHeight || +(v.getAttribute('height') || 0)]; if (r[0] >= 1070 && r[1] >= 1900) v.style.setProperty('overflow', 'visible', 'important'); });
  root.querySelectorAll<SVGRectElement>('rect').forEach(r => { const st: W | undefined = (r as any).__w; const ax = r.getAttribute('x') ?? '0', aw = r.getAttribute('width') ?? '0';
    if (st && st.sx === ax && st.sw === aw) return; const x = st && st.sx === ax ? st.x : +ax, w = st && st.sw === aw ? st.w : +aw;
    if (!(x <= 0 && x >= -650 && x + w >= 1078 && w < 2400) || r.getAttribute('rx') || r.closest('pattern')) return;
    const sx = String(x - EX), sw = String(w + 2 * EX); r.setAttribute('x', sx); r.setAttribute('width', sw); (r as any).__w = { x, w, sx, sw }; });
};
export const Stage: React.FC<{ ep: number; children?: React.ReactNode }> = ({ ep }) => { SKYW.on = true; LIP.fn = (ep === 1 ? m1 : m2) as any; const M: any = ep === 1 ? M1 : M2; const S: any[] = ep === 1 ? SH1 as any : SH2 as any;
  const ref = React.useRef<HTMLDivElement>(null); React.useLayoutEffect(() => { if (ref.current) widen(ref.current); });
  return <div ref={ref} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 }}>
    {S.map(s => <Sequence key={s.id} from={Math.round(s.a * 30)} durationInFrames={Math.max(1, Math.round((s.b - s.a) * 30))}><M.ShotAt id={s.id} a={Math.round(s.a * 30) / 30} dur={s.b - s.a} /></Sequence>)}<Ins L={ep === 1 ? INS1 : INS2} /></div>; };
