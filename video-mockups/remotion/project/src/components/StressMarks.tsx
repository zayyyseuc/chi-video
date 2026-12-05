import { useCurrentFrame } from 'remotion';
import { R, RoughShapes } from './Rough';
import { drawProgress } from '../lib';
// Our own little anxiety doodles beside Lin's head (boiled lines, not part of her drawing).
export const StressMarks: React.FC<{ x: number; y: number; at: number; out?: number }> = ({ x, y, at, out = 9999 }) => {
  const f = useCurrentFrame();
  const p = drawProgress(f, at, 10) * (f > out ? Math.max(0, 1 - (f - out) / 8) : 1);
  const jit = Math.sin(f * 1.7) * 2;
  const L = [R.line(0, 0, -26, -18, 51, { strokeWidth: 3.5 }), R.line(-6, 20, -36, 18, 52, { strokeWidth: 3.5 }), R.line(170, -6, 196, -24, 53, { strokeWidth: 3.5 }), R.line(176, 16, 206, 14, 54, { strokeWidth: 3.5 })];
  return (
    <svg style={{ position: 'absolute', left: x, top: y + jit, overflow: 'visible' }} width={1} height={1}>
      <g filter="url(#boil)"><RoughShapes shapes={L} p={p} /></g>
    </svg>
  );
};
