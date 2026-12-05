import { Img, staticFile, useCurrentFrame } from 'remotion';
import ask from '../../../footage/ask.json';
import coords from '../../../ui/ui-coords.json';
import timeline from '../timeline.json';
import { BoilDefs } from '../components/Boil';
import { Footage, FootageCrop, type FootSeg } from '../components/Footage';
import { Ripple } from '../components/HandPointer';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { Phone, cssToWorld, phoneScreen } from '../components/Phone';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { EASE, arc, prog, tween } from '../motion';
import { T } from '../theme';

const shot = timeline.shots.find(({ id }) => id === 'S20')!;
const scene = shot.lin_scene!;
const linBox = { x: -31, y: 247, h: 710 };
const venue: VenueSpec = { ...shot.venue as VenueSpec, mask: 'A' };
const phone = { cx: 1310, cy: 497, screenH: 788 };
const clipStart = 1;
const launcher = ask.events.find(({ label }) => label === 'askLauncher')!;
const tapAt = Math.round(launcher.t * T.fps) - Math.round(clipStart * T.fps);
const tap = cssToWorld(phone, launcher.x!, launcher.y!);
const questionStart = 69;
const questionClipAt = 3;
const answerMark = ask.events.find(({ label }) => label === 'answer')!;
const beforeSubmit = (Math.round(answerMark.t * T.fps) - 1) / T.fps;
const questionHoldAt = questionStart + Math.round((beforeSubmit - questionClipAt) * T.fps);
const submitAt = questionHoldAt + 39;
const answerAt = submitAt + Math.round((answerMark.t - beforeSubmit) * T.fps);
const answerStill = 7;
const answerHoldAt = submitAt + Math.round((answerStill - beforeSubmit) * T.fps);
const sourceEvent = ask.events.find(({ label }) => label === 'sourceCard')!;
const sourceAt = 390;
const sourcePlayAt = sourceAt - 18;
const sourceClipAt = (Math.round(sourceEvent.t * T.fps) - (sourceAt - sourcePlayAt)) / T.fps;
const mapStill = 12;
const mapHoldAt = sourcePlayAt + Math.round((mapStill - sourceClipAt) * T.fps);
const sourceRect = coords.askAnswer.sourceCards[0];
const sourceCenter = cssToWorld(phone, sourceRect.x + sourceRect.w / 2, sourceRect.y + sourceRect.h / 2);
const roomRect = coords.mapM2.m219;
const roomCorner = cssToWorld(phone, roomRect.x, roomRect.y);
const screenScale = phoneScreen(phone).k;
const inputRect = coords.askOpen.input;
const inputZoom = 1.65;

const segments: FootSeg[] = [
  { from: 0, to: 60, clipAt: clipStart },
  { from: 60, to: questionStart, clipAt: questionClipAt, freeze: true },
  { from: questionStart, to: questionHoldAt, clipAt: questionClipAt },
  { from: questionHoldAt, to: submitAt, clipAt: beforeSubmit, freeze: true },
  { from: submitAt, to: answerHoldAt, clipAt: beforeSubmit },
  { from: answerHoldAt, to: sourcePlayAt, clipAt: answerStill, freeze: true },
  { from: sourcePlayAt, to: mapHoldAt, clipAt: sourceClipAt },
];

export const AskChiOpening = () => {
  const frame = useCurrentFrame();
  const inputLift = prog(frame, questionStart + 10, questionStart + 22, EASE.arrive)
    * (1 - prog(frame, submitAt - 4, answerAt + 6, EASE.camera));
  const lift = prog(frame, 312, 346, EASE.lift) - prog(frame, 365, sourceAt, EASE.camera);
  const card = arc(sourceCenter, { x: 855, y: 594 }, -84, lift);
  const roomOutline = prog(frame, sourceAt + 12, sourceAt + 34, EASE.arrive);
  return (
    <Paper>
      <BoilDefs />
      <VenueBackdrop spec={venue} box={linBox} linScene={scene} dim={0.36} />
      <LinScene scene={scene} box={linBox} hide={['stage-ground', ...shot.lin_hidden_at_start]}
        pose={(f) => ({
          head: tween(f, 0, 22, -4, 5) - tween(f, answerAt, answerAt + 18, 0, 8)
            + 5 * lift + tween(f, sourceAt + 10, sourceAt + 27, 0, 8)
            - tween(f, sourceAt + 27, sourceAt + 45, 0, 6),
          foreA: tween(f, 10, 28, 0, 4) - 3 * lift,
        })} />
      <div style={{ position: 'absolute', left: 104, top: 152, font: `700 79px ${T.annotationFont}`,
        color: T.ink, letterSpacing: '-0.035em' }}>
        Ask CHI
        <div style={{ marginTop: 15, width: 'fit-content', padding: '7px 12px', background: T.lime,
          opacity: prog(frame, tapAt, tapAt + 6, EASE.arrive), font: `700 27px ${T.annotationFont}`,
          letterSpacing: 0 }}>
          {shot.on_screen_text}
        </div>
      </div>
      <Phone geo={phone}>
        {frame < mapHoldAt
          ? <Footage clip={ask.clip} segs={segments} />
          : <Img src={staticFile('footage/ask-source-map.png')} style={{ width: '100%', height: '100%', display: 'block' }} />}
      </Phone>
      {inputLift > 0 && (
        <div style={{ position: 'absolute', left: 588, top: 391 + 8 * (1 - inputLift),
          width: inputRect.w * inputZoom, height: inputRect.h * inputZoom, opacity: inputLift,
          overflow: 'hidden', borderRadius: 6, background: '#fff', boxShadow: '0 5px 0 #1112' }}>
          <div style={{ position: 'absolute', left: -inputRect.x * inputZoom, top: -inputRect.y * inputZoom,
            width: ask.css.width * inputZoom, height: ask.css.height * inputZoom }}>
            <Footage clip={ask.clip} segs={segments} />
          </div>
        </div>
      )}
      <Ripple x={tap.x} y={tap.y} t={prog(frame, tapAt, tapAt + 11, EASE.arrive)} />
      {lift > 0 && (
        <div style={{ position: 'absolute', left: card.x, top: card.y,
          transform: `translate(-50%, -50%) rotate(${-2 * lift}deg)`,
          borderRadius: 8 * lift, overflow: 'hidden',
          boxShadow: `0 0 0 ${2 * lift}px #111, 0 ${12 * lift}px ${25 * lift}px #0002` }}>
          <FootageCrop clip={ask.clip} at={answerStill} rect={sourceRect} scale={screenScale + 1.29 * lift} />
        </div>
      )}
      <Ripple x={sourceCenter.x} y={sourceCenter.y} t={prog(frame, sourceAt, sourceAt + 15, EASE.arrive)} />
      {roomOutline > 0 && (
        <svg width={T.W} height={T.H} style={{ position: 'absolute', inset: 0 }}>
          <rect x={roomCorner.x - 5} y={roomCorner.y - 5} width={roomRect.w * screenScale + 10}
            height={roomRect.h * screenScale + 10} rx={7} fill="none" stroke={T.lime} strokeWidth={5}
            pathLength={1} strokeDasharray={`${roomOutline} 1`} />
        </svg>
      )}
    </Paper>
  );
};
