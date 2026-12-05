import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import footage from '../footage-welcome.json';
import timeline from '../timeline.json';
import { BoilDefs } from '../components/Boil';
import { Camera } from '../components/Camera';
import { Footage } from '../components/Footage';
import { HandPointer, Ripple } from '../components/HandPointer';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { Phone, cssToWorld, phoneScreen, type PhoneGeo } from '../components/Phone';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { arc, EASE, prog, tween, type CamKey } from '../motion';
import { T } from '../theme';

const PREVIEW_START = 30 * T.fps;
export const SETUP_SHOT = timeline.shots.find((shot) => shot.id === 'S06')!;
const S07 = timeline.shots.find((shot) => shot.id === 'S07')!;
const PROGRAM_AT = S07.from_frame - PREVIEW_START;

export const SETUP_PHONE: PhoneGeo = { cx: 1307, cy: 495, screenH: 792 };
const GEO = SETUP_PHONE;
const SCREEN = phoneScreen(GEO);
export const SETUP_BOX = { x: 133, y: 170, h: 722 };
export const SETUP_CAMERA = { x: 958, y: 518, z: 1.02 };
const PROGRAM_BOX = { x: 115, y: 177, h: 716 };
export const OPTIONAL_LINE = { x: 16, y: 275, width: 358, height: 23 };

export const SETUP_NEEDS_FROM = Math.round(footage.events.find((event) => event.label === 'needsStep')!.t * T.fps) / T.fps;
const LIVE_FROM = SETUP_NEEDS_FROM + 5;
const optional = footage.events.find((event) => event.label === 'optionalLine')!;
const finish = footage.events.find((event) => event.label === 'finish')!;
const stageFrame = (clipTime: number) => Math.round((clipTime - LIVE_FROM) * T.fps);
const OPTIONAL_AT = stageFrame(optional.t);
const FINISH_AT = stageFrame(finish.t);
const LIVE_END = Math.min(PROGRAM_AT, Math.floor((footage.duration_frames - 1) - LIVE_FROM * T.fps));
const FINISH_POINT = cssToWorld(GEO, finish.x!, finish.y!);

const PROGRAM_CLIP_START = 1;
const PROGRAM_FREEZE = PROGRAM_AT + 93;
const PROGRAM_STILL = 'footage/program-access.jpg';
const CARD = { x: 95, y: 324, w: 279, h: 183 };
const CARD_HOME = cssToWorld(GEO, CARD.x, CARD.y);
const CARD_DEST = { x: 735, y: 316 };
const LABELS_AT = S07.from_frame + S07.caption_cues[1].start_frame - PREVIEW_START;
const PROGRAM_END = S07.from_frame + S07.duration_frames - PREVIEW_START;
const CARD_RETURN = PROGRAM_END - T.fps;
const CAM: CamKey[] = [
  { f: 0, ...SETUP_CAMERA },
  { f: OPTIONAL_AT + 21, x: 1015, y: 509, z: 1.155 },
  { f: FINISH_AT - 29, x: 1024, y: 513, z: 1.17 },
  { f: FINISH_AT + 7, x: 1087, y: 525, z: 1.18 },
  { f: PROGRAM_AT - 8, x: 1035, y: 529, z: 1.11 },
  { f: PROGRAM_AT + 9, x: 1035, y: 529, z: 1.11 },
  { f: PROGRAM_AT + 83, x: 1095, y: 495, z: 1.20 },
  { f: PROGRAM_FREEZE + 26, x: 1017, y: 484, z: 1.17 },
  { f: LABELS_AT + 20, x: 1009, y: 482, z: 1.18 },
  { f: CARD_RETURN - 14, x: 1009, y: 482, z: 1.18 },
  { f: PROGRAM_END - 6, x: 1033, y: 505, z: 1.11 },
];
const mediaStyle: React.CSSProperties = { display: 'block', width: '100%', height: '100%' };

const OptionalLineHighlight = ({ frame }: { frame: number }) => {
  const show = prog(frame, OPTIONAL_AT + 4, OPTIONAL_AT + 28, EASE.arrive);
  const hide = prog(frame, FINISH_AT + 13, FINISH_AT + 30);
  const alpha = show * (1 - hide);
  if (alpha <= 0) return null;
  const line = cssToWorld(GEO, OPTIONAL_LINE.x, OPTIONAL_LINE.y);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: alpha }}>
      <rect x={line.x - 3} y={line.y - 2} width={OPTIONAL_LINE.width * SCREEN.k + 6}
        height={OPTIONAL_LINE.height * SCREEN.k + 4} rx={6} fill="none" stroke={T.lime} strokeWidth={2.8} />
    </svg>
  );
};

const FinishTap = ({ frame }: { frame: number }) => {
  const reach = prog(frame, FINISH_AT - 19, FINISH_AT, EASE.arrive);
  const release = prog(frame, FINISH_AT + 5, FINISH_AT + 22, EASE.depart);
  const point = arc({ x: FINISH_POINT.x + 143, y: FINISH_POINT.y + 126 }, FINISH_POINT, -38, reach);
  return (
    <>
      <Ripple x={FINISH_POINT.x} y={FINISH_POINT.y} t={prog(frame, FINISH_AT, FINISH_AT + 15)} />
      <HandPointer x={point.x + release * 124} y={point.y + release * 104} size={0.57}
        press={prog(frame, FINISH_AT - 3, FINISH_AT) * (1 - prog(frame, FINISH_AT, FINISH_AT + 5))}
        opacity={prog(frame, FINISH_AT - 19, FINISH_AT - 13) * (1 - release)} />
    </>
  );
};

