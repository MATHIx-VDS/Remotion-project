import React from 'react';
import {Composition} from 'remotion';
import {FPS, TeteGonfle, totalFrames} from './Video';
import {FPS_NUIT, LaNuit, totalFramesNuit} from './Nuit';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="TeteGonfle" component={TeteGonfle} durationInFrames={totalFrames()} fps={FPS} width={1080} height={1920} />
		<Composition id="LaNuit" component={LaNuit} durationInFrames={totalFramesNuit()} fps={FPS_NUIT} width={1080} height={1920} />
	</>
);
