import { Composition } from 'remotion';
import { Opening, OpeningNext } from './shots/Opening';
import { S08Refined } from './shots/S08Refined';
import { Fonts } from './components/Fonts';

export const Root = () => (
  <>
    <Fonts />
    <Composition id="S08Refined" component={S08Refined} durationInFrames={366} fps={30} width={1920} height={1080} />
    <Composition id="Opening" component={Opening} durationInFrames={300} fps={30} width={1920} height={1080} />
    <Composition id="OpeningNext" component={OpeningNext} durationInFrames={300} fps={30} width={1920} height={1080} />
  </>
);
