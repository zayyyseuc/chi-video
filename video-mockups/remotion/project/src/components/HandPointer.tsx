import { T } from '../theme';
// Hand-drawn pointing hand; (x,y) is the fingertip. press 0..1 squashes it.
export const HandPointer: React.FC<{ x: number; y: number; rot?: number; press?: number; opacity?: number; size?: number }> = ({ x, y, rot = -18, press = 0, opacity = 1, size = 1 }) => (
  <svg width={120} height={150} viewBox="0 0 120 150" style={{ position: 'absolute', left: x - 34 * size, top: y - 6 * size, overflow: 'visible', opacity,
    transformOrigin: '34px 6px', transform: `scale(${size * (1 - press * 0.08)}) rotate(${rot}deg)` }}>
    <g filter="url(#boil)" stroke={T.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" fill="#fff">
      <path d="M26 70 V14 a8 8 0 0 1 16 0 V60 V48 a8 8 0 0 1 16 0 V62 V52 a8 8 0 0 1 16 0 V66 V58 a8 8 0 0 1 16 0 V96 c0 22 -14 38 -36 38 h-6 c-14 0 -24 -8 -32 -20 l-16 -28 a8 8 0 0 1 13 -9 l13 15 Z" />
    </g>
  </svg>
);
export const Ripple: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) =>
  t <= 0 || t >= 1 ? null : (
    <div style={{ position: 'absolute', left: x - 48 * t, top: y - 48 * t, width: 96 * t, height: 96 * t, borderRadius: '50%', border: `${5 * (1 - t) + 1}px solid ${T.lime}`, opacity: 1 - t * 0.6 }} />
  );
