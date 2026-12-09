/* Titres qui « claquent » à l'écran sur l'impact sonore, et textes plus doux (accroche, signature). */
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, FONT } from '../theme';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Bloc centré horizontalement, posé à `top` (px vidéo), qui arrive en grand et flou et se plaque en 5 images. */
export const Slam: React.FC<{ at: number; top: number; children: React.ReactNode; ghost?: string; drift?: number; from?: number }> = ({
  at, top, children, ghost = C.orange, drift = 0.035, from = 1.38,
}) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0) return null;
  const p = interpolate(k, [0, 5], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.9, 0.25, 1) });
  const scale = from - (from - 1) * p + drift * Math.min(1, k / 110);
  const blur = (1 - p) * 14;
  const opacity = interpolate(k, [0, 2], [0.35, 1], clamp);
  const g = interpolate(k, [0, 3, 14], [0.9, 0.75, 0], clamp); // écho orange décalé, le temps de l'impact
  const block = (extra: React.CSSProperties) => (
    <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', transformOrigin: '50% 50%', ...extra }}>{children}</div>
  );
  return (
    <>
      {g > 0 &&
        block({
          transform: `translate(${-10 * (1 - p) - 6}px, ${8}px) scale(${scale * 1.02})`,
          opacity: g,
          filter: `blur(${blur + 2}px)`,
          color: ghost,
          WebkitTextFillColor: ghost,
          mixBlendMode: 'screen',
        })}
      {block({ transform: `scale(${scale})`, opacity, filter: blur > 0.2 ? `blur(${blur}px)` : undefined })}
    </>
  );
};

/** Style des gros titres (Anton, blanc ou orange). */
export const head = (size: number, color: string = C.white): React.CSSProperties => ({
  fontFamily: FONT.head,
  fontSize: size,
  lineHeight: 0.98,
  color,
  letterSpacing: '0.01em',
  textShadow: '0 10px 40px rgba(0,0,0,0.65), 0 2px 6px rgba(0,0,0,0.5)',
  whiteSpace: 'nowrap',
});

export const Emoji: React.FC<{ children: string; scale?: number; dy?: number }> = ({ children, scale = 0.72, dy = -0.08 }) => (
  <span style={{ fontFamily: '"Noto Color Emoji"', fontSize: `${scale}em`, position: 'relative', top: `${dy}em`, marginLeft: '0.12em', textShadow: 'none' }}>
    {children}
  </span>
);

/** Texte doux : fondu, légère montée, lettres qui se resserrent. */
export const Soft: React.FC<{ at: number; out?: number; top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  at, out, top, children, style,
}) => {
  const f = useCurrentFrame();
  const k = f - at;
  if (k < 0) return null;
  const inP = interpolate(k, [0, 18], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const outP = out === undefined ? 0 : interpolate(f, [out, out + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (outP >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top,
        textAlign: 'center',
        opacity: inP * (1 - outP),
        transform: `translateY(${(1 - inP) * 26 - outP * 16}px)`,
        filter: outP > 0 ? `blur(${outP * 10}px)` : undefined,
        letterSpacing: `${0.02 + (1 - inP) * 0.12}em`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
