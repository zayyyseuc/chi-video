import { Sequence } from 'remotion';
import timeline from '../timeline.json';
import { T } from '../theme';
import { DisplayPresets } from './DisplayPresets';
import { LanguageSwitch } from './LanguageSwitch';

const display = timeline.shots.find(({ id }) => id === 'S16')!;
const language = timeline.shots.find(({ id }) => id === 'S17')!;
const start = 120 * T.fps;

export const DisplayToLanguage = () => (
  <>
    <Sequence from={display.from_frame - start} durationInFrames={display.duration_frames} layout="none">
      <DisplayPresets />
    </Sequence>
    <Sequence from={language.from_frame - start} durationInFrames={language.duration_frames} layout="none">
      <LanguageSwitch />
    </Sequence>
  </>
);
