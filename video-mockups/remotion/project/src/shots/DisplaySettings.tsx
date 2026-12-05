import { Sequence } from 'remotion';
import timeline from '../timeline.json';
import { T } from '../theme';
import { DisplayPresets } from './DisplayPresets';

const display = timeline.shots.find(({ id }) => id === 'S16')!;
const clipStart = 110 * T.fps;

export const DisplaySettings = () => (
  <Sequence from={display.from_frame - clipStart} durationInFrames={display.duration_frames} layout="none">
    <DisplayPresets />
  </Sequence>
);
