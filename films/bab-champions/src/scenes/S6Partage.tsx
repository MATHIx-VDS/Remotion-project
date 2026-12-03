import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Photo } from '../components/Photo';
import { MaskText } from '../components/MaskText';
import { Label, Rule } from '../components/Graphics';
import { C, EXIT, FORMAT, Fmt, T } from '../theme';

/** 14 – 17 s · Briefing autour du ring : « S'OUVRIR. » au-dessus, « PARTAGER. » au-dessous, bandeau photo au centre. */
export const S6Partage: React.FC<{ fmt: Fmt }> = ({ fmt }) => {
  const F = FORMAT[fmt];
  const f = useCurrentFrame();
  const dur = T.groupe - T.partage;
  const out = dur - EXIT;
  const L = fmt === '916'
    ? { label: 252, t1: 304, box: { x: 0, y: 520, w: 1080, h: 848 }, from: { cx: 958, cy: 398, w: 1014 }, to: { cx: 958, cy: 398, w: 945 }, t2: 1392, s1: 190, s2: 150 }
    : { label: 100, t1: 140, box: { x: 0, y: 320, w: 1080, h: 680 }, from: { cx: 958, cy: 398, w: 1264 }, to: { cx: 958, cy: 398, w: 1180 }, t2: 1058, s1: 160, s2: 140 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-f * 0.25}px)` }}>
        <Photo k="briefing" box={L.box} from={L.from} to={L.to} dur={dur} vignette={0.45} />
      </div>
      <Rule x={F.side} y={L.label - 14} w={64} start={4} exit={out} />
      <Label text="Licenciés & clubs de tous horizons" x={F.side} y={L.label} start={5} exit={out} />
      <MaskText segs={[{ text: "S'ouvrir." }]} x={F.side} y={L.t1} size={L.s1} start={6} exit={out} />
      <MaskText segs={[{ text: 'Partager.', color: C.orange }]} x={F.side} y={L.t2} size={L.s2} start={21} exit={out} />
    </AbsoluteFill>
  );
};
