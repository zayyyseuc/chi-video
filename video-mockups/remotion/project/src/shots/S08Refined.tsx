// S08 · Conflict heads-up — refined motion test (first 12.2 s of the shot, 366 frames).
// Story beats are locked to the narration cues below; swap in the real VO by editing CUE only.
//   L1 "Playful Bodies is loud, flashing and crowded."      → each flag peels off the real page as a card
//   L2 "The app marks exactly what she asked to avoid."      → her "Low sensory" need links to every card; she sits, worried
//   L3 "She can still add it — it just gives her a heads-up." → her tap lands on the real Add button; the real toast lifts to her
//   L4 "It informs; it doesn't decide."                        → she thinks, then stands up smiling; the heads-up docks into "In My plan"
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import timeline from '../timeline.json';
import playful from '../footage-playful.json';
import { Paper } from '../components/Paper';
import { BoilDefs } from '../components/Boil';
import { Camera } from '../components/Camera';
import { Phone, PhoneGeo, cssToWorld, phoneScreen } from '../components/Phone';
import { Footage, FootageCrop } from '../components/Footage';
import { HandPointer, Ripple } from '../components/HandPointer';
import { LinActor } from '../components/LinActor';
import { VenueBackdrop, VenueSpec } from '../components/VenueBackdrop';
import { R, RoughShapes } from '../components/Rough';
import { addBody, Body, hop, keys, lag, recoil } from '../acting';
import { arc, CamKey, EASE, prog, spr, tween } from '../motion';
import { drawProgress } from '../lib';
import { T } from '../theme';

const SHOT = timeline.shots.find((s) => s.id === 'S08')!;

// Narration cues (frames) — scratch VO timing; words located inside each line.
export const CUE = { loud: 49, flashing: 60, crowded: 85, l1end: 100, marks: 123, avoid: 181, addIt: 222, headsUp: 269, informs: 300, decide: 333 };

const GEO: PhoneGeo = { cx: 1320, cy: 480, screenH: 780 };
const SCR = phoneScreen(GEO);
const H = 780, TOP = 150, S = H / 591;
const ANCHOR_X = 516; // Lin's body pivot on screen (layout A)
const ev = playful.events as any[];
const FLAGS = ev.find((e) => e.label === 'flags').rects as { x: number; y: number; w: number; h: number }[];
const TOAST = ev.find((e) => e.label === 'toast').rects[0] as { x: number; y: number; w: number; h: number };
const ADD = ev.find((e) => e.label === 'addButton');

// Footage: page scrolls to the flags, holds; then re-enters so the real tap lands on "add it".
const TAP_CLIP_T = ADD.t;                    // 6.763 s in the clip
const SEG_B_AT = TAP_CLIP_T - (CUE.addIt - 200) / 30;
const FOOT = [
  { from: 0, to: 172, clipAt: 0.8 },
  { from: 172, to: 200, clipAt: 6.4, freeze: true },
  { from: 200, to: 340, clipAt: SEG_B_AT },
  { from: 340, to: 366, clipAt: 10.6, freeze: true },
];

// Camera: wide → push into the flags → two-shot with the cards → reframe → snap onto Add →
// follow the heads-up to Lin → slow push while she thinks → settle wide on the decision.
const CAM: CamKey[] = [
  { f: 0, x: 1010, y: 520, z: 1.14 },
  { f: 26, x: 960, y: 540, z: 1.0, ease: EASE.arrive },
  { f: 34, x: 960, y: 540, z: 1.0 },
  { f: 56, x: 1090, y: 330, z: 1.4 },
  { f: 94, x: 1080, y: 336, z: 1.43 },
  { f: 120, x: 800, y: 380, z: 1.2 },
  { f: 172, x: 790, y: 386, z: 1.24 },
  { f: 198, x: 1060, y: 470, z: 1.22 },
  { f: 212, x: 1070, y: 470, z: 1.24 },
  { f: 222, x: 1230, y: 470, z: 1.55, ease: EASE.snap },
  { f: 232, x: 1236, y: 470, z: 1.57 },
  { f: 260, x: 790, y: 420, z: 1.3 },
  { f: 326, x: 785, y: 420, z: 1.38, ease: (t) => t },
  { f: 350, x: 900, y: 470, z: 1.12 },
  { f: 366, x: 904, y: 470, z: 1.13 },
];

// ---- Flags become cards ----------------------------------------------------
type Card = { i: number; at: number; to: { x: number; y: number }; rot: number };
const CARDS: Card[] = [
  { i: 2, at: CUE.loud, to: { x: 850, y: 205 }, rot: -3 },
  { i: 3, at: CUE.flashing, to: { x: 905, y: 292 }, rot: 2 },
  { i: 0, at: CUE.crowded, to: { x: 838, y: 378 }, rot: -1.5 },
  { i: 1, at: CUE.l1end, to: { x: 895, y: 462 }, rot: 2.5 },
];
const ROW = (r: { y: number }) => ({ x: 12, y: r.y - 9, w: 366, h: 40 });
const CARD_SCALE = SCR.k * 1.15;
const HOME_AT = (n: number) => CUE.avoid + 3 + n * 4;
const CHIP = { x: 470, y: 212 };

