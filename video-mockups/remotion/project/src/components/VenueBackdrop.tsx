import { Box, T } from '../theme';
import { InlineSvg } from './InlineSvg';

export type VenueSpec = { venue: string; off: number; floor: number; dim: number; mask: 'A' | 'E' | null; venue_hide: string[] };
// BRIEF §4 VenueBackdrop: placement derived from the LinScene box so Lin's feet land on the venue floor.
export const VenueBackdrop: React.FC<{ spec: VenueSpec; box: Box; linScene: string; dim?: number; pan?: number; apply?: (svg: SVGSVGElement, f: number) => void }> = ({ spec, box, linScene, dim, pan = 0, apply }) => {
  const ls = box.h / T.lin.vbH;
  const vs = 1.44 * ls;
  const feetY = box.y + (T.linFeet[linScene] + 20) * ls;
  const left = -spec.off * vs + pan;
  const top = feetY - spec.floor * vs;
  const mask = spec.mask === 'A' ? 'linear-gradient(to right, black 950px, transparent 1120px)' : spec.mask === 'E' ? 'linear-gradient(to right, black 560px, transparent 780px)' : undefined;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: dim ?? spec.dim, WebkitMaskImage: mask, maskImage: mask }}>
      <InlineSvg path={`chi-venue/svg/${spec.venue}.svg`} style={{ position: 'absolute', left, top, width: 1280 * vs, height: 720 * vs }}
        apply={(svg, f) => { for (const l of spec.venue_hide) { const g = svg.querySelector(`[data-layer="${l}"]`) as SVGGElement | null; if (g) g.style.display = 'none'; } apply?.(svg, f); }} />
    </div>
  );
};
