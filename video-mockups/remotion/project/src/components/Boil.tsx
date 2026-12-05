import { useCurrentFrame } from 'remotion';
// Line boil for OUR drawn lines only (BRIEF §1): new seed every 4 frames, scale 1.4.
export const BoilDefs = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }}>
      <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={Math.floor(frame / 4) % 50} />
        <feDisplacementMap in="SourceGraphic" scale={1.4} />
      </filter>
    </svg>
  );
};
