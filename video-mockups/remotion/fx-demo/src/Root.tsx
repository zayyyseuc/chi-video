import React from 'react';
import { Composition, staticFile } from 'remotion';
import { DemoS08 } from './shots/DemoS08';
import { DemoS16 } from './shots/DemoS16';
import { RefinedS08, REFINED_S08_FRAMES } from './shots/RefinedS08';

const Fonts = () => <style>{`@font-face{font-family:Geist;src:url(${staticFile('fonts/Geist-Variable.woff2')}) format('woff2');font-weight:100 900}`}</style>;

export const Root: React.FC = () => (
  <>
    <Fonts />
    <Composition id="DemoS08" component={DemoS08} durationInFrames={660} fps={30} width={1920} height={1080} />
    <Composition id="RefinedS08" component={RefinedS08} durationInFrames={REFINED_S08_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="DemoS16" component={DemoS16} durationInFrames={660} fps={30} width={1920} height={1080} />
  </>
);