const FlagCard: React.FC<{ c: Card; n: number }> = ({ c, n }) => {
  const f = useCurrentFrame();
  if (f < c.at - 2) return null;
  const row = ROW(FLAGS[c.i]);
  const src = cssToWorld(GEO, row.x + row.w / 2, row.y + row.h / 2);
  const out = spr(f, c.at, 'card');                         // overshoots a touch, then settles
  const back = prog(f, HOME_AT(n), HOME_AT(n) + 16, EASE.depart);
  const t = out * (1 - back);
  const p = arc(src, c.to, n % 2 ? 110 : -110, Math.min(1.08, t));
  const peel = keys(f, [[c.at, 1], [c.at + 5, 1.1], [c.at + 14, 1]]);  // lifts off the page first
  const scale = (SCR.k + (CARD_SCALE - SCR.k) * Math.min(1, t)) * peel;
  const lifted = Math.min(1, (f - c.at) / 6) * (1 - back);
  const linked = drawProgress(f, CUE.marks + 6 + n * 8, 10) * (1 - back);
  const w = row.w * scale, h = row.h * scale;
  return (
    <div style={{ position: 'absolute', left: p.x - w / 2, top: p.y - h / 2, width: w, height: h, transform: `rotate(${c.rot * Math.min(1, t) + p.bank * 0.5 * (1 - Math.min(1, t))}deg)`,
      borderRadius: 12 * scale, overflow: 'hidden', background: '#fff', opacity: back > 0.92 ? 0 : 1,
      boxShadow: `0 ${18 * lifted}px ${30 * lifted}px -10px rgba(0,0,0,${0.28 * lifted}), 0 0 0 ${2.5 * lifted}px ${T.ink}` }}>
      <FootageCrop clip="playful" at={3.2} rect={row} scale={scale} />
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 7 * linked, background: T.lime }} />
    </div>
  );
};

// Lime ghost on the phone row while its card is away (ties the card to its source).
const RowGhost: React.FC<{ c: Card; n: number }> = ({ c, n }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [c.at, c.at + 6, HOME_AT(n) + 10, HOME_AT(n) + 18], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (o <= 0) return null;
  const row = ROW(FLAGS[c.i]);
  const a = cssToWorld(GEO, row.x, row.y);
  return <div style={{ position: 'absolute', left: a.x, top: a.y, width: row.w * SCR.k, height: row.h * SCR.k, borderRadius: 8, border: `2px dashed ${T.mid}`, background: 'rgba(216,254,92,0.22)', opacity: o }} />;
};

// "Low sensory" — her own need — appears and links to every card.
const NeedChip: React.FC = () => {
  const f = useCurrentFrame();
  const s = spr(f, CUE.marks - 5, 'pop');
  const gone = prog(f, CUE.avoid - 8, CUE.avoid + 4, EASE.depart);
  if (s <= 0.01) return null;
  const links = CARDS.map((c, n) => {
    const end = { x: c.to.x - 200, y: c.to.y };
    const mid = { x: (CHIP.x + 110 + end.x) / 2, y: Math.min(CHIP.y, end.y) - 10 };
    return R.linearPath([[CHIP.x + 112, CHIP.y + 4], [mid.x, mid.y + (end.y - CHIP.y) * 0.5], [end.x, end.y]].map(([x, y]) => [x - CHIP.x, y - CHIP.y]) as [number, number][], 300 + n, { strokeWidth: 2.5, roughness: 0.6, curveStepCount: 12 });
  });
  return (
    <div style={{ position: 'absolute', left: CHIP.x, top: CHIP.y, opacity: 1 - gone }}>
      <svg width={1} height={1} style={{ position: 'absolute', overflow: 'visible' }}>
        <g filter="url(#boil)">{links.map((l, n) => <RoughShapes key={n} shapes={[l]} p={drawProgress(f, CUE.marks + n * 8, 14)} />)}</g>
      </svg>
      <div style={{ position: 'absolute', left: -112, top: -26, width: 224, height: 52, borderRadius: 26, background: T.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        font: '600 26px Geist, sans-serif', transform: `scale(${s}) rotate(${(1 - s) * -8}deg)` }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: T.lime }} />Low sensory
      </div>
    </div>
  );
};

