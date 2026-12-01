/**
 * Décors « jouet » : village français (maisons aux toits rouges, volets, lampadaires,
 * église), montagnes enneigées, nuages, cuisine, école.
 * Tout est construit avec des formes simples, sans fichier 3D externe.
 */
import { createContext, useContext, useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Plastique } from "./materiaux";

// Générateur pseudo-aléatoire reproductible (même village à chaque image)
export const aleatoire = (graine: number) => () => {
  graine |= 0;
  graine = (graine + 0x6d2b79f5) | 0;
  let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const MURS = ["#fff4dc", "#ffe0b8", "#fdfdf6", "#ffd6d6", "#d9f0ff", "#e6f7d8", "#fff0a8"];
const VOLETS = ["#3f8fd1", "#3aa35b", "#7a5bc2", "#e07b39", "#2f7f9e"];

// ---------------------------------------------------------------------------
// Ambiance : jour, soir ou nuit, et lumières du village allumées ou non.
// À placer DANS la toile 3D : <Ambiance.Provider value={{ moment: "nuit", allume: true }}>
// ---------------------------------------------------------------------------
export type Moment = "jour" | "soir" | "nuit";
export const Ambiance = createContext<{ moment: Moment; allume: boolean }>({ moment: "jour", allume: false });

// ---------------------------------------------------------------------------
// Lumières et ciel
// ---------------------------------------------------------------------------
export const Lumieres = ({ centre = [0, 0, 0], taille = 25, intensite = 1 }: {
  centre?: [number, number, number]; taille?: number; intensite?: number;
}) => {
  const { moment } = useContext(Ambiance);
  const reglages = {
    jour: { ciel: "#e9f3ff", sol: "#a5c97a", hemi: 1.2, amb: 0.4, ambC: "#fff1dc", soleil: 2.0, soleilC: "#ffe4b8", pos: [18, 14, 12] },
    soir: { ciel: "#ffc9a8", sol: "#6a5a7a", hemi: 0.9, amb: 0.3, ambC: "#ffd2b0", soleil: 1.7, soleilC: "#ff9e5e", pos: [22, 6, 8] },
    nuit: { ciel: "#6f84c8", sol: "#26304d", hemi: 0.62, amb: 0.26, ambC: "#9fb2ff", soleil: 0.9, soleilC: "#a9bcff", pos: [-14, 20, 14] },
  }[moment];
  const cible = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(...centre);
    return o;
  }, [centre[0], centre[1], centre[2]]);
  return (
    <>
      <hemisphereLight args={[reglages.ciel, reglages.sol, reglages.hemi * intensite]} />
      <ambientLight intensity={reglages.amb * intensite} color={reglages.ambC} />
      <primitive object={cible} />
      <directionalLight
        position={[centre[0] + reglages.pos[0], centre[1] + reglages.pos[1], centre[2] + reglages.pos[2]]}
        target={cible}
        intensity={reglages.soleil * intensite}
        color={reglages.soleilC}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-taille}
        shadow-camera-right={taille}
        shadow-camera-top={taille}
        shadow-camera-bottom={-taille}
        shadow-camera-near={1}
        shadow-camera-far={120}
      />
    </>
  );
};

/** Caméra pilotée image par image. */
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
export const Camera = ({ position, cible, fov = 40, roulis = 0 }: {
  position: [number, number, number]; cible: [number, number, number]; fov?: number; roulis?: number;
}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...position);
    camera.up.set(Math.sin(roulis), Math.cos(roulis), 0);
    camera.lookAt(...cible);
    camera.fov = fov;
    camera.near = 0.1;
    camera.far = 1200;
    camera.updateProjectionMatrix();
  });
  return null;
};

// ---------------------------------------------------------------------------
// Éléments de paysage
// ---------------------------------------------------------------------------
const MatiereNuage = () => {
  const { moment } = useContext(Ambiance);
  if (moment === "nuit") return <meshStandardMaterial color="#7d88b8" roughness={1} emissive="#3a4470" emissiveIntensity={0.5} flatShading />;
  if (moment === "soir") return <meshStandardMaterial color="#ffe6ee" roughness={1} emissive="#ffc2b0" emissiveIntensity={0.7} flatShading />;
  return <meshStandardMaterial color="#ffffff" roughness={1} emissive="#ffffff" emissiveIntensity={0.55} flatShading />;
};

