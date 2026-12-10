export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, 1 after b, linear between. */
export const ramp = (t: number, a: number, b: number) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 3);
/** Eased 0..1 over [a, b]. */
export const sweep = (t: number, a: number, b: number) => easeInOut(ramp(t, a, b));
/** Fade in over `i` seconds from `a`, hold, fade out over `o` seconds ending at `b`. */
export const window_ = (t: number, a: number, b: number, i = 0.35, o = 0.3) => Math.min(ramp(t, a, a + i), 1 - ramp(t, b - o, b));

/** Seeded pseudo-random generator (mulberry32). Use this instead of Math.random(), always. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
