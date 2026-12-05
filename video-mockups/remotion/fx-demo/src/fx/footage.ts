// Types and timing helpers for the recorder's event logs (footage/<clip>.json).
export type Rect = { x: number; y: number; w: number; h: number };
export type FootageEvent =
  | { t: number; type: 'tap' | 'click'; x: number; y: number; w: number; h: number; label: string }
  | { t: number; type: 'type'; t1: number; text: string }
  | { t: number; type: 'scroll'; t1: number; from: number; to: number }
  | { t: number; type: 'key'; key: string }
  | { t: number; type: 'mark'; label: string; rects?: Rect[] };
export type Footage = {
  clip: string; device: 'mobile' | 'desktop'; fps: number; width: number; height: number;
  css: { width: number; height: number }; duration: number; duration_frames: number; events: FootageEvent[];
};

export const FPS = 30;
/** Frame (relative to where the clip starts) at which an event time happens. */
export const fr = (t: number) => Math.round(t * FPS);
export const isPointer = (e: FootageEvent): e is Extract<FootageEvent, { type: 'tap' | 'click' }> => e.type === 'tap' || e.type === 'click';
export const mark = (f: Footage, label: string) => f.events.find((e) => e.type === 'mark' && e.label === label) as Extract<FootageEvent, { type: 'mark' }> | undefined;
export const tap = (f: Footage, label: string) => f.events.find((e) => isPointer(e) && e.label === label) as Extract<FootageEvent, { type: 'tap' | 'click' }> | undefined;
export const rectOf = (e: Extract<FootageEvent, { type: 'tap' | 'click' }>): Rect => ({ x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h });

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
