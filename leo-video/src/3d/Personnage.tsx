/**
 * Personnage « jouet » en blocs : tête cubique, corps rectangulaire, look plastique.
 *
 * La tête est un cube qui peut se transformer en ballon : la géométrie contient
 * une « cible de morphing » sphérique. Plus la tête gonfle, plus elle s'arrondit.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Plastique } from "./materiaux";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export type Yeux = "normal" | "fuyants" | "choc" | "joie" | "etourdi" | "ferme";
export type Bouche = "sourire" | "inquiet" | "o" | "grand_sourire" | "colere" | "neutre" | "crie";
export type Sourcils = "neutre" | "inquiet" | "colere" | "hauts";
export type Coiffure = "boucles" | "chignon" | "chauve" | "longs" | "court" | "carre";

export type Tenue = {
  peau: string;
  haut: string;
  hautRayures?: string; // couleur des rayures du haut (facultatif)
  bas: string;
  chaussures: string;
  cheveux: string;
  coiffure: Coiffure;
  lunettes?: boolean;
  lunettesSoleil?: boolean;
  cravate?: string;
};

export type Pose = {
  brasG?: [number, number, number]; // rotation (x, y, z) du bras gauche, pivot à l'épaule
  brasD?: [number, number, number];
  jambeG?: number; // rotation avant/arrière
  jambeD?: number;
};

export type PropsPersonnage = {
  tenue: Tenue;
  tete?: number; // échelle de la tête (1 = normale)
  rondeur?: number; // 0 = cube, 1 = sphère (par défaut : déduit de la taille)
  oscillation?: number; // vibration de la tête (gonflée), en radians
  yeux?: Yeux;
  regard?: [number, number]; // décalage des pupilles (-1..1)
  bouche?: Bouche;
  parle?: number; // ouverture de la bouche 0..1 quand il parle
  sourcils?: Sourcils;
  pose?: Pose;
  position?: [number, number, number];
  rotation?: [number, number, number];
  echelle?: number;
  assis?: boolean;
  couleurCheveux?: string; // remplace la couleur de la tenue (cheveux qui changent de couleur)
  lueurCheveux?: number; // 0 = normal, 1+ = les cheveux brillent
};

// ---------------------------------------------------------------------------
// Tenues des personnages
// ---------------------------------------------------------------------------
export const LEO: Tenue = {
  peau: "#ffd3a8",
  haut: "#ffd21f",
  bas: "#2f6fd6",
  chaussures: "#2a2a35",
  cheveux: "#ff7414",
  coiffure: "boucles",
};
export const MAMAN: Tenue = {
  peau: "#ffcfa3",
  haut: "#ff6fae",
  bas: "#6c4bb0",
  chaussures: "#3b2a2a",
  cheveux: "#7a4520",
  coiffure: "chignon",
};
export const PROF: Tenue = {
  peau: "#fbcda3",
  haut: "#9fd3ff",
  bas: "#6b4a2b",
  chaussures: "#2a2020",
  cheveux: "#fbcda3",
  coiffure: "chauve",
  lunettes: true,
  cravate: "#c0392b",
};
export const VOISIN: Tenue = {
  peau: "#e7b48c",
  haut: "#3fae6a",
  bas: "#c9b48a",
  chaussures: "#4a3326",
  cheveux: "#3b2416",
  coiffure: "court",
};
export const NINA: Tenue = {
  peau: "#f0bd93",
  haut: "#1fb3a6",
  bas: "#3a3f58",
  chaussures: "#f4f4f4",
  cheveux: "#4a2c1c",
  coiffure: "carre",
};
export const THEO: Tenue = {
  peau: "#d9a47a",
  haut: "#e8433a",
  bas: "#24262e",
  chaussures: "#f4f4f4",
  cheveux: "#f2c94c",
  coiffure: "court",
  lunettesSoleil: true,
};
export const FRERE: Tenue = {
  peau: "#f0bd93",
  haut: "#5aa9ff",
  bas: "#4a6b2f",
  chaussures: "#c0392b",
  cheveux: "#3b2416",
  coiffure: "court",
};
export const PROFESSEURE: Tenue = {
  peau: "#f3c7a2",
  haut: "#8e5bd6",
  bas: "#4b4b5a",
  chaussures: "#2a2020",
  cheveux: "#b8b8c4",
  coiffure: "chignon",
  lunettes: true,
};
/** Élèves et villageois (variantes de couleurs) */
export const FIGURANTS: Tenue[] = [
  { peau: "#e9b894", haut: "#ffb347", bas: "#2f4f8f", chaussures: "#222", cheveux: "#1d1d1d", coiffure: "court" },
  { peau: "#c98f65", haut: "#7ac74f", bas: "#3b3b4f", chaussures: "#eee", cheveux: "#2a1a14", coiffure: "longs" },
  { peau: "#f7d1b0", haut: "#ff7eb3", bas: "#5b5b7a", chaussures: "#333", cheveux: "#d98c3a", coiffure: "carre" },
  { peau: "#a8714a", haut: "#4fc3f7", bas: "#2b2b2b", chaussures: "#f2f2f2", cheveux: "#111", coiffure: "court" },
  { peau: "#efc19a", haut: "#c0a0ff", bas: "#46506b", chaussures: "#333", cheveux: "#6b3e1f", coiffure: "chignon" },
];
export const FILLE: Tenue = {
  peau: "#f3c39c",
  haut: "#8e44d6",
  hautRayures: "#e3c6ff",
  bas: "#25335c",
  chaussures: "#f2f2f2",
  cheveux: "#2a1a14",
  coiffure: "longs",
};

