import { Easing, interpolate } from 'remotion';
import type { LayerAnim } from '../fx/Svg';
import { INK, LIME } from '../fx/theme';

const ease = Easing.bezier(0.36, 0, 0.28, 1);
type Key = readonly [frame: number, value: number];

export const cue = (frame: number, from: number, to: number, easing = ease) =>
  interpolate(frame, [from, to], [0, 1], { easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

const channel = (frame: number, keys: Key[]) =>
  interpolate(frame, keys.map(([at]) => at), keys.map(([, value]) => value), {
    easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

// S03's face is a pair of compound paths. Separate the original contours and
// fill their matching paper holes so the face can move with the head intact.
const FACE = [
  { layer: 'brow-near', x: 364, y: 132, ink: '368,126L', paper: '369,129L' },
  { layer: 'brow-far', x: 395, y: 134, ink: '392,129L', paper: '391,133L' },
  { layer: 'eye-near', x: 362, y: 164, ink: '362,156L', paper: '365,162L' },
  { layer: 'eye-far', x: 391, y: 164, ink: '390,157L', paper: '393,164L' },
  { layer: 'mouth', x: 369, y: 193, ink: '367,190L', paper: '365,193L' },
];

export const prepareLin = (svg: SVGSVGElement) => {
  const icons = svg.querySelector<SVGGElement>('[data-layer="session-icons"]');
  if (icons) {
    const bounds = icons.getBBox();
    icons.dataset.pivotX = String(bounds.x + bounds.width / 2);
    icons.dataset.pivotY = String(bounds.y + bounds.height / 2);
  }
  const phone = svg.querySelector('[data-layer="phone"]');
  if (phone) {
    const ns = phone.namespaceURI;
    const ticks = document.createElementNS(ns, 'g');
    ticks.setAttribute('data-layer', 'tap-ticks');
    ticks.setAttribute('data-pivot-x', '451');
    ticks.setAttribute('data-pivot-y', '215');
    const lines = document.createElementNS(ns, 'path');
    lines.setAttribute('d', 'M448 199l4 -9 M456 205l10 -5 M460 213l10 1');
    lines.setAttribute('fill', 'none');
    lines.setAttribute('stroke-linecap', 'round');
    lines.setAttribute('stroke', INK);
    lines.setAttribute('stroke-width', '4.5');
    const color = lines.cloneNode() as SVGPathElement;
    color.setAttribute('stroke', LIME);
    color.setAttribute('stroke-width', '2');
    ticks.append(lines, color);
    phone.append(ticks);
  }
  const head = svg.querySelector('[data-layer="lin-head"]');
  const ink = head?.querySelector('path[data-surface="ink"]');
  const paper = head?.querySelector('path[data-surface="paper"]');
  const inkPaths = ink?.getAttribute('d')?.match(/M[^M]+/g);
  const paperPaths = paper?.getAttribute('d')?.match(/M[^M]+/g);
  if (!head || !ink || !paper || !inkPaths || !paperPaths) return;
  const parts = FACE.map((part) => ({
    ...part,
    contour: inkPaths.find((path) => path.startsWith('M' + part.ink)),
    hole: paperPaths.find((path) => path.startsWith('M' + part.paper)),
  }));
  if (parts.some(({ contour, hole }) => !contour || !hole)) return;
  ink.setAttribute('d', inkPaths.filter((path) => !parts.some(({ contour }) => contour === path)).join(''));
  paper.setAttribute('d', paperPaths.filter((path) => !parts.some(({ hole }) => hole === path)).join(''));
  for (const part of parts) {
    const group = document.createElementNS(ink.namespaceURI, 'g');
    group.setAttribute('data-layer', part.layer);
    group.setAttribute('data-pivot-x', String(part.x));
    group.setAttribute('data-pivot-y', String(part.y));
    const path = ink.cloneNode() as SVGPathElement;
    path.setAttribute('d', part.contour!);
    group.append(path);
    head.append(group);
  }
};

export function linActing(frame: number, flagsAt: number, addAt: number, liftAt: number): LayerAnim {
  const read = cue(frame, flagsAt - 15, flagsAt + 14);
  const scan = channel(frame, [[flagsAt + 18, 0], [flagsAt + 27, -2.5], [flagsAt + 43, -2.5], [flagsAt + 53, 1.7], [addAt - 3, 0]]);
  const settle = cue(frame, liftAt + 36, liftAt + 66);
  const follow = cue(frame, liftAt + 3, liftAt + 29);
  const recoil = channel(frame, [[liftAt - 1, 0], [liftAt + 8, 1], [liftAt + 22, 0.3], [liftAt + 44, 0]]);
  const choose = channel(frame, [[addAt - 20, 0], [addAt - 8, -0.8], [addAt + 1, 1], [addAt + 8, -0.23], [addAt + 18, 0]]);
  const nod = channel(frame, [[liftAt + 47, 0], [liftAt + 52, -2], [liftAt + 60, 4.6], [liftAt + 73, 0]]);
  const breath = Math.sin(frame * 2 * Math.PI / 118);
  const blink = channel(frame, [[43, 1], [46, 0.08], [50, 1], [liftAt + 35, 1], [liftAt + 38, 0.09], [liftAt + 43, 1]]);
  const forearm = channel(frame, [[0, 0], [9, 4.5], [26, -9], [39, -3], [65, 0]]);
  const icons = channel(frame, [[addAt - 23, 0], [addAt - 9, 0.88], [addAt - 4, 0.8], [liftAt + 14, 0.8], [liftAt + 38, 0]]);
  const tapTicks = channel(frame, [[addAt - 1, 0], [addAt + 3, 1], [addAt + 8, 0.78], [addAt + 15, 0]]);
  return {
    hide: ['effects'],
    limits: { lin: 4, 'lin-torso': 2, 'lin-leg-a': 5, 'lin-leg-b': 5 },
    transform: {
      lin: { x: 2.2 * read - 4 * recoil, y: 0.8 * breath + 2.1 * read, rotate: 3.3 * read - 4.6 * settle - 2.3 * recoil, sx: 1 + choose * 0.012, sy: 1 - choose * 0.02 },
      'lin-torso': { rotate: 1.7 * read - 2 * settle, sy: 1 + 0.009 * breath },
      'lin-head': { rotate: 5.2 * read + scan - 11.8 * follow + 2.2 * settle + nod + breath * 0.9, y: 1.4 * read - 2.3 * follow },
      'lin-arm-a': { rotate: 0.9 * read - 1.6 * recoil + 2.8 * settle },
      'lin-forearm-a': { rotate: -1.2 * read + 3.2 * settle },
      'lin-arm-b': { rotate: -forearm * 0.28 - 1.9 * read + 3.2 * settle + 2.8 * choose },
      'lin-forearm-b': { rotate: forearm - 4.2 * read + 5 * settle - 7.6 * choose },
      'lin-leg-a': { rotate: 0.8 * read - 1.4 * settle },
      'lin-leg-b': { rotate: -0.6 * read + 0.9 * settle },
      'brow-near': { y: 1.3 * read - 3.8 * recoil, rotate: 7 * settle },
      'brow-far': { y: 1.7 * read - 3 * recoil, rotate: -10 * settle },
      'eye-near': { x: 1.5 * read + 1.2 * follow, y: -2.8 * follow, sy: blink },
      'eye-far': { x: 1.4 * read + 1.4 * follow, y: -2.8 * follow, sy: blink },
      mouth: { y: -1.6 * settle, sy: 1 - 2 * settle, sx: 1 + 0.22 * settle },
      'session-icons': { x: -22, y: -14, sx: icons, sy: icons, opacity: Math.min(1, icons * 4) },
      'tap-ticks': { opacity: tapTicks, sx: 0.75 + tapTicks * 0.27, sy: 0.75 + tapTicks * 0.27 },
    },
  };
}
