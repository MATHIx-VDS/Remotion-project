/* Décor : l'arène (photo 1620×2880) sous une caméra virtuelle, faisceaux de projecteurs, fumée, braises.
   Tout est calculé à partir du numéro d'image `f` (pas d'état), ce qui permet aussi de figer une image
   pour les visuels fixes (post et story). */
import React from 'react';
import { AbsoluteFill, Img, random, staticFile, useVideoConfig } from 'remotion';
import { C, CUE, FIT, IH, IW, W } from '../theme';

export type Cam = { z: number; fx: number; fy: number; dx?: number; dy?: number; rot?: number };

/** Cadre l'image 1620×2880 plein écran (largeur), centrée verticalement, puis zoom autour de (fx, fy). */
export const Frame: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => {
  const { height } = useVideoConfig();
  const { z, fx, fy, dx = 0, dy = 0, rot = 0 } = cam;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#000' }}>
      <div style={{ position: 'absolute', left: (W - IW) / 2, top: (height - IH) / 2, width: IW, height: IH, transform: `scale(${FIT})` }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: `${fx}px ${fy}px`,
            transform: `translate(${dx / FIT}px, ${dy / FIT}px) rotate(${rot}deg) scale(${z})`,
          }}
        >
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Plate: React.FC<{ src: string }> = ({ src }) => (
  <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: 0, width: IW, height: IH }} />
);

/** Allumage des projecteurs : 0 = noir, 1 = pleine lumière (clignotements de lampes à décharge). */
export const light = (f: number) => {
  const k: [number, number][] = [[0, 0], [CUE.lights[0] - 1, 0], [CUE.lights[0], 0.7], [CUE.lights[0] + 3, 0.25],
    [CUE.lights[1] - 1, 0.12], [CUE.lights[1], 0.85], [CUE.lights[1] + 4, 0.45], [CUE.lights[2] - 1, 0.5], [CUE.lights[2], 1.15], [CUE.lights[2] + 14, 1]];
  if (f >= k[k.length - 1][0]) return 1;
  for (let i = 1; i < k.length; i++) {
    if (f < k[i][0]) {
      const [f0, v0] = k[i - 1];
      const [f1, v1] = k[i];
      return v0 + ((v1 - v0) * (f - f0)) / (f1 - f0);
    }
  }
  return 1;
};

/** Enveloppe de pulsation sur les temps du beat (0..1), pour faire respirer la lumière avec la musique. */
export const beatEnv = (f: number, fps: number, bpm: number, from: number) => {
  if (f < from) return 0;
  const period = (60 / bpm) * fps;
  const k = (f - from) % period;
  return Math.exp(-k / 9);
};

/** Faisceau conique (coordonnées image) : sommet (x, y), longueur, ouverture, angle (0 = vers le bas).
    Le flou est posé sur un conteneur et la découpe sur l'enfant : un flou appliqué au même élément que
    clip-path serait recoupé net, d'où des bords durs. Un dégradé horizontal adoucit encore les bords. */
const Beam: React.FC<{ x: number; y: number; len: number; top: number; bottom: number; angle: number; color: string; opacity: number; blur?: number }> = ({
  x, y, len, top, bottom, angle, color, opacity, blur = 40,
}) => (
  <div
    style={{
      position: 'absolute', left: x - bottom / 2, top: y, width: bottom, height: len,
      transformOrigin: '50% 0', transform: `rotate(${angle}deg)`, filter: `blur(${blur}px)`, mixBlendMode: 'screen', opacity,
    }}
  >
    <div
      style={{
        position: 'absolute', inset: 0,
        clipPath: `polygon(${50 - (top / bottom) * 50}% 0, ${50 + (top / bottom) * 50}% 0, 100% 100%, 0 100%)`,
        background: `linear-gradient(to bottom, ${color} 0%, ${color.replace(/[\d.]+\)$/, '0.3)')} 50%, rgba(0,0,0,0) 100%)`,
        WebkitMaskImage: 'linear-gradient(90deg, transparent 4%, #000 34%, #000 66%, transparent 96%)',
        maskImage: 'linear-gradient(90deg, transparent 4%, #000 34%, #000 66%, transparent 96%)',
      }}
    />
  </div>
);

