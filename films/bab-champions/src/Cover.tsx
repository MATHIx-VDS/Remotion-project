import React from 'react';
import { AbsoluteFill } from 'remotion';
import './fonts';
import { Photo } from './components/Photo';
import { MaskText } from './components/MaskText';
import { Grain, Label, Rule } from './components/Graphics';
import { C, alpha } from './theme';

/** Couverture du Reel (1080×1920) : sparring plein cadre, titre posé dans la zone utile. Rendue à la frame 60. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.black }}>
    <Photo k="sparring" box={{ x: 0, y: 0, w: 1080, h: 1920 }} from={{ cx: 1280, cy: 978, w: 1100 }} to={{ cx: 1280, cy: 978, w: 1100 }} dur={1}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${alpha(C.black, 0.4)} 0%, transparent 20%, transparent 44%, ${alpha(C.black, 0.9)} 80%)` }} />
    </Photo>
    <Rule x={80} y={1012} w={64} start={0} />
    <Label text="28.11 — Boxe française / Savate" x={80} y={1026} start={0} />
    <MaskText segs={[{ text: '2 ' }, { text: 'Champions', color: C.gold }]} x={80} y={1090} size={170} start={0} />
    <MaskText segs={[{ text: 'du monde', color: C.gold }]} x={80} y={1256} size={170} start={0} />
    <MaskText segs={[{ text: 'à Brive.', color: C.orange }]} x={80} y={1422} size={170} start={0} />
    <Grain />
  </AbsoluteFill>
);