export const Nuage = ({ position, echelle = 1, graine = 1 }: { position: [number, number, number]; echelle?: number; graine?: number }) => {
  const boules = useMemo(() => {
    const r = aleatoire(graine);
    return Array.from({ length: 7 }, (_, i) => ({
      p: [(i - 3) * 1.1 + r() * 0.6, r() * 0.9 + (i % 3 === 1 ? 0.6 : 0), r() * 1.2 - 0.6] as [number, number, number],
      t: 1.0 + r() * 0.9 - Math.abs(i - 3) * 0.12,
    }));
  }, [graine]);
  return (
    <group position={position} scale={echelle}>
      {boules.map((b, i) => (
        <mesh key={i} position={b.p}>
          <icosahedronGeometry args={[b.t, 1]} />
          <MatiereNuage />
        </mesh>
      ))}
    </group>
  );
};

/** Nuages qui dérivent lentement. */
export const Nuages = ({ liste, vitesse = 0.01 }: { liste: { p: [number, number, number]; e: number }[]; vitesse?: number }) => {
  const f = useCurrentFrame();
  return (
    <>
      {liste.map((n, i) => (
        <Nuage key={i} position={[n.p[0] + f * vitesse * (1 + (i % 3) * 0.3), n.p[1], n.p[2]]} echelle={n.e} graine={i + 3} />
      ))}
    </>
  );
};

export const Montagne = ({ position, hauteur, rayon }: { position: [number, number, number]; hauteur: number; rayon: number }) => (
  <group position={position}>
    <mesh position={[0, hauteur / 2, 0]}>
      <coneGeometry args={[rayon, hauteur, 6]} />
      <meshStandardMaterial color="#8ea4d4" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, hauteur * 0.83, 0]}>
      <coneGeometry args={[rayon * 0.36, hauteur * 0.36, 6]} />
      <meshStandardMaterial color="#ffffff" roughness={0.8} emissive="#ffffff" emissiveIntensity={0.15} flatShading />
    </mesh>
  </group>
);

export const Montagnes = ({ z = -160, decalage = 0 }: { z?: number; decalage?: number }) => (
  <group position={[decalage, 0, z]}>
    <Montagne position={[-70, 0, 0]} hauteur={55} rayon={42} />
    <Montagne position={[-25, 0, -15]} hauteur={75} rayon={48} />
    <Montagne position={[20, 0, 5]} hauteur={50} rayon={36} />
    <Montagne position={[62, 0, -10]} hauteur={70} rayon={45} />
    <Montagne position={[105, 0, 0]} hauteur={48} rayon={38} />
    <Montagne position={[-115, 0, -5]} hauteur={62} rayon={40} />
  </group>
);

export const Arbre = ({ position, echelle = 1 }: { position: [number, number, number]; echelle?: number }) => (
  <group position={position} scale={echelle}>
    <mesh position={[0, 0.7, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.22, 1.4, 6]} />
      <Plastique color="#8a5a32" />
    </mesh>
    <mesh position={[0, 2.0, 0]} castShadow>
      <icosahedronGeometry args={[1.05, 0]} />
      <meshStandardMaterial color="#3fb14d" roughness={0.6} flatShading />
    </mesh>
    <mesh position={[0.35, 2.6, 0.2]} castShadow>
      <icosahedronGeometry args={[0.65, 0]} />
      <meshStandardMaterial color="#58c95f" roughness={0.6} flatShading />
    </mesh>
  </group>
);

