import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, Crop, IN_OUT, MAX_SCALE, PHOTO, PhotoKey, alpha } from '../theme';

type Box = { x: number; y: number; w: number; h: number };

/**
 * Photo étalonnée dans un cadre. Le recadrage passe de `from` à `to` pendant `dur` frames
 * (push-in et/ou panoramique). L'échelle d'affichage ne dépasse jamais MAX_SCALE (1,15).
 * Étalonnage : contraste +15 %, saturation -20 %, noirs écrasés, hautes lumières chaudes, vignettage doux.
 */
export const Photo: React.FC<{
  k: PhotoKey;
  box: Box;
  from: Crop;
  to: Crop;
  dur: number;
  pan?: 'linear' | 'smooth';
  vignette?: number;
  children?: React.ReactNode;
}> = ({ k, box, from, to, dur, pan = 'linear', vignette = 0.55, children }) => {
  const f = useCurrentFrame();
  const p = PHOTO[k];
  const t = interpolate(f, [0, dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const e = pan === 'smooth' ? IN_OUT(t) : t; // zoom lent : linéaire ; panoramique : doux
  const w = from.w + (to.w - from.w) * e;
  const s = box.w / w;
  const h = box.h / s;
  if (s > MAX_SCALE + 1e-3) throw new Error(`${k} : agrandissement ×${s.toFixed(3)} > ${MAX_SCALE}`);
  if (h > p.h + 0.5 || w > p.w + 0.5) throw new Error(`${k} : recadrage ${Math.round(w)}×${Math.round(h)} plus grand que la photo`);
  const cx = from.cx + (to.cx - from.cx) * e;
  const cy = from.cy + (to.cy - from.cy) * e;
  const x = Math.min(Math.max(cx - w / 2, 0), p.w - w);
  const y = Math.min(Math.max(cy - h / 2, 0), p.h - h);
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, overflow: 'hidden', background: C.black }}>
      <Img
        src={staticFile(p.src)}
        style={{
          position: 'absolute', left: 0, top: 0, width: p.w * s, height: p.h * s, maxWidth: 'none',
          transform: `translate(${-x * s}px, ${-y * s}px)`, transformOrigin: '0 0',
          filter: 'contrast(1.15) saturate(0.8) brightness(0.95)',
        }}
      />
      {/* noirs écrasés */}
      <div style={{ position: 'absolute', inset: 0, background: alpha(C.black, 0.12), mixBlendMode: 'multiply' }} />
      {/* hautes lumières chaudes */}
      <div style={{ position: 'absolute', inset: 0, background: C.gold, opacity: 0.16, mixBlendMode: 'soft-light' }} />
      {/* vignettage doux */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(120% 90% at 50% 45%, transparent 50%, ${alpha(C.black, vignette)} 100%)` }} />
      {children}
    </div>
  );
};
