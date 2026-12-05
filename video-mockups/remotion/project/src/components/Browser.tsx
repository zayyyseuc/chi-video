import { random } from 'remotion';
import { R, RoughShapes, Drawable } from './Rough';
import { T } from '../theme';

export type BrowserKind = 'schedule' | 'stairs' | 'noise' | 'tinytext';
const WW = 420, WH = 300;

// Hand-drawn placeholder contents (BRIEF S02). All in window-local px.
function contents(kind: BrowserKind, seed: number): Drawable[] {
  const thin = { strokeWidth: 1.6 };
  switch (kind) {
    case 'schedule': {
      const out: Drawable[] = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
        const filled = random(`sch-${seed}-${r}-${c}`) > 0.55;
        out.push(R.rect(24 + c * 76, 60 + r * 56, 68, 46, seed + r * 9 + c, { ...thin, ...(filled ? { fill: T.grey, fillStyle: 'solid' } : {}) }));
      }
      return out;
    }
    case 'stairs': {
      const steps: [number, number][] = [[70, 256]];
      for (let i = 0; i < 6; i++) { const [x, y] = steps[steps.length - 1]; steps.push([x, y - 26], [x + 34, y - 26]); }
      return [R.rect(28, 58, 364, 220, seed, thin), R.linearPath(steps, seed + 1), R.line(70, 256, 300, 256, seed + 2), R.circle(330, 110, 26, seed + 3, thin)];
    }
    case 'noise':
      return [
        R.polygon([[120, 135], [150, 135], [195, 95], [195, 215], [150, 175], [120, 175]], seed, { fill: T.ink, fillStyle: 'solid' }),
        R.arc(205, 155, 70, 90, -Math.PI / 3, Math.PI / 3, seed + 1),
        R.arc(205, 155, 130, 160, -Math.PI / 3, Math.PI / 3, seed + 2),
        R.arc(205, 155, 190, 230, -Math.PI / 3, Math.PI / 3, seed + 3),
      ];
    case 'tinytext': {
      const out: Drawable[] = [];
      for (let i = 0; i < 15; i++) {
        const len = 120 + random(`tt-${seed}-${i}`) * 230;
        out.push(R.line(30, 64 + i * 14, 30 + len, 64 + i * 14, seed + i, { stroke: T.mid, strokeWidth: 3, roughness: 0.4 }));
      }
      return out;
    }
  }
}

export const Browser: React.FC<{ kind: BrowserKind; seed: number; frameP: number; contentP: number }> = ({ kind, seed, frameP, contentP }) => {
  const chrome = [R.rect(2, 2, WW - 4, WH - 4, seed, { fill: '#FFFFFF', fillStyle: 'solid' }), R.line(4, 40, WW - 4, 40, seed + 1),
    R.circle(24, 21, 12, seed + 2, { strokeWidth: 2 }), R.circle(44, 21, 12, seed + 3, { strokeWidth: 2 }), R.circle(64, 21, 12, seed + 4, { strokeWidth: 2 })];
  return (
    <svg width={WW} height={WH} viewBox={`0 0 ${WW} ${WH}`} style={{ overflow: 'visible' }}>
      <g filter="url(#boil)">
        <RoughShapes shapes={chrome} p={frameP} />
        <RoughShapes shapes={contents(kind, seed + 10)} p={contentP} />
      </g>
    </svg>
  );
};
export const BROWSER_SIZE = { w: WW, h: WH };
