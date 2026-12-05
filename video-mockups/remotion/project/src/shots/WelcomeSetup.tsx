import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame } from 'remotion';
import footage from '../footage-welcome.json';
import timeline from '../timeline.json';
import { addBody, keys, lag } from '../acting';
import { BoilDefs } from '../components/Boil';
import { Camera } from '../components/Camera';
import { Footage, type FootSeg } from '../components/Footage';
import { HandPointer, Ripple } from '../components/HandPointer';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { Phone, cssToWorld, phoneScreen } from '../components/Phone';
import { R, RoughShapes } from '../components/Rough';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { clamp, pop, SAFE } from '../lib';
import { arc, EASE, prog, spr, type CamKey } from '../motion';
import { T } from '../theme';
import { OPTIONAL_LINE, SETUP_BOX, SETUP_CAMERA, SETUP_PHONE, SETUP_SHOT } from './AccessToProgram';
import { PRODUCT_PHONE, ProductDesktop, ProductProgram } from './ProductReveal';

const PREVIEW_START = 20;
const at = (seconds: number) => Math.round((seconds - PREVIEW_START) * T.fps);
const sourceFrame = (seconds: number) => Math.round(seconds * footage.fps);
const event = (label: string) => footage.events.find((item) => item.label === label)!;
const typing = footage.events.find((item) => item.type === 'type')!;
const SCENE = SETUP_SHOT.lin_scene!;
const PRODUCT_AT = timeline.shots.find((shot) => shot.id === 'S04')!.from_frame - PREVIEW_START * T.fps;

const HANDOFF = at(20.3);
const NAME_AT = at(21.2);
const PHONE_MOVE = 24;
const BROWSER_EXIT = 14;
const CROSS = 10;
const WIPE = 18;
const LIN_AT = NAME_AT - WIPE;
const SLIDE = 8;
const NAME_CLIP = 1.35;
const ROLE_CLIP = 4.6;
const INTEREST_CLIP = 7.9;
const nameDone = NAME_AT + sourceFrame(typing.t1!) - sourceFrame(NAME_CLIP);
const ROLE_AT = nameDone + sourceFrame(0.73);
const roleTap = ROLE_AT + sourceFrame(event('rolePhd').t) - sourceFrame(ROLE_CLIP);
const INTEREST_AT = roleTap + sourceFrame(0.9);
const NEEDS_AT = at(25.4);
const HOLD_CLIP = 12.5;
const needsSource = sourceFrame(event('needsStep').t);
const holdSource = sourceFrame(HOLD_CLIP);
const HOLD_AT = NEEDS_AT + holdSource - needsSource;
const FIRST_TAP = at(29);
const playbackOffset = FIRST_TAP - sourceFrame(event('stepFree').t);
const RESUME_AT = holdSource + playbackOffset;
const LABELS_INTO_ICONS = at(32.8);
const OPTIONAL_AT = Math.max(at(33.5), playbackOffset + sourceFrame(event('optionalLine').t));
const END = at(35);

const screenPoint = (label: string) => {
  const click = event(label);
  return cssToWorld(SETUP_PHONE, click.x!, click.y!);
};

const onboarding = [
  { at: NAME_AT, clip: NAME_CLIP, label: 'nameInput' },
  { at: ROLE_AT, clip: ROLE_CLIP, label: 'rolePhd' },
  { at: INTEREST_AT, clip: INTEREST_CLIP, label: 'interestHai' },
];
const onboardingTaps = onboarding.map(({ at: start, clip, label }) => start + sourceFrame(event(label).t) - sourceFrame(clip));
const needsTaps = [
  { eventLabel: 'stepFree', text: 'Step-free routes', paintDelay: 1 },
  { eventLabel: 'lowSensory', text: 'Quieter spaces', paintDelay: 1 },
  { eventLabel: 'captions', text: 'Captions', paintDelay: 0 },
].map(({ eventLabel, text, paintDelay }) => {
  const clickAt = playbackOffset + sourceFrame(event(eventLabel).t);
  // The selected border paints one frame after the first two logged taps.
  return { at: clickAt, labelAt: clickAt + paintDelay + 4, point: screenPoint(eventLabel), text };
});

