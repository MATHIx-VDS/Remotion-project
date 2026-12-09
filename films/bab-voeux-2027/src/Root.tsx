import React from 'react';
import { Composition, Still } from 'remotion';
import './fonts';
import { Voeux } from './Voeux';
import { Cover } from './Cover';
import { Voeux20 } from './Voeux20';
import tl20 from '../data/timeline-20.json';
import { H, TL, W } from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="Voeux" component={Voeux} durationInFrames={TL.total} fps={TL.fps} width={W} height={H} />
    <Composition id="Voeux20" component={Voeux20} durationInFrames={tl20.total} fps={tl20.fps} width={W} height={H} />
    <Still id="Cover" component={Cover} width={W} height={H} />
  </>
);
