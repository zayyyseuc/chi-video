// S01 and S02 use the same paper cutout. The windows accumulate in front of it.
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from 'remotion';
import timeline from '../timeline.json';
import { Paper } from '../components/Paper';
import { BoilDefs } from '../components/Boil';
import { Camera } from '../components/Camera';
import { LinScene } from '../components/LinScene';
import { StressMarks } from '../components/StressMarks';
import { addBody, sp } from '../acting';
import { VenueBackdrop, VenueSpec } from '../components/VenueBackdrop';
import { Browser, BrowserKind, BROWSER_SIZE } from '../components/Browser';
import { R, RoughShapes } from '../components/Rough';
import { Bang } from '../components/Bang';
import { drawProgress, pop } from '../lib';
import { arc, type CamKey, EASE, type Pt, prog, spr, tween } from '../motion';
import { T } from '../theme';
import { ProductReveal } from './ProductReveal';

const S01 = timeline.shots[0], S02 = timeline.shots[1];
const S03 = timeline.shots[2], S04 = timeline.shots[3];
const S2 = S02.from_frame; // 120
const S3 = S03.from_frame; // 300
const BOX = { x: 520, y: 120, h: 860 };
const SCENE = '01-arrival';
const STAIRS = 43, NOISE = 63, TINY_TEXT = 81;
const BADGE_CENTER = { x: 1554, y: 270 };
const FOLD_POINT = { x: 1056, y: 530 };
const READER_AT = S3 + 38;
const CAM: CamKey[] = [
  { f: 0, x: 724, y: 535, z: 1.02 },
  { f: 35, x: 950, y: 534, z: 1.05, ease: EASE.arrive },
  { f: 56, x: 983, y: 508, z: 1.1 },
  { f: 91, x: 1044, y: 482, z: 1.14 },
  { f: 117, x: 1100, y: 474, z: 1.17 },
  { f: 154, x: 1070, y: 501, z: 1.12 },
  { f: 202, x: 1055, y: 525, z: 1.1 },
  { f: 226, x: 1056, y: 529, z: 1.13 },
  { f: 287, x: 1056, y: 543, z: 1.27 },
  { f: 299, x: 1056, y: 543, z: 1.27 },
  { f: 315, x: 1056, y: 535, z: 1.31 },
  { f: 342, x: 1058, y: 526, z: 1.22 },
  { f: 374, x: 980, y: 521, z: 1.04 },
  { f: 428, x: 1006, y: 511, z: 1.08 },
  { f: 482, x: 1033, y: 509, z: 1.09 },
  { f: 548, x: 960, y: 537, z: 1 },
  { f: 629, x: 960, y: 537, z: 1 },
];

const SLIDE = Easing.bezier(0.39, 0.14, 0.3, 1);
const cutout = (f: number) => addBody({ x: tween(f, 3, 47, -1530, 0, SLIDE) });

export const Opening: React.FC = () => {
  const f = useCurrentFrame();
  const v1 = S01.venue as VenueSpec, v2 = S02.venue as VenueSpec;
  const dim = tween(f, S2, S2 + 30, v1.dim, v2.dim) + tween(f, S3 + 35, S3 + 76, 0, 0.17)
    - tween(f, S04.from_frame + 5, S04.from_frame + 51, 0, 0.33);
  const pan = tween(f, 0, 99, -46, 0);
  const hideBase = ['stage-ground', 'effects', ...S01.venue.lin_hide_extra];
  return (
    <Paper>
      <BoilDefs />
      <Camera keys={CAM}>
        <VenueBackdrop spec={v1} box={BOX} linScene={SCENE} dim={dim} pan={pan}
          apply={(svg, fr) => {
            const g = svg.querySelector('[data-layer="entry-sign"]') as SVGGElement | null;
            if (g) {
              const k = sp(fr, 42, true);
              g.setAttribute('transform', `translate(0 ${(1 - k) * -145})`);
              g.style.opacity = String(Math.min(1, k * 2) * (1 - 0.88 * prog(fr, S04.from_frame + 1, S04.from_frame + 29)));
            }
          }} />
        {f < READER_AT && <AbsoluteFill style={{ filter: 'drop-shadow(4px 3px 1px rgba(17,17,17,0.16))' }}>
          <LinScene scene={SCENE} box={BOX} hide={hideBase} body={cutout} breathe={false} />
        </AbsoluteFill>}
        {f >= READER_AT && <ProductReveal introAt={S04.from_frame} />}
        <StressMarks x={975} y={300} at={S2 + 102} out={S3 + 9} />

        <Sequence from={S2} durationInFrames={S02.duration_frames + 35} name="S02 windows and S03 fold"><Windows /></Sequence>
        {f >= S3 + 19 && f < S3 + 74 && <PaperBall frame={f - S3} />}
        <Sequence durationInFrames={S2 + 16} name="S01 badge"><Badge /></Sequence>
      </Camera>
    </Paper>
  );
};

