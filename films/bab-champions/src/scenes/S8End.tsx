import React from 'react';
import { AbsoluteFill } from 'remotion';
import { MaskText } from '../components/MaskText';
import { Corners, Label, Rule } from '../components/Graphics';
import { C, FORMAT, Fmt, alpha } from '../theme';

/** 21 – 26 s · END CARD noir : nom du club révélé par masque, disciplines, CTA orange, site. */
export const S8End: React.FC<{ fmt: Fmt }> = ({ fmt }) => {
  const F = FORMAT[fmt];
  const L = fmt === '916'
    ? { box: { x: 80, y: 220, w: 920, h: 1320 }, size: 236, y: [410, 620, 830], disc: 1110, cta: 1222, ctaSize: 108, rule: 1348, sub: 1370, url: 1428 }
    : { box: { x: 80, y: 80, w: 920, h: 1190 }, size: 210, y: [150, 335, 520], disc: 772, cta: 860, ctaSize: 104, rule: 978, sub: 998, url: 1052 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Corners {...L.box} start={2} size={26} color={alpha(C.white, 0.28)} />
      <MaskText segs={[{ text: 'Boxe' }]} x={F.side} y={L.y[0]} size={L.size} start={4} />
      <MaskText segs={[{ text: 'Académie' }]} x={F.side} y={L.y[1]} size={L.size} start={9} />
      <MaskText segs={[{ text: 'Brive' }]} x={F.side} y={L.y[2]} size={L.size} start={14} />
      <Label text="MMA • Boxe anglaise • Boxe française • Boxe thaï" x={F.side} y={L.disc} size={26} start={26} color={alpha(C.white, 0.7)} />
      <MaskText segs={[{ text: "Rejoins l'Académie", color: C.orange }]} x={F.side} y={L.cta} size={L.ctaSize} start={36} />
      <Rule x={F.side} y={L.rule} w={200} start={44} />
      <Label text="Cours d'essai offert" x={F.side} y={L.sub} size={30} start={46} color={C.white} />
      <Label text="boxe-academie.fr" x={F.side} y={L.url} size={30} start={52} color={alpha(C.white, 0.62)} upper={false} />
    </AbsoluteFill>
  );
};