export const Lampadaire = ({ position }: { position: [number, number, number] }) => {
  const { moment, allume } = useContext(Ambiance);
  const brille = moment !== "jour" && allume;
  return (
  <group position={position}>
    <mesh position={[0, 1.8, 0]} castShadow>
      <cylinderGeometry args={[0.07, 0.1, 3.6, 8]} />
      <Plastique color="#2e4a3a" />
    </mesh>
    <mesh position={[0, 3.75, 0]} castShadow>
      <boxGeometry args={[0.38, 0.42, 0.38]} />
      <meshStandardMaterial color={brille ? "#fff3b0" : moment === "nuit" ? "#3a4058" : "#fff3b0"} emissive="#ffe680" emissiveIntensity={brille ? 2.2 : moment === "nuit" ? 0 : 0.4} />
    </mesh>
    <mesh position={[0, 4.02, 0]}>
      <coneGeometry args={[0.32, 0.25, 4]} />
      <Plastique color="#2e4a3a" />
    </mesh>
  </group>
  );
};

/** Vitre de fenêtre : bleu ciel le jour, jaune chaud la nuit si les lumières sont allumées. */
const Vitre = ({ i = 0 }: { i?: number }) => {
  const { moment, allume } = useContext(Ambiance);
  if (moment === "jour") return <meshStandardMaterial color="#9ad7ff" roughness={0.15} emissive="#9ad7ff" emissiveIntensity={0.15} />;
  if (allume && i % 4 !== 3) return <meshStandardMaterial color="#ffd27a" emissive="#ffc04a" emissiveIntensity={moment === "nuit" ? 1.6 : 0.9} />;
  return <meshStandardMaterial color={moment === "nuit" ? "#1c2440" : "#7a8fb8"} roughness={0.2} />;
};

/** Toit à deux pans (prisme triangulaire extrudé). */
const useToit = (largeur: number, hauteur: number, profondeur: number) =>
  useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-largeur / 2 - 0.25, 0);
    s.lineTo(largeur / 2 + 0.25, 0);
    s.lineTo(0, hauteur);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: profondeur + 0.4, bevelEnabled: false });
    g.translate(0, 0, -(profondeur + 0.4) / 2);
    return g;
  }, [largeur, hauteur, profondeur]);

export const Maison = ({ position, rotationY = 0, largeur = 3.2, etages = 1, profondeur = 3, mur = "#fff4dc", toit = "#e2462f", volets = "#3f8fd1" }: {
  position: [number, number, number]; rotationY?: number; largeur?: number; etages?: number; profondeur?: number;
  mur?: string; toit?: string; volets?: string;
}) => {
  const h = 1.7 + etages * 1.4;
  const geoToit = useToit(largeur, 1.5, profondeur);
  const fenetres: [number, number][] = [];
  for (let e = 0; e < etages; e++) {
    const y = 1.6 + e * 1.4 + (e > 0 ? 0.3 : 0);
    if (e === 0) fenetres.push([largeur / 4 + 0.15, y]);
    else { fenetres.push([-largeur / 4 - 0.1, y]); fenetres.push([largeur / 4 + 0.1, y]); }
  }
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[largeur, h, profondeur]} />
        <Plastique color={mur} rugosite={0.6} />
      </mesh>
      <mesh geometry={geoToit} position={[0, h, 0]} castShadow>
        <Plastique color={toit} rugosite={0.5} />
      </mesh>
      {/* cheminée */}
      <mesh position={[largeur * 0.25, h + 1.1, -0.4]} castShadow>
        <boxGeometry args={[0.35, 1, 0.35]} />
        <Plastique color="#b9b2a6" />
      </mesh>
      {/* porte */}
      <mesh position={[-largeur / 4, 0.7, profondeur / 2 + 0.02]}>
        <boxGeometry args={[0.75, 1.4, 0.08]} />
        <Plastique color="#8a4b2a" />
      </mesh>
      <mesh position={[-largeur / 4 + 0.2, 0.7, profondeur / 2 + 0.08]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <Plastique color="#f5c542" />
      </mesh>
      {/* fenêtres avec volets */}
      {fenetres.map(([x, y], i) => (
        <group key={i} position={[x, y, profondeur / 2 + 0.03]}>
          <mesh><boxGeometry args={[0.8, 0.85, 0.06]} /><Plastique color="#ffffff" /></mesh>
          <mesh position={[0, 0, 0.03]}><boxGeometry args={[0.62, 0.68, 0.04]} /><Vitre i={i} /></mesh>
          <mesh position={[0, 0, 0.06]}><boxGeometry args={[0.05, 0.68, 0.02]} /><Plastique color="#ffffff" /></mesh>
          <mesh position={[-0.57, 0, 0.02]}><boxGeometry args={[0.3, 0.85, 0.06]} /><Plastique color={volets} /></mesh>
          <mesh position={[0.57, 0, 0.02]}><boxGeometry args={[0.3, 0.85, 0.06]} /><Plastique color={volets} /></mesh>
        </group>
      ))}
      {/* fenêtres sur les côtés */}
      {[-1, 1].map((c) => (
        <mesh key={c} position={[c * (largeur / 2 + 0.03), 1.6, 0]}>
          <boxGeometry args={[0.06, 0.7, 0.6]} />
          <meshStandardMaterial color="#9ad7ff" roughness={0.15} />
        </mesh>
      ))}
    </group>
  );
};

