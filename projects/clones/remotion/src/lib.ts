import { Easing, interpolate, spring } from 'remotion';
export const W = 1080, H = 1920, FPS = 30;
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ramp = (f: number, a: number, b: number, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const pop = (f: number, at: number, damping = 11) => spring({ frame: f - at, fps: FPS, config: { damping, stiffness: 190, mass: .8 } });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const C = { paper: '#ecdfbf', paper2: '#d6bf8f', ink: '#24160b', ink2: '#5b3b1d', gold: '#b8862a', gold2: '#f2cf72', red: '#a3161a', green: '#3f8f3a', night: '#120b06' };
export const shake = (f: number, at: number, amp = 18, len = 10) => {
  const t = f - at; if (t < 0 || t > len) return { x: 0, y: 0 };
  const k = (1 - t / len) * amp; return { x: Math.sin(t * 9.1) * k, y: Math.cos(t * 7.3) * k };
};
