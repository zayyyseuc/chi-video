import React from 'react';
import { AbsoluteFill, Easing, Freeze, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { evolvePath } from '@remotion/paths';
import rough from 'roughjs';
import playfulJson from '../data/playful.json';
import { Annotation, Paper } from '../fx/Extras';
import { type Footage, type Rect, clamp, fr, mark, tap } from '../fx/footage';
import { screenGeometry } from '../fx/Screen';
import { Lin, Venue } from '../fx/Svg';
import { INK, LIME, PAPER } from '../fx/theme';
import { cue, linActing, prepareLin } from './s08-acting';

export const REFINED_S08_FRAMES = 330;

const footage = playfulJson as Footage;
const flags = mark(footage, 'flags')!;
const add = tap(footage, 'addButton')!;
const toast = mark(footage, 'toast')!;
const clip = staticFile('footage/playful.mp4');
const clipStart = 12;
const idle = { from: 126, to: 184 };
const skip = idle.to - idle.from;

// The page is static across this edit. The scroll and the real tap keep their native speed.
const stageFrame = (time: number) => clipStart + fr(time) - (fr(time) >= idle.to ? skip : 0);
const recordingFrame = (frame: number) =>
  clamp(frame - clipStart + (frame >= clipStart + idle.from ? skip : 0), 0, footage.duration_frames - 2);

const flagsAt = stageFrame(flags.t);
const addAt = stageFrame(add.t);
const toastAt = stageFrame(toast.t);
const liftAt = toastAt + 25;
const BOX = { x: 155, y: 104, h: 802 };
const SCREEN = { x: 1094, y: 92, width: 406 };
const geometry = screenGeometry(footage, SCREEN.width);
const heldPhone = { x: BOX.x + (439 + 20) * BOX.h / 591, y: BOX.y + (226 + 20) * BOX.h / 591 };
const screenX = SCREEN.x + geometry.border + geometry.pad;
const screenY = SCREEN.y + geometry.border + geometry.pad;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const arc = (a: number, b: number, bend: number, k: number) => mix(a, b, k) + 4 * k * (1 - k) * bend;

const gen = rough.generator();
const flagPaths = flags.rects!.map((rect, index) => gen.toPaths(gen.curve([
  [rect.x + 10, rect.y + rect.h - 1],
  [rect.x + rect.w * 0.52, rect.y + rect.h + 2],
  [rect.x + rect.w + 5, rect.y + rect.h - 3],
], { stroke: INK, strokeWidth: 1.5, seed: 61 + index, roughness: 0.7 }))[0].d);

const Recording = ({ at }: { at: number }) => (
  <Freeze frame={at}>
    <OffthreadVideo src={clip} muted style={{ display: 'block', width: footage.css.width, height: footage.css.height }} />
  </Freeze>
);

function MobileView({ frame }: { frame: number }) {
  const open = cue(frame, 8, 44, Easing.bezier(0.41, 0.06, 0.24, 1));
  const yieldSpace = cue(frame, liftAt + 24, liftAt + 66);
  const cx = SCREEN.x + SCREEN.width / 2;
  const cy = SCREEN.y + geometry.height / 2;
  const x = arc(heldPhone.x, cx, 22, open) - cx + yieldSpace * 48;
  const y = arc(heldPhone.y, cy, -118, open) - cy + yieldSpace * 30;
  const reveal = cue(frame, 8, 16);
  const scale = mix(0.095, 1, open) - yieldSpace * 0.075;
  const angle = -23 * (1 - open) + yieldSpace * 3.5;
  const k = geometry.k;
  const tapAge = frame - addAt;
  const rim = cue(frame, toastAt + 4, toastAt + 13) * (1 - cue(frame, liftAt + 5, liftAt + 28));
  const toastRect = toast.rects![0];

  return (
    <div style={{
      position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.width, height: geometry.height,
      transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + angle + 'deg) scale(' + scale + ')',
      opacity: reveal, boxSizing: 'border-box', background: '#fff', border: '3px solid ' + INK,
      borderRadius: 50, padding: geometry.pad, boxShadow: '0 35px 58px -35px #19170f55',
    }}>
      <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 37, width: geometry.inner, height: geometry.innerH }}>
        <div style={{ position: 'absolute', inset: 0, width: footage.css.width, height: footage.css.height, transform: 'scale(' + k + ')', transformOrigin: '0 0' }}>
          <Recording at={recordingFrame(frame)} />
          <svg width={footage.css.width} height={footage.css.height} style={{ position: 'absolute', inset: 0 }}>
            {flagPaths.map((d, index) => {
              const at = flagsAt + 6 + index * 6;
              const amount = cue(frame, at, at + 12);
              return amount > 0 && <path key={d} d={d} {...evolvePath(amount, d)} fill="none" stroke={INK}
                strokeWidth={1.7} strokeLinecap="round" opacity={0.85 * (1 - cue(frame, addAt - 12, addAt + 1))} />;
            })}
            {tapAge >= 0 && tapAge < 19 && (
              <circle cx={add.x} cy={add.y} r={mix(8, 35, cue(frame, addAt, addAt + 19))} fill="none"
                stroke={LIME} strokeWidth={3} opacity={1 - cue(frame, addAt + 3, addAt + 19)} />
            )}
            <rect x={toastRect.x - 4} y={toastRect.y - 4} width={toastRect.w + 8} height={toastRect.h + 8}
              fill="none" stroke={LIME} strokeWidth={2.5} rx={11} opacity={rim} />
          </svg>
        </div>
      </div>
    </div>
  );
}

