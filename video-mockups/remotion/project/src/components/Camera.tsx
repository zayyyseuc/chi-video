import { useCurrentFrame } from 'remotion';
import { CamKey, camera } from '../motion';
// Everything inside is a 1920×1080 "world"; the camera frames part of it.
// A very slow drift (±3 px) keeps held shots alive without looking handheld.
export const Camera: React.FC<{ keys: CamKey[]; children: React.ReactNode }> = ({ keys, children }) => {
  const f = useCurrentFrame();
  const c = camera(f, keys);
  const dx = Math.sin(f / 53) * 3, dy = Math.cos(f / 71) * 2;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0',
        transform: `translate(960px, 540px) scale(${c.z}) translate(${-c.x + dx}px, ${-c.y + dy}px)` }}>
        {children}
      </div>
    </div>
  );
};
export const worldToScreen = (f: number, keys: CamKey[], x: number, y: number) => {
  const c = camera(f, keys); return { x: (x - c.x) * c.z + 960, y: (y - c.y) * c.z + 540 };
};
