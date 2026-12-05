import { Sequence, useCurrentFrame } from 'remotion';
import timeline from '../timeline.json';
import dMyNone from '../../../footage/dMyNone.json';
import dMyLin from '../../../footage/dMyLin.json';
import { BoilDefs } from '../components/Boil';
import { Footage } from '../components/Footage';
import { HandPointer, Ripple } from '../components/HandPointer';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { R, RoughShapes } from '../components/Rough';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { arc, EASE, prog, tween } from '../motion';
import { T } from '../theme';
import { HEADS_UP_END, PlayfulDetail } from './ProgramToPlayful';

const S08 = timeline.shots.find((shot) => shot.id === 'S08')!;
const S10 = timeline.shots.find((shot) => shot.id === 'S10')!;
const CUT = S10.from_frame - 60 * T.fps;
const LIN_SCENE = '07-transition-time';
const LIN_BOX = { x: 45, y: 385, h: 605 };
const VENUE: VenueSpec = { ...S10.venue as VenueSpec, mask: 'E', venue_hide: ['restroom-sign'] };
const DESKTOP = { x: 643, y: 122, width: 1212, chrome: 35, inset: 5, radius: 25 };
const { width: pageWidth, height: pageHeight } = dMyNone.css;
const screenWidth = DESKTOP.width - 2 * DESKTOP.inset;
const screenHeight = screenWidth * pageHeight / pageWidth;
const desktopHeight = DESKTOP.chrome + screenHeight + DESKTOP.inset;
const before = dMyNone.events[0];
const after = dMyLin.events[0];
const move = after.rects![0];
const directions = dMyLin.events.find(({ label }) => label === 'directions')!;
const directionsAt = S10.duration_frames - 9;
const chromeLines = [
  R.line(2, DESKTOP.chrome, DESKTOP.width - 2, DESKTOP.chrome, 844, { roughness: 0.55, strokeWidth: 2 }),
  ...[18, 38, 58].map((x, i) => R.circle(x, 17, 8, 845 + i, { roughness: 0.6, strokeWidth: 1.8 })),
];

export const TravelTime = () => {
  const frame = useCurrentFrame();
  const zoom = prog(frame, 8, 43, EASE.arrive);
  const reframe = prog(frame, 222, 279);
  const scale = screenWidth / pageWidth * (1 + 1.12 * zoom - 0.34 * reframe);
  const centerX = tween(frame, 8, 43, pageWidth / 2, move.x + 325, EASE.arrive) + 51 * reframe;
  const centerY = tween(frame, 8, 43, pageHeight / 2, move.y + 68, EASE.arrive) - 24 * reframe;
  const pageLeft = screenWidth / 2 - centerX * scale;
  const pageTop = screenHeight / 2 - centerY * scale;
  const reveal = prog(frame, 48, 64, EASE.arrive);
  const previousMarker = prog(frame, 27, 41, EASE.arrive) * (1 - prog(frame, 45, 51));
  const elevatorMarker = prog(frame, 65, 84, EASE.arrive);
  const wipeX = move.x + 343 + 271 * reveal;
  const tip = {
    x: DESKTOP.inset + pageLeft + directions.x! * scale,
    y: DESKTOP.chrome + 1 + pageTop + directions.y! * scale,
  };
  const point = arc({ x: tip.x + 154, y: tip.y + 153 }, tip, 44,
    prog(frame, directionsAt - 29, directionsAt, EASE.arrive));

  return (
    <Paper>
      <BoilDefs />
      <VenueBackdrop spec={VENUE} box={LIN_BOX} linScene={LIN_SCENE} dim={0.28} />
      <LinScene scene={LIN_SCENE} box={LIN_BOX} mirror hide={['stage-ground', 'clock', 'schedule-emphasis', 'effects']}
        pose={(f) => ({ head: tween(f, 19, 58, 2, -4) + tween(f, 63, 85, 0, 5) + tween(f, 250, 290, 0, 4),
          foreA: tween(f, 15, 42, 0, 4) - tween(f, 244, 286, 0, 6) })} />
      <div style={{ position: 'absolute', left: DESKTOP.x, top: DESKTOP.y, width: DESKTOP.width, height: desktopHeight }}>
        <svg width={DESKTOP.width} height={desktopHeight} style={{ display: 'block', position: 'absolute' }}>
          <rect x={1.5} y={1.5} width={DESKTOP.width - 3} height={desktopHeight - 3} rx={DESKTOP.radius - 1.5}
            fill="#fff" stroke={T.ink} strokeWidth={3} />
          <g filter="url(#boil)"><RoughShapes shapes={chromeLines} p={1} /></g>
        </svg>
        <div style={{ position: 'absolute', top: DESKTOP.chrome + 1, left: DESKTOP.inset, width: screenWidth, height: screenHeight,
          borderRadius: '0 0 21px 21px', overflow: 'hidden', background: '#fff' }}>
          <div style={{ position: 'absolute', width: pageWidth, height: pageHeight, transformOrigin: '0 0',
            transform: `translate(${pageLeft}px, ${pageTop}px) scale(${scale})` }}>
            <Footage clip={dMyNone.clip} segs={[{ from: 0, to: S10.duration_frames, clipAt: before.t, freeze: true }]} />
            {reveal > 0 && (
              <div style={{ position: 'absolute', inset: 0,
                clipPath: `inset(${move.y}px ${pageWidth - wipeX}px ${pageHeight - move.y - move.h}px ${move.x + 343}px)` }}>
                <Footage clip={dMyLin.clip} segs={[{ from: 0, to: S10.duration_frames, clipAt: after.t, freeze: true }]} />
              </div>
            )}
            <svg width={pageWidth} height={pageHeight} style={{ position: 'absolute', inset: 0 }}>
              <g stroke={T.lime} strokeWidth={3.5} strokeLinecap="round">
                <path d={`M683 574 L${683 + 34 * previousMarker} 574`} opacity={previousMarker > 0 ? 1 : 0} />
                <path d={`M683 574 L${683 + 104 * elevatorMarker} 574`} opacity={elevatorMarker > 0 ? 1 : 0} />
              </g>
            </svg>
          </div>
        </div>
        {frame >= directionsAt - 29 && (
          <>
            <Ripple x={tip.x} y={tip.y} t={prog(frame, directionsAt, directionsAt + 14, EASE.arrive)} />
            <HandPointer x={point.x} y={point.y} size={0.76}
              opacity={prog(frame, directionsAt - 29, directionsAt - 17) * (1 - prog(frame, directionsAt + 3, directionsAt + 9))}
              press={prog(frame, directionsAt - 3, directionsAt) * (1 - prog(frame, directionsAt + 1, directionsAt + 5))} />
          </>
        )}
      </div>
    </Paper>
  );
};

export const HeadsUpToTravel = () => (
  <>
    <Sequence from={-HEADS_UP_END} durationInFrames={S08.duration_frames} layout="none">
      <PlayfulDetail />
    </Sequence>
    <Sequence from={CUT} durationInFrames={S10.duration_frames} layout="none">
      <TravelTime />
    </Sequence>
  </>
);
