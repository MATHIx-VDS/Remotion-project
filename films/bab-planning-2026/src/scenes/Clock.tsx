import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { COPY } from '../../data/planning';
import { MaskText } from '../components/Text';
import { C, FONT, IN_OUT, P, rgba } from '../theme';

const fmt = (h: number) => {
  const H = Math.floor(h);
  const m = Math.round((h - H) * 60);
  return m ? `${H}H${String(m).padStart(2, '0')}` : `${H}H`;
};

/** 2,7 – 5,7 s · Compteur « 10H → 21H30 » sur une ligne de temps orange, puis « QUAND TU VEUX. » */
export const Clock: React.FC = () => {
  const f = useCurrentFrame();
  const dur = P.board - P.clock;
  const out = dur - 14;
  const { from, to } = COPY.clock;
  const run = IN_OUT(interpolate(f, [4, 64], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const h = from + (to - from) * run;
  // l'heure affichée change par demi-heure ; chaque changement glisse vers le haut
  const step = Math.min(Math.floor(h * 2) / 2, to);
  const frac = h * 2 - Math.floor(h * 2);
  const slide = run < 1 ? Math.max(0, (frac - 0.7) / 0.3) : 0;
  const exitP = interpolate(f, [out, out + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const lineX0 = 80;
  const lineW = 920;
  const ticks = Array.from({ length: Math.floor(to) - from + 1 }, (_, i) => from + i);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at ${12 + 76 * run}% 52%, ${rgba(C.orange, 0.12)}, transparent 70%)` }} />
      {/* compteur */}
      <div style={{ position: 'absolute', left: 40, top: 520, height: 300, paddingLeft: 34, paddingRight: 40, overflow: 'hidden', opacity: 1 - exitP }}>
        <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: 300, lineHeight: 1, color: C.white, transform: `translateY(${-slide * 30}%)`, opacity: 1 - slide * 0.6 }}>
          {fmt(step)}
        </div>
      </div>
      {/* ligne de temps */}
      <div style={{ position: 'absolute', left: lineX0, top: 900, width: lineW * run, height: 4, background: C.orange, boxShadow: `0 0 24px ${rgba(C.orange, 0.6)}`, opacity: 1 - exitP }} />
      <div style={{ position: 'absolute', left: lineX0 + lineW * run - 9, top: 893, width: 18, height: 18, borderRadius: 9, background: C.orange, boxShadow: `0 0 0 8px ${rgba(C.orange, 0.18)}`, opacity: 1 - exitP }} />
      {ticks.map((t) => {
        const x = lineX0 + ((t - from) / (to - from)) * lineW;
        const on = h >= t;
        return (
          <div key={t} style={{ position: 'absolute', left: x - 20, top: 922, width: 40, textAlign: 'center', fontFamily: FONT.ui, fontWeight: 600, fontSize: 17, color: on ? C.white : C.faint, opacity: (1 - exitP) * (t % 2 === 0 ? 1 : 0.6) }}>
            <div style={{ width: 2, height: 10, margin: '0 auto 6px', background: on ? C.orange : C.faint }} />
            {t}h
          </div>
        );
      })}
      <MaskText segs={[{ text: COPY.clock.hook }]} y={1040} size={130} start={54} exit={out} stagger={1.5} />
    </AbsoluteFill>
  );
};
