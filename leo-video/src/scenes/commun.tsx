/**
 * Outils communs aux scènes : toile 3D, ressorts, secousses de caméra.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";

/** Toile 3D plein écran avec un ciel en dégradé derrière. */
export const Toile3D = ({ children, ciel = true, brouillard }: {
  children: React.ReactNode; ciel?: boolean; brouillard?: [string, number, number];
}) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: ciel ? "linear-gradient(180deg, #2a86ff 0%, #4fa3ff 38%, #a6d3ff 68%, #ffe2bd 100%)" : "#000" }}>
      <ThreeCanvas width={width} height={height} shadows flat dpr={1} camera={{ fov: 40, position: [0, 2, 10] }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}>
        {brouillard && <fog attach="fog" args={brouillard} />}
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Ressort « cartoon » qui dépasse un peu puis se stabilise (0 → 1). */
export const ressort = (f: number, depart: number, fps: number, mou = false) =>
  f < depart ? 0 : spring({ frame: f - depart, fps, config: mou ? { damping: 6, stiffness: 120, mass: 0.8 } : { damping: 8, stiffness: 220, mass: 0.55 } });

/** Taille de tête : passe de `de` à `a` avec un rebond au moment du pop. */
export const tailleTete = (f: number, pop: number, fps: number, de: number, a: number) => de + (a - de) * ressort(f, pop, fps, true);

/** Oscillation de la tête après un gonflement (amortie). */
export const vibration = (f: number, pop: number, force = 0.12) => {
  const d = f - pop;
  if (d < 0) return 0;
  return Math.sin(d * 0.9) * force * Math.exp(-d / 18);
};

/** Secousse de caméra (décalage x, y) pendant ~12 images après un événement. */
export const secousse = (f: number, evenement: number, force = 0.15): [number, number] => {
  const d = f - evenement;
  if (d < 0 || d > 14) return [0, 0];
  const k = force * (1 - d / 14);
  return [Math.sin(d * 7.3) * k, Math.cos(d * 9.1) * k];
};

/** Interpolation adoucie entre deux valeurs, de l'image a à l'image b. */
export const glisse = (f: number, a: number, b: number, de: number, vers: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [de, vers], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

export const lerp3 = (a: [number, number, number], b: [number, number, number], k: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k,
];

export const ajoute = (a: [number, number, number], dx: number, dy: number, dz = 0): [number, number, number] => [a[0] + dx, a[1] + dy, a[2] + dz];

// Tailles de la tête de Léo d'une scène à l'autre
export const TETE = { s2: [1, 2.0], s3: [2.0, 2.9], s4: [2.9, 4.6], s5: [4.6, 6.2], s6: [6.2, 1] } as const;

/** Numéro du plan en cours : `coupes` = images où commence chaque plan (après le premier). */
export const plan = (f: number, coupes: number[]) => coupes.filter((c) => f >= c).length;
