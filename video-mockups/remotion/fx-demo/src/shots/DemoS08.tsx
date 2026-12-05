// S08 · Conflict heads-up (mobile). Recording: footage/playful.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import playfulJson from '../data/playful.json';
import { Footage, fr, mark, tap } from '../fx/footage';
import { buildCamera, CameraOptions } from '../fx/camera';
import { FootageScreen } from '../fx/Screen';
import { Lin, Venue } from '../fx/Svg';
import { Annotation, LiftRect, Paper } from '../fx/Extras';

const footage = playfulJson as unknown as Footage;
const START = 20;                                   // stage frame where the clip starts
const SCREEN = { x: 1118, y: 60, width: 404 };       // phone ≈ 840 px tall
const BOX = { x: 40, y: 150, h: 780 };               // layout A
const flags = mark(footage, 'flags')!, toast = mark(footage, 'toast')!, add = tap(footage, 'addButton')!;
const T = (t: number) => START + fr(t);              // event time → stage frame
const CAMERA: CameraOptions = { maxZoom: 1.7, endAt: fr(toast.t) + 75 };
const cam = buildCamera(footage, CAMERA);

export const DemoS08: React.FC = () => {
  const frame = useCurrentFrame();
  const lookAt = T(toast.t) + 60, nodAt = T(toast.t) + 100;
  const head = frame < lookAt ? 0 : Math.min(8, (frame - lookAt) * 0.6)
    + (frame >= nodAt && frame < nodAt + 48 ? Math.sin(((frame - nodAt) / 24) * Math.PI * 2) * 4 : 0);
  const liftFrom = T(toast.t) + 40;
  return (
    <AbsoluteFill>
      <Paper />
      <Venue venue="08-meetup-info-corner" lin="03-session-choice" box={BOX} off={0} dim={0.6} fadeFrom={950} fadeTo={1110}
        anim={{ hide: ['networking-sign', 'seat-left'] }} />
      <Lin scene="03-session-choice" box={BOX} anim={{
        popAt: { 'session-icons': T(flags.t) + 30, effects: T(flags.t) + 36 },
        rotate: { 'lin-head': head },
      }} />
      <FootageScreen footage={footage} {...SCREEN} start={START} camera={CAMERA}
        circles={[{ mark: 'flags', until: fr(add.t) - 20 }]}
        spotlight={[{ mark: 'toast', from: fr(toast.t) + 4, to: fr(toast.t) + 60 }]} />
      <LiftRect footage={footage} rect={toast.rects![0]} at={fr(toast.t) + 10} start={START} screen={SCREEN} from={liftFrom}
        tx={690} ty={150} scale={1.45} cam={cam.transform(liftFrom - START)} />
      <Annotation from={liftFrom + 45} x={690} y={52} text="She still decides." />
    </AbsoluteFill>
  );
};
