import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Photo } from '../components/Photo';
import { MaskText } from '../components/MaskText';
import { Label, Rule } from '../components/Graphics';
import { C, EXIT, FORMAT, Fmt, T, alpha } from '../theme';

/** 11 – 14 s · « ÉLEVER LE NIVEAU. » : combattant concentré, puis coupe sur le temps vers Chloé et un coach du club. */
export const S5Niveau: React.FC<{ fmt: Fmt }> = ({ fmt }) => {
  const F = FORMAT[fmt];
  const dur = T.partage - T.niveau;
  const cut = T.niveauB - T.niveau;
  const out = dur - EXIT;
  const L = fmt === '916'
    ? { box: { x: 0, y: 220, w: 1080, h: 1350 }, size: 200, y: [1160, 1335], label: 1080 }
    : { box: { x: 0, y: 0, w: 1080, h: 1350 }, size: 176, y: [905, 1062], label: 828 };
  const shade = <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 45%, ${alpha(C.black, 0.86)} 88%)` }} />;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Sequence durationInFrames={cut} layout="none">
        <Photo k="combattant" box={L.box} from={{ cx: 1056, cy: 638, w: 1020 }} to={{ cx: 1056, cy: 610, w: 960 }} dur={cut}>{shade}</Photo>
      </Sequence>
      <Sequence from={cut} layout="none">
        <Photo k="chloe" box={L.box} from={{ cx: 1160, cy: 783, w: 1253 }} to={{ cx: 1160, cy: 760, w: 1180 }} dur={dur - cut}>{shade}</Photo>
      </Sequence>
      <Rule x={F.side} y={L.label - 14} w={64} start={4} exit={out} />
      <Label text="Perfectionnement technique" x={F.side} y={L.label} start={5} exit={out} />
      <MaskText segs={[{ text: 'Élever' }]} x={F.side} y={L.y[0]} size={L.size} start={6} exit={out} />
      <MaskText segs={[{ text: 'le ' }, { text: 'niveau.', color: C.orange }]} x={F.side} y={L.y[1]} size={L.size} start={12} exit={out} />
    </AbsoluteFill>
  );
};
