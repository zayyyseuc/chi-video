import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import timeline from '../timeline.json';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { arc, EASE, prog, tween } from '../motion';
import { T } from '../theme';
import { DisplayPresets } from './DisplayPresets';
import { QuietRoomLabel, QuietRoomMap, quietRoomMapLabel } from './QuietRoomMap';

const quiet = timeline.shots.find(({ id }) => id === 'S14')!;
const display = timeline.shots.find(({ id }) => id === 'S16')!;
const start = 100 * T.fps;
const quietOffset = start - quiet.from_frame;
const displayAt = display.from_frame - start;
const scene = quiet.lin_scene!;
const linBox = { x: 192, y: 190, h: 770 };
const venue: VenueSpec = { ...quiet.venue as VenueSpec, off: 225, mask: null,
  venue_hide: ['seat-left', 'seat-right', 'floor-lamp', 'side-table', 'table-book'] };
const roomDoor = { x: (970 - venue.off) * 1.44 * linBox.h / T.lin.vbH, y: 412 };

const QuietRoom = () => {
  const frame = useCurrentFrame();
  const liftAt = 133;
  const mapOut = prog(frame, 139, 152, EASE.camera);
  const roomIn = prog(frame, 152, 165, EASE.camera);
  const badgeIn = prog(frame, 163, 179, EASE.arrive);
  const travel = prog(frame, liftAt, 175, EASE.camera);
  const mapLabel = quietRoomMapLabel(liftAt);
  const badge = arc(mapLabel, roomDoor, -164, travel);

  return (
    <>
      <AbsoluteFill style={{ background: T.paper }} />
      {mapOut < 1 && <AbsoluteFill style={{ opacity: 1 - mapOut }}><QuietRoomMap showLabel={frame < liftAt} /></AbsoluteFill>}
      {roomIn > 0 && (
        <AbsoluteFill style={{ opacity: roomIn }}>
          <Paper>
            <VenueBackdrop spec={venue} box={linBox} linScene={scene} dim={0.56} />
            <LinScene scene={scene} box={linBox} hide={['stage-ground', ...quiet.lin_hidden_at_start]}
              breathe={114} pose={(f) => ({
                head: tween(f, 162, 217, -4, 2) + tween(f, 225, 283, 0, -2),
                torso: tween(f, 161, 218, 1.5, 0), foreA: tween(f, 172, 220, 3, 0),
              })} />
          </Paper>
        </AbsoluteFill>
      )}
      {frame >= liftAt && badgeIn < 1 && <QuietRoomLabel x={badge.x} y={badge.y} lift={1}
        scale={mapLabel.scale - 0.38 * travel} opacity={1 - badgeIn} />}
      {badgeIn > 0 && (
        <div style={{ position: 'absolute', left: badge.x, top: badge.y, opacity: badgeIn,
          transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * badgeIn})`,
          padding: '5px 16px 4px', border: `2px solid ${T.ink}`, borderRadius: 6,
          background: T.lime, color: T.ink, font: '700 31px GeistMono, monospace', letterSpacing: '0.015em' }}>
          M219
        </div>
      )}
    </>
  );
};

export const QuietRoomToDisplay = () => (
  <>
    <Sequence from={-quietOffset} durationInFrames={quiet.duration_frames} layout="none">
      <QuietRoom />
    </Sequence>
    <Sequence from={displayAt} durationInFrames={display.duration_frames} layout="none">
      <DisplayPresets />
    </Sequence>
  </>
);