// The real toast lifts out, flies to Lin, gets read, then docks back into "In My plan".
const TOAST_LIFT = 230, TOAST_HOME = CUE.decide + 3;
const ToastCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < TOAST_LIFT - 1) return null;
  const src = cssToWorld(GEO, TOAST.x + TOAST.w / 2, TOAST.y + TOAST.h / 2);
  const dst = { x: 800, y: 300 };
  const home = cssToWorld(GEO, 195, ADD.y);
  const go = spr(f, TOAST_LIFT, 'card');
  const back = prog(f, TOAST_HOME, TOAST_HOME + 20, EASE.depart);
  const p1 = arc(src, dst, -170, Math.min(1.06, go));
  const p2 = arc(dst, home, 120, back);
  const p = back > 0 ? p2 : p1;
  const pulse = 1 + 0.07 * Math.sin(Math.PI * prog(f, CUE.headsUp - 2, CUE.headsUp + 10, (t) => t));
  const scale = SCR.k * (1 + 0.8 * Math.min(1, go)) * (1 - 0.75 * back) * pulse;
  const w = TOAST.w * scale, h = TOAST.h * scale;
  const ul = drawProgress(f, CUE.headsUp, 12);
  return (
    <div style={{ position: 'absolute', left: p.x - w / 2, top: p.y - h / 2, width: w, height: h, transform: `rotate(${-3 * Math.min(1, go) * (1 - back) + p.bank * 0.4}deg)`,
      opacity: back > 0.95 ? 0 : 1, boxShadow: `0 22px 36px -14px rgba(0,0,0,${0.35 * (1 - back)})` }}>
      <FootageCrop clip="playful" at={7.4} rect={TOAST} scale={scale} />
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <g filter="url(#boil)"><RoughShapes shapes={[R.line(w * 0.09, h * 0.4, w * 0.5, h * 0.4, 77, { stroke: T.lime, strokeWidth: 6, roughness: 0.5 })]} p={ul} /></g>
      </svg>
    </div>
  );
};

// ---- Lin's performance --------------------------------------------------------
const head02 = (f: number) => keys(f, [[0, 0], [CUE.loud - 4, 0], [CUE.loud + 2, 7], [CUE.flashing - 2, 7], [CUE.flashing + 3, 10], [CUE.crowded - 2, 9], [CUE.crowded + 3, 4],
  [CUE.l1end - 2, 4], [CUE.l1end + 3, 9], [CUE.marks - 6, 9], [CUE.marks, 12], [CUE.marks + 30, 11], [CUE.marks + 36, 6], [CUE.avoid, 6]]);
const head03 = (f: number) => keys(f, [[CUE.avoid, 0], [198, 0], [204, 5], [CUE.addIt + 6, 5], [236, -2], [250, -9], [CUE.headsUp - 3, -9], [CUE.headsUp + 2, -5], [CUE.headsUp + 7, -9],
  [CUE.informs - 2, -8], [CUE.informs + 6, 3], [324, 3], [CUE.decide, 0]]);
const nod14 = (f: number) => keys(f, [[CUE.decide, 0], [341, 0], [345, 7], [350, -1], [354, 7], [360, 0]]);

const body = (f: number): Body => {
  const parts: Partial<Body>[] = [];
  if (f < CUE.avoid) {
    // flinch a little as each card flies at her; lean back as they gather
    CARDS.forEach((c) => parts.push(recoil(f, c.at + 8, -1, 7, 0.3)));
    parts.push({ rot: -2.2 * spr(f, CUE.loud + 4, 'soft') + 1.4 * spr(f, CUE.marks, 'soft') });
    // anticipation of sitting down: sink and squash
    const k = prog(f, CUE.avoid - 12, CUE.avoid, EASE.lift);
    parts.push({ sy: 1 - 0.08 * k, sx: 1 + 0.03 * k, y: 6 * k });
  } else if (f < CUE.decide - 2) {
    parts.push({ sy: keys(f, [[CUE.avoid, 1.05], [CUE.avoid + 6, 0.98], [CUE.avoid + 12, 1]]) });
    parts.push({ x: keys(f, [[217, 0], [221, 6], [228, 0]]) });                  // her own tap
    parts.push({ rot: 2.2 * spr(f, 246, 'soft') - 2.2 * spr(f, CUE.informs, 'soft') }); // leans in to read
    if (f > CUE.informs) parts.push({ rot: Math.sin((f - CUE.informs) / 7) * 0.8 });
    const k = prog(f, CUE.decide - 9, CUE.decide - 2, EASE.lift);
    parts.push({ sy: 1 - 0.08 * k, sx: 1 + 0.03 * k });                           // gathers to stand up
  } else {
    parts.push(hop(f, CUE.decide - 2, 30));
    parts.push({ y: keys(f, [[341, 0], [345, 5], [350, 0], [354, 5], [360, 0]]) });
  }
  return addBody(...parts);
};

