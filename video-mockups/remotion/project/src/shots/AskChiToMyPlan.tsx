import { Sequence, useCurrentFrame } from 'remotion';
import myPlan from '../../../footage/myPlan.json';
import timeline from '../timeline.json';
import { BoilDefs } from '../components/Boil';
import { Footage } from '../components/Footage';
import { LinScene } from '../components/LinScene';
import { Paper } from '../components/Paper';
import { Phone } from '../components/Phone';
import { VenueBackdrop, type VenueSpec } from '../components/VenueBackdrop';
import { EASE, prog, tween } from '../motion';
import { T } from '../theme';
import { AskChiOpening } from './AskChiOpening';

const excerptStart = 150 * T.fps;
const ask = timeline.shots.find(({ id }) => id === 'S20')!;
const privacy = timeline.shots.find(({ id }) => id === 'S21')!;
const scene = privacy.lin_scene!;
const linBox = { x: 12, y: 221, h: 750 };
const phone = { cx: 1310, cy: 497, screenH: 788 };
const lobby = privacy.venue as VenueSpec;
const venue: VenueSpec = { ...lobby, venue_hide: [...lobby.venue_hide, 'entry-sign'] };
const privacyLabels = privacy.on_screen_text.split(' · ');
const labelFrames = [privacy.caption_cues[0].start_frame, privacy.caption_cues[1].start_frame, 210];

export const MyPlan = () => {
  const frame = useCurrentFrame();
  return (
    <Paper>
      <BoilDefs />
      <VenueBackdrop spec={venue} box={linBox} linScene={scene} dim={0.36} />
      <LinScene scene={scene} box={linBox} hide={['stage-ground', ...privacy.lin_hidden_at_start]}
        pose={(f) => ({ head: tween(f, 9, 30, 0, -4), foreA: tween(f, 12, 36, 0, -4) })}
        body={(f) => ({ x: 0, y: 0, sx: 0.98, sy: 0.98, rot: tween(f, 6, 27, 0, -1) })} />
      <div style={{ position: 'absolute', left: 104, top: 132, color: T.ink,
        font: `700 79px ${T.annotationFont}`, letterSpacing: '-0.035em' }}>
        My Plan
        <div style={{ display: 'flex', gap: 8, marginTop: 15, letterSpacing: 0 }}>
          {privacyLabels.map((label, i) => {
            const reveal = prog(frame, labelFrames[i], labelFrames[i] + 14, EASE.arrive);
            return (
              <span key={label} style={{ opacity: reveal, transform: `translateY(${8 * (1 - reveal)}px)`,
                padding: '7px 12px', whiteSpace: 'nowrap',
                background: i === 0 ? T.lime : T.grey, font: `700 27px ${T.annotationFont}` }}>
                {label}
              </span>
            );
          })}
        </div>
      </div>
      <Phone geo={phone}>
        <Footage clip={myPlan.clip} segs={[{ from: 0, to: privacy.duration_frames, clipAt: 1, freeze: true }]} />
      </Phone>
    </Paper>
  );
};

export const AskChiToMyPlan = () => (
  <>
    <Sequence from={ask.from_frame - excerptStart} durationInFrames={ask.duration_frames} layout="none">
      <AskChiOpening />
    </Sequence>
    <Sequence from={privacy.from_frame - excerptStart} durationInFrames={privacy.duration_frames} layout="none">
      <MyPlan />
    </Sequence>
  </>
);
