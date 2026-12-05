// Acting toolkit for Lin (cut-out animation). Lin's joints can only move a little
// (head ±12°, arms ±8°, forearms ±12°, legs ±5°, torso ±2°), so most of the life comes from:
//   1. whole-body moves about her feet: bounce-walk, lean, recoil, hop with squash & stretch, shrink
//   2. snappy key-posed head turns with holds (not slow sine sweeps)
//   3. overlapping action: arms and body follow the head a few frames late
//   4. pose swaps between the 16 drawn scenes for big changes of attitude
import { Easing, interpolate, spring } from 'remotion';

export type Body = { x: number; y: number; rot: number; sx: number; sy: number };
export const BODY0: Body = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };
export const addBody = (...bs: Partial<Body>[]): Body => bs.reduce<Body>((a, b) => ({
  x: a.x + (b.x ?? 0), y: a.y + (b.y ?? 0), rot: a.rot + (b.rot ?? 0), sx: a.sx * (b.sx ?? 1), sy: a.sy * (b.sy ?? 1) }), { ...BODY0 });

const snapEase = Easing.bezier(0.45, 0, 0.15, 1);
const C = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Key-posed value: [[frame, value], …]. Repeat a value to hold; transitions are snappy. */
export const keys = (f: number, ks: [number, number][]) =>
  ks.length === 1 ? ks[0][1] : interpolate(f, ks.map((k) => k[0]), ks.map((k) => k[1]), { ...C, easing: snapEase });

/** Spring from 0→1 starting at `at`; with overshoot when bouncy. */
export const sp = (f: number, at: number, bouncy = false, fps = 30) =>
  spring({ frame: f - at, fps, config: bouncy ? { damping: 9, stiffness: 160, mass: 0.7 } : { damping: 200 } });

/** Bounce-walk from x0 to x1 between frames a and b. Step phase follows distance so feet don't slide. */
export function walk(f: number, a: number, b: number, x0: number, x1: number, stride = 120) {
  const k = interpolate(f, [a, b], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
  const x = x0 + (x1 - x0) * k;
  const walking = f >= a && f < b;
  const phase = (Math.abs(x - x0) / stride) * Math.PI; // one step per stride
  const amp = walking ? Math.min(1, (1 - k) * 4) : 0;    // fades out on the last steps
  return {
    body: { x, y: -12 * Math.abs(Math.sin(phase)) * amp, rot: (2.5 + 1.5 * Math.sin(phase * 2)) * amp } as Partial<Body>,
    legA: 5 * Math.sin(phase) * amp, legB: -5 * Math.sin(phase) * amp,
    armA: 6 * Math.sin(phase) * amp, foreB: -8 * Math.sin(phase + 0.6) * amp, head: 3 * Math.sin(phase * 2 + 0.8) * amp,
  };
}

/** Arrive on a mark: forward lean overshoot then settle, with a small squash on the plant. */
export function plant(f: number, at: number): Partial<Body> {
  const s = sp(f, at, true);
  const lean = interpolate(s, [0, 1], [4, 0]) * (f >= at ? 1 : 0);
  const squash = f >= at ? keys(f, [[at, 1], [at + 3, 0.965], [at + 9, 1]]) : 1;
  return { rot: lean, sy: squash, sx: 2 - squash };
}

/** Startle recoil away from a threat: dir -1 = jolt left, +1 = jolt right. Settles to `keep` of the jolt. */
export function recoil(f: number, at: number, dir: number, dist = 16, keep = 0.4): Partial<Body> {
  if (f < at) return {};
  const hit = keys(f, [[at, 0], [at + 3, 1], [at + 16, keep]]);
  return { x: dir * dist * hit, rot: dir * 3.5 * hit, sy: keys(f, [[at, 1], [at + 3, 0.975], [at + 8, 1]]) };
}

/** Startled hop: anticipation squash → stretch up → land squash. */
export function hop(f: number, at: number, height = 24): Partial<Body> {
  if (f < at) return {};
  const y = keys(f, [[at, 0], [at + 3, 3], [at + 8, -height], [at + 14, 0]]);
  const sy = keys(f, [[at, 1], [at + 3, 0.95], [at + 7, 1.04], [at + 14, 0.96], [at + 20, 1]]);
  return { y, sy, sx: 2 - sy };
}

/** Overlap: sample a channel a few frames late (follow-through). */
export const lag = (fn: (f: number) => number, f: number, d: number, gain = 1) => fn(f - d) * gain;
