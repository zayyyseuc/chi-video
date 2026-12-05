import { Sequence } from 'remotion';
import timeline from '../timeline.json';
import { T } from '../theme';
import { AskChiOpening } from './AskChiOpening';
import { KeyboardNavigation } from './KeyboardNavigation';
import { LanguageSwitch } from './LanguageSwitch';

const start = 130 * T.fps;
const language = timeline.shots.find(({ id }) => id === 'S17')!;
const keyboard = timeline.shots.find(({ id }) => id === 'S18')!;
const ask = timeline.shots.find(({ id }) => id === 'S20')!;

export const LanguageToAsk = () => (
  <>
    <Sequence from={language.from_frame - start} durationInFrames={language.duration_frames} layout="none">
      <LanguageSwitch />
    </Sequence>
    <Sequence from={keyboard.from_frame - start} durationInFrames={keyboard.duration_frames} layout="none">
      <KeyboardNavigation />
    </Sequence>
    <Sequence from={ask.from_frame - start} durationInFrames={T.fps} layout="none">
      <AskChiOpening />
    </Sequence>
  </>
);
