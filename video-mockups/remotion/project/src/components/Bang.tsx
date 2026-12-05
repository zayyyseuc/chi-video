import { T } from '../theme';
// App-style warning badge: black circle, white "!" (BRIEF §1)
export const Bang: React.FC<{ x: number; y: number; s: number; d?: number }> = ({ x, y, s, d = 44 }) => (
  <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: T.ink, color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 ${d * 0.64}px Geist, sans-serif`, transform: `scale(${s})`, opacity: Math.min(1, s * 1.5) }}>!</div>
);
