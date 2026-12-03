import React from 'react';
import { Composition } from 'remotion';
import { Pub } from './Pub';
import { Cover } from './Cover';
import { FPS, T } from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="Pub916" component={Pub} defaultProps={{ fmt: '916' as const }} width={1080} height={1920} fps={FPS} durationInFrames={T.total} />
    <Composition id="Pub45" component={Pub} defaultProps={{ fmt: '45' as const }} width={1080} height={1350} fps={FPS} durationInFrames={T.total} />
    <Composition id="Cover" component={Cover} width={1080} height={1920} fps={FPS} durationInFrames={61} />
  </>
);
