import React from 'react';
import { Composition, Still } from 'remotion';
import './fonts';
import { Voeux } from './Voeux';
import { Cover } from './Cover';
import { H, TL, W } from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="Voeux" component={Voeux} durationInFrames={TL.total} fps={TL.fps} width={W} height={H} />
    <Still id="Cover" component={Cover} width={W} height={H} />
  </>
);
