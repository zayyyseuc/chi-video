import { Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import route from '../../../footage/route.json';
import alternateFootage from '../footage-route-alternates.json';
import timeline from '../timeline.json';
import { BoilDefs } from '../components/Boil';
import { Camera } from '../components/Camera';
import { Footage, FootageCrop, type FootSeg } from '../components/Footage';
import { HandPointer, Ripple } from '../components/HandPointer';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { Phone, cssToWorld, phoneScreen, type PhoneGeo } from '../components/Phone';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { arc, EASE, prog, tween, type CamKey } from '../motion';
import { T } from '../theme';

const shot = timeline.shots.find(({ id }) => id === 'S12')!;
const linScene = shot.lin_scene!;
const linBox = { x: 110, y: 149, h: 760 };
const phone: PhoneGeo = { cx: 1308, cy: 475, screenH: 750 };
const firstScroll = route.events.find(({ type }) => type === 'scroll')!;
const defaultElevator = route.events.find(({ type, label }) => type === 'mark' && label === 'elevatorB')!;
const elevatorLabel = defaultElevator.rects![0];
const clipStart = firstScroll.t - 0.25;
const scrollEnd = Math.ceil((firstScroll.t1! - clipStart) * T.fps) + 5;
const alternateTap = alternateFootage.events.find(({ type, label }) => type === 'tap' && label === 'elevatorA')!;
const returnTap = alternateFootage.events.find(({ type, label }) => type === 'tap' && label === 'elevatorB')!;
const mapScroll = alternateFootage.events.filter(({ type }) => type === 'scroll')[1];
const alternateAt = 247;
const returnAt = 360;
const scrollAt = 373;
const mapHoldAt = scrollAt + Math.ceil((mapScroll.t1! - mapScroll.t) * T.fps) + 8;
const mapStartFrame = Math.round(mapScroll.t * T.fps);
const mapStillFrame = mapStartFrame + mapHoldAt - scrollAt;
const mapStill = mapStillFrame / T.fps;
const destinationAt = 540;
const mapFocusStart = scrollAt + 48;
const mapFocusEnd = mapHoldAt + 44;
const tapLead = 18;
const alternateResume = alternateAt - tapLead;
const returnResume = returnAt - tapLead;
const alternateHold = alternateAt + 20;
const footage: FootSeg[] = [
  { from: 0, to: scrollEnd, clipAt: clipStart },
  { from: scrollEnd, to: alternateResume, clipAt: defaultElevator.t, freeze: true },
];
const alternateSegments: FootSeg[] = [
  { from: alternateResume, to: alternateHold, clipAt: alternateTap.t - tapLead / T.fps },
  { from: alternateHold, to: returnResume, clipAt: alternateTap.t + 0.65, freeze: true },
  { from: returnResume, to: scrollAt, clipAt: returnTap.t - tapLead / T.fps },
];
const camera: CamKey[] = [
  { f: 0, x: 1000, y: 506, z: 1.08 },
  { f: scrollEnd, x: 1032, y: 499, z: 1.105, ease: EASE.arrive },
  { f: 89, x: 1048, y: 495, z: 1.12 },
  { f: 177, x: 1048, y: 495, z: 1.12 },
  { f: alternateAt + 18, x: 1090, y: 450, z: 1.24 },
  { f: returnAt, x: 1090, y: 450, z: 1.24 },
  { f: mapFocusStart, x: 1110, y: 452, z: 1.25 },
  { f: mapFocusEnd, x: 1085, y: 499, z: 1.13 },
  { f: 571, x: 1050, y: 499, z: 1.13 },
  { f: 629, x: 1036, y: 499, z: 1.13 },
];

const showDepartureFloor = (svg: SVGSVGElement) => {
  const indicator = svg.querySelector('[data-layer="level-indicator"] text');
  if (indicator) indicator.textContent = 'P1';
};

const RouteTap = ({ frame, at, x, y }: { frame: number; at: number; x: number; y: number }) => {
  const tip = cssToWorld(phone, x, y);
  const resting = { x: tip.x + 130, y: tip.y + 145 };
  const approach = prog(frame, at - 22, at, EASE.arrive);
  const withdraw = prog(frame, at + 3, at + 21, EASE.depart);
  const hand = withdraw > 0 ? arc(tip, resting, 42, withdraw) : arc(resting, tip, -42, approach);

  return (
    <>
      <Ripple x={tip.x} y={tip.y} t={prog(frame, at, at + 15, EASE.arrive)} />
      <HandPointer x={hand.x} y={hand.y} size={0.84}
        press={prog(frame, at - 2, at) * (1 - prog(frame, at + 2, at + 7))}
        opacity={prog(frame, at - 22, at - 16) * (1 - withdraw)} />
    </>
  );
};

const routePath = 'M294.5 284.5 H266 Q262 284.5 262 280.5 V179.5 Q262 175.5 258 175.5 H244';

const RouteTrail = ({ frame }: { frame: number }) => {
  const draw = prog(frame, mapHoldAt + 6, destinationAt - 7);
  const arrive = prog(frame, destinationAt - 14, destinationAt + 6, EASE.arrive);

  return (
    <svg viewBox="0 0 390 844" width="100%" height="100%"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {draw > 0 && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={routePath} pathLength={1} strokeDasharray={`${draw} 1`} stroke="#405516" strokeWidth={7} />
          <path d={routePath} pathLength={1} strokeDasharray={`${draw} 1`} stroke={T.lime} strokeWidth={4.5} />
        </g>
      )}
      {arrive > 0 && <circle cx={244} cy={170} r={10 * arrive} fill="none" stroke={T.lime} strokeWidth={2.5} />}
    </svg>
  );
};

