import React from 'react';
import { Easing, Img, staticFile, useCurrentFrame } from 'remotion';
import { Footage } from '../components/Footage';
import { LinScene } from '../components/LinScene';
import { Phone, type PhoneGeo } from '../components/Phone';
import { R, RoughShapes } from '../components/Rough';
import { arc, EASE, prog, tween } from '../motion';
import { T } from '../theme';

const READER = '14-save-researcher';
const READER_HIDE = ['stage-ground', 'bookmark-emphasis', 'effects'];
const FLOOR = 120 + (523 + 20) * 860 / 591;
const DESKTOP = { x: 1110, y: 252, width: 730, height: 494, chrome: 38 };
const LIFT_EASE = Easing.bezier(0.46, 0.05, 0.21, 1);
const frameStyle: React.CSSProperties = { display: 'block', width: '100%', height: '100%' };

const desktopOutline = [
  R.rect(1, 1, DESKTOP.width - 2, DESKTOP.height - 2, 843, { roughness: 0.55, fill: '#fff', fillStyle: 'solid' }),
  R.line(2, DESKTOP.chrome, DESKTOP.width - 2, DESKTOP.chrome, 844, { roughness: 0.55, strokeWidth: 2 }),
  ...[18, 36, 54].map((x, i) => R.circle(x, 19, 8, 845 + i, { roughness: 0.6, strokeWidth: 1.8 })),
];

export const ProductReveal: React.FC<{ introAt: number }> = ({ introAt }) => {
  const frame = useCurrentFrame();
  const local = frame - introAt;
  const h = tween(local, -28, 22, 860, 580);
  const box = { x: tween(local, -28, 22, 609, 31), y: FLOOR - (T.linFeet[READER] + 20) * h / 591, h };
  const hand = { x: box.x + (348 + 20) * box.h / 591, y: box.y + (201 + 20) * box.h / 591 };

  const opening = prog(local, 3, 42, LIFT_EASE);
  const desktop = prog(local, 108, 151, LIFT_EASE);
  const phone: PhoneGeo = { cx: 1154 - 223 * desktop, cy: 480 + 17 * desktop, screenH: 715 };
  const lifted = arc(hand, { x: phone.cx, y: phone.cy }, -98, opening);
  const phoneScale = 0.09 + 0.91 * opening - 0.09 * desktop;
  const title = prog(local, 18, 44, EASE.arrive);
  const underline = prog(local, 32, 55);

  return (
    <>
      <LinScene scene={READER} box={box} hide={READER_HIDE} breathe={false} />
      {title > 0 && (
        <div style={{ position: 'absolute', left: 245, top: 228, color: T.ink, font: '700 88px Geist, sans-serif',
          letterSpacing: '-0.048em', opacity: title, transform: 'translateY(' + (1 - title) * 17 + 'px)' }}>
          <span style={{ position: 'absolute', left: -4, bottom: 11, right: 0, height: 15, borderRadius: 3,
            background: T.lime, transformOrigin: 'left center', transform: 'scaleX(' + underline + ')' }} />
          <span style={{ position: 'relative' }}>CHI for All</span>
        </div>
      )}
      {desktop > 0 && (
        <div style={{ position: 'absolute', left: DESKTOP.x, top: DESKTOP.y, width: DESKTOP.width, height: DESKTOP.height,
          transform: 'translate(' + ((1 - desktop) * -315) + 'px,' + ((1 - desktop) * 109) + 'px) rotate(' + ((1 - desktop) * -7)
            + 'deg) scale(' + (0.21 + 0.79 * desktop) + ')',
          filter: 'drop-shadow(6px 14px 15px #1113)' }}>
          <svg width={DESKTOP.width} height={DESKTOP.height} style={{ display: 'block', position: 'absolute', overflow: 'visible' }}>
            <g filter="url(#boil)"><RoughShapes shapes={desktopOutline} p={1} /></g>
          </svg>
          <div style={{ position: 'absolute', top: DESKTOP.chrome + 1, left: 4, right: 4, bottom: 4, overflow: 'hidden', background: '#fff' }}>
            <Img src={staticFile('footage/dProgram-first.jpg')} style={frameStyle} />
          </div>
        </div>
      )}
      {opening > 0 && (
        <Phone geo={phone} style={{ transformOrigin: 'center', opacity: prog(local, 3, 12),
          transform: 'translate(' + (lifted.x - phone.cx) + 'px,' + (lifted.y - phone.cy) + 'px) rotate(' + ((1 - opening) * -23 + desktop * -2)
            + 'deg) scale(' + phoneScale + ')',
          filter: 'drop-shadow(6px 14px 15px #1113)' }}>
          {local >= 33 && local < 170
            ? <Footage clip="program" segs={[{ from: introAt + 33, to: introAt + 170, clipAt: 0.6 }]} />
            : <Img src={staticFile(local < 33 ? 'footage/program-first.jpg' : 'footage/program-after-scroll.jpg')} style={frameStyle} />}
        </Phone>
      )}
    </>
  );
};
