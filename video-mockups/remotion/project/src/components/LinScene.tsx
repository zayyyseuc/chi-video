import { interpolate, useCurrentFrame } from 'remotion';
import { Box, LIN_PIVOT_X, T } from '../theme';
import { InlineSvg } from './InlineSvg';
import { pop, rotateLayer, scaleLayer, showLayer, translateLayer } from '../lib';
import { Body, BODY0 } from '../acting';

export type Pose = Partial<Record<'head' | 'armA' | 'armB' | 'foreA' | 'foreB' | 'legA' | 'legB' | 'torso', number>>;
const POSE_LAYER = { head: 'lin-head', armA: 'lin-arm-a', armB: 'lin-arm-b', foreA: 'lin-forearm-a', foreB: 'lin-forearm-b', legA: 'lin-leg-a', legB: 'lin-leg-b', torso: 'lin-torso' } as const;

// BRIEF §4 LinScene. Joint angles are clamped to the measured safe range in rotateLayer.
// `body` moves the whole drawing about Lin's feet (walk, lean, recoil, hop, shrink).
export const LinScene: React.FC<{
  scene: string; box: Box; pose?: (f: number) => Pose; body?: (f: number) => Body; hide?: string[]; popAt?: Record<string, number>;
  enter?: 'wipe' | 'none'; enterAt?: number; breathe?: number | false; torsoBreathe?: boolean; opacity?: number; mirror?: boolean;
}> = ({ scene, box, pose, body, hide = [], popAt = {}, enter = 'none', enterAt = 0, breathe = 72, torsoBreathe = false, opacity = 1, mirror = false }) => {
  const frame = useCurrentFrame();
  const s = box.h / T.lin.vbH;
  const w = T.lin.vbW * s;
  const wipe = enter === 'wipe' ? interpolate(frame, [enterAt, enterAt + 18], [100, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const b = body?.(frame) ?? BODY0;
  const ox = (LIN_PIVOT_X[scene] - T.lin.vbX) * s;
  const oy = (T.linFeet[scene] - T.lin.vbY) * s;
  return (
    <InlineSvg
      path={`chi-lin/svg/${scene}.svg`}
      style={{ position: 'absolute', left: box.x, top: box.y, width: w, height: box.h, clipPath: `inset(${wipe}% 0 0 0)`, opacity,
        transformOrigin: `${ox}px ${oy}px`, transform: `translate(${b.x}px, ${b.y}px) rotate(${b.rot}deg) scale(${b.sx * (mirror ? -1 : 1)}, ${b.sy})` }}
      apply={(svg, f) => {
        for (const l of hide) showLayer(svg, l, false);
        for (const [l, at] of Object.entries(popAt)) scaleLayer(svg, l, pop(f, at));
        const phase = breathe === false ? 0 : (f / breathe) * Math.PI * 2;
        const p = pose?.(f) ?? {};
        for (const [k, name] of Object.entries(POSE_LAYER)) {
          const idle = k === 'head' && breathe !== false ? 1.2 * Math.sin(phase + 1) : 0;
          const angle = p[k as keyof Pose];
          if (k === 'torso' && torsoBreathe && angle === undefined) {
            translateLayer(svg, name, 0, (1.2 / s) * Math.sin(phase));
          } else {
            rotateLayer(svg, name, (angle ?? 0) + idle);
          }
        }
      }}
    />
  );
};