function CaptureCard({ frame, rect, at, amount, end, bend, scale, rotation = 0, dark = false }: {
  frame: number; rect: Rect; at: number; amount: number; end: { x: number; y: number };
  bend: number; scale: number; rotation?: number; dark?: boolean;
}) {
  if (amount <= 0) return null;
  const k = geometry.k;
  const x = arc(screenX + k * rect.x, end.x, 19, amount);
  const y = arc(screenY + k * rect.y, end.y, bend, amount);
  const relief = Math.sin(amount * Math.PI);
  const border = dark ? 1.6 : 1.15;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, overflow: 'hidden', width: k * rect.w, height: k * rect.h,
      transformOrigin: '0 0', transform: 'scale(' + mix(1, scale, amount) + ') rotate(' + (rotation * amount - 4 * relief) + 'deg)',
      borderRadius: dark ? 8 : 5, background: PAPER, outline: border * amount + 'px solid ' + (dark ? INK : '#292822'),
      boxShadow: '0 ' + (7 * amount + 12 * relief) + 'px ' + (17 * amount) + 'px -5px #1114',
      opacity: dark ? 1 : cue(frame, at, at + 7),
    }}>
      <div style={{ position: 'absolute', left: -rect.x * k, top: -rect.y * k, transform: 'scale(' + k + ')', transformOrigin: '0 0' }}>
        <Recording at={dark ? fr(toast.t) + 9 : fr(flags.t) + 5} />
      </div>
    </div>
  );
}

function WorldCamera({ frame, children }: { frame: number; children: React.ReactNode }) {
  const establish = cue(frame, 0, 62);
  const read = cue(frame, flagsAt - 23, flagsAt + 23, Easing.bezier(0.55, 0, 0.18, 1));
  const choose = cue(frame, flagsAt + 37, addAt + 9);
  const follow = cue(frame, liftAt - 4, liftAt + 47, Easing.bezier(0.49, 0.1, 0.22, 1));
  const rest = cue(frame, liftAt + 47, REFINED_S08_FRAMES - 1);
  const zoom = 0.98 + 0.045 * establish + 0.48 * read + 0.15 * choose - 0.385 * follow + 0.034 * rest;
  const x = 940 + 127 * read + 61 * choose - 210 * follow - 23 * rest;
  const y = 525 - 51 * read + 82 * choose - 114 * follow;
  return (
    <AbsoluteFill style={{ transformOrigin: '0 0', transform: 'translate(' + (960 - x * zoom) + 'px,' + (540 - y * zoom) + 'px) scale(' + zoom + ')' }}>
      {children}
    </AbsoluteFill>
  );
}

export const RefinedS08: React.FC = () => {
  const frame = useCurrentFrame();
  const follow = cue(frame, liftAt, liftAt + 45);
  const read = cue(frame, flagsAt - 17, flagsAt + 27);
  const cardOut = cue(frame, liftAt, liftAt + 35, Easing.bezier(0.42, 0, 0.16, 1));
  const cardSettle = Math.sin(Math.PI * cue(frame, liftAt + 28, liftAt + 52)) * 4;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Paper />
      <WorldCamera frame={frame}>
        <Venue venue="08-meetup-info-corner" lin="03-session-choice" box={BOX} off={40} dim={0.48}
          fadeFrom={1420} fadeTo={1740} pan={30 * read - 43 * follow}
          anim={{ hide: ['networking-sign', 'seat-left'], rotate: { cup: -1.45 * Math.sin(Math.PI * cue(frame, liftAt + 8, liftAt + 29)) } }} />
        <Lin scene="03-session-choice" box={BOX} prepare={prepareLin} anim={linActing(frame, flagsAt, addAt, liftAt)} />
        <MobileView frame={frame} />
        {flags.rects!.slice(2).map((rect, index) => {
          const at = flagsAt + 23 + index * 7;
          const amount = cue(frame, at, at + 15) * (1 - cue(frame, addAt - 25 + index * 3, addAt - 9 + index * 3));
          return <CaptureCard key={rect.y} frame={frame} rect={rect} at={at} amount={amount} scale={1.24}
            end={{ x: 877 + index * 25, y: 338 + index * 41 }} bend={-29} rotation={index === 0 ? -3 : 1.5} />;
        })}
        <CaptureCard frame={frame} rect={toast.rects![0]} at={liftAt} amount={cardOut} end={{ x: 793, y: 331 + cardSettle }}
          bend={-142} scale={1.61} rotation={-3} dark />
        <Annotation from={liftAt + 59} x={795} y={259} size={42} text="She still decides." />
      </WorldCamera>
    </AbsoluteFill>
  );
};
