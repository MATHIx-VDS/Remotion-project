import React from 'react';
import {Composition} from 'remotion';
import {FPS, TeteGonfle, totalFrames} from './Video';

export const RemotionRoot: React.FC = () => (
	<Composition id="TeteGonfle" component={TeteGonfle} durationInFrames={totalFrames()} fps={FPS} width={1080} height={1920} />
);
