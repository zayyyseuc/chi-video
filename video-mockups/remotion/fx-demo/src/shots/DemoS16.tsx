// S16 · Display presets (desktop). Recording: footage/dDisplay.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import dDisplayJson from '../data/dDisplay.json';
import { Footage, fr } from '../fx/footage';
import { CameraOptions } from '../fx/camera';
import { FootageScreen } from '../fx/Screen';
import { Lin, Venue } from '../fx/Svg';
import { KeyCaps, Paper, TapLabels, Annotation } from '../fx/Extras';

const footage = dDisplayJson as unknown as Footage;
const START = 20;
const SCREEN = { x: 690, y: 80, width: 1180 };
const BOX = { x: -60, y: 440, h: 560 };
const esc = footage.events.find((e) => e.type === 'key')!;
const font = footage.events.find((e) => 'label' in e && e.label === 'fontOpenDyslexic')!;
const CAMERA: CameraOptions = { maxZoom: 2.1, gap: 3.2, endAt: fr(esc.t) + 4 };

export const DemoS16: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Venue venue="07-access-workstation" lin="11-keyboard" box={BOX} off={-40} floor={570} dim={0.6} fadeFrom={560} fadeTo={700}
      anim={{ hide: ['table', 'laptop', 'external-keyboard', 'empty-chair', 'voiceover-waves'] }} />
    <Lin scene="11-keyboard" box={BOX} anim={{ hide: ['keyboard-emphasis', 'keyboard-emphasis-b'] }} />
    <FootageScreen footage={footage} {...SCREEN} start={START} camera={CAMERA} url="huanggedv.github.io/…/chi_v2/program/" />
    <TapLabels footage={footage} start={START} x={70} y={250} labels={{
      presetLarger: 'Larger text', presetContrast: 'High contrast', presetReading: 'Easy reading', presetCalm: 'Calm', fontOpenDyslexic: 'OpenDyslexic',
    }} />
    <KeyCaps footage={footage} start={START} x={80} y={360} />
    <Annotation from={START + fr(esc.t) + 30} x={80} y={150} text="the whole page follows" size={40} />
  </AbsoluteFill>
);
