import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { COPY } from '../../data/planning';
import { Label, MaskText, Rule } from '../components/Text';
import { C, FONT, P, rgba } from '../theme';

/** 0 – 2,7 s · « PLANNING 2026–2027 » puis « MIS À JOUR. », label « 4 CHANGEMENTS ». */
export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const dur = P.clock - P.intro;
  const out = dur - 14;
  const push = interpolate(f, [0, dur], [1, 1.04]); // push-in continu (fond)
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, background: `radial-gradient(70% 45% at 50% 78%, ${rgba(C.orange, 0.13)}, transparent 70%)` }} />
      <Rule y={248} w={56} start={0} exit={out} />
      <Label text={COPY.club.name.join(' ')} y={262} size={22} start={2} exit={out} />
      <MaskText segs={[{ text: COPY.intro.title[0] }]} y={560} size={175} start={2} exit={out} stagger={1.5} />
      <MaskText segs={[{ text: COPY.intro.title[1] }]} y={750} size={175} start={8} exit={out} stagger={1.5} />
      <MaskText segs={[{ text: COPY.intro.updated, color: C.orange }]} y={940} size={175} start={30} exit={out} stagger={1.5} />
      <ChangesPill start={50} exit={out} />
    </AbsoluteFill>
  );
};

const ChangesPill: React.FC<{ start: number; exit: number }> = ({ start, exit }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const q = interpolate(f, [exit, exit + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const e = 1 - Math.pow(1 - p, 4);
  return (
    <div style={{
      position: 'absolute', left: 80, top: 1176, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 22px 13px',
      border: `2px solid ${rgba(C.orange, 0.9)}`, borderRadius: 999, fontFamily: FONT.ui, fontWeight: 700, fontSize: 26, letterSpacing: '0.16em',
      color: C.white, opacity: e * (1 - q), transform: `translateY(${(1 - e) * 20 - q * 20}px)`,
    }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: C.orange, boxShadow: `0 0 18px ${C.orange}` }} />
      {COPY.intro.changes}
    </div>
  );
};
