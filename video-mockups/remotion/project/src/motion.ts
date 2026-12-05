// Motion language for CHI for All (refined pass, modelled on the Notion Projects film):
// custom easing per kind of move, curved paths, a virtual camera, and spring presets that
// overshoot only where it means something.
import { Easing, interpolate, spring } from 'remotion';

export const EASE = {
  camera: Easing.bezier(0.72, 0, 0.18, 1),   // slow start, confident glide, soft landing
  snap: Easing.bezier(0.2, 0.9, 0.25, 1),    // quick emphasis push (tap moments)
  arrive: Easing.bezier(0.16, 1, 0.3, 1),    // things landing: fast in, long settle
  lift: Easing.bezier(0.5, 0, 0.1, 1),       // peel off a surface
  depart: Easing.bezier(0.6, 0, 0.9, 0.4),   // leave the frame / fly home
};
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const tween = (f: number, a: number, b: number, from: number, to: number, ease = EASE.camera) =>
  interpolate(f, [a, b], [from, to], { ...C, easing: ease });
export const prog = (f: number, a: number, b: number, ease = EASE.camera) => interpolate(f, [a, b], [0, 1], { ...C, easing: ease });

// Spring presets: "card" overshoots a little; "soft" never does.
export const SPRING = {
  card: { damping: 15, stiffness: 120, mass: 0.9 },
  soft: { damping: 200 },
  pop: { damping: 11, stiffness: 190, mass: 0.6 },
};
export const spr = (f: number, at: number, cfg: keyof typeof SPRING = 'card', durationInFrames?: number) =>
  spring({ frame: f - at, fps: 30, config: SPRING[cfg], durationInFrames });

// Quadratic bezier flight with banking: the object tilts into the curve.
export type Pt = { x: number; y: number };
export function arc(p0: Pt, p2: Pt, bend: number, t: number) {
  const mx = (p0.x + p2.x) / 2, my = (p0.y + p2.y) / 2;
  const dx = p2.x - p0.x, dy = p2.y - p0.y, len = Math.hypot(dx, dy) || 1;
  const c = { x: mx - (dy / len) * bend, y: my + (dx / len) * bend };
  const u = 1 - t;
  const x = u * u * p0.x + 2 * u * t * c.x + t * t * p2.x;
  const y = u * u * p0.y + 2 * u * t * c.y + t * t * p2.y;
  const tx = 2 * u * (c.x - p0.x) + 2 * t * (p2.x - c.x), ty = 2 * u * (c.y - p0.y) + 2 * t * (p2.y - c.y);
  const bank = Math.atan2(ty, tx) - Math.atan2(dy, dx); // radians, 0 at the ends of a symmetric arc
  let deg = (bank * 180) / Math.PI;
  deg = ((deg + 540) % 360) - 180;              // wrap to [-180, 180] (leftward flights cross ±180°)
  return { x, y, bank: Math.max(-12, Math.min(12, deg)) };
}

// Virtual camera keys: world point to centre on + zoom. Zoom interpolates in log space.
export type CamKey = { f: number; x: number; y: number; z: number; ease?: (t: number) => number };
export function camera(f: number, keys: CamKey[]) {
  if (f <= keys[0].f) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f <= b.f) {
      const t = interpolate(f, [a.f, b.f], [0, 1], { ...C, easing: b.ease ?? EASE.camera });
      return { f, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * t) };
    }
  }
  return keys[keys.length - 1];
}
