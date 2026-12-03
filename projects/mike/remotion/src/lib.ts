// Общие помощники: время в секундах, сглаживание, детерминированный случай
export const FPS = 30;
export const W = 1080, H = 1920;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const eio = (t: number) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const eout = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
// пружина с перелётом (для «выскакивания»)
export const pop = (t: number) => { t = clamp(t); return 1 - Math.exp(-6 * t) * Math.cos(9 * t); };
export const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
// сердцебиение: импульс 0..1 в моменты ударов (период p, сдвиг o)
export const beat = (t: number, p: number, o = 0) => { const x = ((t - o) % p + p) % p; return Math.exp(-x * 14) * (x >= 0 ? 1 : 0); };
// гладкий путь через точки (Катмулл-Ром → кубические Безье)
export const smooth = (pts: [number, number][], closed = false) => {
  const n = pts.length; if (n < 2) return '';
  const g = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return closed ? d + 'Z' : d;
};
