// A recorded clip inside a hand-drawn phone or browser, with the automatic camera and overlays.
import React from 'react';
import { Freeze, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';
import rough from 'roughjs';
import { buildCamera, CameraOptions } from './camera';
import { Footage, FootageEvent, Rect, clamp, fr, isPointer } from './footage';
import { INK, LIME, PAPER } from './theme';

export type Overlay = (ctx: { frame: number; css: { width: number; height: number } }) => React.ReactNode;

type Props = {
  footage: Footage;
  x: number; y: number; width: number;          // outer frame position/width on the 1920×1080 stage
  start?: number;                                // stage frame the clip starts playing
  camera?: CameraOptions;
  circles?: { mark: string; until?: number }[];  // hand-drawn circles round a mark's rects
  spotlight?: { mark: string; from?: number; to?: number }[]; // dim everything except the mark's rect
  url?: string;                                  // browser address bar text
  overlay?: Overlay;                             // extra layers in CSS px, moved by the camera
};

const BAR = 46; // browser toolbar height

export function screenGeometry(footage: Footage, width: number) {
  const mobile = footage.device === 'mobile';
  const pad = mobile ? 12 : 0, bar = mobile ? 0 : BAR, border = 3;
  const inner = width - 2 * (pad + border);
  const k = inner / footage.css.width;
  const innerH = footage.css.height * k;
  return { mobile, pad, bar, border, inner, k, innerH, height: innerH + 2 * (pad + border) + bar };
}

export const FootageScreen: React.FC<Props> = ({ footage, x, y, width, start = 0, camera, circles = [], spotlight = [], url, overlay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = screenGeometry(footage, width);
  const f = frame - start;                         // clip-relative frame
  const last = footage.duration_frames - 1;
  const cam = React.useMemo(() => buildCamera(footage, camera), [footage, camera]);
  const t = cam.transform(clamp(f, 0, 100000));

  // Entrance + a small tilt while the page scrolls.
  const enter = spring({ frame: frame - (start - 14), fps, config: { damping: 200 } });
  const tilt = footage.events.filter((e) => e.type === 'scroll').reduce((acc, e) => {
    const a = fr(e.t), b = fr((e as Extract<FootageEvent, { type: 'scroll' }>).t1);
    if (f < a || f > b + 8) return acc;
    return acc + Math.sin(Math.PI * clamp((f - a) / (b - a + 8), 0, 1)) * -1.4;
  }, 0);

  const video = <OffthreadVideo src={staticFile(`footage/${footage.clip}.mp4`)} muted style={{ width: footage.css.width, height: footage.css.height, display: 'block' }} />;
  // Before the clip starts: its first frame. While playing: offset by `start`. After the end: its last frame.
  const playing = f < 0 ? <Freeze frame={0}>{video}</Freeze>
    : f >= last ? <Freeze frame={last}>{video}</Freeze>
    : <Sequence from={start} layout="none">{video}</Sequence>;

  return (
    <div style={{ position: 'absolute', left: x, top: y, width, height: g.height,
      transform: `translateY(${(1 - enter) * 180}px) rotate(${tilt}deg)`, opacity: enter,
      border: `${g.border}px solid ${INK}`, borderRadius: g.mobile ? 58 : 16, background: '#fff', padding: g.pad,
      boxShadow: '0 30px 60px -30px rgba(0,0,0,.35)', boxSizing: 'border-box' }}>
      {!g.mobile && (
        <div style={{ height: BAR, display: 'flex', alignItems: 'center', gap: 9, padding: '0 16px', borderBottom: `${g.border}px solid ${INK}` }}>
          {[0, 1, 2].map((i) => <span key={i} style={{ width: 13, height: 13, borderRadius: 99, border: `2.5px solid ${INK}` }} />)}
          <span style={{ marginLeft: 14, flex: 1, height: 26, border: `2.5px solid ${INK}`, borderRadius: 99, font: '500 15px Geist', display: 'flex', alignItems: 'center', padding: '0 14px', color: '#444' }}>{url}</span>
        </div>
      )}
      <div style={{ width: g.inner, height: g.innerH, overflow: 'hidden', borderRadius: g.mobile ? 44 : '0 0 12px 12px', position: 'relative' }}>
        <div style={{ width: footage.css.width, height: footage.css.height, transform: `scale(${g.k})`, transformOrigin: '0 0' }}>
          <div style={{ width: footage.css.width, height: footage.css.height, transform: t.css, transformOrigin: '0 0', position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, transform: `scale(${footage.css.width / footage.css.width})` }}>{playing}</div>
            {spotlight.map((s, i) => <Spotlight key={i} footage={footage} f={f} {...s} />)}
            {circles.map((c, i) => <Circles key={i} footage={footage} f={f} {...c} />)}
            {overlay?.({ frame: f, css: footage.css })}
            <Pointer footage={footage} f={f} zoom={t.z} />
          </div>
        </div>
      </div>
    </div>
  );
};

/** Hand (mobile) or arrow cursor (desktop) that travels to each tap/click, presses, and leaves a ripple. */
const Pointer: React.FC<{ footage: Footage; f: number; zoom: number }> = ({ footage, f, zoom }) => {
  const taps = footage.events.filter(isPointer);
  if (!taps.length) return null;
  const mobile = footage.device === 'mobile';
  const travel = 16;
  const W = footage.css.width, H = footage.css.height;
  let px = W * 0.82, py = H * 1.05, press = 0;
  for (let i = 0; i < taps.length; i++) {
    const e = taps[i], at = fr(e.t);
    const prev = i === 0 ? { x: W * 0.82, y: H * 1.05 } : { x: taps[i - 1].x, y: taps[i - 1].y };
    if (f >= at - travel) {
      const k = clamp((f - (at - travel)) / travel, 0, 1), s = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      // Slight arc.
      px = prev.x + (e.x - prev.x) * s; py = prev.y + (e.y - prev.y) * s - Math.sin(Math.PI * s) * 30;
      if (f >= at && f < at + 6) press = 1 - Math.abs(f - at - 3) / 3;
    }
  }
  const lastF = fr(taps[taps.length - 1].t);
  const opacity = interpolate(f, [fr(taps[0].t) - travel - 8, fr(taps[0].t) - travel, lastF + 30, lastF + 42], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const size = (mobile ? 46 : 30) / Math.sqrt(zoom);
  return (
    <>
      {taps.map((e, i) => <Ripple key={i} x={e.x} y={e.y} f={f - fr(e.t)} r={(mobile ? 30 : 22) / Math.sqrt(zoom)} />)}
      <div style={{ position: 'absolute', left: px, top: py, opacity, transform: `scale(${1 - press * 0.15})`, transformOrigin: '0 0', pointerEvents: 'none' }}>
        {mobile ? <Hand size={size} /> : <Arrow size={size} />}
      </div>
    </>
  );
};

const Ripple: React.FC<{ x: number; y: number; f: number; r: number }> = ({ x, y, f, r }) => {
  if (f < 0 || f > 16) return null;
  const k = f / 16, rr = r * (0.3 + k);
  return <div style={{ position: 'absolute', left: x - rr, top: y - rr, width: rr * 2, height: rr * 2, borderRadius: 999, border: `4px solid ${LIME}`, boxShadow: `0 0 0 2px ${INK}`, opacity: 1 - k }} />;
};

const Hand: React.FC<{ size: number }> = ({ size }) => (
  // Tip of the index finger is the hotspot (top-left of the box).
  <svg width={size} height={size * 1.25} viewBox="0 0 40 50" style={{ transform: 'translate(-8px,-2px)', overflow: 'visible' }}>
    <path d="M9 2c2.6 0 4 1.7 4 4.2V20l1.3-.6c2.4-1 4.7.3 5 2.6l.2.9 1.3-.5c2.3-.8 4.6.4 5 2.7l.2 1 1.3-.4c2.4-.6 4.4 1 4.4 3.4V36c0 7-4.8 12-11.8 12h-3.1c-4.2 0-7.3-1.8-9.6-5.2L2 33.4c-1.3-1.9-.8-4.4 1.2-5.5 1.8-1 3.9-.4 5 1.2V6.2C5.2 3.7 6.5 2 9 2z" fill="#fff" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M13 20v8M19.5 22.5v6M26 25v5" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
  </svg>
);
const Arrow: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 20 28" style={{ overflow: 'visible' }}>
    <path d="M1 1l17 16.5-7.6.6 4.4 8.6-3.6 1.8-4.4-8.7L1 25z" fill={INK} stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

/** Hand-drawn ellipses around each rect of a mark, drawn on one after another. */
const Circles: React.FC<{ footage: Footage; f: number; mark: string; until?: number }> = ({ footage, f, mark, until }) => {
  const m = footage.events.find((e) => e.type === 'mark' && e.label === mark) as Extract<FootageEvent, { type: 'mark' }> | undefined;
  const paths = React.useMemo(() => {
    if (!m?.rects) return [];
    const gen = rough.generator();
    return m.rects.map((r, i) => gen.toPaths(gen.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w + 22, r.h + 18, { roughness: 1.4, strokeWidth: 2.4, stroke: INK, seed: 7 + i, disableMultiStroke: false }))[0]?.d ?? '');
  }, [m]);
  if (!m) return null;
  const at = fr(m.t) + 6, end = until ?? fr(m.t) + 120;
  const fade = interpolate(f, [end, end + 10], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: footage.css.width, height: footage.css.height, overflow: 'visible', opacity: fade }}>
      {paths.map((d, i) => {
        const k = clamp((f - at - i * 8) / 16, 0, 1);
        if (k <= 0 || !d) return null;
        const { strokeDasharray, strokeDashoffset } = evolvePath(k, d);
        return <path key={i} d={d} fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />;
      })}
    </svg>
  );
};

/** Paper-coloured veil over the screen with a hole round the mark's first rect. */
const Spotlight: React.FC<{ footage: Footage; f: number; mark: string; from?: number; to?: number }> = ({ footage, f, mark, from, to }) => {
  const m = footage.events.find((e) => e.type === 'mark' && e.label === mark) as Extract<FootageEvent, { type: 'mark' }> | undefined;
  if (!m?.rects?.length) return null;
  const r: Rect = m.rects[0], a = from ?? fr(m.t) + 4, b = to ?? a + 90;
  const o = interpolate(f, [a, a + 10, b, b + 12], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (o <= 0) return null;
  const p = 8;
  return <div style={{ position: 'absolute', left: r.x - p, top: r.y - p, width: r.w + 2 * p, height: r.h + 2 * p, borderRadius: 10,
    boxShadow: `0 0 0 3px ${LIME}, 0 0 0 4000px rgba(250,248,243,${0.72 * o})`, opacity: o }} />;
};
