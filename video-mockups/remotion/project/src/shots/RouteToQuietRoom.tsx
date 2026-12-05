import { Sequence } from 'remotion';
import timeline from '../timeline.json';
import { T } from '../theme';
import { ElevatorRoute } from './ElevatorRoute';
import { QuietRoomMap } from './QuietRoomMap';

const clipStart = 90 * T.fps;
const route = timeline.shots.find(({ id }) => id === 'S12')!;
const quietRoom = timeline.shots.find(({ id }) => id === 'S14')!;
const quietRoomAt = quietRoom.from_frame - clipStart;

export const RouteToQuietRoom = () => (
  <>
    <Sequence from={route.from_frame - clipStart} durationInFrames={route.duration_frames} layout="none">
      <ElevatorRoute />
    </Sequence>
    <Sequence from={quietRoomAt} durationInFrames={10 * T.fps - quietRoomAt} layout="none">
      <QuietRoomMap />
    </Sequence>
  </>
);