export const Eglise = ({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) => {
  const geoToit = useToit(5, 2.2, 8);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 2.5, 0]} castShadow><boxGeometry args={[5, 5, 8]} /><Plastique color="#f1e6cf" rugosite={0.7} /></mesh>
      <mesh geometry={geoToit} position={[0, 5, 0]} castShadow><Plastique color="#5f6f8f" /></mesh>
      <mesh position={[0, 5, 4.2]} castShadow><boxGeometry args={[2, 10, 2]} /><Plastique color="#efe2c6" rugosite={0.7} /></mesh>
      <mesh position={[0, 12.5, 4.2]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[1.5, 5, 4]} /><Plastique color="#5f6f8f" /></mesh>
      <mesh position={[0, 8, 5.22]}><circleGeometry args={[0.55, 20]} /><Plastique color="#ffffff" /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Rue et village
// ---------------------------------------------------------------------------
export const Sol = ({ couleur = "#76c94f", taille = 600 }: { couleur?: string; taille?: number }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={[taille, taille]} />
    <Plastique color={couleur} rugosite={0.95} />
  </mesh>
);

export const Rue = ({ longueur = 220, z = -60 }: { longueur?: number; z?: number }) => {
  const tirets = Math.floor(longueur / 4);
  return (
    <group position={[0, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[7, longueur]} />
        <Plastique color="#5b6069" rugosite={0.9} />
      </mesh>
      {Array.from({ length: tirets }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -longueur / 2 + i * 4 + 1]} receiveShadow>
          <planeGeometry args={[0.22, 1.8]} />
          <meshStandardMaterial color="#ffffff" roughness={0.6} />
        </mesh>
      ))}
      {[-1, 1].map((c) => (
        <mesh key={c} position={[c * 4.4, 0.08, 0]} receiveShadow>
          <boxGeometry args={[1.8, 0.16, longueur]} />
          <Plastique color="#d8d2c6" rugosite={0.9} />
        </mesh>
      ))}
    </group>
  );
};

