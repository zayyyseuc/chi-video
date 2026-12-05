import { Sequence } from 'remotion';
import timeline from '../timeline.json';
import { T } from '../theme';
import { MyPlan } from './AskChiToMyPlan';
import { ClosingGreeting } from './ClosingGreeting';

const start = 160 * T.fps;
const privacy = timeline.shots.find(({ id }) => id === 'S21')!;
const closing = timeline.shots.find(({ id }) => id === 'S22')!;

export const MyPlanToClosing = () => (
  <>
    <Sequence from={privacy.from_frame - start} durationInFrames={privacy.duration_frames} layout="none">
      <MyPlan />
    </Sequence>
    <Sequence from={closing.from_frame - start} durationInFrames={closing.duration_frames} layout="none">
      <ClosingGreeting />
    </Sequence>
  </>
);
