/* Vidéo 1 · Planning 2026-2027 (31,5 s, 60 i/s). Timeline : theme.ts (P), données : data/planning.ts. */
import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import './fonts';
import { Grain, Vignette } from './components/Atmosphere';
import { Clock } from './scenes/Clock';
import { EndCard } from './scenes/EndCard';
import { FullPlanning } from './scenes/FullPlanning';
import { Intro } from './scenes/Intro';
import { Week } from './scenes/Week';
import { C, P } from './theme';

const FadeIn: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, dur], [0, 1], { extrapolateRight: 'clamp' }) }}>{children}</AbsoluteFill>;
};

const XF = 16; // fondu enchaîné end card → planning complet

export const Planning: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={P.intro} durationInFrames={P.clock - P.intro}><Intro /></Sequence>
    <Sequence from={P.clock} durationInFrames={P.board - P.clock}><Clock /></Sequence>
    <Sequence from={P.board} durationInFrames={P.end - P.board}><Week /></Sequence>
    <Sequence from={P.end} durationInFrames={P.full - P.end}><EndCard /></Sequence>
    <Sequence from={P.full - XF} durationInFrames={P.total - P.full + XF}><FadeIn dur={XF}><FullPlanning /></FadeIn></Sequence>
    <Vignette strength={0.55} />
    <Grain />
  </AbsoluteFill>
);
