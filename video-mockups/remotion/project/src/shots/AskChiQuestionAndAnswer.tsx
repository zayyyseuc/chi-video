import { Sequence } from 'remotion';
import timeline from '../timeline.json';
import { T } from '../theme';
import { AskChiOpening } from './AskChiOpening';

const ask = timeline.shots.find(({ id }) => id === 'S20')!;

export const AskChiQuestionAndAnswer = () => (
  <Sequence from={ask.from_frame - 140 * T.fps} durationInFrames={ask.duration_frames} layout="none">
    <AskChiOpening />
  </Sequence>
);
