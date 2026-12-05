// Inline SVG from public/ with per-frame control of its data-layer groups (hide, pop, rotate).
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { continueRender, delayRender, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const cache = new Map<string, Promise<string>>();
const load = (src: string) => { if (!cache.has(src)) cache.set(src, fetch(staticFile(src)).then((r) => r.text())); return cache.get(src)!; };

export type LayerAnim = {
  hide?: string[];                              // display:none for the whole shot
  popAt?: Record<string, number>;               // layer → frame it springs in (hidden before)
  rotate?: Record<string, number>;              // layer → degrees around data-pivot-x/y
  limits?: Record<string, number>;              // layer → max |degrees|
  transform?: Record<string, { x?: number; y?: number; rotate?: number; sx?: number; sy?: number; opacity?: number }>;
};

type PrepareSvg = (svg: SVGSVGElement) => void;

export const InlineSvg: React.FC<{ src: string; style?: React.CSSProperties; anim?: LayerAnim; prepare?: PrepareSvg }> = ({ src, style, anim, prepare }) => {
  const [text, setText] = useState<string | null>(null);
  const [handle] = useState(() => delayRender('svg ' + src));
  const ref = useRef<HTMLDivElement>(null);
  const prepared = useRef<SVGSVGElement | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  useEffect(() => { load(src).then((t) => { setText(t); continueRender(handle); }); }, [src, handle]);

  useLayoutEffect(() => {
    const root = ref.current; if (!root || !text) return;
    const svg = root.querySelector('svg');
    if (svg && prepare && prepared.current !== svg) {
      prepare(svg);
      prepared.current = svg;
    }
    const q = (n: string) => root.querySelector<SVGGElement>(`[data-layer="${n}"]`);
    // Keep the group's own transform from the file and add ours after it.
    const base = (g: SVGGElement) => { if (g.dataset.baseTransform === undefined) g.dataset.baseTransform = g.getAttribute('transform') ?? ''; return g.dataset.baseTransform; };
    for (const n of anim?.hide ?? []) { const g = q(n); if (g) g.style.display = 'none'; }
    for (const [n, at] of Object.entries(anim?.popAt ?? {})) {
      const g = q(n); if (!g) continue;
      const s = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 180, mass: 0.6 } });
      const b = g.getBBox(); const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      g.setAttribute('transform', `${base(g)} translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`);
      g.style.opacity = frame < at ? '0' : '1';
    }
    for (const [n, deg] of Object.entries(anim?.rotate ?? {})) {
      const g = q(n); if (!g) continue;
      const lim = anim?.limits?.[n] ?? 90; const d = Math.max(-lim, Math.min(lim, deg));
      g.setAttribute('transform', `${base(g)} rotate(${d} ${g.dataset.pivotX ?? 0} ${g.dataset.pivotY ?? 0})`);
    }
    for (const [n, pose] of Object.entries(anim?.transform ?? {})) {
      const g = q(n);
      if (!g) continue;
      const { x = 0, y = 0, rotate = 0, sx = 1, sy = 1, opacity = 1 } = pose;
      const px = Number(g.dataset.pivotX ?? 0), py = Number(g.dataset.pivotY ?? 0);
      const limit = anim?.limits?.[n] ?? 90;
      const angle = Math.max(-limit, Math.min(limit, rotate));
      g.setAttribute('transform', `${base(g)} translate(${x} ${y}) translate(${px} ${py}) rotate(${angle}) scale(${sx} ${sy}) translate(${-px} ${-py})`);
      g.style.opacity = String(opacity);
    }
  });
  return <div ref={ref} style={style} dangerouslySetInnerHTML={text ? { __html: text.replace('<svg ', '<svg width="100%" height="100%" ') } : undefined} />;
};

// Lin: viewBox -20 -20 764 591. Safe rotations from the pack's tests.
export const LIN_LIMITS = { 'lin-head': 12, 'lin-arm-a': 8, 'lin-arm-b': 8, 'lin-forearm-a': 12, 'lin-forearm-b': 12 };
export const LIN_FEET: Record<string, number> = { '01-arrival': 523, '02-access-preferences': 522, '03-session-choice': 523, '04-compare-programs': 522, '05-elevator-route': 527, '06-quiet-room': 515, '07-transition-time': 502, '08-access-faq': 507, '09-display-text': 515, '10-voiceover': 514, '11-keyboard': 514, '12-language-rtl': 515, '13-captioned-talk': 516, '14-save-researcher': 518, '15-ask-chi': 512, '16-greet-attendee': 512 };
export type Box = { x: number; y: number; h: number };

export const Lin: React.FC<{ scene: string; box: Box; anim?: LayerAnim; prepare?: PrepareSvg }> = ({ scene, box, anim, prepare }) => (
  <InlineSvg src={`lin/${scene}.svg`} prepare={prepare} anim={{ ...anim, hide: ['stage-ground', ...(anim?.hide ?? [])], limits: { ...LIN_LIMITS, ...anim?.limits } }}
    style={{ position: 'absolute', left: box.x, top: box.y, height: box.h, width: (box.h * 764) / 591 }} />
);

/** Venue placed so its floor meets Lin's feet (BRIEF 4.4). */
export const Venue: React.FC<{ venue: string; lin: string; box: Box; off: number; floor?: number; dim?: number; fadeFrom?: number; fadeTo?: number; anim?: LayerAnim; pan?: number }> = ({ venue, lin, box, off, floor = 577, dim = 1, fadeFrom, fadeTo, anim, pan = 0 }) => {
  const ls = box.h / 591, vs = 1.44 * ls, feetY = box.y + (LIN_FEET[lin] + 20) * ls;
  const left = -off * vs + pan, top = feetY - floor * vs;
  const mask = fadeFrom !== undefined ? `linear-gradient(to right, black ${fadeFrom - left}px, transparent ${(fadeTo ?? fadeFrom + 160) - left}px)` : undefined;
  return <InlineSvg src={`venue/${venue}.svg`} anim={anim}
    style={{ position: 'absolute', left, top, width: 1280 * vs, height: 720 * vs, opacity: dim, WebkitMaskImage: mask, maskImage: mask }} />;
};