// ---------------------------------------------------------------------------
// Géométrie de la tête : cube avec cible de morphing sphérique
// ---------------------------------------------------------------------------
const RAYON_SPHERE = 0.64;

const useGeometrieTete = () =>
  useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1, 12, 12, 12);
    const pos = g.attributes.position;
    const sphere = new Float32Array(pos.count * 3);
    const normales = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).normalize();
      normales.set([v.x, v.y, v.z], i * 3);
      v.multiplyScalar(RAYON_SPHERE);
      sphere.set([v.x, v.y, v.z], i * 3);
    }
    g.morphAttributes.position = [new THREE.Float32BufferAttribute(sphere, 3)];
    g.morphAttributes.normal = [new THREE.Float32BufferAttribute(normales, 3)];
    return g;
  }, []);

/** Point de la surface du cube, déplacé vers la sphère selon la rondeur. */
const surface = (x: number, y: number, z: number, r: number, decalage = 0.012): [number, number, number] => {
  const v = new THREE.Vector3(x, y, z);
  const s = v.clone().normalize().multiplyScalar(RAYON_SPHERE);
  v.lerp(s, r);
  const n = v.clone().normalize().multiplyScalar(decalage);
  return [v.x + n.x, v.y + n.y, v.z + n.z];
};

/** Texture à rayures horizontales (pull de la fille). */
const useRayures = (fond?: string, rayure?: string) =>
  useMemo(() => {
    if (!fond || !rayure) return null;
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 64;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = fond;
    ctx.fillRect(0, 0, 8, 64);
    ctx.fillStyle = rayure;
    for (let y = 0; y < 64; y += 16) ctx.fillRect(0, y, 8, 7);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    return t;
  }, [fond, rayure]);

// ---------------------------------------------------------------------------
// Visage
// ---------------------------------------------------------------------------
const NOIR = "#1b1414";

