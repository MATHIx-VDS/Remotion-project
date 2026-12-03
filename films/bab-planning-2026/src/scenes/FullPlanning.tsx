import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Board } from '../components/Board';
import { C } from '../theme';

/** 29,5 – 31,5 s · Planning complet, figé et lisible (pour la pause / la capture d'écran). */
export const FullPlanning: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Board highlight={null} />
  </AbsoluteFill>
);
