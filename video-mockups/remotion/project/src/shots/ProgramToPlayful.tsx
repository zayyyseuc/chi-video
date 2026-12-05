import { Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import playful from '../footage-playful.json';
import timeline from '../timeline.json';
import { BoilDefs } from '../components/Boil';
import { Camera } from '../components/Camera';
import { Footage, FootageCrop } from '../components/Footage';
import { HandPointer, Ripple } from '../components/HandPointer';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { Phone, cssToWorld, phoneScreen, type PhoneGeo } from '../components/Phone';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { arc, EASE, prog, tween, type CamKey } from '../motion';
import { T } from '../theme';
import { AccessToProgram } from './AccessToProgram';

const S08 = timeline.shots.find((shot) => shot.id === 'S08')!;
const CLIP_START = 40 * T.fps;
const DETAIL_AT = S08.from_frame - CLIP_START;
const DETAIL_LENGTH = 10 * T.fps - DETAIL_AT;
const FOLLOW_LENGTH = 10 * T.fps;
export const HEADS_UP_END = DETAIL_LENGTH + FOLLOW_LENGTH;

const GEO: PhoneGeo = { cx: 1307, cy: 495, screenH: 792 };
const SCREEN = phoneScreen(GEO);
const LIN_BOX = { x: 95, y: 163, h: 744 };
const SCROLL_AT = 69;
const scroll = playful.events.find((event) => event.type === 'scroll')!;
const flags = playful.events.find((event) => event.label === 'flags')!;
const add = playful.events.find((event) => event.label === 'addButton')!;
const toast = playful.events.find((event) => event.label === 'toast')!;
const SCROLL_END = SCROLL_AT + Math.ceil((scroll.t1! - scroll.t) * T.fps) + 5;
const ADD_AT = 330;
const TOAST_LIFT = 410;
const RESUME_AT = ADD_AT - 14;
const HOLD_AT = scroll.t + (SCROLL_END - SCROLL_AT) / T.fps;
const FOOTAGE = [
  { from: 0, to: SCROLL_AT, clipAt: scroll.t - 0.1, freeze: true },
  { from: SCROLL_AT, to: SCROLL_END, clipAt: scroll.t },
  { from: SCROLL_END, to: RESUME_AT, clipAt: HOLD_AT, freeze: true },
  { from: RESUME_AT, to: TOAST_LIFT, clipAt: add.t - (ADD_AT - RESUME_AT) / T.fps },
  // The lifted crop takes over the toast while the phone holds the confirmed state.
  { from: TOAST_LIFT, to: HEADS_UP_END, clipAt: 10 },
];

const CAM: CamKey[] = [
  { f: 0, x: 1033, y: 505, z: 1.11 },
  { f: 66, x: 1052, y: 490, z: 1.14 },
  { f: SCROLL_END - 23, x: 1070, y: 464, z: 1.18 },
  { f: SCROLL_END + 9, x: 1065, y: 408, z: 1.45, ease: EASE.arrive },
  { f: DETAIL_LENGTH - 1, x: 1068, y: 403, z: 1.47 },
  { f: 213, x: 956, y: 425, z: 1.31 },
  { f: 265, x: 952, y: 425, z: 1.30 },
  { f: 327, x: 1082, y: 445, z: 1.44, ease: EASE.arrive },
  { f: 384, x: 1082, y: 451, z: 1.43 },
  { f: TOAST_LIFT, x: 1100, y: 512, z: 1.28 },
  { f: HEADS_UP_END - 1, x: 968, y: 475, z: 1.24, ease: EASE.arrive },
  { f: 534, x: 934, y: 464, z: 1.19 },
  { f: S08.duration_frames, x: 929, y: 468, z: 1.17 },
];

const WarningUnderlines = ({ frame }: { frame: number }) => (
  <svg width={T.W} height={T.H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
    {[0, 2, 3].map((index, order) => {
      const row = flags.rects![index];
      const p = cssToWorld(GEO, row.x, row.y + row.h + 1);
      const start = SCROLL_END + 2 + order * 4;
      const endX = p.x + row.w * SCREEN.k * prog(frame, start, start + 10, EASE.arrive);
      return <line key={index} x1={p.x} y1={p.y} x2={endX} y2={p.y}
        stroke={T.lime} strokeWidth={2.6} strokeLinecap="round"
        opacity={prog(frame, start, start + 4) * (1 - prog(frame, 273, 301))} />;
    })}
  </svg>
);

const LIFTED_FLAGS = [
  { row: flags.rects![2], at: 165, x: 883, y: 268, bend: -73, tilt: -2 },
  { row: flags.rects![3], at: 185, x: 908, y: 359, bend: 73, tilt: 1.8 },
];

const LiftedWarnings = ({ frame }: { frame: number }) => (
  <>
    {LIFTED_FLAGS.map(({ row, at, x, y, bend, tilt }, index) => {
      const lift = prog(frame, at, at + 32, EASE.arrive);
      const dropAt = 268 + index * 5;
      const travel = lift * (1 - prog(frame, dropAt, dropAt + 27, EASE.depart));
      if (travel === 0) return null;
      const rect = { x: 13, y: row.y - 5, w: row.w + 52, h: row.h + 10 };
      const start = cssToWorld(GEO, rect.x + rect.w / 2, rect.y + rect.h / 2);
      const pos = arc(start, { x, y }, bend, travel);
      const scale = SCREEN.k * (1 + 0.64 * travel);
      return <div key={at} style={{ position: 'absolute', left: pos.x, top: pos.y,
        transform: `translate(-50%, -50%) rotate(${tilt * travel}deg)`,
        borderRadius: 7, overflow: 'hidden', opacity: Math.min(1, travel * 7),
        boxShadow: `0 0 0 ${1.8 * travel}px ${T.ink}, 0 10px 18px rgba(0,0,0,${0.16 * travel})` }}>
        <FootageCrop clip="playful" at={HOLD_AT} rect={rect} scale={scale} />
      </div>;
    })}
  </>
);

const AddAndHeadsUp = ({ frame }: { frame: number }) => {
  const tip = cssToWorld(GEO, add.x!, add.y!);
  const approach = prog(frame, ADD_AT - 24, ADD_AT, EASE.arrive);
  const withdraw = prog(frame, ADD_AT + 4, ADD_AT + 23, EASE.depart);
  const from = { x: 1070, y: 680 };
  const hand = withdraw > 0 ? arc(tip, from, 64, withdraw) : arc(from, tip, -42, approach);
  const bounds = toast.rects![0];
  const rect = { ...bounds, h: bounds.h - 2 };
  const source = cssToWorld(GEO, rect.x + rect.w / 2, rect.y + rect.h / 2);
  const lift = prog(frame, TOAST_LIFT, TOAST_LIFT + 28, EASE.arrive);
  const card = arc(source, { x: 880, y: 340 }, 142, lift);
  return (
    <>
      {frame >= TOAST_LIFT && <div style={{ position: 'absolute', left: card.x, top: card.y,
        transform: `translate(-50%, -50%) rotate(${-1.5 * lift}deg)`,
        boxShadow: `0 16px 28px -10px rgba(0,0,0,${0.28 * lift})`, borderRadius: 6, overflow: 'hidden' }}>
        <FootageCrop clip="playful" at={toast.t + 0.5} rect={rect} scale={SCREEN.k * (1 + 1.1 * lift)} />
      </div>}
      <Ripple x={tip.x} y={tip.y} t={prog(frame, ADD_AT, ADD_AT + 15, EASE.arrive)} />
      <HandPointer x={hand.x} y={hand.y} opacity={prog(frame, ADD_AT - 24, ADD_AT - 18) * (1 - withdraw)}
        press={prog(frame, ADD_AT - 2, ADD_AT) * (1 - prog(frame, ADD_AT + 2, ADD_AT + 6))} />
    </>
  );
};

const decisionAt = S08.caption_cues.find(({ en }) => en === S08.on_screen_text)!.start_frame;

const Decision = ({ frame }: { frame: number }) => {
  const enter = prog(frame, decisionAt - 7, decisionAt + 11, EASE.arrive);
  return (
    <div style={{ position: 'absolute', left: 313, top: 116, opacity: enter,
      transform: `translateY(${(1 - enter) * 14}px)`, font: `700 60px ${T.annotationFont}`, color: T.ink }}>
      She still <span style={{ position: 'relative', isolation: 'isolate' }}>
        <span style={{ position: 'absolute', left: -4, right: -4, bottom: 3, height: 19, zIndex: -1,
          background: T.lime, borderRadius: '4px 9px 5px 3px', transformOrigin: 'left',
          transform: `rotate(-1deg) scaleX(${prog(frame, decisionAt + 6, decisionAt + 24, EASE.arrive)})` }} />
        decides.
      </span>
    </div>
  );
};

export const PlayfulDetail = () => {
  const frame = useCurrentFrame();

  return (
    <Paper>
      <BoilDefs />
      <Camera keys={CAM}>
        <VenueBackdrop spec={S08.venue as VenueSpec} box={LIN_BOX} linScene="03-session-choice" dim={0.37} />
        <LinScene scene="03-session-choice" box={LIN_BOX} hide={['stage-ground', 'session-icons', 'effects']}
          pose={(f) => ({
            head: tween(f, 8, 33, 0, 5) + tween(f, SCROLL_AT, SCROLL_END + 5, 0, 5)
              - tween(f, 172, 222, 0, 7) + tween(f, 284, 324, 0, 6) - tween(f, TOAST_LIFT, 444, 0, 11)
              + tween(f, decisionAt + 4, decisionAt + 12, 0, 6) - tween(f, decisionAt + 13, decisionAt + 27, 0, 6),
            foreA: tween(f, 0, 20, -5, 0),
            foreB: tween(f, 6, 34, 7, -2) + tween(f, SCROLL_AT, SCROLL_END, 0, 4)
              + 5 * prog(f, ADD_AT - 15, ADD_AT) * (1 - prog(f, ADD_AT + 3, ADD_AT + 14)),
          })}
          body={(f) => ({ x: 0, y: Math.sin(f / 11) * 1.2,
            rot: tween(f, SCROLL_AT, SCROLL_END, 0, 1.5) - tween(f, TOAST_LIFT, 444, 0, 1.7), sx: 1, sy: 1 })} />
        <Phone geo={GEO}>
          {frame < HEADS_UP_END ? <Footage clip="playful" segs={FOOTAGE} /> : (
            <Img src={staticFile('footage/playful-in-my-plan.jpg')} style={{ display: 'block', width: '100%', height: '100%' }} />
          )}
        </Phone>
        <WarningUnderlines frame={frame} />
        {frame >= DETAIL_LENGTH && <><LiftedWarnings frame={frame} /><AddAndHeadsUp frame={frame} /></>}
        {frame >= decisionAt - 7 && <Decision frame={frame} />}
      </Camera>
    </Paper>
  );
};

export const ProgramToPlayful = () => (
  <>
    <Sequence from={-10 * T.fps} durationInFrames={10 * T.fps + DETAIL_AT} layout="none">
      <AccessToProgram />
    </Sequence>
    <Sequence from={DETAIL_AT} durationInFrames={DETAIL_LENGTH} layout="none">
      <PlayfulDetail />
    </Sequence>
  </>
);

export const PlayfulHeadsUp = () => (
  <Sequence from={-DETAIL_LENGTH} durationInFrames={HEADS_UP_END} layout="none">
    <PlayfulDetail />
  </Sequence>
);
