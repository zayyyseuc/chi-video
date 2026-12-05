import { interpolate, useCurrentFrame } from 'remotion';
import { Box, LIN_PIVOT_X, T } from '../theme';
import { LinScene, Pose } from './LinScene';
import { addBody, Body, BODY0 } from '../acting';

// One continuous Lin across several drawn poses. Each segment is a Lin scene; switching between
// them is a poseSwap (8-frame crossfade + new pose drops 6 px). The feet stay on the same screen
// spot: every scene is placed so its body pivot lands on `anchorX`.
export type Segment = { scene: string; from: number; hide?: string[]; popAt?: Record<string, number>; pose?: (f: number) => Pose; mirror?: boolean };
export const LinActor: React.FC<{ segments: Segment[]; anchorX: number; top: number; h: number; body?: (f: number) => Body; swap?: number }> = ({ segments, anchorX, top, h, body, swap = 8 }) => {
  const f = useCurrentFrame();
  const s = h / T.lin.vbH;
  return (
    <>
      {segments.map((seg, i) => {
        const next = segments[i + 1];
        const fadeIn = i === 0 ? 1 : interpolate(f, [seg.from, seg.from + swap], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const fadeOut = next ? interpolate(f, [next.from, next.from + swap], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
        const o = Math.min(fadeIn, fadeOut);
        if (o <= 0) return null;
        const drop = i === 0 ? 0 : interpolate(f, [seg.from, seg.from + 10], [-6, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const box: Box = { x: anchorX - (LIN_PIVOT_X[seg.scene] - T.lin.vbX) * s, y: top, h };
        // feet differ slightly per scene; align them to the first scene's feet
        const dy = (T.linFeet[segments[0].scene] - T.linFeet[seg.scene]) * s;
        return <LinScene key={seg.scene + i} scene={seg.scene} box={{ ...box, y: top + dy }} opacity={o} hide={seg.hide} popAt={seg.popAt} pose={seg.pose} mirror={seg.mirror}
          body={(fr) => addBody(body?.(fr) ?? BODY0, { y: -drop })} />;
      })}
    </>
  );
};