const HighlightCard = ({ frame }: { frame: number }) => {
  const back = prog(frame, CARD_RETURN, PROGRAM_END - 8, EASE.depart);
  const lift = prog(frame, PROGRAM_FREEZE, PROGRAM_FREEZE + 25, EASE.lift) * (1 - back);
  if (lift <= 0) return null;
  const point = arc(CARD_HOME, CARD_DEST, 45, lift);
  return (
    <div style={{ position: 'absolute', left: point.x, top: point.y, width: CARD.w * SCREEN.k, height: CARD.h * SCREEN.k,
      transformOrigin: '0 0', transform: 'rotate(' + (-2.4 * lift) + 'deg) scale(' + (1 + 0.38 * lift) + ')',
      overflow: 'hidden', borderRadius: 5 * lift, outline: 2 * lift + 'px solid ' + T.ink }}>
      <Img src={staticFile(PROGRAM_STILL)} style={{ position: 'absolute', left: -CARD.x * SCREEN.k, top: -CARD.y * SCREEN.k,
        width: 390 * SCREEN.k, height: 844 * SCREEN.k }} />
      <div style={{ position: 'absolute', left: (120 - CARD.x) * SCREEN.k, top: (487 - CARD.y) * SCREEN.k,
        width: 115 * SCREEN.k * prog(frame, PROGRAM_FREEZE + 10, PROGRAM_FREEZE + 23) * (1 - back), height: 3.5,
        background: T.lime, borderRadius: 2 }} />
    </div>
  );
};

const ProgramLabels = ({ frame }: { frame: number }) => {
  const enter = prog(frame, LABELS_AT - 3, LABELS_AT + 13, EASE.arrive);
  const leave = prog(frame, CARD_RETURN - 10, CARD_RETURN + 4);
  if (enter === 0 || leave === 1) return null;

  return (
    <div style={{ position: 'absolute', left: CARD_DEST.x, top: 570, width: 358, boxSizing: 'border-box',
      padding: '12px 12px', background: T.paper, border: `1.5px solid ${T.ink}`, borderRadius: 5,
      display: 'grid', gridTemplateColumns: '1fr 1.1fr', gap: '9px 10px', whiteSpace: 'nowrap',
      font: `600 19px ${T.annotationFont}`, color: T.ink,
      opacity: enter * (1 - leave), transform: `translateY(${12 * (1 - enter)}px)` }}>
      <span>Live captions</span>
      <span style={{ color: T.mid }}>ASL interpretation</span>
      <span>Sensory warning</span>
      <span>Likely crowded</span>
    </div>
  );
};

export const AccessToProgram: React.FC = () => {
  const frame = useCurrentFrame();
  const inProgram = frame >= PROGRAM_AT;
  return (
    <Paper>
      <BoilDefs />
      <Camera keys={CAM}>
        {inProgram
          ? <VenueBackdrop key="session-hall" spec={S07.venue as VenueSpec} box={PROGRAM_BOX}
              linScene="13-captioned-talk" dim={0.37} />
          : <VenueBackdrop key="meetup-corner" spec={SETUP_SHOT.venue as VenueSpec} box={SETUP_BOX}
              linScene="02-access-preferences" />}
        {inProgram
          ? <LinScene key="program-pose" scene="13-captioned-talk" box={PROGRAM_BOX}
              hide={['stage-ground', 'projection', 'effects']}
              pose={(f) => ({ head: tween(f, PROGRAM_AT + 22, PROGRAM_AT + 75, 0, 6)
                - tween(f, PROGRAM_FREEZE, PROGRAM_FREEZE + 17, 0, 7) })} />
          : <LinScene key="setup-pose" scene="02-access-preferences" box={SETUP_BOX}
              hide={['stage-ground', 'effects', 'access-icons']}
              pose={(f) => ({ head: 2.5 * prog(f, OPTIONAL_AT, OPTIONAL_AT + 15) + 3 * Math.sin(Math.PI * prog(f, FINISH_AT - 8, FINISH_AT + 11)),
                foreA: -5 * Math.sin(Math.PI * prog(f, FINISH_AT - 9, FINISH_AT + 15)) })} />}
        <Phone geo={GEO}>
          {!inProgram && frame < LIVE_END && <Footage clip="welcome" segs={[{ from: 0, to: LIVE_END, clipAt: LIVE_FROM }]} />}
          {!inProgram && frame >= LIVE_END && <Img src={staticFile('footage/welcome-finish.jpg')} style={mediaStyle} />}
          {inProgram && frame < PROGRAM_FREEZE && <Footage clip="program" segs={[{ from: PROGRAM_AT, to: PROGRAM_FREEZE, clipAt: PROGRAM_CLIP_START }]} />}
          {frame >= PROGRAM_FREEZE && <Img src={staticFile(PROGRAM_STILL)} style={mediaStyle} />}
        </Phone>
        {!inProgram && <OptionalLineHighlight frame={frame} />}
        {!inProgram && frame >= FINISH_AT - 19 && frame < FINISH_AT + 22 && <FinishTap frame={frame} />}
        <HighlightCard frame={frame} />
        <ProgramLabels frame={frame} />
      </Camera>
    </Paper>
  );
};