const Visage = ({ yeux, regard, bouche, parle, sourcils, r, peau }: {
  yeux: Yeux; regard: [number, number]; bouche: Bouche; parle: number; sourcils: Sourcils; r: number; peau: string;
}) => {
  const z = 0.5;
  const oeil = (cote: -1 | 1) => {
    const x = cote * 0.2;
    const p = surface(x, 0.07, z, r);
    const [rx, ry] = regard;
    if (yeux === "joie" || yeux === "ferme") {
      // yeux plissés : petit arc
      return (
        <mesh key={cote} position={p} rotation={[0, 0, yeux === "joie" ? 0 : Math.PI]}>
          <ringGeometry args={[0.055, 0.085, 16, 1, 0, Math.PI]} />
          <meshBasicMaterial color={NOIR} side={THREE.DoubleSide} />
        </mesh>
      );
    }
    if (yeux === "etourdi") {
      // yeux en spirale (X)
      return (
        <group key={cote} position={p}>
          <mesh rotation={[0, 0, Math.PI / 4]}><planeGeometry args={[0.18, 0.04]} /><meshBasicMaterial color={NOIR} /></mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}><planeGeometry args={[0.18, 0.04]} /><meshBasicMaterial color={NOIR} /></mesh>
        </group>
      );
    }
    if (yeux === "choc") {
      return (
        <group key={cote} position={p}>
          <mesh><circleGeometry args={[0.11, 24]} /><meshBasicMaterial color="#ffffff" /></mesh>
          <mesh position={[rx * 0.04, ry * 0.04, 0.004]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color={NOIR} /></mesh>
        </group>
      );
    }
    // normal ou fuyant : ovale noir avec reflet blanc
    const dx = (yeux === "fuyants" ? 0.05 : 0.03) * rx;
    return (
      <group key={cote} position={p}>
        <mesh position={[dx, ry * 0.03, 0]} scale={[1, 1.35, 1]}>
          <circleGeometry args={[0.06, 20]} />
          <meshBasicMaterial color={NOIR} />
        </mesh>
        <mesh position={[dx + 0.02, ry * 0.03 + 0.035, 0.004]}>
          <circleGeometry args={[0.018, 10]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {yeux === "fuyants" && (
          // paupière mi-close
          <mesh position={[0, 0.06, 0.008]}>
            <planeGeometry args={[0.2, 0.08]} />
            <meshBasicMaterial color={peau} />
          </mesh>
        )}
      </group>
    );
  };

  const sourcil = (cote: -1 | 1) => {
    const angle = -{ neutre: 0, inquiet: 0.35, colere: -0.4, hauts: 0.12 }[sourcils] * cote;
    const hauteur = sourcils === "hauts" ? 0.28 : yeux === "choc" ? 0.27 : 0.22;
    return (
      <mesh key={cote} position={surface(cote * 0.2, hauteur, z, r)} rotation={[0, 0, angle]}>
        <planeGeometry args={[0.16, 0.035]} />
        <meshBasicMaterial color={NOIR} />
      </mesh>
    );
  };

  const pb = surface(0, -0.2, z, r);
  let b: React.ReactElement;
  const ouvert = Math.max(0, Math.min(1, parle));
  if (ouvert > 0.05 || bouche === "o" || bouche === "crie") {
    const h = bouche === "o" ? 0.09 : bouche === "crie" ? 0.08 + 0.05 * ouvert : 0.02 + 0.07 * ouvert;
    const w = bouche === "o" ? 0.07 : bouche === "crie" ? 0.14 : 0.1;
    b = (
      <group position={pb}>
        <mesh scale={[w / 0.1, h / 0.1, 1]}><circleGeometry args={[0.1, 24]} /><meshBasicMaterial color="#5a1a1a" /></mesh>
        <mesh position={[0, -h * 0.45, 0.003]} scale={[w / 0.16, h / 0.3, 1]}><circleGeometry args={[0.07, 16]} /><meshBasicMaterial color="#e8656b" /></mesh>
      </group>
    );
  } else if (bouche === "sourire" || bouche === "grand_sourire") {
    const g = bouche === "grand_sourire";
    b = (
      <group position={pb}>
        <mesh>
          <circleGeometry args={[g ? 0.14 : 0.12, 24, Math.PI, Math.PI]} />
          <meshBasicMaterial color={g ? "#5a1a1a" : NOIR} side={THREE.DoubleSide} />
        </mesh>
        {g ? (
          <mesh position={[0, -0.02, 0.003]}><planeGeometry args={[0.2, 0.035]} /><meshBasicMaterial color="#ffffff" /></mesh>
        ) : (
          <mesh position={[0, 0.012, 0.003]}><circleGeometry args={[0.105, 24, Math.PI, Math.PI]} /><meshBasicMaterial color={peau} side={THREE.DoubleSide} /></mesh>
        )}
      </group>
    );
  } else if (bouche === "inquiet" || bouche === "colere") {
    b = (
      <mesh position={[pb[0], pb[1] - 0.05, pb[2]]}>
        <ringGeometry args={[0.08, 0.105, 20, 1, 0.25, Math.PI - 0.5]} />
        <meshBasicMaterial color={NOIR} side={THREE.DoubleSide} />
      </mesh>
    );
  } else {
    b = (
      <mesh position={pb}><planeGeometry args={[0.13, 0.03]} /><meshBasicMaterial color={NOIR} /></mesh>
    );
  }

  return (
    <group>
      {oeil(-1)}
      {oeil(1)}
      {yeux !== "joie" && yeux !== "etourdi" && sourcil(-1)}
      {yeux !== "joie" && yeux !== "etourdi" && sourcil(1)}
      {b}
      {/* joues roses */}
      <mesh position={surface(-0.32, -0.08, z, r, 0.006)}><circleGeometry args={[0.05, 12]} /><meshBasicMaterial color="#ff9aa2" transparent opacity={0.55} /></mesh>
      <mesh position={surface(0.32, -0.08, z, r, 0.006)}><circleGeometry args={[0.05, 12]} /><meshBasicMaterial color="#ff9aa2" transparent opacity={0.55} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Cheveux
// ---------------------------------------------------------------------------
// Positions de boucles réparties sur le dessus, l'arrière et les côtés du cube.
const BOUCLES: [number, number, number, number][] = (() => {
  const l: [number, number, number, number][] = [];
  for (let x = -0.42; x <= 0.43; x += 0.21)
    for (let z = -0.42; z <= 0.3; z += 0.21) l.push([x, 0.52, z, 0.17]);
  for (let x = -0.42; x <= 0.43; x += 0.21) l.push([x, 0.47, 0.42, 0.15]); // frange
  for (let y = 0.3; y >= -0.2; y -= 0.22) for (let x = -0.42; x <= 0.43; x += 0.21) l.push([x, y, -0.52, 0.16]); // arrière
  for (const c of [-1, 1]) for (let y = 0.32; y >= 0.05; y -= 0.22) for (let z = -0.35; z <= 0.1; z += 0.22) l.push([c * 0.52, y, z, 0.15]);
  return l;
})();

const Cheveux = ({ tenue, r, couleur, lueur = 0 }: { tenue: Tenue; r: number; couleur?: string; lueur?: number }) => {
  const mat = <Plastique color={couleur ?? tenue.cheveux} rugosite={0.55} lumiere={lueur} />;
  if (tenue.coiffure === "chauve") return null;
  if (tenue.coiffure === "boucles") {
    return (
      <group>
        {BOUCLES.map(([x, y, z, t], i) => (
          <mesh key={i} position={surface(x, y, z, r, 0)} rotation={[(i * 0.7) % 0.6 - 0.3, (i * 1.3) % 0.8 - 0.4, (i * 0.9) % 0.5 - 0.25]} castShadow>
            <boxGeometry args={[t * 1.45 * (1 + r * 0.15), t * 1.25 * (1 + r * 0.15), t * 1.45 * (1 + r * 0.15)]} />
            {mat}
          </mesh>
        ))}
      </group>
    );
  }
  if (tenue.coiffure === "chignon") {
    return (
      <group>
        <mesh position={surface(0, 0.5, -0.04, r, 0.03)} scale={[1.06, 0.14, 1.0]} castShadow>
          <boxGeometry args={[1, 1, 1]} />{mat}
        </mesh>
        <mesh position={surface(0, 0.1, -0.5, r, 0.04)} scale={[1.06, 0.9, 0.12]} castShadow>
          <boxGeometry args={[1, 1, 1]} />{mat}
        </mesh>
        <mesh position={surface(0, 0.62, -0.2, r, 0.12)} castShadow>
          <sphereGeometry args={[0.24, 20, 16]} />{mat}
        </mesh>
      </group>
    );
  }
  if (tenue.coiffure === "carre") {
    // carré plongeant : calotte, frange droite, mèches jusqu'au menton, arrière
    return (
      <group>
        <mesh position={surface(0, 0.52, -0.02, r, 0.05)} scale={[1.12, 0.2, 1.1]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={surface(0, 0.43, 0.5, r, 0.06)} scale={[1.08, 0.24, 0.14]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={[-0.56, 0.02, 0.02]} scale={[0.14, 0.95, 1.02]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={[0.56, 0.02, 0.02]} scale={[0.14, 0.95, 1.02]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={[-0.5, -0.38, 0.38]} scale={[0.22, 0.2, 0.3]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={[0.5, -0.38, 0.38]} scale={[0.22, 0.2, 0.3]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={[0, 0.0, -0.56]} scale={[1.14, 1.0, 0.14]} castShadow><boxGeometry />{mat}</mesh>
      </group>
    );
  }
  if (tenue.coiffure === "court") {
    return (
      <group>
        <mesh position={surface(0, 0.52, -0.02, r, 0.04)} scale={[1.06, 0.18, 1.06]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={surface(0.18, 0.47, 0.47, r, 0.05)} scale={[0.6, 0.18, 0.14]} rotation={[0, 0, -0.15]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={surface(0, 0.15, -0.5, r, 0.03)} scale={[1.06, 0.75, 0.1]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={surface(-0.5, 0.25, 0, r, 0.03)} scale={[0.1, 0.5, 1.0]} castShadow><boxGeometry />{mat}</mesh>
        <mesh position={surface(0.5, 0.25, 0, r, 0.03)} scale={[0.1, 0.5, 1.0]} castShadow><boxGeometry />{mat}</mesh>
      </group>
    );
  }
  // longs : calotte + pan arrière qui descend sur les épaules + frange
  return (
    <group>
      <mesh position={surface(0, 0.5, -0.02, r, 0.04)} scale={[1.08, 0.16, 1.06]} castShadow><boxGeometry />{mat}</mesh>
      <mesh position={[0, -0.25, -0.5]} scale={[1.1, 1.5, 0.16]} castShadow><boxGeometry />{mat}</mesh>
      <mesh position={[-0.54, -0.1, -0.05]} scale={[0.12, 1.2, 0.9]} castShadow><boxGeometry />{mat}</mesh>
      <mesh position={[0.54, -0.1, -0.05]} scale={[0.12, 1.2, 0.9]} castShadow><boxGeometry />{mat}</mesh>
      <mesh position={surface(0.1, 0.4, 0.5, r, 0.03)} scale={[0.85, 0.2, 0.06]} rotation={[0, 0, -0.12]} castShadow><boxGeometry />{mat}</mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Personnage complet
// ---------------------------------------------------------------------------
const HAUT_JAMBES = 0.9;
const HAUT_TORSE = 0.95;

export const Personnage = ({
  tenue,
  tete = 1,
  rondeur,
  oscillation = 0,
  yeux = "normal",
  regard = [0, 0],
  bouche = "sourire",
  parle = 0,
  sourcils = "neutre",
  pose = {},
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  echelle = 1,
  assis = false,
  couleurCheveux,
  lueurCheveux = 0,
}: PropsPersonnage) => {
  const geoTete = useGeometrieTete();
  const r = rondeur ?? Math.min(0.9, 0.1 + Math.max(0, tete - 1) * 0.32);
  const rayures = useRayures(tenue.hautRayures ? tenue.haut : undefined, tenue.hautRayures);
  const { brasG = [0, 0, 0.08], brasD = [0, 0, -0.08], jambeG = 0, jambeD = 0 } = pose;
  const yTorse = assis ? 0.25 : HAUT_JAMBES;

  const bras = (cote: -1 | 1, rot: [number, number, number]) => (
    <group position={[cote * 0.6, yTorse + HAUT_TORSE - 0.12, 0]} rotation={new THREE.Euler(rot[0], rot[1], rot[2], "YXZ")}>
      <mesh position={[0, -0.38, 0]} castShadow>
        <boxGeometry args={[0.3, 0.78, 0.32]} />
        {rayures ? <meshStandardMaterial map={rayures} roughness={0.4} /> : <Plastique color={tenue.haut} />}
      </mesh>
      <mesh position={[0, -0.86, 0]} castShadow>
        <boxGeometry args={[0.26, 0.2, 0.28]} />
        <Plastique color={tenue.peau} lumiere={0.16} />
      </mesh>
    </group>
  );

  const jambe = (cote: -1 | 1, angle: number) => (
    <group position={[cote * 0.23, assis ? 0.3 : HAUT_JAMBES, 0]} rotation={[assis ? -Math.PI / 2 : angle, 0, 0]}>
      <mesh position={[0, -0.38, 0]} castShadow>
        <boxGeometry args={[0.42, 0.78, 0.44]} />
        <Plastique color={tenue.bas} />
      </mesh>
      <mesh position={[0, -0.82, 0.04]} castShadow>
        <boxGeometry args={[0.44, 0.16, 0.52]} />
        <Plastique color={tenue.chaussures} />
      </mesh>
    </group>
  );

  return (
    <group position={position} rotation={rotation} scale={echelle}>
      {jambe(-1, jambeG)}
      {jambe(1, jambeD)}
      {/* torse */}
      <mesh position={[0, yTorse + HAUT_TORSE / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, HAUT_TORSE, 0.5]} />
        {rayures ? <meshStandardMaterial map={rayures} roughness={0.4} /> : <Plastique color={tenue.haut} />}
      </mesh>
      {tenue.cravate && (
        <mesh position={[0, yTorse + HAUT_TORSE * 0.58, 0.26]}>
          <boxGeometry args={[0.13, 0.55, 0.03]} />
          <Plastique color={tenue.cravate} />
        </mesh>
      )}
      {bras(-1, brasG)}
      {bras(1, brasD)}
      {/* tête : pivot à la base du cou, elle grandit vers le haut */}
      <group position={[0, yTorse + HAUT_TORSE, 0]} rotation={[0, 0, oscillation]} scale={tete}>
        {/* quand la tête s'arrondit, on la remonte pour qu'elle reste posée sur le cou */}
        <group position={[0, 0.5 + r * 0.14, 0]}>
          <mesh geometry={geoTete} morphTargetInfluences={[r]} castShadow>
            <Plastique color={tenue.peau} rugosite={0.32} lumiere={0.16} />
          </mesh>
          <Visage yeux={yeux} regard={regard} bouche={bouche} parle={parle} sourcils={sourcils} r={r} peau={tenue.peau} />
          <Cheveux tenue={tenue} r={r} couleur={couleurCheveux} lueur={lueurCheveux} />
          {tenue.lunettesSoleil && (
            <group position={surface(0, 0.09, 0.5, r, 0.035)}>
              {[-0.2, 0.2].map((x) => (
                <mesh key={x} position={[x, 0, 0]}><boxGeometry args={[0.3, 0.17, 0.03]} /><meshStandardMaterial color="#0d0d12" roughness={0.15} metalness={0.3} /></mesh>
              ))}
              <mesh><boxGeometry args={[0.2, 0.04, 0.03]} /><meshStandardMaterial color="#0d0d12" /></mesh>
            </group>
          )}
          {tenue.lunettes && (
            <group position={surface(0, 0.07, 0.5, r, 0.03)}>
              {[-0.2, 0.2].map((x) => (
                <mesh key={x} position={[x, 0, 0]}>
                  <ringGeometry args={[0.1, 0.135, 4, 1, Math.PI / 4]} />
                  <meshBasicMaterial color="#111" side={THREE.DoubleSide} />
                </mesh>
              ))}
              <mesh><planeGeometry args={[0.14, 0.03]} /><meshBasicMaterial color="#111" /></mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