const INTRO_CAMERA = { x: T.W / 2, y: T.H / 2, z: 1.08 };
const READ_CAMERA = { x: 984, y: 460, z: 1.3 };
const readEase = Easing.bezier(0.33, 0, 0.2, 1);
const towardOnboardingTap = (label: string) => {
  const point = screenPoint(label);
  return {
    x: SETUP_CAMERA.x + clamp((point.x - SETUP_CAMERA.x) * 0.12, 40),
    y: SETUP_CAMERA.y + clamp((point.y - SETUP_CAMERA.y) * 0.12, 30),
    z: SETUP_CAMERA.z * 1.04,
  };
};
const cameraKeys: CamKey[] = [
  { f: 0, ...INTRO_CAMERA },
  { f: HANDOFF, ...INTRO_CAMERA },
  { f: NAME_AT, ...SETUP_CAMERA, ease: EASE.arrive },
  { f: ROLE_AT, ...SETUP_CAMERA },
  { f: ROLE_AT + SLIDE, ...towardOnboardingTap('rolePhd'), ease: readEase },
  { f: INTEREST_AT, ...SETUP_CAMERA },
  { f: INTEREST_AT + SLIDE, ...towardOnboardingTap('interestHai'), ease: readEase },
  { f: NEEDS_AT, ...SETUP_CAMERA },
  { f: at(25.8), ...SETUP_CAMERA },
  { f: at(26.8), ...READ_CAMERA, ease: readEase },
  ...needsTaps.flatMap(({ at: clickAt, point }) => [
    { f: clickAt, ...READ_CAMERA },
    { f: clickAt + 11, ...READ_CAMERA,
      x: READ_CAMERA.x + clamp((point.x - SETUP_PHONE.cx) * 0.25, 29),
      y: READ_CAMERA.y + clamp((point.y - SETUP_PHONE.cy) * 0.25, 20), ease: readEase },
    { f: clickAt + 24, ...READ_CAMERA },
  ]),
];

const rowStyle = { fontFamily: T.annotationFont, fontWeight: 700, whiteSpace: 'nowrap', color: T.ink } as const;
const identityBorder = R.rect(4, 4, 300, 118, 192, { fill: T.paper, fillStyle: 'solid', roughness: 0.75, strokeWidth: 2.3 });
const IDENTITY_OUT = at(25.2);
const iconsScale = SETUP_BOX.h / T.lin.vbH;
// Center of the access-icons artwork in the source SVG viewBox.
const iconsCenter = {
  x: SETUP_BOX.x + (139 - T.lin.vbX) * iconsScale,
  y: SETUP_BOX.y + (133 - T.lin.vbY) * iconsScale,
};

const PhoneScreen = ({ frame }: { frame: number }) => {
  const cross = prog(frame, NAME_AT - CROSS, NAME_AT);
  const slide = (start: number) => prog(frame, start, start + SLIDE, EASE.arrive);
  const needsSlide = NEEDS_AT - SLIDE;
  const pages: { from: number; to: number; x: number; opacity?: number; segs: FootSeg[] }[] = [
    { from: NAME_AT - CROSS, to: ROLE_AT + SLIDE, x: -slide(ROLE_AT), opacity: cross,
      segs: [
        { from: NAME_AT - CROSS, to: NAME_AT, clipAt: NAME_CLIP, freeze: true },
        { from: NAME_AT, to: ROLE_AT + SLIDE, clipAt: NAME_CLIP },
      ] },
    { from: ROLE_AT, to: INTEREST_AT + SLIDE, x: 1 - slide(ROLE_AT) - slide(INTEREST_AT),
      segs: [{ from: ROLE_AT, to: INTEREST_AT + SLIDE, clipAt: ROLE_CLIP }] },
    { from: INTEREST_AT, to: NEEDS_AT, x: 1 - slide(INTEREST_AT) - slide(needsSlide),
      segs: [{ from: INTEREST_AT, to: NEEDS_AT, clipAt: INTEREST_CLIP }] },
    { from: needsSlide, to: END, x: 1 - slide(needsSlide),
      segs: [
        { from: needsSlide, to: NEEDS_AT, clipAt: needsSource / footage.fps, freeze: true },
        { from: NEEDS_AT, to: HOLD_AT, clipAt: needsSource / footage.fps },
        { from: HOLD_AT, to: RESUME_AT, clipAt: HOLD_CLIP, freeze: true },
        { from: RESUME_AT, to: END, clipAt: HOLD_CLIP },
      ] },
  ];

  const highlight = prog(frame, OPTIONAL_AT, OPTIONAL_AT + 13, readEase);
  const bounds = phoneScreen(SETUP_PHONE);
  return (
    <>
      {frame < NAME_AT && <ProductProgram introAt={PRODUCT_AT} endAt={NAME_AT} />}
      {pages.filter(({ from, to }) => frame >= from && frame < to).map(({ from, x, opacity, segs }) => (
        <AbsoluteFill key={from} style={{ transform: `translateX(${100 * x}%)`, opacity, background: '#fff' }}>
          <Footage clip="welcome" segs={segs} />
        </AbsoluteFill>
      ))}
      {highlight > 0 && (
        <div style={{ position: 'absolute', pointerEvents: 'none',
          left: (OPTIONAL_LINE.x - 4) * bounds.k, top: (OPTIONAL_LINE.y - 3) * bounds.k,
          width: (OPTIONAL_LINE.width + 8) * bounds.k, height: (OPTIONAL_LINE.height + 6) * bounds.k,
          borderRadius: 5, outline: `${2.5 * highlight}px solid ${T.lime}`,
          boxShadow: `0 0 0 850px rgba(30,28,21,${0.34 * highlight})` }} />
      )}
    </>
  );
};

