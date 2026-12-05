import { Freeze, OffthreadVideo, Sequence, staticFile } from 'remotion';
// Plays a Playwright clip as a list of segments: [shotFrom, shotTo, clipStartSeconds] or a freeze.
export type FootSeg = { from: number; to: number; clipAt: number; freeze?: boolean };
export const Footage: React.FC<{ clip: string; segs: FootSeg[] }> = ({ clip, segs }) => (
  <>
    {segs.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} layout="none">
        {s.freeze
          ? <Freeze frame={0}><OffthreadVideo src={staticFile(`footage/${clip}.mp4`)} startFrom={Math.round(s.clipAt * 30)} muted style={{ width: '100%', height: '100%', display: 'block' }} /></Freeze>
          : <OffthreadVideo src={staticFile(`footage/${clip}.mp4`)} startFrom={Math.round(s.clipAt * 30)} muted style={{ width: '100%', height: '100%', display: 'block' }} />}
      </Sequence>
    ))}
  </>
);
// A still crop of one footage frame, in CSS px of the 390×844 page: becomes an independent UI card.
export const FootageCrop: React.FC<{ clip: string; at: number; rect: { x: number; y: number; w: number; h: number }; scale: number }> = ({ clip, at, rect, scale }) => (
  <div style={{ width: rect.w * scale, height: rect.h * scale, overflow: 'hidden', position: 'relative' }}>
    <div style={{ position: 'absolute', left: -rect.x * scale, top: -rect.y * scale, width: 390 * scale, height: 844 * scale }}>
      <Freeze frame={0}><OffthreadVideo src={staticFile(`footage/${clip}.mp4`)} startFrom={Math.round(at * 30)} muted style={{ width: '100%', height: '100%', display: 'block' }} /></Freeze>
    </div>
  </div>
);
