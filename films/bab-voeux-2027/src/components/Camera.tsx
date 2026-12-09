/* Caméra virtuelle sur une image 1620×2880 : cadrage plein écran, zoom autour d'un point, tremblement, roulis.
   Les enfants sont posés en coordonnées de l'image (les particules restent ainsi « accrochées » au décor). */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { FIT, H, IH, IW, W } from '../theme';

export type Cam = { z: number; fx: number; fy: number; dx?: number; dy?: number; rot?: number };

export const Frame: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => {
  const { z, fx, fy, dx = 0, dy = 0, rot = 0 } = cam;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#000' }}>
      <div style={{ position: 'absolute', left: (W - IW) / 2, top: (H - IH) / 2, width: IW, height: IH, transform: `scale(${FIT})` }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: `${fx}px ${fy}px`,
            // décalages donnés en pixels vidéo, convertis en pixels image
            transform: `translate(${dx / FIT}px, ${dy / FIT}px) rotate(${rot}deg) scale(${z})`,
          }}
        >
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Plate: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => (
  <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: IW, height: IH, ...style }} />
);

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/** Poussée lente d'un plan : z de a à b sur la durée, en douceur. */
export const push = (local: number, len: number, a: number, b: number) => a + (b - a) * (0.35 * (local / len) + 0.65 * ease(local / len));

/** Coup de zoom bref à chaque impact (retombe en quelques images). */
export const punch = (f: number, hits: number[], amount: number, tau = 6) =>
  hits.reduce<number>((acc, h) => (f >= h ? acc + amount * Math.exp(-(f - h) / tau) : acc), 0);

/** Tremblement d'écran amorti après chaque impact, en pixels vidéo. */
export const shake = (f: number, hits: number[], amp: number, tau = 7) => {
  let x = 0;
  let y = 0;
  let r = 0;
  hits.forEach((h, i) => {
    if (f < h) return;
    const k = f - h;
    const e = amp * Math.exp(-k / tau);
    x += e * Math.sin(k * 1.9 + i * 2.1);
    y += e * 0.8 * Math.cos(k * 2.3 + i * 1.3);
    r += (e / amp) * 0.35 * Math.sin(k * 1.4 + i);
  });
  return { x, y, r };
};