const destinationStep = { x: 12, y: 621, w: 360, h: 68 };

const DestinationStep = ({ frame, device }: { frame: number; device: PhoneGeo }) => {
  const lift = prog(frame, destinationAt + 3, destinationAt + 30, EASE.arrive);
  const start = cssToWorld(device, destinationStep.x + destinationStep.w / 2, destinationStep.y + destinationStep.h / 2);
  const position = arc(start, { x: 988, y: 486 }, 86, lift);
  const screenScale = phoneScreen(device).k;

  return (
    <div style={{ position: 'absolute', left: position.x, top: position.y,
      transform: 'translate(-50%, -50%)', opacity: Math.min(1, lift * 5), overflow: 'hidden',
      borderRadius: 9, background: '#fff', boxShadow: `0 0 0 ${1.6 * lift}px ${T.ink}, 0 7px 14px #0002` }}>
      <FootageCrop clip="route-alternates" at={mapStill} rect={destinationStep}
        scale={screenScale + (1.28 - screenScale) * lift} />
    </div>
  );
};

export const ElevatorRoute = () => {
  const frame = useCurrentFrame();
  const underlineStart = cssToWorld(phone, elevatorLabel.x, elevatorLabel.y + elevatorLabel.h + 1);
  const underlineEnd = cssToWorld(phone, elevatorLabel.x + elevatorLabel.w, elevatorLabel.y + elevatorLabel.h + 1);
  const alternateY = cssToWorld(phone, 0, elevatorLabel.y + elevatorLabel.h + 1 + alternateTap.y! - returnTap.y!).y;
  const mapFrame = Math.min(mapStillFrame, mapStartFrame + frame - scrollAt);
  const mapFocus = prog(frame, mapFocusStart, mapFocusEnd);
  const device: PhoneGeo = {
    cx: phone.cx + 152 * mapFocus,
    cy: phone.cy + 24 * mapFocus,
    screenH: phone.screenH + 120 * mapFocus,
  };

  return (
    <Paper>
      <BoilDefs />
      <Camera keys={camera}>
        <VenueBackdrop spec={shot.venue as VenueSpec} box={linBox} linScene={linScene}
          dim={0.4} apply={showDepartureFloor} />
        <LinScene scene={linScene} box={linBox} hide={['stage-ground', 'effects', ...shot.venue!.lin_hide_extra]}
          pose={(f) => ({
            head: tween(f, 4, 39, 1, 6) - tween(f, 58, 85, 0, 4)
              + tween(f, alternateAt - 34, alternateAt + 4, 0, 4) - tween(f, 291, 330, 0, 4),
            foreB: tween(f, 12, 45, 0, -4)
              + tween(f, alternateAt - 16, alternateAt, 0, 6) - tween(f, alternateAt + 3, alternateAt + 22, 0, 6),
          })} />
        <Phone geo={device}>
          <Footage clip="route" segs={footage} />
          <Footage clip="route-alternates" segs={alternateSegments} />
          {frame >= scrollAt && (
            <Freeze frame={0}>
              <OffthreadVideo src={staticFile('footage/route-alternates.mp4')} trimBefore={mapFrame} muted
                style={{ width: '100%', height: '100%', display: 'block' }} />
            </Freeze>
          )}
          {frame >= mapHoldAt && <RouteTrail frame={frame} />}
        </Phone>
        <svg width={T.W} height={T.H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <line x1={underlineStart.x} y1={underlineStart.y}
            x2={tween(frame, scrollEnd, scrollEnd + 18, underlineStart.x, underlineEnd.x, EASE.arrive)} y2={underlineEnd.y}
            stroke={T.lime} strokeWidth={3} strokeLinecap="round"
            opacity={prog(frame, scrollEnd, scrollEnd + 6) * (1 - prog(frame, alternateAt - 5, alternateAt + 6))} />
          <line x1={underlineStart.x} y1={alternateY}
            x2={tween(frame, alternateAt + 2, alternateAt + 20, underlineStart.x, underlineEnd.x, EASE.arrive)} y2={alternateY}
            stroke={T.lime} strokeWidth={3} strokeLinecap="round"
            opacity={prog(frame, alternateAt + 2, alternateAt + 8) * (1 - prog(frame, returnAt - 6, returnAt + 3))} />
        </svg>
        <RouteTap frame={frame} at={alternateAt} x={alternateTap.x!} y={alternateTap.y!} />
        <RouteTap frame={frame} at={returnAt} x={returnTap.x!} y={returnTap.y!} />
        {frame > destinationAt + 3 && <DestinationStep frame={frame} device={device} />}
      </Camera>
    </Paper>
  );
};

const sectionStart = 80 * T.fps;
const sectionLength = 10 * T.fps;
const shotOffset = shot.from_frame - sectionStart;

export const ElevatorAlternate = () => (
  <Sequence from={shotOffset} durationInFrames={sectionLength - shotOffset} layout="none">
    <ElevatorRoute />
  </Sequence>
);
