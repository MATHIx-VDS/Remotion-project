import React from 'react';
import { Composition, Still } from 'remotion';
import './fonts';
import { Post, Reel, Story } from './Scene';
import { DATA, H, TL, W } from './theme';

const first = { id: DATA.partenaires[0].id };

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={TL.total} fps={TL.fps} width={W} height={H} defaultProps={first} />
    <Still id="Story" component={Story} width={W} height={H} defaultProps={first} />
    <Still id="Post" component={Post} width={W} height={1350} defaultProps={first} />
  </>
);
