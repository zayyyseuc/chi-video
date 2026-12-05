import { useEffect, useState } from 'react';
import { continueRender, delayRender, cancelRender, staticFile, spring, interpolate, Easing } from 'remotion';

const cache = new Map<string, Promise<string>>();
export function useSvgText(path: string): string | null {
  const [text, setText] = useState<string | null>(null);
  const [handle] = useState(() => delayRender('load ' + path));
  useEffect(() => {
    if (!cache.has(path)) cache.set(path, fetch(staticFile(path)).then((r) => r.text()));
    cache.get(path)!.then((t) => { setText(t); continueRender(handle); }).catch(cancelRender);
  }, [path, handle]);
  return text;
}

export const clamp = (v: number, a: number) => Math.max(-a, Math.min(a, v));
// Measured: beyond these angles white cut edges show at the joints.
export const SAFE: Record<string, number> = { 'lin-head': 12, 'lin-arm-a': 8, 'lin-arm-b': 8, 'lin-forearm-a': 12, 'lin-forearm-b': 12, 'lin-leg-a': 5, 'lin-leg-b': 5, 'lin-torso': 2 };

// BRIEF §3 motion vocabulary
export const settle = (frame: number, at: number, fps = 30) => spring({ frame: frame - at, fps, config: { damping: 200 } });
export const pop = (frame: number, at: number, fps = 30) => spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 180, mass: 0.6 } });
export const drawProgress = (frame: number, at: number, dur = 22) =>
  interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1) });

// --- inline-SVG layer helpers (data-layer groups, pivots in SVG units) ---
type G = SVGGElement & { dataset: DOMStringMap };
export const layer = (svg: Element, name: string) => svg.querySelector(`[data-layer="${name}"]`) as G | null;
function setTransform(g: G, extra: string) {
  if (g.dataset.orig === undefined) g.dataset.orig = g.getAttribute('transform') ?? '';
  g.setAttribute('transform', `${g.dataset.orig} ${extra}`.trim());
}
export function rotateLayer(svg: Element, name: string, deg: number, pivot?: [number, number]) {
  const g = layer(svg, name); if (!g) return;
  const a = SAFE[name] !== undefined ? clamp(deg, SAFE[name]) : deg;
  const px = pivot ? pivot[0] : +(g.dataset.pivotX ?? 0), py = pivot ? pivot[1] : +(g.dataset.pivotY ?? 0);
  setTransform(g, `rotate(${a} ${px} ${py})`);
}
export function translateLayer(svg: Element, name: string, dx: number, dy: number) {
  const g = layer(svg, name); if (g) setTransform(g, `translate(${dx} ${dy})`);
}
export function scaleLayer(svg: Element, name: string, s: number) {
  const g = layer(svg, name); if (!g) return;
  if (g.dataset.bb === undefined) { const b = g.getBBox(); g.dataset.bb = `${b.x + b.width / 2},${b.y + b.height / 2}`; }
  const [cx, cy] = g.dataset.bb.split(',').map(Number);
  setTransform(g, `translate(${cx} ${cy}) scale(${Math.max(0.0001, s)}) translate(${-cx} ${-cy})`);
  g.style.opacity = String(Math.min(1, s * 1.5));
}
export function showLayer(svg: Element, name: string, on: boolean) {
  const g = layer(svg, name); if (g) g.style.display = on ? '' : 'none';
}
export function opacityLayer(svg: Element, name: string, o: number) {
  const g = layer(svg, name); if (g) g.style.opacity = String(o);
}
