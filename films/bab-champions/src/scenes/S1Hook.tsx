import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MaskText } from '../components/MaskText';
import { Corners, Label, Rule } from '../components/Graphics';
import { C, EXIT, FORMAT, Fmt, T } from '../theme';

/** 0 – 2,5 s · HOOK : fond noir, « 2 CHAMPIONS DU MONDE » claque, puis « À BRIVE. » en orange. */
export const S1Hook: React.FC<{ fmt: Fmt }> = ({ fmt }) => {
  const F = FORMAT[fmt];
  const dur = T.sparring - T.hook;
  const out = dur - EXIT;
  const L = fmt === '916'
    ? { label: 262, size: 172, y: [660, 830, 1030], box: { x: 80, y: 220, w: 920, h: 1320 } }
    : { label: 112, size: 150, y: [430, 578, 758], box: { x: 80, y: 80, w: 920, h: 1190 } };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Corners {...L.box} start={2} size={26} color="rgba(242,238,232,0.28)" />
      <Rule x={F.side} y={L.label - 14} w={64} start={0} exit={out} />
      <Label text="28.11 — Boxe française / Savate" x={F.side} y={L.label} start={3} exit={out} />
      <MaskText segs={[{ text: '2 ' }, { text: 'Champions', color: C.gold }]} x={F.side} y={L.y[0]} size={L.size} start={6} exit={out} />
      <MaskText segs={[{ text: 'du monde', color: C.gold }]} x={F.side} y={L.y[1]} size={L.size} start={12} exit={out} />
      {/* sur le 2e temps (1,0 s) */}
      <MaskText segs={[{ text: 'À Brive.', color: C.orange }]} x={F.side} y={L.y[2]} size={L.size} start={30} exit={out} />
    </AbsoluteFill>
  );
};