/** Village le long d'une rue (axe z), maisons des deux côtés. */
export const Village = ({ graine = 7, de = -90, a = 20, avecEglise = true }: { graine?: number; de?: number; a?: number; avecEglise?: boolean }) => {
  const elements = useMemo(() => {
    const r = aleatoire(graine);
    const maisons: { x: number; z: number; rot: number; larg: number; et: number; mur: string; volets: string }[] = [];
    const arbres: [number, number, number][] = [];
    const lampes: [number, number, number][] = [];
    for (const cote of [-1, 1]) {
      let z = a;
      while (z > de) {
        const larg = 3 + r() * 1.4;
        maisons.push({ x: cote * (8.2 + r() * 0.6), z, rot: cote < 0 ? Math.PI / 2 : -Math.PI / 2, larg, et: 1 + Math.floor(r() * 2),
          mur: MURS[Math.floor(r() * MURS.length)], volets: VOLETS[Math.floor(r() * VOLETS.length)] });
        if (r() < 0.55) arbres.push([cote * (11 + r() * 4), 0, z - larg / 2 - 1.2]);
        z -= larg + 1.6 + r() * 1.4;
      }
      for (let z2 = a; z2 > de; z2 -= 12) lampes.push([cote * 3.75, 0.16, z2 - (cote > 0 ? 6 : 0)]);
    }
    // deuxième rangée, plus loin, pour donner de la profondeur
    for (let i = 0; i < 26; i++) {
      const cote = r() < 0.5 ? -1 : 1;
      maisons.push({ x: cote * (16 + r() * 22), z: de + r() * (a - de), rot: r() * Math.PI * 2, larg: 3 + r() * 1.5, et: 1 + Math.floor(r() * 2),
        mur: MURS[Math.floor(r() * MURS.length)], volets: VOLETS[Math.floor(r() * VOLETS.length)] });
      arbres.push([cote * (14 + r() * 30), 0, de + r() * (a - de)]);
    }
    return { maisons, arbres, lampes };
  }, [graine, de, a]);
  return (
    <group>
      <Rue longueur={a - de + 60} z={(a + de) / 2} />
      {elements.maisons.map((m, i) => (
        <Maison key={i} position={[m.x, 0, m.z]} rotationY={m.rot} largeur={m.larg} etages={m.et} mur={m.mur} volets={m.volets}
          profondeur={3.2} toit={i % 5 === 0 ? "#d63b2a" : "#e8502f"} />
      ))}
      {elements.arbres.map((p, i) => <Arbre key={i} position={p} echelle={0.9 + (i % 3) * 0.2} />)}
      {elements.lampes.map((p, i) => <Lampadaire key={i} position={p} />)}
      {avecEglise && <Eglise position={[-16, 0, de - 4]} rotationY={0.3} />}
    </group>
  );
};

