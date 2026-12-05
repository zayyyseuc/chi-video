// Automatic "follow the action" camera, built from the recorder's events.
// Nearby taps/clicks/marks are grouped into one focus; the camera eases in, holds, then eases out,
// and pans straight from one focus to the next when they are close in time.
import { Footage, FootageEvent, Rect, clamp, easeInOut, fr, isPointer, rectOf } from './footage';

export type Cam = { z: number; cx: number; cy: number };
type Key = { f: number } & Cam;

export type CameraOptions = {
  maxZoom?: number;      // cap (mobile ~1.6, desktop ~2.2)
  pad?: number;          // CSS px around the focus box
  lead?: number;         // seconds before the first event to start zooming
  hold?: number;         // seconds after the last event to stay zoomed
  gap?: number;          // seconds: events closer than this share one focus
  ramp?: number;         // frames for each zoom in/out
  skip?: string[];       // event labels to ignore
  extra?: { t: number; t1: number; rect: Rect; zoom?: number }[]; // hand-placed focuses
  endAt?: number;        // frame (clip-relative) after which the camera returns to full view
};

export function buildCamera(f: Footage, o: CameraOptions = {}) {
  const W = f.css.width, H = f.css.height;
  const maxZoom = o.maxZoom ?? (f.device === 'mobile' ? 1.6 : 2.2);
  const pad = o.pad ?? (f.device === 'mobile' ? 28 : 60);
  const lead = o.lead ?? 0.7, hold = o.hold ?? 1.6, gap = o.gap ?? 2.4, ramp = o.ramp ?? 20;
  const items: { t: number; t1: number; rect: Rect; zoom?: number }[] = [];
  for (const e of f.events as FootageEvent[]) {
    if ('label' in e && o.skip?.includes(e.label)) continue;
    if (isPointer(e)) items.push({ t: e.t, t1: e.t, rect: rectOf(e) });
    else if (e.type === 'mark' && e.rects?.length) items.push({ t: e.t, t1: e.t + 1.2, rect: union(e.rects) });
  }
  for (const x of o.extra ?? []) items.push(x);
  items.sort((a, b) => a.t - b.t);

  // Group into focuses.
  const groups: { t0: number; t1: number; rect: Rect; zoom?: number }[] = [];
  for (const it of items) {
    const g = groups[groups.length - 1];
    if (g && it.t - g.t1 < gap && !it.zoom && !g.zoom) { g.t1 = Math.max(g.t1, it.t1); g.rect = union([g.rect, it.rect]); }
    else groups.push({ t0: it.t, t1: it.t1, rect: it.rect, zoom: it.zoom });
  }

  const full: Cam = { z: 1, cx: W / 2, cy: H / 2 };
  const cam = (k: Key): Cam => ({ z: k.z, cx: k.cx, cy: k.cy });
  const keys: Key[] = [{ f: 0, ...full }];
  const push = (f: number, c: Cam) => keys.push({ ...c, f: Math.max(f, keys[keys.length - 1].f + 1) });
  for (const g of groups) {
    const r = { x: g.rect.x - pad, y: g.rect.y - pad, w: g.rect.w + pad * 2, h: g.rect.h + pad * 2 };
    const z = g.zoom ?? clamp(Math.min(W / r.w, H / r.h) * 0.9, 1, maxZoom);
    const c: Cam = { z, cx: r.x + r.w / 2, cy: r.y + r.h / 2 };
    const fIn = fr(g.t0 - lead), fOut = fr(g.t1 + hold);
    // Close to the previous focus: drop its zoom-out and pan straight across.
    const prev = keys[keys.length - 1];
    if (keys.length > 2 && prev.z === 1 && fIn - keys[keys.length - 2].f < ramp * 2) keys.pop();
    push(fIn, cam(keys[keys.length - 1]));
    push(fIn + ramp, c);
    push(fOut, c);
    push(fOut + ramp, full);
  }
  if (o.endAt !== undefined) {
    const now = interp(keys, o.endAt);
    while (keys.length > 1 && keys[keys.length - 1].f >= o.endAt) keys.pop();
    push(o.endAt, now);
    push(o.endAt + ramp + 10, full);
  }

  /** Camera at a clip-relative frame. */
  const at = (frame: number): Cam => interp(keys, frame);
  function interp(keys: Key[], frame: number): Cam {
    if (frame <= keys[0].f) return keys[0];
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i - 1], b = keys[i];
      if (frame <= b.f) {
        const k = easeInOut(clamp((frame - a.f) / Math.max(1, b.f - a.f), 0, 1));
        return { z: a.z + (b.z - a.z) * k, cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k };
      }
    }
    return keys[keys.length - 1];
  }
  /** CSS transform for the content layer (in CSS px), clamped so no blank edge shows. */
  const transform = (frame: number) => {
    const c = at(frame);
    const ox = clamp(W / 2 - c.cx * c.z, W - W * c.z, 0), oy = clamp(H / 2 - c.cy * c.z, H - H * c.z, 0);
    return { z: c.z, ox, oy, css: `translate(${ox}px, ${oy}px) scale(${c.z})` };
  };
  return { at, transform, keys };
}

export function union(rs: Rect[]): Rect {
  const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
  const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
