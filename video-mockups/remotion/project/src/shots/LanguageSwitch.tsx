import { useCurrentFrame } from 'remotion';
import language from '../../../footage/dLang.json';
import timeline from '../timeline.json';
import { BoilDefs } from '../components/Boil';
import { Footage, type FootSeg } from '../components/Footage';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { R, RoughShapes } from '../components/Rough';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { arc, EASE, prog, tween } from '../motion';
import { T } from '../theme';

const shot = timeline.shots.find(({ id }) => id === 'S17')!;
const scene = shot.lin_scene!;
const linBox = { x: -32, y: 216, h: 747 };
const venue: VenueSpec = { ...shot.venue as VenueSpec, mask: 'E',
  venue_hide: ['empty-chair', 'voiceover-waves', 'phone', 'phone-stand'] };
const browser = { x: 643, y: 122, width: 1212, bar: 35, inset: 5, radius: 25 };
const page = language.css;
const screenWidth = browser.width - 2 * browser.inset;
const screenHeight = screenWidth * page.height / page.width;
const browserHeight = browser.bar + screenHeight + browser.inset;
const chromeLines = [
  R.line(2, browser.bar, browser.width - 2, browser.bar, 844, { roughness: 0.55, strokeWidth: 2 }),
  ...[18, 38, 58].map((x, i) => R.circle(x, 17, 8, 845 + i, { roughness: 0.6, strokeWidth: 1.8 })),
];

// Skip the brief white reload frames and shorten the idle hold on the Chinese page.
const chineseAt = 76;
const openAgainAt = 136;
const arabicAt = 186;
const footage: FootSeg[] = [
  { from: 0, to: chineseAt, clipAt: 27 / T.fps },
  { from: chineseAt, to: openAgainAt, clipAt: 107 / T.fps },
  { from: openAgainAt, to: arabicAt, clipAt: 206 / T.fps },
  { from: arabicAt, to: shot.duration_frames, clipAt: 258 / T.fps },
];
const open = language.events[0];
const chinese = language.events[1];
const arabic = language.events[3];
const actions = [
  { x: open.x!, y: open.y!, w: open.w!, h: open.h!, at: Math.round(open.t * T.fps) - 27 },
  { x: chinese.x!, y: chinese.y!, w: chinese.w!, h: chinese.h!, at: chineseAt - 1, until: chineseAt },
  { x: open.x!, y: open.y!, w: open.w!, h: open.h!, at: openAgainAt + 2 },
  { x: arabic.x!, y: arabic.y!, w: arabic.w!, h: arabic.h!, at: arabicAt - 1, until: arabicAt },
];

const LanguagePointer = ({ frame, scale }: { frame: number; scale: number }) => {
  const index = actions.findIndex(({ at, until }) => frame >= at - 19 && frame < (until ?? at + 9));
  if (index < 0) return null;
  const action = actions[index];
  const start = index % 2 === 0 ? { x: 314, y: 853 } : actions[index - 1];
  const point = arc(start, action, 29, prog(frame, action.at - 17, action.at, EASE.arrive));
  const show = prog(frame, action.at - 19, action.at - 13) * (1 - prog(frame, action.at + 3, action.at + 9));
  const outline = prog(frame, action.at - 13, action.at - 5) * (1 - prog(frame, action.at, action.at + 6));
  const radius = action.w > 80 ? 3 : 7;
  return (
    <>
      <div style={{ position: 'absolute', left: action.x - action.w / 2, top: action.y - action.h / 2,
        width: action.w, height: action.h, boxSizing: 'border-box', border: `${2.5 / scale}px solid ${T.lime}`,
        borderRadius: radius, opacity: outline }} />
      <svg width={24 / scale} height={33 / scale} viewBox="0 0 20 28"
        style={{ position: 'absolute', left: point.x, top: point.y, overflow: 'visible', opacity: show }}>
        <path d="M1 1l17 16.5-7.6.6 4.4 8.6-3.6 1.8-4.4-8.7L1 25z" fill={T.ink} stroke="white" strokeWidth={1.75} />
      </svg>
    </>
  );
};

export const LanguageSwitch = () => {
  const frame = useCurrentFrame();
  const first = prog(frame, 7, 31, EASE.arrive) * (1 - prog(frame, chineseAt - 4, chineseAt + 22));
  const second = prog(frame, 116, 141, EASE.arrive) * (1 - prog(frame, arabicAt - 10, arabicAt + 3));
  const focus = Math.max(first, second);
  const scale = screenWidth / page.width * (1 + focus * 0.82);
  const aimX = 720 - 347 * focus;
  const aimY = 450 + 174 * focus;
  const offsetX = Math.min(0, Math.max(screenWidth - page.width * scale, screenWidth / 2 - aimX * scale));
  const offsetY = Math.min(0, Math.max(screenHeight - page.height * scale, screenHeight / 2 - aimY * scale));
  const languageTitle = prog(frame, 11, 28, EASE.arrive) * (1 - prog(frame, 162, 180));
  const directionTitle = prog(frame, arabicAt + 2, arabicAt + 20, EASE.arrive);
  const arrow = prog(frame, arabicAt + 7, arabicAt + 29, EASE.arrive);
  const labelStyle = { position: 'absolute' as const, left: 100, top: 163, color: T.ink,
    font: `700 58px ${T.annotationFont}`, letterSpacing: '-0.025em' };

  return (
    <Paper>
      <BoilDefs />
      <VenueBackdrop spec={venue} box={linBox} linScene={scene} dim={0.25} />
      <LinScene scene={scene} box={linBox} hide={['stage-ground', ...shot.lin_hidden_at_start]}
        pose={(f) => ({ head: tween(f, 17, 60, 0, 5) + tween(f, arabicAt, arabicAt + 26, 0, -7),
          foreA: tween(f, 24, 74, 0, 5) })} />
      <div style={{ ...labelStyle, opacity: languageTitle }}>16 languages</div>
      <div style={{ ...labelStyle, opacity: directionTitle }}>Right to left</div>
      {arrow > 0 && (
        <svg width={350} height={30} style={{ position: 'absolute', left: 100, top: 236, overflow: 'visible' }}>
          <path d="M318 17H5M21 3L5 17l16 13" pathLength={1} fill="none" stroke={T.ink} strokeWidth={4}
            strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${arrow} 1`} />
        </svg>
      )}
      <div style={{ position: 'absolute', left: browser.x, top: browser.y, width: browser.width, height: browserHeight }}>
        <svg width={browser.width} height={browserHeight} style={{ position: 'absolute' }}>
          <rect x={1.5} y={1.5} width={browser.width - 3} height={browserHeight - 3} rx={browser.radius - 1.5}
            fill="white" stroke={T.ink} strokeWidth={3} />
          <g filter="url(#boil)"><RoughShapes shapes={chromeLines} p={1} /></g>
        </svg>
        <div style={{ position: 'absolute', top: browser.bar + 1, left: browser.inset, width: screenWidth,
          height: screenHeight, borderRadius: '0 0 21px 21px', overflow: 'hidden', background: 'white' }}>
          <div style={{ position: 'absolute', width: page.width, height: page.height, transformOrigin: '0 0',
            transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})` }}>
            <Footage clip={language.clip} segs={footage} />
            <LanguagePointer frame={frame} scale={scale} />
          </div>
        </div>
      </div>
    </Paper>
  );
};
