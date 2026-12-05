import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import timeline from '../timeline.json';
import { keys, walk } from '../acting';
import { BoilDefs } from '../components/Boil';
import { InlineSvg } from '../components/InlineSvg';
import { Paper } from '../components/Paper';
import { R, RoughShapes } from '../components/Rough';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { rotateLayer, showLayer, translateLayer } from '../lib';
import { EASE, prog } from '../motion';
import { T } from '../theme';

const shot = timeline.shots.find(({ id }) => id === 'S22')!;
const scene = shot.lin_scene!;
const box = { x: 934, y: 305, h: 662 };
const lobby = shot.venue as VenueSpec;
const venue: VenueSpec = { ...lobby, venue_hide: [...lobby.venue_hide, 'entry-sign'] };
const [title, action, url] = shot.on_screen_text.split(' · ');
const tagline = shot.caption_cues[1].en;
const actionAt = 6 * T.fps;
const underline = R.line(2, 9, 162, 9, 956, { stroke: T.lime, strokeWidth: 9, roughness: 0.8 });

const poseGreeting = (svg: SVGSVGElement, frame: number) => {
  const step = walk(frame, 0, 36, -48, 0, 24);
  showLayer(svg, 'stage-ground', false);
  showLayer(svg, 'effects', false);
  translateLayer(svg, 'lin', step.body.x ?? 0, step.body.y ?? 0);
  rotateLayer(svg, 'lin-leg-a', step.legA);
  rotateLayer(svg, 'lin-leg-b', step.legB);
  rotateLayer(svg, 'lin-head', keys(frame, [[0, 0], [18, -4], [36, -4], [57, 1], [77, 1], [95, -3], [115, 0]]));
  rotateLayer(svg, 'lin-forearm-b', keys(frame, [[0, -5], [14, 8], [23, -8], [32, 8], [42, -6], [54, 0],
    [85, 0], [97, 6], [109, -5], [124, 0]]));
  rotateLayer(svg, 'guest-head', keys(frame, [[0, 0], [28, 0], [37, 5], [49, -2], [59, 0],
    [112, 0], [122, 4], [139, 0]]));
  rotateLayer(svg, 'guest-forearm-a', keys(frame, [[0, 0], [28, 0], [39, -6], [56, 0]]));
};

const ClosingCard = () => (
  <Paper>
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 94,
      color: T.ink, fontFamily: T.annotationFont }}>
      <div style={{ fontSize: 148, lineHeight: 1.02, letterSpacing: '-0.035em' }}>{title}</div>
      <div style={{ marginTop: 26, fontSize: 48 }}>{tagline}</div>
      <div style={{ marginTop: 67, padding: '12px 26px', background: T.lime, fontSize: 39, fontWeight: 700 }}>{action}</div>
      <div style={{ marginTop: 27, font: '500 32px GeistMono, monospace' }}>{url}</div>
    </AbsoluteFill>
  </Paper>
);

export const ClosingGreeting = () => {
  const frame = useCurrentFrame();
  const reveal = prog(frame, 4, 34, EASE.arrive);
  const line = prog(frame, 19, 48, EASE.arrive);
  const taglineReveal = prog(frame, shot.caption_cues[1].start_frame, 92, EASE.arrive);

  if (frame >= actionAt) return <ClosingCard />;

  return (
    <Paper>
      <BoilDefs />
      <AbsoluteFill style={{ maskImage: 'linear-gradient(to right, transparent 580px, black 1150px)' }}>
        <VenueBackdrop spec={venue} box={box} linScene={scene} dim={0.72} />
      </AbsoluteFill>
      <InlineSvg path={`chi-lin/svg/${scene}.svg`} apply={poseGreeting}
        style={{ position: 'absolute', left: box.x, top: box.y, height: box.h, width: box.h / T.lin.vbH * T.lin.vbW }} />
      <div style={{ position: 'absolute', left: 110, top: 355, color: T.ink,
        font: `400 148px ${T.annotationFont}`, letterSpacing: '-0.035em',
        opacity: reveal, transform: `translateY(${15 * (1 - reveal)}px)` }}>
        {title}
        <svg width={176} height={27} style={{ position: 'absolute', right: 1, bottom: -13, overflow: 'visible' }}>
          <g filter="url(#boil)"><RoughShapes shapes={[underline]} p={line} /></g>
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 117, top: 561, color: T.ink,
        font: `400 47px ${T.annotationFont}`, opacity: taglineReveal,
        transform: `translateY(${12 * (1 - taglineReveal)}px)` }}>
        {tagline}
      </div>
    </Paper>
  );
};

const excerptStart = 170 * T.fps;

export const ClosingExcerpt = () => (
  <Sequence from={shot.from_frame - excerptStart} durationInFrames={shot.duration_frames} layout="none">
    <ClosingGreeting />
  </Sequence>
);
