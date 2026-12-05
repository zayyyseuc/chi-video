// Stage-level effects: lift a piece of the recording out of the screen, keycaps, labels, annotations.
import React from 'react';
import { AbsoluteFill, Freeze, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';
import rough from 'roughjs';
import { Footage, Rect, clamp } from './footage';
import { ANNOTATION_FONT, INK, LIME, PAPER } from './theme';
import { screenGeometry } from './Screen';

export const Paper: React.FC = () => <AbsoluteFill style={{ background: PAPER }} />;

/** Crop of the recording (frozen at clip frame `at`) that peels off the screen and flies to (tx, ty). */
// eslint-disable-next-line
export const LiftRect: React.FC<{ footage: Footage; rect: Rect; at: number; start: number; screen: { x: number; y: number; width: number }; from: number; tx: number; ty: number; scale?: number; rot?: number; cam?: { z: number; ox: number; oy: number } }> =
  ({ footage, rect, at, start, screen, from, tx, ty, scale = 1.4, rot = -2, cam = { z: 1, ox: 0, oy: 0 } }) => {
    const frame = useCurrentFrame(); const { fps } = useVideoConfig();
    if (frame < from) return null;
    const g = screenGeometry(footage, screen.width);
    // Start exactly over the element as the camera shows it at that moment.
    const sx = screen.x + g.border + g.pad + (rect.x * cam.z + cam.ox) * g.k, sy = screen.y + g.border + g.pad + g.bar + (rect.y * cam.z + cam.oy) * g.k;
    const s = spring({ frame: frame - from, fps, config: { damping: 15, stiffness: 120 } });
    const x = sx + (tx - sx) * s, y = sy + (ty - sy) * s, sc = cam.z + (scale - cam.z) * s;
    const w = rect.w * g.k, h = rect.h * g.k;
    return (
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${sc}) rotate(${rot * s}deg)`, transformOrigin: '0 0',
        overflow: 'hidden', borderRadius: 8, boxShadow: `0 ${18 * s}px ${36 * s}px -14px rgba(0,0,0,.45)`, outline: `${3 * s}px solid ${INK}` }}>
        <div style={{ position: 'absolute', left: -rect.x * g.k, top: -rect.y * g.k, width: footage.css.width * g.k, height: footage.css.height * g.k }}>
          <Freeze frame={at}><OffthreadVideo src={staticFile(`footage/${footage.clip}.mp4`)} muted style={{ width: '100%', height: '100%' }} /></Freeze>
        </div>
      </div>
    );
  };

/** Keycaps that pop up for keyboard events. */
export const KeyCaps: React.FC<{ footage: Footage; start: number; x: number; y: number }> = ({ footage, start, x, y }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const keys = footage.events.filter((e) => e.type === 'key') as { t: number; key: string }[];
  const live = keys.filter((k) => { const d = frame - start - Math.round(k.t * 30); return d >= 0 && d < 24; });
  return <>{live.map((k, i) => {
    const d = frame - start - Math.round(k.t * 30);
    const s = spring({ frame: d, fps, config: { damping: 11, stiffness: 200, mass: 0.5 } });
    const o = interpolate(d, [16, 24], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return <div key={k.t} style={{ position: 'absolute', left: x + i * 10, top: y, transform: `scale(${s}) translateY(${(1 - s) * 20}px)`, opacity: o,
      font: '600 30px Geist', padding: '10px 22px', background: '#fff', border: `3px solid ${INK}`, borderRadius: 12, boxShadow: `0 6px 0 ${INK}` }}>{k.key === 'Escape' ? 'esc' : k.key}</div>;
  })}</>;
};

/** Label that pops when a tap/click with a given label happens (e.g. preset names). */
export const TapLabels: React.FC<{ footage: Footage; start: number; labels: Record<string, string>; x: number; y: number }> = ({ footage, start, labels, x, y }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const evs = footage.events.filter((e) => 'label' in e && labels[(e as { label: string }).label]) as { t: number; label: string }[];
  const cur = [...evs].reverse().find((e) => frame - start >= Math.round(e.t * 30));
  if (!cur) return null;
  const d = frame - start - Math.round(cur.t * 30);
  const s = spring({ frame: d, fps, config: { damping: 13, stiffness: 190, mass: 0.6 } });
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: '0 50%', opacity: s,
    font: `700 44px ${ANNOTATION_FONT}`, color: INK }}><Highlight k={clamp((d - 4) / 12, 0, 1)}>{labels[cur.label]}</Highlight></div>;
};

/** Text with a lime highlighter stroke drawn under it. */
export const Highlight: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <span style={{ position: 'relative', display: 'inline-block', padding: '0 6px' }}>
    <span style={{ position: 'absolute', left: 0, right: `${(1 - k) * 100}%`, bottom: '0.08em', height: '0.5em', background: LIME, zIndex: 0, borderRadius: 4 }} />
    <span style={{ position: 'relative' }}>{children}</span>
  </span>
);

/** On-screen annotation with an optional drawn arrow. */
export const Annotation: React.FC<{ from: number; x: number; y: number; text: string; arrow?: [number, number, number, number]; size?: number }> = ({ from, x, y, text, arrow, size = 46 }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const d = React.useMemo(() => { if (!arrow) return ''; const [x1, y1, x2, y2] = arrow; const gen = rough.generator();
    return gen.toPaths(gen.curve([[x1, y1], [(x1 + x2) / 2, Math.min(y1, y2) - 40], [x2, y2]], { roughness: 1, strokeWidth: 3, seed: 3 }))[0]?.d ?? ''; }, [arrow]);
  if (frame < from) return null;
  const s = spring({ frame: frame - from, fps, config: { damping: 14, stiffness: 160 } });
  const k = clamp((frame - from - 6) / 18, 0, 1);
  const head = arrow ? (() => { const [, , x2, y2] = arrow; return `M${x2 - 16} ${y2 - 10} L${x2} ${y2} L${x2 - 6} ${y2 - 18}`; })() : '';
  return (
    <>
      {arrow && k > 0 && <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'visible' }}>
        <path d={d} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" {...evolvePath(k, d)} />
        {k >= 1 && <path d={head} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>}
      <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 50%', font: `700 ${size}px ${ANNOTATION_FONT}`, color: INK, whiteSpace: 'nowrap' }}>
        <Highlight k={clamp((frame - from - 10) / 14, 0, 1)}>{text}</Highlight>
      </div>
    </>
  );
};