/** Projecteurs : le faisceau central renforcé (pulse sur le beat) et deux faisceaux latéraux qui balayent. */
export const Beams: React.FC<{ f: number; lit: number; pulse: number }> = ({ f, lit, pulse }) => {
  const sweep = Math.sin(f * 0.012);
  return (
    <>
      <Beam x={806} y={190} len={1500} top={90} bottom={980} angle={0} color="rgba(255,226,186,0.6)" opacity={lit * (0.4 + 0.22 * pulse)} blur={36} />
      <Beam x={-160} y={-120} len={2300} top={50} bottom={760} angle={-28 + 3.5 * sweep} color="rgba(214,226,255,0.55)" opacity={lit * 0.34} />
      <Beam x={1780} y={-120} len={2300} top={50} bottom={760} angle={28 - 3.5 * sweep} color="rgba(214,226,255,0.55)" opacity={lit * 0.34} />
      {/* lampe : halo autour de la source */}
      <div
        style={{
          position: 'absolute', left: 806 - 260, top: 216 - 260, width: 520, height: 520, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,240,214,0.9) 0%, rgba(255,214,160,0.35) 22%, rgba(255,190,120,0) 62%)',
          mixBlendMode: 'screen', opacity: lit * (0.75 + 0.25 * pulse),
        }}
      />
    </>
  );
};

/** Fumée : nappes qui dérivent lentement en sens contraires (coordonnées vidéo). */
export const Smoke: React.FC<{ f: number; opacity?: number; y?: number; tint?: string }> = ({ f, opacity = 0.3, y = 0, tint }) => {
  const { height } = useVideoConfig();
  const layer = (k: number, dir: number, scale: number, op: number) => (
    <Img
      src={staticFile('img/smoke.png')}
      style={{
        position: 'absolute', left: -W * 0.25, top: -height * 0.12 + y, width: W * 1.5, height: height * 1.25, opacity: op,
        transform: `translate(${dir * (f * 0.45 - 120)}px, ${-f * 0.16 * k}px) scale(${scale + f * 0.00025}) rotate(${dir * 8}deg)`,
        mixBlendMode: 'screen', filter: tint,
      }}
    />
  );
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
      {layer(1, 1, 1.0, 1)}
      {layer(1.6, -1, 1.3, 0.75)}
    </AbsoluteFill>
  );
};

/** Braises : étincelles orange qui montent du bas de l'image (coordonnées vidéo), quelques-unes floues au premier plan. */
export const Embers: React.FC<{ f: number; count?: number; lit: number }> = ({ f, count = 70, lit }) => {
  const { height } = useVideoConfig();
  const items = [];
  for (let i = 0; i < count; i++) {
    const r = (k: string) => random(`em-${i}-${k}`);
    const near = r('n') < 0.12;
    const speed = (near ? 4.2 : 1.6) + r('v') * (near ? 3 : 2.2);
    const span = height + 300;
    const y = height + 100 - ((r('y') * span + f * speed) % span);
    const x = r('x') * W + Math.sin(f * (0.02 + r('w') * 0.03) + r('p') * 6.28) * (20 + r('a') * 50);
    const s = near ? 10 + r('s') * 10 : 2.5 + r('s') * 4.5;
    const life = 1 - Math.max(0, (height - y) / height) * 0.75; // s'éteignent en montant
    const tw = 0.55 + 0.45 * Math.sin(f * (0.25 + r('t') * 0.3) + r('ph') * 6.28);
    const hot = r('c') < 0.3;
    items.push(
      <div
        key={i}
        style={{
          position: 'absolute', left: x, top: y, width: s, height: s * (near ? 1 : 1.6), borderRadius: '50%',
          background: hot ? '#FFD9A0' : C.accentHot,
          boxShadow: `0 0 ${s * 2.2}px ${s * 0.6}px rgba(255,110,30,0.65)`,
          opacity: lit * life * tw * (near ? 0.55 : 0.95),
          filter: near ? `blur(${4 + r('b') * 4}px)` : undefined,
          transform: `rotate(${Math.sin(f * 0.05 + i) * 25}deg)`,
        }}
      />,
    );
  }
  return <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen' }}>{items}</AbsoluteFill>;
};

/** Lueurs de braise en bas de l'image, de chaque côté (le « feu » du ring, sans flammes dessinées). */
export const FireGlow: React.FC<{ f: number; lit: number }> = ({ f, lit }) => {
  const { height } = useVideoConfig();
  const flick = (s: number) => 0.8 + 0.2 * Math.sin(f * 0.21 + s) * Math.sin(f * 0.077 + 2 * s);
  const g = (x: number, s: number) => (
    <div
      style={{
        position: 'absolute', left: x - 520, top: height - 520, width: 1040, height: 900, borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(255,96,24,0.55), rgba(220,60,10,0.22) 55%, rgba(200,50,10,0) 100%)',
        mixBlendMode: 'screen', opacity: lit * flick(s),
      }}
    />
  );
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {g(-120, 0)}
      {g(W + 120, 2.4)}
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ f: number; opacity?: number }> = ({ f, opacity = 0.05 }) => {
  const { width, height } = useVideoConfig();
  const seed = Math.floor(f / 2) + 1;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity, mixBlendMode: 'screen' }}>
      <svg width={width} height={height}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none', background: `radial-gradient(125% 90% at 50% 42%, transparent 55%, rgba(0,0,0,${strength}) 100%)` }} />
);