const IdentityTag = ({ frame }: { frame: number }) => {
  if (frame < nameDone || frame >= NEEDS_AT) return null;
  const leave = prog(frame, IDENTITY_OUT, NEEDS_AT, EASE.depart);
  const appear = pop(frame, nameDone);
  const role = pop(frame, roleTap + 4);
  return (
    <div style={{ position: 'absolute', left: 721, top: 334, width: 308, height: 126, opacity: Math.min(1, 2 * appear) * (1 - leave),
      transform: `rotate(-2deg) scale(${0.75 + 0.25 * appear - 0.32 * leave})` }}>
      <svg width={308} height={126} style={{ position: 'absolute', overflow: 'visible' }}>
        <g filter="url(#boil)"><RoughShapes shapes={[identityBorder]} p={1} /></g>
      </svg>
      <div style={{ ...rowStyle, position: 'absolute', top: 12, left: 20, fontSize: 42, lineHeight: '50px' }}>
        <div>{typing.text}</div>
        <div style={{ opacity: Math.min(1, 2 * role), transform: `scale(${0.68 + 0.32 * role})`, transformOrigin: '0 50%' }}>
          PhD student
        </div>
      </div>
    </div>
  );
};

const NeedLabels = ({ frame }: { frame: number }) => {
  const intoIcons = prog(frame, LABELS_INTO_ICONS, LABELS_INTO_ICONS + 16, EASE.lift);
  if (intoIcons === 1) return null;
  const latest = needsTaps.filter(({ labelAt }) => frame >= labelAt).length - 1;
  return (
    <>
      {needsTaps.map(({ text, labelAt }, index) => {
        if (frame < labelAt) return null;
        const appear = pop(frame, labelAt);
        const point = arc({ x: 730, y: 346 + 61 * index }, iconsCenter, index * 28 - 35, intoIcons);
        return (
          <div key={text} style={{ ...rowStyle, position: 'absolute', left: point.x, top: point.y,
            padding: '4px 10px', fontSize: 36, opacity: Math.min(1, 2 * appear) * (1 - intoIcons),
            background: index === latest ? T.lime : T.paper, borderRadius: 4,
            transformOrigin: '0 50%', transform: `scale(${Math.max(0.01, (0.68 + 0.32 * appear) * (1 - 0.89 * intoIcons))})` }}>
            {text}
          </div>
        );
      })}
    </>
  );
};

const SetupTap = ({ frame, at: clickAt, point }: { frame: number; at: number; point: { x: number; y: number } }) => {
  if (frame < clickAt - 16 || frame >= clickAt + 16) return null;
  const approach = { x: point.x + 105, y: point.y + 106 };
  const release = prog(frame, clickAt + 3, clickAt + 16, EASE.depart);
  const hand = arc(approach, point, -39, prog(frame, clickAt - 16, clickAt, EASE.arrive) * (1 - release));

  return (
    <>
      <Ripple x={point.x} y={point.y} t={prog(frame, clickAt, clickAt + 14)} />
      <HandPointer x={hand.x} y={hand.y} size={0.55}
        opacity={prog(frame, clickAt - 16, clickAt - 10) * (1 - release)}
        press={prog(frame, clickAt - 3, clickAt) * (1 - prog(frame, clickAt, clickAt + 4))} />
    </>
  );
};

