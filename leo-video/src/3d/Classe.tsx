/**
 * Salle de classe : tableau noir, pupitres, fenêtres, horloge, affiches.
 * Origine au centre de la salle ; le tableau est au fond (z = -5), les élèves regardent vers lui.
 */
import { useMemo } from "react";
import * as THREE from "three";
import { Plastique } from "./materiaux";

/** Texture « craie sur tableau noir ». */
const useTableau = (lignes: string[]) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#24493a";
    ctx.fillRect(0, 0, 1024, 512);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % 1024, (i * 53) % 512, 120, 6);
    ctx.fillStyle = "#f4f4ec";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 110px Montserrat, Arial Black, sans-serif";
    lignes.forEach((l, i) => ctx.fillText(l, 512, 160 + i * 170));
    ctx.font = "700 46px Montserrat, Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("3 × 7 = ?", 60, 470);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [lignes.join("|")]);

export const Pupitre = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh position={[0, 1.05, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 0.1, 0.9]} /><Plastique color="#d6a46a" /></mesh>
    {[[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]].map(([x, z]) => (
      <mesh key={`${x}${z}`} position={[x, 0.5, z]} castShadow><boxGeometry args={[0.08, 1.0, 0.08]} /><Plastique color="#5a6270" /></mesh>
    ))}
    {/* chaise */}
    <mesh position={[0, 0.55, 0.85]} castShadow><boxGeometry args={[0.8, 0.08, 0.7]} /><Plastique color="#3f7fd8" /></mesh>
    <mesh position={[0, 1.0, 1.2]} castShadow><boxGeometry args={[0.8, 0.8, 0.08]} /><Plastique color="#3f7fd8" /></mesh>
  </group>
);

export const Classe = ({ tableau = ["CONTRÔLE", "SURPRISE !"] }: { tableau?: string[] }) => {
  const tex = useTableau(tableau);
  return (
    <group>
      {/* sol en parquet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <Plastique color="#c98f55" rugosite={0.7} />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-8 + i + 0.5, 0.005, 0]}>
          <planeGeometry args={[0.03, 16]} />
          <meshBasicMaterial color="#a8703c" />
        </mesh>
      ))}
      {/* murs */}
      <mesh position={[0, 3.5, -5.2]} receiveShadow><boxGeometry args={[16, 7, 0.2]} /><Plastique color="#cfe8d8" rugosite={0.85} /></mesh>
      <mesh position={[-6, 3.5, 0]} receiveShadow><boxGeometry args={[0.2, 7, 16]} /><Plastique color="#f3e3b5" rugosite={0.85} /></mesh>
      <mesh position={[6, 3.5, 0]} receiveShadow><boxGeometry args={[0.2, 7, 16]} /><Plastique color="#f3e3b5" rugosite={0.85} /></mesh>
      {/* tableau noir */}
      <mesh position={[0, 3.3, -5.05]}><boxGeometry args={[7.4, 3.4, 0.12]} /><Plastique color="#8a5a32" /></mesh>
      <mesh position={[0, 3.3, -4.98]}>
        <planeGeometry args={[7, 3.1]} />
        <meshStandardMaterial map={tex} roughness={0.9} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.12} />
      </mesh>
      <mesh position={[0, 1.62, -4.9]}><boxGeometry args={[7, 0.1, 0.25]} /><Plastique color="#8a5a32" /></mesh>
      {/* fenêtres sur le mur de droite */}
      {[-2.5, 1.5].map((z) => (
        <group key={z} position={[5.88, 3.6, z]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh><boxGeometry args={[2.6, 2.4, 0.1]} /><Plastique color="#ffffff" /></mesh>
          <mesh position={[0, 0, 0.06]}><planeGeometry args={[2.3, 2.1]} /><meshBasicMaterial color="#6fb6ff" /></mesh>
          <mesh position={[0.4, 0.5, 0.07]} scale={[1.5, 0.55, 1]}><circleGeometry args={[0.32, 14]} /><meshBasicMaterial color="#ffffff" /></mesh>
          <mesh position={[0, 0, 0.09]}><boxGeometry args={[0.08, 2.1, 0.04]} /><Plastique color="#ffffff" /></mesh>
          <mesh position={[0, 0, 0.09]}><boxGeometry args={[2.3, 0.08, 0.04]} /><Plastique color="#ffffff" /></mesh>
        </group>
      ))}
      {/* horloge */}
      <group position={[4.6, 5.8, -5.08]}>
        <mesh><circleGeometry args={[0.5, 24]} /><Plastique color="#ffffff" /></mesh>
        <mesh position={[0, 0, 0.01]}><ringGeometry args={[0.46, 0.55, 24]} /><Plastique color="#333333" /></mesh>
        <mesh position={[0, 0.13, 0.02]}><planeGeometry args={[0.05, 0.28]} /><meshBasicMaterial color="#222" /></mesh>
        <mesh position={[0.11, 0, 0.02]} rotation={[0, 0, Math.PI / 2]}><planeGeometry args={[0.05, 0.22]} /><meshBasicMaterial color="#222" /></mesh>
      </group>
      {/* affiches colorées */}
      {[["#ff8a5c", -4.6], ["#7ad3ff", -3.4]].map(([c, x]) => (
        <mesh key={c as string} position={[x as number, 4.2, -5.08]}><planeGeometry args={[0.9, 1.2]} /><meshStandardMaterial color={c as string} /></mesh>
      ))}
      {/* bureau de la prof */}
      <mesh position={[-3.2, 0.6, -3.4]} castShadow receiveShadow><boxGeometry args={[2.4, 1.2, 1.1]} /><Plastique color="#b97a3f" /></mesh>
      <mesh position={[-3.5, 1.3, -3.4]} castShadow><boxGeometry args={[0.6, 0.18, 0.45]} /><Plastique color="#ffffff" /></mesh>
      <mesh position={[-2.6, 1.32, -3.3]} castShadow><sphereGeometry args={[0.16, 12, 10]} /><Plastique color="#e5533d" /></mesh>
      {/* pupitres des élèves (2 rangées) */}
      {[-2.4, 0, 2.4].flatMap((x) => [0.4, 3.0].map((z) => <Pupitre key={`${x}${z}`} position={[x, 0, z]} />))}
    </group>
  );
};