// ---------------------------------------------------------------------------
// Textures dessinées (panneau ÉCOLE, carrelage)
// ---------------------------------------------------------------------------
export const useTexteTexture = (texte: string, fond: string, couleur: string, l = 1024, h = 256) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = l;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = fond;
    ctx.fillRect(0, 0, l, h);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, l - 28, h - 28);
    ctx.fillStyle = couleur;
    ctx.font = `900 ${Math.round(h * 0.62)}px Montserrat, Arial Black, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(texte, l / 2, h / 2 + 6);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [texte, fond, couleur, l, h]);

const useDamier = (a: string, b: string, n = 10) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64 * n;
    const ctx = c.getContext("2d")!;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      ctx.fillStyle = (i + j) % 2 ? a : b;
      ctx.fillRect(i * 64, j * 64, 64, 64);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    return t;
  }, [a, b, n]);

// ---------------------------------------------------------------------------
// Cuisine
// ---------------------------------------------------------------------------
export const Cuisine = () => {
  const damier = useDamier("#f2f2f2", "#e46a6a", 12);
  return (
    <group>
      {/* sol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={damier} roughness={0.5} />
      </mesh>
      {/* murs */}
      <mesh position={[0, 3.5, -4]} receiveShadow><boxGeometry args={[12, 7, 0.2]} /><Plastique color="#ffe9a6" rugosite={0.8} /></mesh>
      <mesh position={[-5, 3.5, 0]} receiveShadow><boxGeometry args={[0.2, 7, 12]} /><Plastique color="#bfe8d2" rugosite={0.8} /></mesh>
      <mesh position={[5, 3.5, 0]} receiveShadow><boxGeometry args={[0.2, 7, 12]} /><Plastique color="#bfe8d2" rugosite={0.8} /></mesh>
      {/* fenêtre sur le mur du fond, avec un bout de ciel et de montagne */}
      <group position={[1.2, 3.9, -3.88]}>
        <mesh><boxGeometry args={[2.6, 2, 0.1]} /><Plastique color="#ffffff" /></mesh>
        <mesh position={[0, 0, 0.06]}><planeGeometry args={[2.3, 1.7]} /><meshBasicMaterial color="#56a8ff" /></mesh>
        <mesh position={[-0.4, -0.55, 0.07]} rotation={[0, 0, 0]}><circleGeometry args={[0.9, 3, Math.PI / 2 - Math.PI / 3, (2 * Math.PI) / 3]} /><meshBasicMaterial color="#ffffff" /></mesh>
        <mesh position={[0.5, 0.45, 0.08]} scale={[1.6, 0.6, 1]}><circleGeometry args={[0.3, 16]} /><meshBasicMaterial color="#ffffff" /></mesh>
        <mesh position={[0, 0, 0.1]}><boxGeometry args={[0.08, 1.7, 0.04]} /><Plastique color="#ffffff" /></mesh>
        <mesh position={[0, 0, 0.1]}><boxGeometry args={[2.3, 0.08, 0.04]} /><Plastique color="#ffffff" /></mesh>
      </group>
      {/* meubles bas + plan de travail */}
      <mesh position={[0.5, 0.55, -3.45]} castShadow receiveShadow><boxGeometry args={[7, 1.1, 1.0]} /><Plastique color="#ffffff" /></mesh>
      <mesh position={[0.5, 1.14, -3.4]} castShadow receiveShadow><boxGeometry args={[7.2, 0.12, 1.15]} /><Plastique color="#d99a5b" /></mesh>
      {[-2.4, -1.0, 0.4, 1.8, 3.2].map((x) => (
        <mesh key={x} position={[x, 0.8, -2.93]}><boxGeometry args={[0.5, 0.06, 0.06]} /><Plastique color="#8b8b95" /></mesh>
      ))}
      {/* placards hauts */}
      <mesh position={[-2.2, 5.0, -3.6]} castShadow><boxGeometry args={[2.6, 1.3, 0.7]} /><Plastique color="#6fc0ea" /></mesh>
      <mesh position={[3.6, 5.0, -3.6]} castShadow><boxGeometry args={[1.8, 1.3, 0.7]} /><Plastique color="#6fc0ea" /></mesh>
      {/* frigo */}
      <mesh position={[-4.1, 1.7, -3.2]} castShadow receiveShadow><boxGeometry args={[1.4, 3.4, 1.3]} /><Plastique color="#f7f7f7" rugosite={0.25} /></mesh>
      <mesh position={[-3.5, 2.2, -2.52]}><boxGeometry args={[0.08, 0.9, 0.08]} /><Plastique color="#9a9aa5" /></mesh>
      {/* casserole, plante, horloge */}
      <mesh position={[2.6, 1.4, -3.4]} castShadow><cylinderGeometry args={[0.35, 0.35, 0.4, 16]} /><Plastique color="#e5533d" /></mesh>
      <mesh position={[-1.6, 1.38, -3.4]} castShadow><cylinderGeometry args={[0.22, 0.17, 0.35, 10]} /><Plastique color="#c96f3b" /></mesh>
      <mesh position={[-1.6, 1.8, -3.4]} castShadow><icosahedronGeometry args={[0.38, 0]} /><meshStandardMaterial color="#3fb14d" flatShading /></mesh>
      <group position={[-2.2, 3.6, -3.88]}>
        <mesh><circleGeometry args={[0.45, 24]} /><Plastique color="#ffffff" /></mesh>
        <mesh position={[0, 0, 0.01]}><ringGeometry args={[0.42, 0.5, 24]} /><Plastique color="#e5533d" /></mesh>
        <mesh position={[0, 0.12, 0.02]}><planeGeometry args={[0.04, 0.26]} /><meshBasicMaterial color="#222" /></mesh>
        <mesh position={[0.1, 0, 0.02]} rotation={[0, 0, Math.PI / 2]}><planeGeometry args={[0.04, 0.2]} /><meshBasicMaterial color="#222" /></mesh>
      </group>
      {/* table, sur le côté gauche */}
      <group position={[-3.3, 0, -0.9]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 1.0, 1.6]} castShadow receiveShadow><boxGeometry args={[3, 0.14, 1.6]} /><Plastique color="#d99a5b" /></mesh>
      {[[-1.3, 0.9], [1.3, 0.9], [-1.3, 2.3], [1.3, 2.3]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.47, z]} castShadow><boxGeometry args={[0.14, 0.94, 0.14]} /><Plastique color="#b97a3f" /></mesh>
      ))}
      <mesh position={[0.6, 1.2, 1.5]} castShadow><cylinderGeometry args={[0.32, 0.2, 0.2, 14]} /><Plastique color="#ffffff" /></mesh>
      {[[0.5, 1.4], [0.72, 1.62], [0.48, 1.6]].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.38, z]} castShadow><sphereGeometry args={[0.13, 12, 10]} /><Plastique color={["#ff4d4d", "#ffd21f", "#6bd36b"][i]} /></mesh>
      ))}
      </group>
      {/* suspension */}
      <mesh position={[0, 6.2, 1.2]}><cylinderGeometry args={[0.02, 0.02, 1.6, 4]} /><Plastique color="#333" /></mesh>
      <mesh position={[0, 5.3, 1.2]}><coneGeometry args={[0.55, 0.45, 16, 1, true]} /><meshStandardMaterial color="#ff8a3d" side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// École
// ---------------------------------------------------------------------------
export const Ecole = () => {
  const panneau = useTexteTexture("ÉCOLE", "#e0322b", "#ffffff");
  const geoToit = useToit(16, 2.5, 6);
  return (
    <group>
      <mesh position={[0, 3.4, -6]} castShadow receiveShadow><boxGeometry args={[16, 6.8, 6]} /><Plastique color="#f6e7c6" rugosite={0.7} /></mesh>
      <mesh geometry={geoToit} position={[0, 6.8, -6]} castShadow><Plastique color="#5f6f8f" /></mesh>
      {/* panneau ÉCOLE */}
      <mesh position={[0, 5.6, -2.9]} castShadow>
        <boxGeometry args={[5.2, 1.3, 0.2]} />
        <meshStandardMaterial attach="material-0" color="#b8261f" />
        <meshStandardMaterial attach="material-1" color="#b8261f" />
        <meshStandardMaterial attach="material-2" color="#b8261f" />
        <meshStandardMaterial attach="material-3" color="#b8261f" />
        <meshStandardMaterial attach="material-4" map={panneau} roughness={0.35} emissive="#ffffff" emissiveMap={panneau} emissiveIntensity={0.15} />
        <meshStandardMaterial attach="material-5" color="#b8261f" />
      </mesh>
      {/* porte */}
      <mesh position={[0, 1.4, -2.95]}><boxGeometry args={[2.2, 2.8, 0.1]} /><Plastique color="#2f6fd6" /></mesh>
      <mesh position={[0, 1.4, -2.88]}><boxGeometry args={[0.06, 2.8, 0.04]} /><Plastique color="#ffffff" /></mesh>
      {/* fenêtres */}
      {[-6, -3.6, 3.6, 6].flatMap((x) => [1.8, 4.4].map((y) => (
        <group key={`${x}${y}`} position={[x, y, -2.95]}>
          <mesh><boxGeometry args={[1.7, 1.7, 0.08]} /><Plastique color="#ffffff" /></mesh>
          <mesh position={[0, 0, 0.05]}><boxGeometry args={[1.45, 1.45, 0.04]} /><meshStandardMaterial color="#9ad7ff" roughness={0.15} emissive="#9ad7ff" emissiveIntensity={0.12} /></mesh>
          <mesh position={[0, 0, 0.08]}><boxGeometry args={[0.07, 1.45, 0.02]} /><Plastique color="#ffffff" /></mesh>
        </group>
      )))}
      {/* drapeau français */}
      <group position={[7.2, 0, -2.2]}>
        <mesh position={[0, 3.5, 0]} castShadow><cylinderGeometry args={[0.06, 0.06, 7, 8]} /><Plastique color="#d0d0d0" /></mesh>
        {["#2459c7", "#ffffff", "#e0322b"].map((c, i) => (
          <mesh key={c} position={[0.35 + i * 0.5, 6.4, 0]}><boxGeometry args={[0.5, 1.0, 0.03]} /><Plastique color={c} /></mesh>
        ))}
      </group>
      {/* muret et grille de la cour */}
      {[-1, 1].map((c) => (
        <group key={c}>
          <mesh position={[c * 5.4, 0.35, 0.5]} castShadow receiveShadow><boxGeometry args={[5.6, 0.7, 0.4]} /><Plastique color="#e8dcc2" /></mesh>
          {Array.from({ length: 11 }, (_, i) => (
            <mesh key={i} position={[c * (2.9 + i * 0.5), 1.15, 0.5]} castShadow><boxGeometry args={[0.07, 1.0, 0.07]} /><Plastique color="#2e4a3a" /></mesh>
          ))}
        </group>
      ))}
      {/* cour */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1.5]} receiveShadow>
        <planeGeometry args={[16, 3.5]} />
        <Plastique color="#cfc6b6" rugosite={0.9} />
      </mesh>
      <Arbre position={[-9.5, 0, -1]} echelle={1.3} />
      <Arbre position={[10, 0, -0.5]} echelle={1.1} />
    </group>
  );
};

// ---------------------------------------------------------------------------
// Oiseaux et effets
// ---------------------------------------------------------------------------
export const Oiseau = ({ position, phase = 0 }: { position: [number, number, number]; phase?: number }) => {
  const f = useCurrentFrame();
  const a = Math.sin(f * 0.55 + phase) * 0.7;
  return (
    <group position={position}>
      <mesh rotation={[0, 0, a]} position={[-0.35, 0, 0]}><boxGeometry args={[0.7, 0.06, 0.25]} /><Plastique color="#2f3542" /></mesh>
      <mesh rotation={[0, 0, -a]} position={[0.35, 0, 0]}><boxGeometry args={[0.7, 0.06, 0.25]} /><Plastique color="#2f3542" /></mesh>
      <mesh><boxGeometry args={[0.22, 0.18, 0.45]} /><Plastique color="#2f3542" /></mesh>
    </group>
  );
};

/** Bouffées blanches qui jaillissent en couronne (pop, crash). `t` = images depuis l'événement. */
export const Pouf = ({ position, t, taille = 1, nombre = 14, couleur = "#ffffff" }: {
  position: [number, number, number]; t: number; taille?: number; nombre?: number; couleur?: string;
}) => {
  if (t < 0 || t > 20) return null;
  const k = t / 20;
  const sortie = 1 - Math.pow(1 - k, 3);
  return (
    <group position={position}>
      {Array.from({ length: nombre }, (_, i) => {
        const ang = (i / nombre) * Math.PI * 2 + 0.3;
        const d = taille * (0.75 + 0.9 * sortie) * (0.9 + ((i * 7) % 5) / 12);
        const s = taille * 0.24 * (1 - k * k) * (0.75 + ((i * 13) % 7) / 12);
        return (
          <mesh key={i} position={[Math.cos(ang) * d, Math.sin(ang) * d * 0.9, 0.2 + ((i * 5) % 3) * 0.1]} scale={Math.max(0.001, s)}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={couleur} emissive={couleur} emissiveIntensity={0.6} roughness={1} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

/** Étoiles qui tournent autour de la tête (étourdi). */
export const Etoiles = ({ position, rayon = 0.9, t }: { position: [number, number, number]; rayon?: number; t: number }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.09 : 0.22;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
    g.center();
    return g;
  }, []);
  return (
    <group position={position}>
      {Array.from({ length: 5 }, (_, i) => {
        const a = t * 0.16 + (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} geometry={geo} position={[Math.cos(a) * rayon, Math.sin(a * 2) * 0.08, Math.sin(a) * rayon * 0.55]} rotation={[0, 0, t * 0.2 + i]}>
            <meshStandardMaterial color="#ffd21f" emissive="#ffb800" emissiveIntensity={0.5} roughness={0.3} />
          </mesh>
        );
      })}
    </group>
  );
};
