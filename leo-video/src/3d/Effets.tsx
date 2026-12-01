/**
 * Effets autour de la tête : cœurs, paillettes, fumée de colère, gouttes de sueur.
 * `t` = images écoulées depuis le début de l'effet (rien ne s'affiche si t < 0).
 */
import { useMemo } from "react";
import * as THREE from "three";

type V3 = [number, number, number];

const useCoeur = () =>
  useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.35);
    s.bezierCurveTo(-0.05, -0.28, -0.5, -0.05, -0.5, 0.18);
    s.bezierCurveTo(-0.5, 0.42, -0.2, 0.5, 0, 0.3);
    s.bezierCurveTo(0.2, 0.5, 0.5, 0.42, 0.5, 0.18);
    s.bezierCurveTo(0.5, -0.05, 0.05, -0.28, 0, -0.35);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 10 });
    g.center();
    return g;
  }, []);

/** Cœurs qui montent en tournoyant. */
export const Coeurs = ({ position, t, nombre = 7, taille = 1, duree = 70 }: { position: V3; t: number; nombre?: number; taille?: number; duree?: number }) => {
  const geo = useCoeur();
  if (t < 0 || t > duree + 40) return null;
  return (
    <group position={position}>
      {Array.from({ length: nombre }, (_, i) => {
        const d = t - i * 6;
        if (d < 0 || d > 45) return null;
        const k = d / 45;
        const ang = i * 2.1;
        const s = taille * 0.55 * Math.sin(Math.min(1, k * 3) * Math.PI / 2) * (1 - Math.max(0, k - 0.7) / 0.3);
        return (
          <mesh key={i} geometry={geo} scale={Math.max(0.001, s)}
            position={[Math.cos(ang) * taille * (0.9 + k * 0.8), taille * (0.2 + k * 2.4), Math.sin(ang) * 0.5 + 0.6]}
            rotation={[0, Math.sin(d * 0.15 + i) * 0.6, Math.sin(d * 0.1 + i) * 0.3]}>
            <meshStandardMaterial color="#ff4fa3" emissive="#ff2f8a" emissiveIntensity={0.55} roughness={0.3} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Paillettes dorées qui scintillent autour de la tête. */
export const Paillettes = ({ position, t, rayon = 1.2, duree = 60 }: { position: V3; t: number; rayon?: number; duree?: number }) => {
  if (t < 0 || t > duree) return null;
  const fondu = Math.min(1, t / 6) * Math.min(1, (duree - t) / 10);
  return (
    <group position={position}>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + t * 0.04;
        const r = rayon * (0.9 + ((i * 7) % 5) / 8);
        const clin = 0.5 + 0.5 * Math.sin(t * 0.5 + i * 1.7);
        const s = 0.16 * fondu * clin * (0.7 + (i % 3) * 0.25);
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.3) * r * 0.7 + 0.2, Math.sin(a) * r * 0.4 + 0.5]}
            rotation={[t * 0.1, t * 0.13 + i, 0]} scale={Math.max(0.001, s)}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#ffe066" emissive="#ffc800" emissiveIntensity={1.2} metalness={0.4} roughness={0.2} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Fumée de colère : bouffées grises qui sortent du haut de la tête. */
export const Fumee = ({ position, t, duree = 60, taille = 1 }: { position: V3; t: number; duree?: number; taille?: number }) => {
  if (t < 0 || t > duree + 25) return null;
  return (
    <group position={position}>
      {Array.from({ length: 10 }, (_, i) => {
        const d = t - i * 5;
        if (d < 0 || d > 25 || i * 5 > duree) return null;
        const k = d / 25;
        const cote = i % 2 ? 1 : -1;
        const s = taille * (0.25 + k * 0.45) * (1 - k * 0.6);
        return (
          <mesh key={i} position={[cote * taille * (0.35 + k * 0.6), taille * k * 1.8, 0.2]} scale={Math.max(0.001, s)}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#e8e8ee" emissive="#cfcfd8" emissiveIntensity={0.3} flatShading transparent opacity={1 - k * 0.8} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Gouttes de sueur qui perlent sur les côtés de la tête. */
export const Sueur = ({ position, t, duree = 50 }: { position: V3; t: number; duree?: number }) => {
  if (t < 0 || t > duree) return null;
  return (
    <group position={position}>
      {[0, 1, 2].map((i) => {
        const d = (t + i * 11) % 30;
        const cote = i === 1 ? -1 : 1;
        return (
          <mesh key={i} position={[cote * (0.62 + i * 0.04), 0.35 - d * 0.025, 0.25]} scale={[0.09, 0.13, 0.09]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshStandardMaterial color="#8fd3ff" emissive="#5ab8ff" emissiveIntensity={0.4} roughness={0.1} transparent opacity={0.9} />
          </mesh>
        );
      })}
    </group>
  );
};
