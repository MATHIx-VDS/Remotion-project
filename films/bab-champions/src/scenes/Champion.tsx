import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Photo } from '../components/Photo';
import { MaskText } from '../components/MaskText';
import { Corners, Label, Rule } from '../components/Graphics';
import { C, Crop, EXIT, EXPO_OUT, FONT, FORMAT, Fmt, PhotoKey, SPRING, alpha } from '../theme';

/**
 * Fiche champion « 01 / 02 » façon lower-third cinéma : portrait cadré au viseur, numéro géant en filigrane
 * (parallax), nom en très gros, mention « CHAMPION(NE) DU MONDE » en or.
 */
export const Champion: React.FC<{
  fmt: Fmt; dur: number; n: '01' | '02'; first: string; last: string; title: [string, string];
  photo: PhotoKey; from: Crop; to: Crop; side: 'left' | 'right';
}> = ({ fmt, dur, n, first, last, title, photo, from, to, side }) => {
  const F = FORMAT[fmt];
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = dur - EXIT;
  const L = fmt === '916'
    ? { label: 262, pw: 345, ph: 460, py: 380, num: 560, numY: 300, size: 236, y: [940, 1150], rule: 1395, gold: [1416, 1468], goldSize: 40 }
    : { label: 112, pw: 270, ph: 360, py: 170, num: 430, numY: 120, size: 200, y: [585, 762], rule: 975, gold: [994, 1040], goldSize: 36 };
  const px = side === 'left' ? F.side : F.w - F.side - L.pw;
  // le portrait se dévoile de bas en haut (masque), puis ressort vers le haut
  const pin = spring({ frame: f - 4, fps, config: SPRING });
  const pout = EXPO_OUT(Math.min(1, Math.max(0, (f - out) / 8)));
  const clip = `inset(${(1 - pin) * 100}% 0 ${pout * 100}% 0)`;
  const numIn = spring({ frame: f - 2, fps, config: SPRING });
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {/* numéro géant en filigrane, côté opposé au portrait, parallax lent */}
      <div style={{
        position: 'absolute', top: L.numY, [side === 'left' ? 'right' : 'left']: F.side - 20,
        fontFamily: FONT.title, fontWeight: 900, fontSize: L.num, lineHeight: 0.8, color: 'transparent',
        WebkitTextStroke: `2px ${alpha(C.white, 0.16)}`, opacity: numIn * (1 - pout),
        transform: `translateY(${(1 - numIn) * 60 - f * 0.45}px)`,
      }}>
        {n}
      </div>
      <Rule x={F.side} y={L.label - 14} w={64} start={2} exit={out} />
      <Label text={`${n} / 02 — Champion${n === '02' ? 'ne' : ''} invité${n === '02' ? 'e' : ''}`} x={F.side} y={L.label} start={3} exit={out} />
      <div style={{ position: 'absolute', inset: 0, clipPath: clip }}>
        <Photo k={photo} box={{ x: px, y: L.py, w: L.pw, h: L.ph }} from={from} to={to} dur={dur} vignette={0.35} />
      </div>
      <Corners x={px - 16} y={L.py - 16} w={L.pw + 32} h={L.ph + 32} start={8} size={30} />
      <MaskText segs={[{ text: first }]} x={F.side} y={L.y[0]} size={L.size} start={10} exit={out} />
      <MaskText segs={[{ text: last }]} x={F.side} y={L.y[1]} size={L.size} start={16} exit={out} />
      <Rule x={F.side} y={L.rule} w={120} start={26} exit={out} />
      <Label text={title[0]} x={F.side} y={L.gold[0]} size={L.goldSize} color={C.gold} start={28} exit={out} />
      <Label text={title[1]} x={F.side} y={L.gold[1]} size={L.goldSize} color={C.gold} start={31} exit={out} />
    </AbsoluteFill>
  );
};
