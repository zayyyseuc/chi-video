import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile, useCurrentFrame } from 'remotion';
import { BoilDefs } from '../components/Boil';
import { Footage } from '../components/Footage';
import { Paper } from '../components/Paper';
import { Phone, type PhoneGeo } from '../components/Phone';
import { R, RoughShapes } from '../components/Rough';
import { EASE, prog } from '../motion';
import { T } from '../theme';

export const PRODUCT_PHONE: PhoneGeo = { cx: 282, cy: 510, screenH: 812 };
// The visible recording area is 1312 × 820, matching the original 16:10 viewport.
const DESKTOP = { x: 540, y: 88, width: 1320, height: 860, chrome: 35, radius: 26 };
const PHONE_REVEAL = 82;
const DESKTOP_REVEAL = 79;
const MOVE = Easing.bezier(0.35, 0.07, 0.21, 1);
const PEEL = Easing.bezier(0.45, 0.05, 0.34, 1);
const imageStyle: React.CSSProperties = { display: 'block', width: '100%', height: '100%' };

const desktopChrome = [
  R.line(2, DESKTOP.chrome, DESKTOP.width - 2, DESKTOP.chrome, 844, { roughness: 0.55, strokeWidth: 2 }),
  ...[18, 38, 58].map((x, i) => R.circle(x, 17, 8, 845 + i, { roughness: 0.6, strokeWidth: 1.8 })),
];

export const ProductDesktop = ({ style }: { style?: React.CSSProperties }) => (
  <div style={{ position: 'absolute', left: DESKTOP.x, top: DESKTOP.y, width: DESKTOP.width, height: DESKTOP.height,
    overflow: 'hidden', borderRadius: DESKTOP.radius, ...style }}>
    <svg width={DESKTOP.width} height={DESKTOP.height} style={{ display: 'block', position: 'absolute' }}>
      <rect x={1.5} y={1.5} width={DESKTOP.width - 3} height={DESKTOP.height - 3} rx={DESKTOP.radius - 1.5}
        fill="#fff" stroke={T.ink} strokeWidth={3} />
      <g filter="url(#boil)"><RoughShapes shapes={desktopChrome} p={1} /></g>
    </svg>
    <div style={{ position: 'absolute', top: DESKTOP.chrome + 1, left: 4, right: 4, bottom: 4,
      borderRadius: '0 0 22px 22px', overflow: 'hidden', background: '#fff' }}>
      <Img src={staticFile('footage/dProgram-first.jpg')} style={imageStyle} />
    </div>
  </div>
);

export const ProductProgram = ({ introAt, endAt }: { introAt: number; endAt: number }) => (
  <Footage clip="program" segs={[{ from: introAt + PHONE_REVEAL, to: endAt, clipAt: 1.2 }]} />
);

const DescendingPaper = ({ frame }: { frame: number }) => {
  const peel = prog(frame, 58, 112, PEEL);
  const tension = Math.sin(Math.PI * peel);
  const edgeY = -105 + 1320 * peel;
  const left = edgeY + 34 * tension;
  const right = edgeY - 63 * tension;
  const edge = 'M-96 ' + left + ' C480 ' + (edgeY - 125 * tension) + ' 1180 ' +
    (edgeY + 59 * tension) + ' 2016 ' + right;
  const sheet = edge + ' V1320 H-96 Z';
  const flap = edge + ' C1370 ' + (edgeY + 12 * tension) + ' 510 ' + (edgeY - 195 * tension) +
    ' -96 ' + (left - 61 * tension) + ' Z';
  const title = prog(frame, 1, 26, EASE.camera);
  const printedInk = title * (1 - prog(frame, 68, 96));
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <clipPath id="intro-sheet"><path d={sheet} /></clipPath>
        <linearGradient id="intro-curl" x1="0%" y1="0%" x2="2%" y2="100%">
          <stop offset="0" stopColor="#FBFAF7" />
          <stop offset="0.5" stopColor="#ECE8DF" />
          <stop offset="1" stopColor="#DAD5C9" />
        </linearGradient>
      </defs>
      <path d={sheet} fill="#fff" style={{ filter: 'drop-shadow(0px -9px 16px rgba(35,29,20,' + (0.23 * tension) + '))' }} />
      <g clipPath="url(#intro-sheet)">
        <text x={960} y={538 + 400 * peel + 10 * (1 - title)} textAnchor="middle" dominantBaseline="central"
          opacity={printedInk} fill={T.ink}
          style={{ fontFamily: T.annotationFont, fontWeight: 400, fontSize: 140, letterSpacing: '-0.025em' }}>
          CHI for All
        </text>
      </g>
      {tension > 0 && (
        <g opacity={Math.min(1, 3.2 * tension)}>
          <path d={flap} fill="url(#intro-curl)" />
          <path d={edge} stroke="#D7D2C7" strokeWidth={2} fill="none" />
        </g>
      )}
    </svg>
  );
};

export const ProductReveal: React.FC<{ introAt: number }> = ({ introAt }) => {
  const local = useCurrentFrame() - introAt;
  const phoneIn = prog(local, PHONE_REVEAL, 122, MOVE);
  const desktopIn = prog(local, DESKTOP_REVEAL, 133, MOVE);

  return (
    <Paper>
      <BoilDefs />
      <AbsoluteFill style={{ background: '#F7F5EF', overflow: 'hidden' }}>
        {desktopIn > 0 && (
          <ProductDesktop style={{ transform: 'translate(' + ((1 - desktopIn) * 1480) + 'px,' +
            ((1 - desktopIn) * 36) + 'px) rotate(' + ((1 - desktopIn) * 4) + 'deg)' }} />
        )}
        {phoneIn > 0 && (
          <Phone geo={PRODUCT_PHONE} style={{ transformOrigin: 'center',
            transform: 'translateY(' + ((1 - phoneIn) * 520) + 'px) rotate(' + (-2 - (1 - phoneIn) * 6) + 'deg)' }}>
            <ProductProgram introAt={introAt} endAt={introAt + 240} />
          </Phone>
        )}
        {local < 112 && <DescendingPaper frame={local} />}
      </AbsoluteFill>
    </Paper>
  );
};
