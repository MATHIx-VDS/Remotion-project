import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, EXPO_OUT, FONT, SPRING, STAGGER } from '../theme';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type Seg = { text: string; color?: string; underline?: boolean };

/**
 * Titre révélé par masque : chaque lettre monte de derrière une ligne de coupe (stagger, spring amorti),
 * puis sort vers le haut à partir de `exit`. Marges intérieures généreuses : accents et cédilles jamais coupés,
 * et lettres assez basses pour que l'accent reste caché avant l'entrée.
 */
export const MaskText: React.FC<{
  segs: Seg[]; x?: number; y: number; size: number; start: number; exit?: number; weight?: number;
  align?: 'left' | 'center'; tracking?: string; color?: string; font?: string; underlineStart?: number; stagger?: number;
}> = ({ segs, x = 80, y, size, start, exit, weight = 700, align = 'left', tracking = '0.005em', color = C.white, font = FONT.title, underlineStart, stagger = STAGGER }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const pad = 0.22 * size;
  let i = 0;
  return (
    <div style={{
      position: 'absolute', top: y - pad, left: align === 'center' ? 0 : x - 0.05 * size, width: align === 'center' ? width : undefined,
      textAlign: align, overflow: 'hidden', padding: `${pad}px ${0.05 * size}px ${0.16 * size}px`, whiteSpace: 'nowrap',
      fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing: tracking, color, textTransform: 'uppercase',
    }}>
      {segs.map((sg, si) => {
        const u = sg.underline && underlineStart !== undefined ? EXPO_OUT(clamp01((f - underlineStart) / 24)) : 0;
        return (
          <span key={si} style={{ color: sg.color ?? color, position: 'relative', display: 'inline-block' }}>
            {[...sg.text].map((ch, ci) => {
              const n = i++;
              const p = spring({ frame: f - start - n * stagger, fps, config: SPRING });
              const q = exit === undefined ? 0 : EXPO_OUT(clamp01((f - exit - n * 0.6) / 14));
              return <span key={ci} style={{ display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - p) * 165 - q * 170}%)` }}>{ch}</span>;
            })}
            {sg.underline && (
              <span style={{ position: 'absolute', left: 0, right: 0, bottom: '-0.04em', height: Math.max(4, size * 0.045), background: sg.color ?? C.orange, transform: `scaleX(${u})`, transformOrigin: '0 50%' }} />
            )}
          </span>
        );
      })}
    </div>
  );
};

/** Label / texte d'interface en Inter : monte et apparaît, ressort vers le haut. */
export const Label: React.FC<{
  text: string; x?: number; y: number; size?: number; start: number; exit?: number; color?: string; weight?: number;
  upper?: boolean; tracking?: string; align?: 'left' | 'center'; maxWidth?: number; lineHeight?: number;
}> = ({ text, x = 80, y, size = 26, start, exit, color = C.muted, weight = 600, upper = true, tracking = '0.12em', align = 'left', maxWidth, lineHeight = 1.3 }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const p = spring({ frame: f - start, fps, config: SPRING });
  const q = exit === undefined ? 0 : EXPO_OUT(clamp01((f - exit) / 14));
  return (
    <div style={{
      position: 'absolute', top: y, left: align === 'center' ? (width - (maxWidth ?? width)) / 2 : x, width: maxWidth ?? (align === 'center' ? width : undefined),
      textAlign: align, fontFamily: FONT.ui, fontWeight: weight, fontSize: size, letterSpacing: tracking, lineHeight,
      textTransform: upper ? 'uppercase' : 'none', color, opacity: p * (1 - q), transform: `translateY(${(1 - p) * 24 - q * 24}px)`,
      whiteSpace: maxWidth ? 'normal' : 'nowrap',
    }}>
      {text}
    </div>
  );
};

/** Filet orange qui se trace. */
export const Rule: React.FC<{ x?: number; y: number; w: number; start: number; exit?: number; h?: number; color?: string; center?: boolean }> = ({
  x = 80, y, w, start, exit, h = 4, color = C.orange, center,
}) => {
  const f = useCurrentFrame();
  const p = EXPO_OUT(clamp01((f - start) / 24));
  const q = exit === undefined ? 0 : EXPO_OUT(clamp01((f - exit) / 14));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: color, transform: `scaleX(${p * (1 - q)})`, transformOrigin: center ? '50% 50%' : q > 0 ? '100% 50%' : '0 50%' }} />;
};
