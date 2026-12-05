import { useCurrentFrame } from 'remotion';
import map from '../../../footage/mapM2.json';
import timeline from '../timeline.json';
import { BoilDefs } from '../components/Boil';
import { Camera, worldToScreen } from '../components/Camera';
import { Footage, FootageCrop, type FootSeg } from '../components/Footage';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { Phone, cssToWorld, type PhoneGeo } from '../components/Phone';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { arc, camera as cameraAt, EASE, prog, tween, type CamKey } from '../motion';
import { T } from '../theme';

const shot = timeline.shots.find(({ id }) => id === 'S14')!;
const scene = shot.lin_scene!;
const linBox = { x: 50, y: 179, h: 770 };
const phone: PhoneGeo = { cx: 1308, cy: 475, screenH: 750 };
const roomMark = map.events.find(({ label }) => label === 'm219')!;
const room = roomMark.rects[0];
const anchor = cssToWorld(phone, room.x + room.w / 2, room.y + room.h / 2);
const footage: FootSeg[] = [{ from: 0, to: shot.duration_frames, clipAt: roomMark.t, freeze: true }];
const camera: CamKey[] = [
  { f: 0, x: 1038, y: 508, z: 1.06 },
  { f: 18, x: 1064, y: 504, z: 1.09 },
  { f: 54, x: 1112, y: 493, z: 1.17 },
  { f: 60, x: 1112, y: 493, z: 1.17 },
  { f: 119, x: 1027, y: 498, z: 1.065 },
];

const labelPosition = (lift: number) => arc(anchor, { x: 962, y: 521 }, -62, lift);

export const quietRoomMapLabel = (frame: number) => {
  const label = labelPosition(1);
  const x = label.x + Math.sin(frame / 53) * 3;
  const y = label.y + Math.cos(frame / 71) * 2;
  return { ...worldToScreen(frame, camera, x, y), scale: cameraAt(frame, camera).z };
};

export const QuietRoomLabel = ({ x, y, lift, scale = 1, opacity = 1 }: {
  x: number; y: number; lift: number; scale?: number; opacity?: number;
}) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, 5 * lift) * opacity,
    transform: `translate(-50%, -50%) scale(${scale})`, borderRadius: 7, overflow: 'hidden',
    boxShadow: `0 0 0 ${2 * lift}px #59722C, 0 7px 16px #0002` }}>
    <FootageCrop clip={map.clip} at={roomMark.t}
      rect={{ x: 168, y: 435, w: 83, h: 63 }} scale={0.889 + 1.15 * lift} />
  </div>
);

export const QuietRoomMap = ({ showLabel = true }: { showLabel?: boolean }) => {
  const frame = useCurrentFrame();
  const outline = prog(frame, 22, 44, EASE.arrive);
  const lift = prog(frame, 40, 64, EASE.arrive);
  const label = labelPosition(lift);

  return (
    <Paper>
      <BoilDefs />
      <Camera keys={camera}>
        <VenueBackdrop spec={shot.venue as VenueSpec} box={linBox} linScene={scene} dim={0.36} />
        <LinScene scene={scene} box={linBox} hide={['stage-ground', ...shot.lin_hidden_at_start]}
          breathe={96} pose={(f) => ({ head: tween(f, 12, 51, 0, -4), torso: tween(f, 21, 59, 0, 1.5) })} />
        <Phone geo={phone}><Footage clip={map.clip} segs={footage} /></Phone>
        {outline > 0 && (
          <svg width={T.W} height={T.H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <rect x={anchor.x - 43} y={anchor.y - 29} width={85} height={67} rx={5}
              fill="none" stroke={T.lime} strokeWidth={4} pathLength={1} strokeDasharray={`${outline} 1`} />
          </svg>
        )}
        {showLabel && lift > 0 && <QuietRoomLabel x={label.x} y={label.y} lift={lift} />}
      </Camera>
    </Paper>
  );
};
