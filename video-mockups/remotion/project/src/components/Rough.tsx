import rough from 'roughjs';
import { evolvePath } from '@remotion/paths';
import { T } from '../theme';

const gen = rough.generator();
export type Drawable = ReturnType<typeof gen.rectangle>;
export const R = {
  rect: (x: number, y: number, w: number, h: number, seed: number, o: object = {}) => gen.rectangle(x, y, w, h, { seed, roughness: 1.1, bowing: 0.8, stroke: T.ink, strokeWidth: 3, ...o }),
  line: (x1: number, y1: number, x2: number, y2: number, seed: number, o: object = {}) => gen.line(x1, y1, x2, y2, { seed, roughness: 0.9, stroke: T.ink, strokeWidth: 3, ...o }),
  circle: (x: number, y: number, d: number, seed: number, o: object = {}) => gen.circle(x, y, d, { seed, roughness: 0.8, stroke: T.ink, strokeWidth: 3, ...o }),
  arc: (x: number, y: number, w: number, h: number, a: number, b: number, seed: number, o: object = {}) => gen.arc(x, y, w, h, a, b, false, { seed, roughness: 0.9, stroke: T.ink, strokeWidth: 3, ...o }),
  linearPath: (pts: [number, number][], seed: number, o: object = {}) => gen.linearPath(pts, { seed, roughness: 0.9, stroke: T.ink, strokeWidth: 3, ...o }),
  polygon: (pts: [number, number][], seed: number, o: object = {}) => gen.polygon(pts, { seed, roughness: 0.9, stroke: T.ink, strokeWidth: 3, ...o }),
};

// Draws rough shapes; strokes draw on with progress p (BRIEF drawOn), fills fade in with p.
export const RoughShapes: React.FC<{ shapes: Drawable[]; p: number }> = ({ shapes, p }) => (
  <>
    {shapes.flatMap((s, i) => gen.toPaths(s).map((pi, j) => {
      if (p <= 0) return null;
      if (pi.fill && pi.fill !== 'none' && (!pi.stroke || pi.stroke === 'none'))
        return <path key={`${i}-${j}`} d={pi.d} fill={pi.fill} opacity={p} />;
      const ev = p < 1 ? evolvePath(p, pi.d) : null;
      return <path key={`${i}-${j}`} d={pi.d} fill="none" stroke={pi.stroke} strokeWidth={pi.strokeWidth} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={ev?.strokeDasharray} strokeDashoffset={ev?.strokeDashoffset} />;
    }))}
  </>
);
