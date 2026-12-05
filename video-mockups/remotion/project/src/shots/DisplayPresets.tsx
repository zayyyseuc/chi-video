import { Freeze, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import display from '../../../footage/dDisplay.json';
import timeline from '../timeline.json';
import { BoilDefs } from '../components/Boil';
import { Footage } from '../components/Footage';
import { Ripple } from '../components/HandPointer';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { R, RoughShapes } from '../components/Rough';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { arc, EASE, prog, tween } from '../motion';
import { T } from '../theme';

const shot = timeline.shots.find(({ id }) => id === 'S16')!;
const venue: VenueSpec = { ...shot.venue as VenueSpec, mask: 'E' };
const scene = shot.lin_scene!;
const linBox = { x: -35, y: 403, h: 575 };
const browser = { x: 643, y: 122, width: 1212, bar: 35, inset: 5, radius: 25 };
const page = display.css;
const screenWidth = browser.width - 2 * browser.inset;
const screenHeight = screenWidth * page.height / page.width;
const browserHeight = browser.bar + screenHeight + browser.inset;
const clipStart = 0.8;
const continuationAt = 2 * T.fps;
const actions = [
  { label: 'displayButton', at: 28 },
  { label: 'presetLarger', at: 97 },
  { label: 'presetContrast', at: 196 },
].map(({ label, at }) => {
  const event = display.events.find((candidate) => candidate.label === label)!;
  return { at, sourceFrame: Math.round(event.t * T.fps), x: event.x!, y: event.y! };
});
const [open, larger, contrast] = actions;
const chromeLines = [
  R.line(2, browser.bar, browser.width - 2, browser.bar, 844, { roughness: 0.55, strokeWidth: 2 }),
  ...[18, 38, 58].map((x, i) => R.circle(x, 17, 8, 845 + i, { roughness: 0.6, strokeWidth: 1.8 })),
];

const displayFrame = (frame: number) => {
  if (frame < larger.at) {
    return Math.max(continuationAt + Math.round(clipStart * T.fps), larger.sourceFrame + frame - larger.at);
  }
  if (frame < contrast.at) {
    return Math.max(Math.min(larger.sourceFrame + frame - larger.at, larger.sourceFrame + 14),
      contrast.sourceFrame + frame - contrast.at);
  }
  return Math.min(contrast.sourceFrame + frame - contrast.at, contrast.sourceFrame + 30);
};

const DisplayCursor = ({ frame, scale }: { frame: number; scale: number }) => {
  const next = actions.findIndex(({ at }) => frame <= at + 11);
  if (next < 0) return null;
  const target = actions[next];
  const from = actions[next - 1] ?? { x: 283, y: 872 };
  const approach = prog(frame, target.at - 17, target.at, EASE.arrive);
  const pos = arc(from, target, 33, approach);
  const alpha = prog(frame, target.at - 19, target.at - 13) * (1 - prog(frame, target.at + 6, target.at + 11));
  return (
    <>
      <Ripple x={target.x} y={target.y} t={prog(frame, target.at, target.at + 11, EASE.arrive)} />
      <svg width={25 / scale} height={34 / scale} viewBox="0 0 20 28"
        style={{ position: 'absolute', left: pos.x, top: pos.y, overflow: 'visible', opacity: alpha }}>
        <path d="M1 1l17 16.5-7.6.6 4.4 8.6-3.6 1.8-4.4-8.7L1 25z" fill={T.ink} stroke="white" strokeWidth={1.75} />
      </svg>
    </>
  );
};

export const DisplayPresets = () => {
  const frame = useCurrentFrame();
  const settle = prog(frame, contrast.at + 24, contrast.at + 72);
  const zoom = prog(frame, 0, open.at + 12, EASE.arrive) * (1 - settle);
  const showLargerPanel = prog(frame, larger.at - 9, larger.at + 4) * (1 - prog(frame, contrast.at - 2, contrast.at + 10));
  const scale = screenWidth / page.width * (1 + 0.94 * zoom);
  const aimX = 720 - 344 * zoom;
  const aimY = 450 + (216 - 91 * showLargerPanel) * zoom;
  return (
    <Paper>
      <BoilDefs />
      <VenueBackdrop spec={venue} box={linBox} linScene={scene} dim={0.34} />
      <LinScene scene={scene} box={linBox} hide={['stage-ground', ...shot.lin_hidden_at_start]}
        pose={(f) => ({
          head: tween(f, 5, 35, 0, 4) - tween(f, larger.at, larger.at + 16, 0, 4),
          foreA: tween(f, 9, open.at + 4, 0, 4) + tween(f, contrast.at - 15, contrast.at + 5, 0, 3),
        })} />
      <div style={{ position: 'absolute', left: browser.x, top: browser.y, width: browser.width, height: browserHeight }}>
        <svg width={browser.width} height={browserHeight} style={{ position: 'absolute' }}>
          <rect x={1.5} y={1.5} width={browser.width - 3} height={browserHeight - 3} rx={browser.radius - 1.5}
            fill="white" stroke={T.ink} strokeWidth={3} />
          <g filter="url(#boil)"><RoughShapes shapes={chromeLines} p={1} /></g>
        </svg>
        <div style={{ position: 'absolute', top: browser.bar + 1, left: browser.inset, width: screenWidth,
          height: screenHeight, overflow: 'hidden', borderRadius: '0 0 21px 21px', background: 'white' }}>
          <div style={{ position: 'absolute', width: page.width, height: page.height, transformOrigin: '0 0',
            transform: `translate(${screenWidth / 2 - aimX * scale}px, ${screenHeight / 2 - aimY * scale}px) scale(${scale})` }}>
            {frame < continuationAt ? (
              <Footage clip={display.clip} segs={[{ from: 0, to: continuationAt, clipAt: clipStart }]} />
            ) : (
              <Freeze frame={0}>
                <OffthreadVideo src={staticFile(`footage/${display.clip}.mp4`)} trimBefore={displayFrame(frame)} muted
                  style={{ width: '100%', height: '100%', display: 'block' }} />
              </Freeze>
            )}
            <DisplayCursor frame={frame} scale={scale} />
          </div>
        </div>
      </div>
    </Paper>
  );
};
