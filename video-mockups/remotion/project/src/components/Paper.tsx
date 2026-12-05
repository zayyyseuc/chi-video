import { AbsoluteFill } from 'remotion';
import { T } from '../theme';
// Paper white + 3% static grain (BRIEF §1)
export const Paper: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: T.paper }}>
    {children}
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.03, mixBlendMode: 'multiply' }}>
      <svg width="100%" height="100%"><filter id="paper-grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#paper-grain)" /></svg>
    </AbsoluteFill>
  </AbsoluteFill>
);