const readReaction = (f: number) => keys(f, [[NEEDS_AT, 0], [NEEDS_AT + 5, 1]]);
const hit = (frame: number, clickAt: number, before: number, after: number) =>
  keys(frame, [[clickAt - before, 0], [clickAt, 1], [clickAt + after, 0]]);
const pose = (frame: number) => {
  const nod = needsTaps.reduce((sum, { at: clickAt }) =>
    sum + 5 * keys(frame, [[clickAt, 0], [clickAt + 4, 1], [clickAt + 12, 0]]), 0);
  const forearm = onboardingTaps.reduce((sum, clickAt) =>
    sum + keys(frame, [[clickAt - 4, 0], [clickAt - 3, 1], [clickAt, 1], [clickAt + 6, 0]]), 0);
  return {
    head: clamp(keys(frame, [[LIN_AT + 6, -4], [LIN_AT + 10, 6]]) + 3 * readReaction(frame) + nod, SAFE['lin-head']),
    foreA: clamp(-4 * forearm, SAFE['lin-forearm-a']),
  };
};

export const WelcomeSetup = () => {
  const frame = useCurrentFrame();
  const lift = spr(frame, HANDOFF, 'soft', PHONE_MOVE);
  const browserExit = spr(frame, HANDOFF, 'soft', BROWSER_EXIT);
  const viewportOrigin = {
    x: INTRO_CAMERA.x + (PRODUCT_PHONE.cx - T.W / 2) / INTRO_CAMERA.z,
    y: INTRO_CAMERA.y + (PRODUCT_PHONE.cy - T.H / 2) / INTRO_CAMERA.z,
  };
  const phone = arc(viewportOrigin, { x: SETUP_PHONE.cx, y: SETUP_PHONE.cy }, -140, lift);
  const startHeight = PRODUCT_PHONE.screenH / INTRO_CAMERA.z;
  const wipe = prog(frame, LIN_AT, LIN_AT + WIPE);
  const wipeEdge = 315 + 867 * wipe;
  const wipeMask = wipe < 1
    ? `linear-gradient(to right, #000 ${wipeEdge - 46}px, transparent ${wipeEdge + 46}px)`
    : undefined;
  return (
    <Paper>
      <BoilDefs />
      <Audio src={staticFile('audio/welcome-setup.m4a')} />
      {lift < 1 && <AbsoluteFill style={{ background: '#F7F5EF', opacity: 1 - lift }} />}
      {frame < HANDOFF + BROWSER_EXIT && (
        <ProductDesktop style={{ opacity: 1 - prog(frame, HANDOFF + 5, HANDOFF + BROWSER_EXIT),
          transform: `translateX(${240 * browserExit}px)` }} />
      )}
      <Camera keys={cameraKeys}>
        {frame >= LIN_AT && (
          <>
            <AbsoluteFill style={{ maskImage: wipeMask, opacity: prog(frame, LIN_AT, LIN_AT + 5) }}>
              <VenueBackdrop spec={SETUP_SHOT.venue as VenueSpec} box={SETUP_BOX} linScene={SCENE} />
              <LinScene scene={SCENE} box={SETUP_BOX} hide={['stage-ground', 'effects']}
                pose={pose} torsoBreathe popAt={{ 'access-icons': LABELS_INTO_ICONS + 6 }}
                body={(f) => addBody({
                  rot: 1.5 * lag(readReaction, f, 4),
                  sy: 1 - onboardingTaps.reduce((sum, clickAt) => sum + 0.02 * hit(f, clickAt, 1, 6), 0)
                    - needsTaps.reduce((sum, { at: clickAt }) => sum + 0.035 * hit(f, clickAt, 1, 12), 0),
                })} />
            </AbsoluteFill>
            <IdentityTag frame={frame} />
            <NeedLabels frame={frame} />
          </>
        )}
        <Phone geo={{ cx: phone.x, cy: phone.y, screenH: startHeight + (SETUP_PHONE.screenH - startHeight) * lift }}
          style={{ transform: `rotate(${-2 * (1 - lift)}deg)` }}>
          <PhoneScreen frame={frame} />
        </Phone>
        {needsTaps.map((tap) => <SetupTap key={tap.at} frame={frame} {...tap} />)}
      </Camera>
    </Paper>
  );
};