// Keep the original camera clock when exporting only the next ten seconds.
export const OpeningNext: React.FC = () => (
  <Sequence from={-S3} durationInFrames={S04.from_frame + S04.duration_frames} layout="none">
    <Opening />
  </Sequence>
);

// Clear the badge toward the corner before the schedule arrives.
const Badge: React.FC = () => {
  const f = useCurrentFrame();
  const p = drawProgress(f, 73, 19);
  const out = prog(f, S2 - 9, S2 + 9, EASE.depart);
  const shapes = [R.rect(4, 70, 340, 200, 11, { fill: '#fff', fillStyle: 'solid' }), R.line(110, 0, 140, 72, 12), R.line(240, 0, 210, 72, 13), R.rect(148, 56, 52, 30, 14, { strokeWidth: 2.5 })];
  return (
    <div style={{ position: 'absolute', left: BADGE_CENTER.x - 174, top: BADGE_CENTER.y - 170, width: 350, height: 280,
      transform: `translate(${out * 330}px, ${out * -465}px) rotate(${out * 8}deg)` }}>
      <svg width={350} height={280} style={{ overflow: 'visible' }}><g filter="url(#boil)"><RoughShapes shapes={shapes} p={p} /></g></svg>
      <div style={{ position: 'absolute', left: 4, top: 70, width: 340, height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${pop(f, 92)})`, font: `600 32px Geist, sans-serif`, color: T.ink, letterSpacing: '-0.01em', textAlign: 'center' }}>
        <span>CHI 2027</span><span style={{ fontWeight: 500, fontSize: 26, color: T.mid, marginTop: 6 }}>Pittsburgh</span>
      </div>
    </div>
  );
};

// Each corner has its own sheet. In the second move their opaque paper faces overlap Lin.
type Win = { kind: BrowserKind; at: number; from: Pt; quadrant: Pt; overlap: Pt; bend: number; rot: number; scale: number };
const WINS: Win[] = [
  { kind: 'schedule', at: 0, from: { x: 2130, y: -205 }, quadrant: { x: 1540, y: 275 },
    overlap: { x: 1236, y: 322 }, bend: 45, rot: 5, scale: 1.34 },
  { kind: 'stairs', at: STAIRS, from: { x: -55, y: -205 }, quadrant: { x: 575, y: 304 },
    overlap: { x: 857, y: 352 }, bend: -55, rot: -7, scale: 1.36 },
  { kind: 'noise', at: NOISE, from: { x: -60, y: 1190 }, quadrant: { x: 564, y: 736 },
    overlap: { x: 893, y: 731 }, bend: 54, rot: 6, scale: 1.42 },
  { kind: 'tinytext', at: TINY_TEXT, from: { x: 2130, y: 1190 }, quadrant: { x: 1534, y: 715 },
    overlap: { x: 1203, y: 739 }, bend: -48, rot: -5, scale: 1.38 },
];
const Windows: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {WINS.map((w, i) => {
        if (f < w.at) return null;
        const schedule = w.kind === 'schedule';
        const travel = prog(f, w.at, w.at + 29, SLIDE);
        const flight = arc(w.from, w.quadrant, w.bend, travel);
        const close = prog(f, 92 + i * 7, 157 + i * 5, SLIDE);
        const foldAt = S3 - S2 + i * 2;
        const fold = prog(f, foldAt, foldAt + 26, EASE.lift);
        const cx = flight.x + (w.overlap.x - w.quadrant.x) * close;
        const cy = flight.y + (w.overlap.y - w.quadrant.y) * close;
        const folded = arc({ x: cx, y: cy }, FOLD_POINT, i % 2 === 0 ? -28 : 31, fold);
        const x = folded.x - BROWSER_SIZE.w / 2;
        const y = folded.y - BROWSER_SIZE.h / 2;
        const rot = w.rot * (travel + close * 0.24) + flight.bank * (1 - travel) * 0.55 + fold * (i % 2 === 0 ? -21 : 24);
        const scale = 0.86 + 0.14 * travel + (w.scale - 1) * close;
        return (
          <div key={w.kind} style={{ position: 'absolute', left: x, top: y,
            transform: fold > 0
              ? `rotate(${rot}deg) scale(${scale * (1 - fold * 0.89)}, ${scale * (1 - fold * 0.82)})`
              : `rotate(${rot}deg) scale(${scale})`,
            filter: `drop-shadow(0 ${2 + close * 5}px ${2 + close * 3}px rgba(17,17,17,${0.08 + close * 0.1}))` }}>
            <Browser kind={w.kind} seed={100 + i * 40} frameP={1} contentP={drawProgress(f, w.at + 3, 16)} />
            {!schedule && <Bang x={398} y={12} s={spr(f, w.at + 14, 'pop')} />}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const crumpledPaper = [
  R.polygon([[11, 54], [24, 25], [41, 22], [54, 6], [76, 14], [98, 8], [120, 28],
    [142, 33], [151, 59], [139, 76], [142, 94], [119, 110], [104, 128], [74, 124], [49, 132],
    [26, 114], [27, 97], [9, 81]], 711, { fill: '#fff', fillStyle: 'solid' }),
  R.linearPath([[28, 30], [45, 54], [40, 78], [65, 94], [50, 117]], 712, { strokeWidth: 2.3 }),
  R.linearPath([[58, 17], [74, 45], [94, 38], [116, 50], [135, 46]], 713, { strokeWidth: 2.1 }),
  R.linearPath([[96, 17], [94, 38], [84, 64], [106, 83], [101, 108]], 714, { strokeWidth: 2.3 }),
  R.linearPath([[47, 77], [69, 69], [84, 64]], 715, { strokeWidth: 1.9 }),
  R.linearPath([[108, 82], [126, 83], [137, 76]], 716, { strokeWidth: 2 }),
];

const PaperBall = ({ frame }: { frame: number }) => {
  const hatch = prog(frame, 19, 33, EASE.arrive);
  const release = prog(frame, 34, 70, Easing.bezier(0.37, 0.11, 0.57, 1));
  const squeeze = Math.sin(Math.PI * prog(frame, 26, 42));
  const center = arc(FOLD_POINT, { x: 2280, y: 240 }, -355, release);
  return (
    <svg width={160} height={140} style={{ position: 'absolute', left: center.x - 80, top: center.y - 70,
      transform: `rotate(${-11 + release * 370}deg) scale(${hatch * (1 + 0.14 * squeeze)}, ${hatch * (1 - 0.2 * squeeze)})`,
      opacity: Math.min(1, 5 * hatch), overflow: 'visible', filter: 'drop-shadow(5px 7px 5px #1113)' }}>
      <g filter="url(#boil)"><RoughShapes shapes={crumpledPaper} p={1} /></g>
    </svg>
  );
};
