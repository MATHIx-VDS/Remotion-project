/* Fond chaud du Téléthon : dégradé brun-orangé, halos orange qui dérivent lentement, trame diagonale qui défile. */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, rgba } from '../theme';

const BLOBS = [
  { x: 0.2, y: 0.28, r: 620, a: 0.34, sx: 0.07, sy: 0.05, ph: 0 },
  { x: 0.85, y: 0.62, r: 560, a: 0.26, sx: 0.06, sy: 0.07, ph: 2.1 },
  { x: 0.4, y: 0.92, r: 700, a: 0.3, sx: 0.08, sy: 0.04, ph: 4.2 },
];

export const WarmBackground: React.FC<{ glow?: number }> = ({ glow = 1 }) => {
  const f = useCurrentFrame();
  const t = f / 60;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(130% 90% at 50% 35%, #3E1C0E 0%, ${C.warm} 42%, #140A07 100%)` }}>
      {BLOBS.map((b, i) => {
        const x = (b.x + Math.sin(t * 0.35 + b.ph) * b.sx) * 1080;
        const y = (b.y + Math.cos(t * 0.28 + b.ph) * b.sy) * 1920;
        return (
          <div key={i} style={{
            position: 'absolute', left: x - b.r, top: y - b.r, width: b.r * 2, height: b.r * 2, borderRadius: '50%',
            background: `radial-gradient(circle, ${rgba(C.orange, b.a * glow)} 0%, ${rgba(C.orange, 0)} 68%)`,
          }} />
        );
      })}
      {/* seul mouvement linéaire : la trame de fond qui défile */}
      <AbsoluteFill style={{
        backgroundImage: `repeating-linear-gradient(135deg, ${rgba('#FFFFFF', 0.022)} 0 2px, transparent 2px 46px)`,
        backgroundPosition: `${f * 0.5}px 0px`,
      }} />
    </AbsoluteFill>
  );
};
