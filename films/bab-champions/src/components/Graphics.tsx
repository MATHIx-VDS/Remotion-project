/* Petits éléments graphiques : label, filet orange, coins de cadre, grain film, bandeau orange, whip pan. */
import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, EXPO_OUT, FONT, IN_OUT, SPRING, TRACK, WHIP, WIPE, alpha } from '../theme';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Label en Inter Tight Medium, majuscules, tracking +8 %. Entre en montant, sort vers le haut. */
export const Label: React.FC<{
  text: string; x: number; y: number; start: number; exit?: number; size?: number; color?: string;
  align?: 'left' | 'center' | 'right'; width?: number; upper?: boolean;
}> = ({ text, x, y, start, exit, size = 28, color = alpha(C.white, 0.78), align = 'left', width, upper = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - start, fps, config: SPRING });
  const q = exit === undefined ? 0 : EXPO_OUT(clamp01((f - exit) / 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, overflow: 'hidden', textAlign: align, padding: '0.2em 0' }}>
      <div
        style={{
          fontFamily: FONT.text, fontWeight: 500, fontSize: size, letterSpacing: TRACK, textTransform: upper ? 'uppercase' : 'none',
          color, lineHeight: 1.25, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * 110 - q * 120}%)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Filet orange de 4 px qui se trace de gauche à droite. */
export const Rule: React.FC<{ x: number; y: number; w: number; start: number; exit?: number; color?: string }> = ({
  x, y, w, start, exit, color = C.orange,
}) => {
  const f = useCurrentFrame();
  const p = EXPO_OUT(clamp01((f - start) / 14));
  const q = exit === undefined ? 0 : EXPO_OUT(clamp01((f - exit) / 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 4, background: color,
      transform: `scaleX(${p * (1 - q)})`, transformOrigin: q > 0 ? '100% 50%' : '0 50%' }} />
  );
};

/** Coins de cadre discrets (viseur). */
export const Corners: React.FC<{ x: number; y: number; w: number; h: number; start: number; size?: number; color?: string }> = ({
  x, y, w, h, start, size = 34, color = alpha(C.white, 0.55),
}) => {
  const f = useCurrentFrame();
  const p = EXPO_OUT(clamp01((f - start) / 16));
  const d = (1 - p) * 26; // les coins se resserrent vers le cadre
  const b = `3px solid ${color}`;
  const c = (s: React.CSSProperties) => <div style={{ position: 'absolute', width: size, height: size, opacity: p, ...s }} />;
  return (
    <>
      {c({ left: x - d, top: y - d, borderLeft: b, borderTop: b })}
      {c({ left: x + w - size + d, top: y - d, borderRight: b, borderTop: b })}
      {c({ left: x - d, top: y + h - size + d, borderLeft: b, borderBottom: b })}
      {c({ left: x + w - size + d, top: y + h - size + d, borderRight: b, borderBottom: b })}
    </>
  );
};

/** Grain film : bruit SVG recalculé à chaque image, opacité 6 %. */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.06 }}>
      <svg width={width} height={height}>
        <filter id={`g${f}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f + 1} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${f})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Bandeau orange plein écran qui balaie l'image de bas en haut en 6 frames, centré sur la coupe `at`. */
export const BandWipe: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { height } = useVideoConfig();
  const t = (f - (at - WIPE / 2)) / WIPE;
  if (t < 0 || t > 1) return null;
  const y = height * (1 - 2 * IN_OUT(t));
  return <AbsoluteFill style={{ background: C.orange, transform: `translateY(${y}px)` }} />;
};

/**
 * Whip pan horizontal : la scène entre par la droite dans ses WHIP/2 premières images et/ou sort par la gauche
 * dans ses WHIP/2 dernières. Flou de mouvement directionnel (horizontal uniquement), proportionnel à la vitesse
 * de la « caméra » image par image : une traînée continue, sans les copies fantômes du flou par échantillons.
 */
export const Whip: React.FC<{ dur: number; enter?: boolean; exit?: boolean; children: React.ReactNode }> = ({
  dur, enter, exit, children,
}) => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const pos = (fr: number) => {
    const half = WHIP / 2;
    if (enter && fr < half) return width * (1 - easeOutCubic(interpolate(fr, [0, half], [0, 1], { extrapolateLeft: 'clamp' })));
    if (exit && fr >= dur - half) return -width * easeInCubic((fr - (dur - half)) / half);
    return 0;
  };
  const x = pos(f);
  const v = Math.max(Math.abs(x - pos(f - 1)), Math.abs(pos(f + 1) - x)); // pixels par image
  const blur = Math.min(140, v * 0.32);
  const id = `whip-${Math.round(blur)}`;
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: blur > 0.5 ? `url(#${id})` : undefined }}>
      {blur > 0.5 && (
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={id} x="-20%" y="0" width="140%" height="100%">
            <feGaussianBlur stdDeviation={`${blur} 0`} edgeMode="duplicate" />
          </filter>
        </svg>
      )}
      {children}
    </AbsoluteFill>
  );
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number) => t * t * t;
