import { Sequence } from 'remotion';
import timeline from '../timeline.json';
import { T } from '../theme';
import { ElevatorRoute } from './ElevatorRoute';
import { TravelTime } from './HeadsUpToTravel';

const clipStart = 70 * T.fps;
const travel = timeline.shots.find(({ id }) => id === 'S10')!;
const route = timeline.shots.find(({ id }) => id === 'S12')!;
const routeAt = route.from_frame - clipStart;

export const TravelToElevator = () => (
  <>
    <Sequence from={travel.from_frame - clipStart} durationInFrames={travel.duration_frames} layout="none">
      <TravelTime />
    </Sequence>
    <Sequence from={routeAt} durationInFrames={10 * T.fps - routeAt} layout="none">
      <ElevatorRoute />
    </Sequence>
  </>
);