export const S08Refined: React.FC = () => {
  const f = useCurrentFrame();
  const v = SHOT.venue as unknown as VenueSpec;
  const box03 = { x: ANCHOR_X - (337 + 20) * S, y: TOP, h: H };
  const phoneIn = spr(f, 0, 'card');
  const hand = (() => {
    const start = { x: 760, y: 760 }, tip = cssToWorld(GEO, 195, ADD.y);
    const go = prog(f, 202, CUE.addIt - 3, EASE.arrive), away = prog(f, CUE.addIt + 6, CUE.addIt + 24, EASE.depart);
    const p = away > 0 ? arc(tip, { x: 900, y: 900 }, 80, away) : arc(start, tip, -140, go);
    return { ...p, press: keys(f, [[CUE.addIt - 3, 0], [CUE.addIt, 1], [CUE.addIt + 5, 0]]), o: f < 200 || away >= 1 ? 0 : Math.min(1, (f - 200) / 4) * (1 - away), tip };
  })();
  return (
    <Paper>
      <BoilDefs />
      <Camera keys={CAM}>
        <VenueBackdrop spec={v} box={box03} linScene="03-session-choice" />
        <LinActor anchorX={ANCHOR_X} top={TOP} h={H} body={body} swap={1} segments={[
          { scene: '02-access-preferences', from: 0, mirror: true, hide: ['stage-ground', 'access-icons', 'effects'],
            pose: (fr) => ({ head: head02(fr), foreA: lag(head02, fr, 4, 0.4), armA: lag(head02, fr, 6, 0.25) }) },
          { scene: '03-session-choice', from: CUE.avoid, hide: ['stage-ground', 'session-icons'], popAt: { effects: CUE.avoid + 8 },
            pose: (fr) => ({ head: head03(fr), armA: lag(head03, fr, 4, 0.35), foreA: lag(head03, fr, 6, 0.3), foreB: keys(fr, [[CUE.addIt - 4, 0], [CUE.addIt, 7], [CUE.addIt + 8, 0]]) }) },
          { scene: '14-save-researcher', from: CUE.decide - 2, hide: ['stage-ground', 'bookmark-emphasis'], popAt: { effects: CUE.decide + 8 },
            pose: (fr) => ({ head: nod14(fr), foreB: keys(fr, [[CUE.decide, 0], [CUE.decide + 6, -9], [CUE.decide + 20, -4]]), armA: lag(nod14, fr, 3, 0.4) }) },
        ]} />
        {/* phone rises in with a slight 3D turn toward camera */}
        <div style={{ position: 'absolute', inset: 0, perspective: 1600, transformStyle: 'preserve-3d' }}>
          <div style={{ position: 'absolute', inset: 0, transformOrigin: `${GEO.cx}px ${GEO.cy}px`,
            transform: `translateY(${(1 - phoneIn) * 140}px) rotateY(${(1 - phoneIn) * -24}deg) rotateZ(${(1 - phoneIn) * 3}deg)` }}>
            <Phone geo={GEO}><Footage clip="playful" segs={FOOT} /></Phone>
          </div>
        </div>
        {CARDS.map((c, n) => <RowGhost key={n} c={c} n={n} />)}
        <NeedChip />
        {CARDS.map((c, n) => <FlagCard key={n} c={c} n={n} />)}
        <ToastCard />
        <Ripple x={hand.tip.x} y={hand.tip.y} t={prog(f, CUE.addIt, CUE.addIt + 14, EASE.arrive)} />
        <Ripple x={hand.tip.x} y={hand.tip.y} t={prog(f, TOAST_HOME + 19, TOAST_HOME + 33, EASE.arrive)} />
        <HandPointer x={hand.x} y={hand.y} press={hand.press} opacity={hand.o} rot={-14 + hand.bank * 0.3} size={1.1} />
        <Decides />
      </Camera>
    </Paper>
  );
};

const Decides: React.FC = () => {
  const f = useCurrentFrame();
  const at = CUE.decide + 10;
  if (f < at) return null;
  const words = ['She', 'still', 'decides.'];
  return (
    <div style={{ position: 'absolute', left: 330, top: 150, font: `700 54px ${T.annotationFont}`, color: T.ink, display: 'flex', gap: 16 }}>
      {words.map((w, i) => {
        const s = spr(f, at + i * 5, 'pop');
        return <span key={i} style={{ position: 'relative', display: 'inline-block', transform: `translateY(${(1 - s) * 30}px) scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 2) }}>
          {w === 'decides.' && <span style={{ position: 'absolute', left: -6, right: -4, bottom: 6, height: 20, background: T.lime, zIndex: -1, transformOrigin: 'left', transform: `scaleX(${prog(f, at + 14, at + 26, EASE.arrive)})` }} />}
          {w}
        </span>;
      })}
    </div>
  );
};
