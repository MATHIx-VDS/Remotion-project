/**
 * Outils communs aux scènes : toile 3D, ressorts, secousses de caméra.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

const CIELS = {
  jour: "linear-gradient(180deg, #2a86ff 0%, #4fa3ff 38%, #a6d3ff 68%, #ffe2bd 100%)",
  soir: "linear-gradient(180deg, #2c3f8f 0%, #7a5aa8 35%, #e07a8a 62%, #ffad6b 82%, #ffd59a 100%)",
  nuit: "linear-gradient(180deg, #030716 0%, #0a1438 45%, #1b2457 78%, #34305f 100%)",
};

/** Étoiles et lune du ciel de nuit (dessinées en 2D derrière la 3D). */
const CielNuit = () => {
  const etoiles = Array.from({ length: 140 }, (_, i) => {
    const x = (i * 7919) % 1080;
    const y = (i * 104729) % 1150;
    const t = 1 + (i % 3);
    return `${x}px ${y}px 0 ${t === 3 ? 1 : 0}px rgba(255,255,255,${0.45 + (i % 5) * 0.11})`;
  }).join(",");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 0, width: 2, height: 2, borderRadius: 2, boxShadow: etoiles }} />
      <div style={{ position: "absolute", left: 760, top: 210, width: 150, height: 150, borderRadius: "50%",
        background: "radial-gradient(circle at 40% 40%, #fffbe8 0%, #f4ecc8 60%, #d9cfa6 100%)",
        boxShadow: "0 0 80px 30px rgba(255,248,215,0.25)" }} />
    </AbsoluteFill>
  );
};

/** Toile 3D plein écran avec un ciel en dégradé derrière (jour, soir ou nuit). */
export const Toile3D = ({ children, ciel = true, brouillard }: {
  children: React.ReactNode; ciel?: boolean | "jour" | "soir" | "nuit"; brouillard?: [string, number, number];
}) => {
  const { width, height } = useVideoConfig();
  const moment = ciel === true ? "jour" : ciel === false ? null : ciel;
  return (
    <AbsoluteFill style={{ background: moment ? CIELS[moment] : "#000" }}>
      {moment === "nuit" && <CielNuit />}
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

/** Mélange de deux couleurs (k de 0 à 1). */
export const melange = (a: string, b: string, k: number) =>
  "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();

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
