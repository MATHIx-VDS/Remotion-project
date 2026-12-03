import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Photo } from '../components/Photo';
import { MaskText } from '../components/MaskText';
import { Label, Rule } from '../components/Graphics';
import { C, EXIT, FORMAT, Fmt, T, alpha } from '../theme';

/** 2,5 – 5 s · Sparring (casques rouges) : entrée en whip pan, push-in + travelling vers le combattant de droite. */
export const S2Sparring: React.FC<{ fmt: Fmt }> = ({ fmt }) => {
  const F = FORMAT[fmt];
  const f = useCurrentFrame();
  const dur = T.kevin - T.sparring;
  const out = dur - EXIT;
  const L = fmt === '916'
    ? { from: { cx: 730, cy: 978, w: 1100 }, to: { cx: 1340, cy: 978, w: 1020 }, pan: 'smooth' as const, size: 128, y: [1236, 1362], label: 262 }
    : { from: { cx: 945, cy: 978, w: 1564 }, to: { cx: 960, cy: 978, w: 1450 }, pan: 'linear' as const, size: 118, y: [948, 1066], label: 112 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Photo k="sparring" box={{ x: 0, y: 0, w: F.w, h: F.h }} from={L.from} to={L.to} dur={dur} pan={L.pan}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${alpha(C.black, 0.35)} 0%, transparent 22%, transparent 52%, ${alpha(C.black, 0.88)} 86%)` }} />
      </Photo>
      {/* parallax : le texte remonte doucement pendant que la photo glisse */}
      <AbsoluteFill style={{ transform: `translateY(${-f * 0.35}px)` }}>
        <Rule x={F.side} y={L.label - 14} w={64} start={6} exit={out} />
        <Label text="28.11.2026 — Brive" x={F.side} y={L.label} start={8} exit={out} />
        <MaskText segs={[{ text: 'Un entraînement' }]} x={F.side} y={L.y[0]} size={L.size} start={9} exit={out} />
        <MaskText segs={[{ text: 'hors normes', color: C.orange }]} x={F.side} y={L.y[1]} size={L.size} start={15} exit={out} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
