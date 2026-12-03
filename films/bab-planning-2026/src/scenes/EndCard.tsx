import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COPY, SEASON } from '../../data/planning';
import { Label, MaskText, Rule } from '../components/Text';
import { C, FONT, SPRING, rgba } from '../theme';

/** 26,25 – 29,5 s · End card : BOXE / ACADÉMIE (orange, souligné) / BRIVE, site, bouton « APPELER » + numéro, adresse. */
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const btn = spring({ frame: f - 50, fps, config: SPRING });
  const push = interpolate(f, [0, 195], [1, 1.03]);
  const [a, b, c] = COPY.club.name;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, background: `radial-gradient(80% 45% at 50% 40%, ${rgba(C.orange, 0.1)}, transparent 70%)` }} />
      <Rule y={248} w={56} start={0} />
      <Label text={`Planning ${SEASON}`} y={262} size={22} start={2} />
      <MaskText segs={[{ text: a }]} y={470} size={200} start={4} />
      <MaskText segs={[{ text: b, color: C.orange, underline: true }]} y={680} size={200} start={10} underlineStart={34} />
      <MaskText segs={[{ text: c }]} y={890} size={200} start={16} />
      <Label text={COPY.club.site} y={1130} size={38} weight={600} start={40} color={C.white} upper={false} tracking="0.01em" />
      <div style={{ position: 'absolute', left: 80, top: 1214, display: 'flex', alignItems: 'center', gap: 26, opacity: btn, transform: `translateY(${(1 - btn) * 24}px)` }}>
        <div style={{
          padding: '16px 30px 14px', borderRadius: 10, background: C.orange, color: C.bg, fontFamily: FONT.title, fontWeight: 700, fontSize: 38, letterSpacing: '0.06em',
          boxShadow: `0 14px 40px ${rgba(C.orange, 0.35)}`,
        }}>
          {COPY.club.call}
        </div>
        <div style={{ fontFamily: FONT.ui, fontWeight: 700, fontSize: 40, color: C.white, fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>{COPY.club.phone}</div>
      </div>
      <Label text={COPY.club.address} y={1336} size={28} start={60} color={C.muted} upper={false} tracking="0.02em" weight={500} />
    </AbsoluteFill>
  );
};
