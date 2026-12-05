import rough from 'roughjs';
import { T } from '../theme';
const gen = rough.generator();
// Hand-drawn phone. Screen geometry is exported so footage crops and taps map into world space.
export type PhoneGeo = { cx: number; cy: number; screenH: number };
export const phoneScreen = (g: PhoneGeo) => {
  const k = g.screenH / 844, w = 390 * k;
  return { k, x: g.cx - w / 2, y: g.cy - g.screenH / 2, w, h: g.screenH };
};
export const cssToWorld = (g: PhoneGeo, x: number, y: number) => { const s = phoneScreen(g); return { x: s.x + x * s.k, y: s.y + y * s.k }; };

function rrect(x: number, y: number, w: number, h: number, r: number) {
  return `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;
}
export const Phone: React.FC<{ geo: PhoneGeo; children: React.ReactNode; style?: React.CSSProperties }> = ({ geo, children, style }) => {
  const s = phoneScreen(geo), pad = 14, r = 50;
  const paths = gen.toPaths(gen.path(rrect(2, 2, s.w + pad * 2 - 4, s.h + pad * 2 - 4, r), { seed: 41, roughness: 0.7, stroke: T.ink, strokeWidth: 3.2, fill: '#fff', fillStyle: 'solid' }));
  return (
    <div style={{ position: 'absolute', left: s.x - pad, top: s.y - pad, width: s.w + pad * 2, height: s.h + pad * 2, ...style }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', overflow: 'visible' }}>
        <g filter="url(#boil)">{paths.map((p, i) => <path key={i} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.strokeWidth} />)}</g>
      </svg>
      <div style={{ position: 'absolute', left: pad, top: pad, width: s.w, height: s.h, borderRadius: r - 12, overflow: 'hidden', background: '#fff' }}>{children}</div>
    </div>
  );
};
