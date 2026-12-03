import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, EXPO_OUT, FONT, SPRING, STAGGER } from '../theme';

export type Seg = { text: string; color?: string };

/**
 * Titre révélé par masque : chaque lettre monte de derrière une ligne de coupe (stagger 1 frame,
 * spring amorti), puis ressort vers le haut à partir de `exit`.
 * Le masque déborde un peu au-dessus et au-dessous pour ne jamais couper accents ni cédilles.
 */
export const MaskText: React.FC<{
  segs: Seg[];
  x: number;
  y: number;
  size: number;
  start: number;
  exit?: number;
  font?: string;
  tracking?: string;
  align?: 'left' | 'center' | 'right';
  width?: number;
  upper?: boolean;
}> = ({ segs, x, y, size, start, exit, font = FONT.title, tracking = '0.005em', align = 'left', width, upper = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let i = 0;
  const pad = 0.18 * size;
  return (
    <div
      style={{
        position: 'absolute', left: width ? x : align === 'right' ? undefined : x, right: align === 'right' && !width ? x : undefined,
        top: y - pad, width, textAlign: align, overflow: 'hidden', padding: `${pad}px ${0.04 * size}px ${0.12 * size}px`,
        margin: `0 ${-0.04 * size}px`, whiteSpace: 'nowrap',
        fontFamily: font, fontWeight: 900, fontSize: size, lineHeight: 0.88, letterSpacing: tracking,
        textTransform: upper ? 'uppercase' : 'none', color: C.white,
      }}
    >
      {segs.map((sg, si) => (
        <span key={si} style={{ color: sg.color ?? C.white }}>
          {[...sg.text].map((ch, ci) => {
            const n = i++;
            const enter = spring({ frame: f - start - n * STAGGER, fps, config: SPRING });
            const out = exit === undefined ? 0 : EXPO_OUT(Math.min(1, Math.max(0, (f - exit - n * 0.5) / 8)));
            // 165 % : la lettre ET son accent restent sous la ligne de coupe ; 170 % à la sortie pour les cédilles
            const ty = (1 - enter) * 165 - out * 170;
            return (
              <span key={ci} style={{ display: 'inline-block', transform: `translateY(${ty}%)`, whiteSpace: 'pre' }}>
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};
