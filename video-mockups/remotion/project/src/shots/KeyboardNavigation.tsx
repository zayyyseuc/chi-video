import { useCurrentFrame } from 'remotion';
import keyboard from '../../../footage/dKeyboard.json';
import timeline from '../timeline.json';
import { BoilDefs } from '../components/Boil';
import { Footage } from '../components/Footage';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { R, RoughShapes } from '../components/Rough';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { EASE, prog, tween } from '../motion';
import { T } from '../theme';

const shot = timeline.shots.find(({ id }) => id === 'S18')!;
const scene = shot.lin_scene!;
const linBox = { x: -30, y: 358, h: 619 };
const venue: VenueSpec = { ...shot.venue as VenueSpec, mask: 'E' };
const browser = { x: 643, y: 122, width: 1212, bar: 35, inset: 5 };
const page = keyboard.css;
const screenWidth = browser.width - 2 * browser.inset;
const screenHeight = screenWidth * page.height / page.width;
const browserHeight = browser.bar + screenHeight + browser.inset;
const chromeLines = [
  R.line(2, browser.bar, browser.width - 2, browser.bar, 844, { roughness: 0.55, strokeWidth: 2 }),
  ...[18, 38, 58].map((x, i) => R.circle(x, 17, 8, 845 + i, { roughness: 0.6, strokeWidth: 1.8 })),
];

const clipStart = 2.3;
const events = keyboard.events.filter(({ t }) => t >= clipStart)
  .map(({ t, key }) => ({ at: Math.round(t * T.fps) - Math.round(clipStart * T.fps), key })).reverse();
const enter = events.find(({ key }) => key === 'Enter')!.at;
const profileFocus = events.find(({ key }) => key === 'Tab')!.at;

export const KeyboardNavigation = () => {
  const frame = useCurrentFrame();
  const pressed = events.find(({ at }) => at <= frame);
  const key = pressed?.key ?? 'Tab';
  const press = pressed ? 1 - prog(frame, pressed.at, pressed.at + 9, EASE.arrive) : 0;
  const release = prog(frame, enter, enter + 28);
  const zoom = 0.54 * (1 - release);
  const scale = screenWidth / page.width * (1 + zoom);
  const followProfile = prog(frame, profileFocus - 9, profileFocus + 9, EASE.arrive);
  const offsetY = -(page.height * scale - screenHeight) * followProfile;

  return (
    <Paper>
      <BoilDefs />
      <VenueBackdrop spec={venue} box={linBox} linScene={scene} dim={0.38} />
      <LinScene scene={scene} box={linBox} hide={['stage-ground', ...shot.lin_hidden_at_start]}
        pose={(f) => ({ head: tween(f, 0, 25, 0, 5) + tween(f, enter, enter + 19, 0, -4), foreA: 6 * press })} />
      <div style={{ position: 'absolute', left: 104, top: 167, font: `700 54px ${T.annotationFont}`,
        letterSpacing: '-0.025em', color: T.ink }}>
        Keyboard navigation
        <div style={{ marginTop: 20, width: 'fit-content', padding: '8px 19px', border: `3px solid ${T.ink}`,
          borderRadius: 12, background: press > 0.16 ? T.lime : 'white', font: '700 38px GeistMono, monospace',
          letterSpacing: 0, transformOrigin: 'left center', transform: `scale(${1 - 0.08 * press})` }}>
          {key}
        </div>
      </div>
      <div style={{ position: 'absolute', left: browser.x, top: browser.y, width: browser.width, height: browserHeight }}>
        <svg width={browser.width} height={browserHeight} style={{ position: 'absolute' }}>
          <rect x={1.5} y={1.5} width={browser.width - 3} height={browserHeight - 3} rx={23.5}
            fill="white" stroke={T.ink} strokeWidth={3} />
          <g filter="url(#boil)"><RoughShapes shapes={chromeLines} p={1} /></g>
        </svg>
        <div style={{ position: 'absolute', top: browser.bar + 1, left: browser.inset, width: screenWidth,
          height: screenHeight, borderRadius: '0 0 21px 21px', overflow: 'hidden', background: 'white' }}>
          <div style={{ position: 'absolute', width: page.width, height: page.height, transformOrigin: '0 0',
            transform: `translateY(${offsetY}px) scale(${scale})` }}>
            <Footage clip={keyboard.clip} segs={[{ from: 0, to: shot.duration_frames, clipAt: clipStart }]} />
          </div>
        </div>
      </div>
    </Paper>
  );
};
